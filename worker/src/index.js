import { buildAppleAuthUrl, handleCallback } from './apple-auth.js';
import {
  createSession,
  verifySession,
  getSessionCookie,
  setSessionCookie,
  clearSessionCookie,
} from './session.js';

// ── Auth middleware ────────────────────────────────────────────────────────────

async function requireAuth(request, env) {
  const token   = getSessionCookie(request);
  const payload = await verifySession(token, env.SESSION_SECRET);
  if (!payload) return null;
  return payload.sub; // user ID as string
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

// ── Route handlers ─────────────────────────────────────────────────────────────

function handleLogin(request, env) {
  const state = crypto.randomUUID();
  const url   = buildAppleAuthUrl(env, state);
  return new Response(null, {
    status: 302,
    headers: {
      Location:    url,
      'Set-Cookie': `kc_oauth_state=${state}; HttpOnly; Secure; SameSite=None; Max-Age=300; Path=/`,
    },
  });
}

function handleLogout() {
  return new Response(null, {
    status: 302,
    headers: {
      Location:    '/',
      'Set-Cookie': clearSessionCookie(),
    },
  });
}

async function handleMe(request, env) {
  const userId = await requireAuth(request, env);
  if (!userId) return json({ error: 'Unauthorized' }, 401);

  const user = await env.DB
    .prepare('SELECT id, email FROM users WHERE id = ?')
    .bind(userId)
    .first();

  if (!user) return json({ error: 'User not found' }, 404);
  return json(user);
}

async function handleCheckins(request, env) {
  const userId = await requireAuth(request, env);
  if (!userId) return json({ error: 'Unauthorized' }, 401);

  if (request.method === 'GET') {
    const rows = await env.DB
      .prepare('SELECT location_id FROM checkins WHERE user_id = ?')
      .bind(userId)
      .all();
    return json(rows.results.map(r => r.location_id));
  }

  return json({ error: 'Method not allowed' }, 405);
}

async function handleHistory(request, env) {
  const userId = await requireAuth(request, env);
  if (!userId) return json({ error: 'Unauthorized' }, 401);

  const rows = await env.DB
    .prepare('SELECT location_id, created_at FROM checkins WHERE user_id = ? ORDER BY created_at DESC, location_id')
    .bind(userId)
    .all();
  return json(rows.results);
}

async function handleCheckinToggle(request, env, locationId) {
  const userId = await requireAuth(request, env);
  if (!userId) return json({ error: 'Unauthorized' }, 401);

  const id = parseInt(locationId, 10);
  if (!id || id < 1 || id > 5000) return json({ error: 'Invalid location' }, 400);

  if (request.method === 'POST') {
    await env.DB
      .prepare('INSERT OR IGNORE INTO checkins (user_id, location_id) VALUES (?, ?)')
      .bind(userId, id)
      .run();
    return json({ ok: true });
  }

  if (request.method === 'DELETE') {
    await env.DB
      .prepare('DELETE FROM checkins WHERE user_id = ? AND location_id = ?')
      .bind(userId, id)
      .run();
    return json({ ok: true });
  }

  return json({ error: 'Method not allowed' }, 405);
}

const SUGGESTION_KINDS = ['name', 'location', 'address', 'closed', 'other'];
const SUGGESTIONS_PER_DAY = 10;
let suggestionsReady = false;

async function handleSuggestion(request, env) {
  const userId = await requireAuth(request, env);
  if (!userId) return json({ error: 'Unauthorized' }, 401);
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  let body;
  try { body = await request.json(); } catch { return json({ error: 'Invalid request' }, 400); }

  const locationId = parseInt(body.location_id, 10);
  const kind = String(body.kind || '');
  const message = String(body.message || '').trim().slice(0, 500);
  const locationName = String(body.location_name || '').trim().slice(0, 120);
  if (!locationId || locationId < 1 || locationId > 5000) return json({ error: 'Invalid location' }, 400);
  if (!SUGGESTION_KINDS.includes(kind)) return json({ error: 'Invalid type' }, 400);
  if (message.length < 3) return json({ error: 'Please describe the fix' }, 400);

  // Created on first use so no manual schema migration is needed.
  if (!suggestionsReady) {
    await env.DB.prepare(
      `CREATE TABLE IF NOT EXISTS suggestions (
         id INTEGER PRIMARY KEY AUTOINCREMENT,
         user_id INTEGER NOT NULL,
         location_id INTEGER NOT NULL,
         location_name TEXT,
         kind TEXT NOT NULL,
         message TEXT NOT NULL,
         created_at INTEGER NOT NULL DEFAULT (unixepoch()),
         status TEXT NOT NULL DEFAULT 'open'
       )`
    ).run();
    suggestionsReady = true;
  }

  const recent = await env.DB
    .prepare('SELECT COUNT(*) AS n FROM suggestions WHERE user_id = ? AND created_at > unixepoch() - 86400')
    .bind(userId)
    .first();
  if (recent.n >= SUGGESTIONS_PER_DAY) return json({ error: 'Daily suggestion limit reached' }, 429);

  await env.DB
    .prepare('INSERT INTO suggestions (user_id, location_id, location_name, kind, message) VALUES (?, ?, ?, ?, ?)')
    .bind(userId, locationId, locationName, kind, message)
    .run();
  return json({ ok: true });
}

// ── Main fetch handler ─────────────────────────────────────────────────────────

export default {
  async fetch(request, env) {
    const url  = new URL(request.url);
    const path = url.pathname;

    try {
      if (path === '/auth/login')    return handleLogin(request, env);
      if (path === '/auth/logout')   return handleLogout();
      if (path === '/auth/callback') {
        try {
          return await handleCallback(request, env, createSession, setSessionCookie);
        } catch (err) {
          console.error(err);
          return new Response(`Sign-in failed: ${err.message}`, { status: 500 });
        }
      }
      if (path === '/api/me')        return await handleMe(request, env);
      if (path === '/api/checkins')  return await handleCheckins(request, env);
      if (path === '/api/history')   return await handleHistory(request, env);
      if (path === '/api/suggestions') return await handleSuggestion(request, env);

      const checkinMatch = path.match(/^\/api\/checkins\/(\d+)$/);
      if (checkinMatch) return await handleCheckinToggle(request, env, checkinMatch[1]);

    } catch (err) {
      console.error(err);
      return json({ error: 'Internal server error' }, 500);
    }

    // Fall through to static assets
    return env.ASSETS.fetch(request);
  },
};
