import { type NextRequest, NextResponse } from 'next/server';

import { z } from 'zod';

import { verifyPassword } from '@/lib/auth/password';
import { createSession, ensureAuthTables, setSessionCookie } from '@/lib/auth/session';
import { getPgPool } from '@/lib/db/pool';

const LoginBodySchema = z.object({
  email: z.string().trim().toLowerCase().email('請輸入有效的 Email 格式'),
  password: z.string().min(1, '請輸入密碼').max(128),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: '無效的 JSON 請求內容' }, { status: 400 });
  }

  const parsed = LoginBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? '登入資料格式錯誤' },
      { status: 400 },
    );
  }

  const { email, password } = parsed.data;

  try {
    await ensureAuthTables();
    const pool = getPgPool();

    const res = await pool.query<{
      id: string;
      email: string;
      name: string;
      password_hash: string;
    }>(`SELECT id, email, name, password_hash FROM users WHERE email = $1 LIMIT 1`, [email]);

    const user = res.rows[0];
    if (!user) {
      return NextResponse.json({ error: 'Email 或密碼錯誤' }, { status: 401 });
    }

    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      return NextResponse.json({ error: 'Email 或密碼錯誤' }, { status: 401 });
    }

    const { token, expiresAt } = await createSession(user.id);
    await setSessionCookie(token, expiresAt);

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    });
  } catch (err) {
    console.error('[POST /api/auth/login] error:', err);
    return NextResponse.json({ error: '登入失敗，請檢查資料庫連線後再試。' }, { status: 500 });
  }
}
