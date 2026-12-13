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

// Created on first use so no manual schema migration is needed.
let profilesReady = false;
async function ensureProfiles(env) {
  if (profilesReady) return;
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS profiles (
       user_id      INTEGER PRIMARY KEY,
       display_name TEXT NOT NULL,
       updated_at   INTEGER NOT NULL DEFAULT (unixepoch()),
       FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
     )`
  ).run();
  profilesReady = true;
}

async function handleMe(request, env) {
  const userId = await requireAuth(request, env);
  if (!userId) return json({ error: 'Unauthorized' }, 401);

  await ensureProfiles(env);
  const user = await env.DB
    .prepare(
      `SELECT u.id, u.email, p.display_name AS name
         FROM users u LEFT JOIN profiles p ON p.user_id = u.id
        WHERE u.id = ?`
    )
    .bind(userId)
    .first();

  if (!user) return json({ error: 'User not found' }, 404);
  return json(user);
}

const NAME_MIN = 2;
const NAME_MAX = 24;

// Tidy a display name: collapse whitespace, drop control/invisible characters.
function cleanName(raw) {
  return String(raw ?? '')
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function handleProfile(request, env) {
  const userId = await requireAuth(request, env);
  if (!userId) return json({ error: 'Unauthorized' }, 401);
  if (request.method !== 'PUT' && request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  let body;
  try { body = await request.json(); } catch { return json({ error: 'Invalid request' }, 400); }

  const name = cleanName(body.name);
  if ([...name].length < NAME_MIN) return json({ error: `Name must be at least ${NAME_MIN} characters` }, 400);
  if ([...name].length > NAME_MAX) return json({ error: `Name must be ${NAME_MAX} characters or fewer` }, 400);

  await ensureProfiles(env);
  await env.DB
    .prepare(
      `INSERT INTO profiles (user_id, display_name) VALUES (?, ?)
       ON CONFLICT(user_id) DO UPDATE SET display_name = excluded.display_name, updated_at = unixepoch()`
    )
    .bind(userId, name)
    .run();
  return json({ ok: true, name });
}

const LEADERBOARD_SIZE = 50;

// Only members who chose a name appear; nobody is listed under an email or Apple ID.
async function handleLeaderboard(request, env) {
  const userId = await requireAuth(request, env);
  if (!userId) return json({ error: 'Unauthorized' }, 401);

  await ensureProfiles(env);
  const { results } = await env.DB
    .prepare(
      `SELECT p.user_id AS user_id, p.display_name AS name, COUNT(c.location_id) AS total
         FROM profiles p JOIN checkins c ON c.user_id = p.user_id
        GROUP BY p.user_id
        ORDER BY total DESC, MIN(c.created_at) ASC, p.user_id ASC`
    )
    .all();

  // Ties share a rank (1, 2, 2, 4 ...).
  let rank = 0;
  let prev = null;
  const ranked = results.map((r, i) => {
    if (r.total !== prev) { rank = i + 1; prev = r.total; }
    return { rank, name: r.name, total: r.total, me: String(r.user_id) === String(userId) };
  });

  const me = await env.DB
    .prepare('SELECT display_name AS name FROM profiles WHERE user_id = ?')
    .bind(userId)
    .first();

  return json({
    entries: ranked.slice(0, LEADERBOARD_SIZE),
    memberCount: ranked.length,
    me: me ? { name: me.name, rank: ranked.find(r => r.me)?.rank ?? null } : null,
  });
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

let suggestionsReady = false;
// Created on first use so no manual schema migration is needed.
async function ensureSuggestions(env) {
  if (suggestionsReady) return;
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

// Erase everything tied to the signed-in user, then sign them out.
async function handleAccountDelete(request, env) {
  const userId = await requireAuth(request, env);
  if (!userId) return json({ error: 'Unauthorized' }, 401);
  if (request.method !== 'DELETE') return json({ error: 'Method not allowed' }, 405);

  await ensureProfiles(env);
  await ensureSuggestions(env);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM suggestions WHERE user_id = ?').bind(userId),
    env.DB.prepare('DELETE FROM checkins WHERE user_id = ?').bind(userId),
    env.DB.prepare('DELETE FROM profiles WHERE user_id = ?').bind(userId),
    env.DB.prepare('DELETE FROM users WHERE id = ?').bind(userId),
  ]);

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Set-Cookie': clearSessionCookie() },
  });
}

const SUGGESTION_KINDS = ['name', 'location', 'address', 'closed', 'other'];
const SUGGESTIONS_PER_DAY = 10;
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

  await ensureSuggestions(env);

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
      if (path === '/api/account')   return await handleAccountDelete(request, env);
      if (path === '/api/profile')   return await handleProfile(request, env);
      if (path === '/api/leaderboard') return await handleLeaderboard(request, env);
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
