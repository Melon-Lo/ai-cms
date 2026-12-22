import { connection, NextResponse } from 'next/server';

import { getCurrentUser } from '@/lib/auth/session';
import { getUserDailyQuota } from '@/lib/db/ai-usage';

export async function GET() {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: '請先登入' }, { status: 401 });
    }
    const quota = await getUserDailyQuota(user.id);
    return NextResponse.json({ quota });
  } catch (err) {
    console.error('[GET /api/ai/usage] error:', err);
    return NextResponse.json({ error: '讀取 AI 額度失敗' }, { status: 500 });
  }
}
