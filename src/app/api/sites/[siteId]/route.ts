import { type NextRequest, NextResponse } from 'next/server';

import { z } from 'zod';

import { getSiteById, upsertSiteDraft } from '@/lib/db/sites';
import { SiteSchema } from '@/lib/schemas';

const SaveDraftBodySchema = z.object({
  slug: z.string().min(1).max(80).optional(),
  draft: SiteSchema,
});

interface RouteContext {
  params: Promise<{ siteId: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { siteId } = await context.params;
  if (!siteId.trim()) {
    return NextResponse.json({ error: '缺少 siteId' }, { status: 400 });
  }

  try {
    const record = await getSiteById(siteId);
    if (!record) {
      return NextResponse.json({ error: '尚未建立此網站草稿' }, { status: 404 });
    }
    return NextResponse.json(record);
  } catch (err) {
    console.error('[GET /api/sites/[siteId]] error:', err);
    return NextResponse.json({ error: '讀取網站資料失敗' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const { siteId } = await context.params;
  if (!siteId.trim()) {
    return NextResponse.json({ error: '缺少 siteId' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: '無效的 JSON 請求內容' }, { status: 400 });
  }

  const parsed = SaveDraftBodySchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? '網站資料格式驗證失敗';
    return NextResponse.json(
      { error: firstIssue, details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const saved = await upsertSiteDraft({
      id: siteId,
      slug: parsed.data.slug,
      draft: parsed.data.draft,
    });
    return NextResponse.json({
      id: saved.id,
      slug: saved.slug,
      updatedAt: saved.updatedAt,
      hasPublished: saved.published !== null,
    });
  } catch (err) {
    console.error('[PUT /api/sites/[siteId]] error:', err);
    return NextResponse.json({ error: '儲存草稿失敗，請檢查資料庫連線。' }, { status: 500 });
  }
}
