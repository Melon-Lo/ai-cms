import { connection, NextResponse } from 'next/server';

import { getCurrentUser } from '@/lib/auth/session';

export async function GET() {
  await connection();
  try {
    const user = await getCurrentUser();
    return NextResponse.json({ user });
  } catch (err) {
    console.error('[GET /api/auth/me] error:', err);
    return NextResponse.json({ error: '讀取登入狀態失敗' }, { status: 500 });
  }
}
