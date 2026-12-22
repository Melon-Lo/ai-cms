import { cookies } from 'next/headers';

import { createHash, randomBytes } from 'node:crypto';

import { getPgPool } from '@/lib/db/pool';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

interface SessionUserRow {
  id: string;
  email: string;
  name: string;
}

export const SESSION_COOKIE_NAME = 'ai_cms_session';
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 天

let authTablesInitialized = false;

function hashSessionToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/**
 * 冪等建立 users 與 sessions 資料表（首次存取時執行一次）。
 */
export async function ensureAuthTables(): Promise<void> {
  if (authTablesInitialized) return;
  const pool = getPgPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions (user_id);`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions (expires_at);`);
  authTablesInitialized = true;
}

/**
 * 在資料庫建立新的 Session，並回傳未雜湊的 token（僅用於寫入 HttpOnly Cookie）。
 */
export async function createSession(userId: string): Promise<{ token: string; expiresAt: Date }> {
  await ensureAuthTables();
  const pool = getPgPool();
  const token = randomBytes(32).toString('base64url');
  const sessionId = hashSessionToken(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await pool.query(
    `INSERT INTO sessions (id, user_id, expires_at)
     VALUES ($1, $2, $3)`,
    [sessionId, userId, expiresAt.toISOString()],
  );

  return { token, expiresAt };
}

export async function deleteSessionByToken(token: string): Promise<void> {
  await ensureAuthTables();
  const pool = getPgPool();
  const sessionId = hashSessionToken(token);
  await pool.query(`DELETE FROM sessions WHERE id = $1`, [sessionId]);
}

export async function setSessionCookie(token: string, expiresAt: Date): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

/**
 * 讀取目前請求 Cookie 中的 Session 並查詢對應會員。
 * 未登入或 Session 已過期時回傳 null。
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  await ensureAuthTables();
  const pool = getPgPool();
  const sessionId = hashSessionToken(token);

  const res = await pool.query<SessionUserRow>(
    `SELECT u.id, u.email, u.name
     FROM sessions s
     INNER JOIN users u ON u.id = s.user_id
     WHERE s.id = $1 AND s.expires_at > NOW()
     LIMIT 1`,
    [sessionId],
  );

  if (res.rows.length === 0) {
    return null;
  }

  return res.rows[0];
}
