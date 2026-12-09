// ── Apple Sign In OAuth helpers ───────────────────────────────────────────────

function base64url(obj) {
  const str = typeof obj === 'string' ? obj : JSON.stringify(obj);
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

function base64urlFromBuffer(buf) {
  return btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

function base64urlDecode(str) {
  return atob(str.replace(/-/g, '+').replace(/_/g, '/'));
}

// Apple's .p8 keys include optional [0] parameters and [1] public key fields inside
// the inner ECPrivateKey, which Cloudflare Workers' Web Crypto rejects.
// This rebuilds a minimal PKCS8 containing only the 32-byte private scalar.
function normalizeAppleKey(der) {
  let offset = 0;
  const readTag = () => der[offset++];
  const readLength = () => {
    const b = der[offset++];
    if (b < 0x80) return b;
    const n = b & 0x7f;
    let len = 0;
    for (let i = 0; i < n; i++) len = (len << 8) | der[offset++];
    return len;
  };
  const skip = n => { offset += n; };
  const readBytes = n => { const b = der.slice(offset, offset + n); offset += n; return b; };

  readTag(); readLength();                              // outer SEQUENCE
  readTag(); skip(readLength());                        // version INTEGER
  readTag(); skip(readLength());                        // AlgorithmIdentifier SEQUENCE
  readTag(); readLength();                              // OCTET STRING
  readTag(); readLength();                              // ECPrivateKey SEQUENCE
  readTag(); skip(readLength());                        // ECPrivateKey version INTEGER
  readTag(); const dLen = readLength();                 // privateKey OCTET STRING
  const d = readBytes(dLen);                           // 32-byte private scalar

  // Minimal ECPrivateKey: version + privateKey only (no optional [0]/[1])
  const ecpk = new Uint8Array([0x30, 0x25, 0x02, 0x01, 0x01, 0x04, 0x20, ...d]);
  const algId = new Uint8Array([
    0x30, 0x13,
    0x06, 0x07, 0x2a, 0x86, 0x48, 0xce, 0x3d, 0x02, 0x01,
    0x06, 0x08, 0x2a, 0x86, 0x48, 0xce, 0x3d, 0x03, 0x01, 0x07,
  ]);
  const os = new Uint8Array([0x04, ecpk.length, ...ecpk]);
  const ver = new Uint8Array([0x02, 0x01, 0x00]);
  const inner = new Uint8Array([...ver, ...algId, ...os]);
  return new Uint8Array([0x30, inner.length, ...inner]);
}

// Generate the client_secret JWT Apple requires for token exchange.
// Signed with ES256 using the .p8 private key.
async function generateClientSecret(env) {
  const pem = env.APPLE_PRIVATE_KEY
    .replace('-----BEGIN PRIVATE KEY-----', '')
    .replace('-----END PRIVATE KEY-----', '')
    .replace(/\s/g, '');

  const rawBytes = Uint8Array.from(atob(pem), c => c.charCodeAt(0));
  const keyBytes = normalizeAppleKey(rawBytes);
  const cryptoKey = await crypto.subtle.importKey(
    'pkcs8',
    keyBytes,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign']
  );

  const now    = Math.floor(Date.now() / 1000);
  const header  = base64url({ alg: 'ES256', kid: env.APPLE_KEY_ID });
  const payload = base64url({
    iss: env.APPLE_TEAM_ID,
    iat: now,
    exp: now + 15777000, // 6 months (Apple max)
    aud: 'https://appleid.apple.com',
    sub: env.APPLE_SERVICE_ID,
  });

  const input = `${header}.${payload}`;
  const sig   = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    cryptoKey,
    new TextEncoder().encode(input)
  );

  return `${input}.${base64urlFromBuffer(sig)}`;
}

// Decode an Apple ID token (JWT) — we trust it since we got it directly
// from Apple's token endpoint over TLS.
function decodeIdToken(token) {
  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('Invalid ID token');
  return JSON.parse(base64urlDecode(parts[1]));
}

// ── Login redirect ─────────────────────────────────────────────────────────

export function buildAppleAuthUrl(env, state) {
  const params = new URLSearchParams({
    client_id:     env.APPLE_SERVICE_ID,
    redirect_uri:  `https://${env.HOSTNAME}/auth/callback`,
    response_type: 'code',
    response_mode: 'form_post',
    scope:         'name email',
    state,
  });
  return `https://appleid.apple.com/auth/authorize?${params}`;
}

// ── Token exchange ─────────────────────────────────────────────────────────

export async function exchangeCode(code, env) {
  const clientSecret = await generateClientSecret(env);

  const body = new URLSearchParams({
    client_id:     env.APPLE_SERVICE_ID,
    client_secret: clientSecret,
    code,
    grant_type:    'authorization_code',
    redirect_uri:  `https://${env.HOSTNAME}/auth/callback`,
  });

  const res = await fetch('https://appleid.apple.com/auth/token', {
    method:  'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body:    body.toString(),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Apple token exchange failed: ${err}`);
  }

  return res.json();
}

// ── Upsert user in D1 ──────────────────────────────────────────────────────

export async function upsertUser(db, appleSub, email) {
  // Try to find existing user
  const existing = await db
    .prepare('SELECT id FROM users WHERE apple_sub = ?')
    .bind(appleSub)
    .first();

  if (existing) {
    // Update email if we now have it and didn't before
    if (email) {
      await db
        .prepare('UPDATE users SET email = ? WHERE id = ? AND email IS NULL')
        .bind(email, existing.id)
        .run();
    }
    return existing.id;
  }

  // New user
  const result = await db
    .prepare('INSERT INTO users (apple_sub, email) VALUES (?, ?)')
    .bind(appleSub, email || null)
    .run();

  return result.meta.last_row_id;
}

// ── Handle /auth/callback (POST from Apple) ────────────────────────────────

export async function handleCallback(request, env, createSession, setSessionCookie) {
  if (request.method !== 'POST') {
    return new Response(null, { status: 302, headers: { Location: '/' } });
  }

  const formData = await request.formData();
  const code     = formData.get('code');
  const state    = formData.get('state');
  const userJson = formData.get('user'); // only present on first sign-in

  // Verify state matches cookie
  const cookieHeader = request.headers.get('Cookie') || '';
  const match        = cookieHeader.match(/kc_oauth_state=([^;]+)/);
  const savedState   = match ? match[1] : null;

  if (!state || state !== savedState) {
    return new Response('Invalid state', { status: 400 });
  }

  if (!code) {
    return new Response('Missing code', { status: 400 });
  }

  // Exchange code for tokens
  const tokens  = await exchangeCode(code, env);
  const idToken = decodeIdToken(tokens.id_token);
  const sub     = idToken.sub;

  // Apple sends email in id_token on first auth; also sometimes in `user` param
  let email = idToken.email || null;
  if (!email && userJson) {
    try {
      const userObj = JSON.parse(userJson);
      email = userObj.email || null;
    } catch {}
  }

  const userId      = await upsertUser(env.DB, sub, email);
  const sessionToken = await createSession(userId, env.SESSION_SECRET);

  const headers = new Headers();
  headers.set('Location', '/');
  headers.append('Set-Cookie', setSessionCookie(sessionToken));
  headers.append('Set-Cookie', 'kc_oauth_state=; HttpOnly; Secure; SameSite=None; Max-Age=0; Path=/');

  return new Response(null, { status: 302, headers });
}
