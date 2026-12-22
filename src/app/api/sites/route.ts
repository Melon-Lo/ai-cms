import { connection, type NextRequest, NextResponse } from 'next/server';

import { z } from 'zod';

import { getCurrentUser } from '@/lib/auth/session';
import { createSiteForOwner, listSitesByOwner } from '@/lib/db/sites';

const CreateSiteBodySchema = z.object({
  title: z.string().trim().min(1, '請輸入網站名稱').max(80, '網站名稱過長'),
  slug: z.string().trim().max(80, '網址代稱過長').optional(),
});

export async function GET() {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: '請先登入' }, { status: 401 });
    }
    const sites = await listSitesByOwner(user.id);
    return NextResponse.json({ sites });
  } catch (err) {
    console.error('[GET /api/sites] error:', err);
    return NextResponse.json({ error: '讀取網站列表失敗' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  let user;
  try {
    user = await getCurrentUser();
  } catch (err) {
    console.error('[POST /api/sites] auth error:', err);
    return NextResponse.json({ error: '驗證登入狀態失敗' }, { status: 500 });
  }

  if (!user) {
    return NextResponse.json({ error: '請先登入' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: '無效的 JSON 請求內容' }, { status: 400 });
  }

  const parsed = CreateSiteBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? '建立網站資料格式錯誤' },
      { status: 400 },
    );
  }

  try {
    const created = await createSiteForOwner({
      ownerId: user.id,
      title: parsed.data.title,
      slug: parsed.data.slug,
    });
    return NextResponse.json(
      {
        site: {
          id: created.id,
          slug: created.slug,
          brandName: created.draft.theme.brandName,
          hasPublished: created.published !== null,
          updatedAt: created.updatedAt,
        },
      },
      { status: 201 },
    );
  } catch (err) {
    console.error('[POST /api/sites] error:', err);
    return NextResponse.json({ error: '建立網站失敗，請稍後再試。' }, { status: 500 });
  }
}
