import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

import { clearSessionCookie, deleteSessionByToken, SESSION_COOKIE_NAME } from '@/lib/auth/session';

export async function POST() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (token) {
      await deleteSessionByToken(token);
    }
    await clearSessionCookie();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[POST /api/auth/logout] error:', err);
    await clearSessionCookie();
    return NextResponse.json({ ok: true });
  }
}
