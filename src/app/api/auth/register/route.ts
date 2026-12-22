import { type NextRequest, NextResponse } from 'next/server';

import { randomUUID } from 'node:crypto';
import { z } from 'zod';

import { hashPassword } from '@/lib/auth/password';
import { createSession, ensureAuthTables, setSessionCookie } from '@/lib/auth/session';
import { getPgPool } from '@/lib/db/pool';

const RegisterBodySchema = z.object({
  email: z.string().trim().toLowerCase().email('請輸入有效的 Email 格式'),
  password: z.string().min(6, '密碼至少需要 6 個字元').max(128, '密碼長度過長'),
  name: z.string().trim().min(1, '請輸入顯示名稱').max(60, '顯示名稱過長').optional(),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: '無效的 JSON 請求內容' }, { status: 400 });
  }

  const parsed = RegisterBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? '註冊資料格式錯誤' },
      { status: 400 },
    );
  }

  const { email, password } = parsed.data;
  const displayName = parsed.data.name || email.split('@')[0] || '會員';

  try {
    await ensureAuthTables();
    const pool = getPgPool();

    const existing = await pool.query<{ id: string }>(
      `SELECT id FROM users WHERE email = $1 LIMIT 1`,
      [email],
    );
    if (existing.rows.length > 0) {
      return NextResponse.json({ error: '此 Email 已經註冊過了' }, { status: 409 });
    }

    const userId = randomUUID();
    const passwordHash = await hashPassword(password);

    await pool.query(
      `INSERT INTO users (id, email, name, password_hash)
       VALUES ($1, $2, $3, $4)`,
      [userId, email, displayName, passwordHash],
    );

    const { token, expiresAt } = await createSession(userId);
    await setSessionCookie(token, expiresAt);

    return NextResponse.json(
      {
        user: {
          id: userId,
          email,
          name: displayName,
        },
      },
      { status: 201 },
    );
  } catch (err) {
    console.error('[POST /api/auth/register] error:', err);
    return NextResponse.json({ error: '註冊失敗，請檢查資料庫連線後再試。' }, { status: 500 });
  }
}
