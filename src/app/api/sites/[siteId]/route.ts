import { type NextRequest, NextResponse } from 'next/server';

import { z } from 'zod';

import { getCurrentUser } from '@/lib/auth/session';
import { deleteSiteForOwner, getSiteById, upsertSiteDraft } from '@/lib/db/sites';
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
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: '請先登入' }, { status: 401 });
    }

    const record = await getSiteById(siteId);
    if (!record) {
      return NextResponse.json({ error: '尚未建立此網站草稿' }, { status: 404 });
    }
    if (record.ownerId !== user.id) {
      return NextResponse.json({ error: '無權限存取此網站' }, { status: 403 });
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

  let user;
  try {
    user = await getCurrentUser();
  } catch (err) {
    console.error('[PUT /api/sites/[siteId]] auth error:', err);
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

  const parsed = SaveDraftBodySchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? '網站資料格式驗證失敗';
    return NextResponse.json(
      { error: firstIssue, details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const existing = await getSiteById(siteId);
    if (existing && existing.ownerId !== user.id) {
      return NextResponse.json({ error: '無權限修改此網站' }, { status: 403 });
    }

    const saved = await upsertSiteDraft({
      id: siteId,
      slug: parsed.data.slug,
      ownerId: user.id,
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

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { siteId } = await context.params;
  if (!siteId.trim()) {
    return NextResponse.json({ error: '缺少 siteId' }, { status: 400 });
  }

  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: '請先登入' }, { status: 401 });
    }

    const deleted = await deleteSiteForOwner({ id: siteId, ownerId: user.id });
    if (!deleted) {
      return NextResponse.json({ error: '找不到此網站或無刪除權限' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[DELETE /api/sites/[siteId]] error:', err);
    return NextResponse.json({ error: '刪除網站失敗' }, { status: 500 });
  }
}
