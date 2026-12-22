import { randomBytes } from 'node:crypto';

import { SAMPLE_SITE } from '@/lib/mock/sample-site';
import { type Site, SiteSchema } from '@/lib/schemas';

import { getPgPool } from './pool';

export interface SiteRecord {
  id: string;
  slug: string;
  ownerId: string;
  draft: Site;
  published: Site | null;
  updatedAt: string;
}

export interface SiteSummary {
  id: string;
  slug: string;
  brandName: string;
  hasPublished: boolean;
  updatedAt: string;
}

interface SiteRow {
  id: string;
  slug: string;
  owner_id: string;
  draft_json: unknown;
  published_json: unknown | null;
  updated_at: Date | string;
}

const DEFAULT_OWNER_ID = 'demo-owner';

let tableInitialized = false;

function mapRow(row: SiteRow): SiteRecord {
  const draft = SiteSchema.parse(row.draft_json);
  const published = row.published_json ? SiteSchema.parse(row.published_json) : null;
  const updatedAt =
    row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at);

  return {
    id: row.id,
    slug: row.slug,
    ownerId: row.owner_id,
    draft,
    published,
    updatedAt,
  };
}

/**
 * 將任意字串轉為安全的 URL slug。
 */
export function normalizeSlug(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'demo-site';
}

/**
 * 冪等建立 sites 資料表（首次查詢時執行一次）。
 */
export async function ensureSitesTable(): Promise<void> {
  if (tableInitialized) return;
  const pool = getPgPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS sites (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      owner_id TEXT NOT NULL DEFAULT 'demo-owner',
      draft_json JSONB NOT NULL,
      published_json JSONB,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_sites_slug ON sites (slug);`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_sites_owner_id ON sites (owner_id);`);
  tableInitialized = true;
}

/**
 * 列出指定會員擁有的所有網站（依最近更新時間排序）。
 */
export async function listSitesByOwner(ownerId: string): Promise<SiteSummary[]> {
  await ensureSitesTable();
  const pool = getPgPool();
  const res = await pool.query<{
    id: string;
    slug: string;
    brand_name: string | null;
    has_published: boolean;
    updated_at: Date | string;
  }>(
    `SELECT id,
            slug,
            draft_json->'theme'->>'brandName' AS brand_name,
            (published_json IS NOT NULL) AS has_published,
            updated_at
     FROM sites
     WHERE owner_id = $1
     ORDER BY updated_at DESC`,
    [ownerId],
  );

  return res.rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    brandName: row.brand_name?.trim() || row.slug,
    hasPublished: Boolean(row.has_published),
    updatedAt:
      row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at),
  }));
}

/**
 * 為會員建立新網站（以範例模板初始化草稿，並自動避免 id/slug 衝突）。
 */
export async function createSiteForOwner(params: {
  ownerId: string;
  title: string;
  slug?: string;
}): Promise<SiteRecord> {
  await ensureSitesTable();
  const pool = getPgPool();

  const baseSlug = normalizeSlug(params.slug?.trim() || params.title);
  const suffix = randomBytes(3).toString('hex');
  const id = `${baseSlug}-${suffix}`;

  // 先嘗試使用者想要的 slug，若已被占用則加上隨機後綴
  const slugCheck = await pool.query<{ exists: number }>(
    `SELECT 1 AS exists FROM sites WHERE slug = $1 LIMIT 1`,
    [baseSlug],
  );
  const finalSlug = slugCheck.rows.length > 0 ? `${baseSlug}-${suffix}` : baseSlug;

  const initialDraft: Site = {
    ...structuredClone(SAMPLE_SITE),
    theme: {
      ...structuredClone(SAMPLE_SITE.theme),
      brandName: params.title.trim() || '我的新網站',
    },
  };
  const validatedDraft = SiteSchema.parse(initialDraft);

  const res = await pool.query<SiteRow>(
    `INSERT INTO sites (id, slug, owner_id, draft_json, updated_at)
     VALUES ($1, $2, $3, $4::jsonb, NOW())
     RETURNING id, slug, owner_id, draft_json, published_json, updated_at`,
    [id, finalSlug, params.ownerId, JSON.stringify(validatedDraft)],
  );

  return mapRow(res.rows[0]);
}

/**
 * 刪除指定會員擁有的網站。若不存在或不屬於該會員則回傳 false。
 */
export async function deleteSiteForOwner(params: {
  id: string;
  ownerId: string;
}): Promise<boolean> {
  await ensureSitesTable();
  const pool = getPgPool();
  const res = await pool.query(`DELETE FROM sites WHERE id = $1 AND owner_id = $2`, [
    params.id,
    params.ownerId,
  ]);
  return (res.rowCount ?? 0) > 0;
}

export async function getSiteById(id: string): Promise<SiteRecord | null> {
  await ensureSitesTable();
  const pool = getPgPool();
  const res = await pool.query<SiteRow>(
    `SELECT id, slug, owner_id, draft_json, published_json, updated_at
     FROM sites
     WHERE id = $1
     LIMIT 1`,
    [id],
  );
  if (res.rows.length === 0) return null;
  return mapRow(res.rows[0]);
}

export async function getPublishedSiteBySlug(slug: string): Promise<SiteRecord | null> {
  await ensureSitesTable();
  const pool = getPgPool();
  const res = await pool.query<SiteRow>(
    `SELECT id, slug, owner_id, draft_json, published_json, updated_at
     FROM sites
     WHERE slug = $1 AND published_json IS NOT NULL
     LIMIT 1`,
    [slug],
  );
  if (res.rows.length === 0) return null;
  return mapRow(res.rows[0]);
}

export async function upsertSiteDraft(params: {
  id: string;
  slug?: string;
  ownerId?: string;
  draft: Site;
}): Promise<SiteRecord> {
  await ensureSitesTable();
  const validatedDraft = SiteSchema.parse(params.draft);
  const safeSlug = normalizeSlug(params.slug ?? params.id);
  const ownerId = params.ownerId ?? DEFAULT_OWNER_ID;
  const pool = getPgPool();

  const res = await pool.query<SiteRow>(
    `INSERT INTO sites (id, slug, owner_id, draft_json, updated_at)
     VALUES ($1, $2, $3, $4::jsonb, NOW())
     ON CONFLICT (id) DO UPDATE
       SET slug = EXCLUDED.slug,
           draft_json = EXCLUDED.draft_json,
           updated_at = NOW()
     RETURNING id, slug, owner_id, draft_json, published_json, updated_at`,
    [params.id, safeSlug, ownerId, JSON.stringify(validatedDraft)],
  );

  return mapRow(res.rows[0]);
}

export async function publishSite(params: {
  id: string;
  slug?: string;
  ownerId?: string;
  draft?: Site;
}): Promise<SiteRecord> {
  await ensureSitesTable();
  const pool = getPgPool();

  if (params.draft) {
    const validatedDraft = SiteSchema.parse(params.draft);
    const safeSlug = normalizeSlug(params.slug ?? params.id);
    const ownerId = params.ownerId ?? DEFAULT_OWNER_ID;
    const res = await pool.query<SiteRow>(
      `INSERT INTO sites (id, slug, owner_id, draft_json, published_json, updated_at)
       VALUES ($1, $2, $3, $4::jsonb, $4::jsonb, NOW())
       ON CONFLICT (id) DO UPDATE
         SET slug = EXCLUDED.slug,
             draft_json = EXCLUDED.draft_json,
             published_json = EXCLUDED.published_json,
             updated_at = NOW()
       RETURNING id, slug, owner_id, draft_json, published_json, updated_at`,
      [params.id, safeSlug, ownerId, JSON.stringify(validatedDraft)],
    );
    return mapRow(res.rows[0]);
  }

  const existing = await getSiteById(params.id);
  if (!existing) {
    throw new Error('找不到指定的網站草稿，請先儲存草稿後再發布。');
  }

  const validatedDraft = SiteSchema.parse(existing.draft);
  const res = await pool.query<SiteRow>(
    `UPDATE sites
     SET published_json = $2::jsonb,
         updated_at = NOW()
     WHERE id = $1
     RETURNING id, slug, owner_id, draft_json, published_json, updated_at`,
    [params.id, JSON.stringify(validatedDraft)],
  );
  return mapRow(res.rows[0]);
}
