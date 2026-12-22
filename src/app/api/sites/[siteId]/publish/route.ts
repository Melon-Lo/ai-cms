import { type NextRequest, NextResponse } from 'next/server';

import { z } from 'zod';

import { publishSite } from '@/lib/db/sites';
import { SiteSchema } from '@/lib/schemas';

const PublishBodySchema = z
  .object({
    slug: z.string().min(1).max(80).optional(),
    draft: SiteSchema.optional(),
  })
  .optional();

interface RouteContext {
  params: Promise<{ siteId: string }>;
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { siteId } = await context.params;
  if (!siteId.trim()) {
    return NextResponse.json({ error: '缺少 siteId' }, { status: 400 });
  }

  let body: unknown;
  try {
    const raw = await request.text();
    body = raw ? JSON.parse(raw) : undefined;
  } catch {
    return NextResponse.json({ error: '無效的 JSON 請求內容' }, { status: 400 });
  }

  const parsed = PublishBodySchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? '發布前資料驗證失敗';
    return NextResponse.json(
      { error: firstIssue, details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const published = await publishSite({
      id: siteId,
      slug: parsed.data?.slug,
      draft: parsed.data?.draft,
    });
    return NextResponse.json({
      id: published.id,
      slug: published.slug,
      publicUrl: `/sites/${published.slug}`,
      updatedAt: published.updatedAt,
    });
  } catch (err) {
    console.error('[POST /api/sites/[siteId]/publish] error:', err);
    const message = err instanceof Error ? err.message : '發布失敗，請稍後再試。';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
