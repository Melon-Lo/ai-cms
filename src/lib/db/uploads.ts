import { randomUUID } from 'node:crypto';

import { getPgPool } from './pool';

export interface UploadedImageRecord {
  id: string;
  mimeType: string;
  data: Buffer;
  sizeBytes: number;
}

let tableInitialized = false;

/**
 * 冪等建立 uploaded_images 資料表（首次存取時執行一次）。
 */
export async function ensureUploadsTable(): Promise<void> {
  if (tableInitialized) return;
  const pool = getPgPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS uploaded_images (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      data BYTEA NOT NULL,
      size_bytes INTEGER NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await pool.query(
    `CREATE INDEX IF NOT EXISTS idx_uploaded_images_owner_id ON uploaded_images (owner_id);`,
  );
  tableInitialized = true;
}

/**
 * 將使用者上傳的圖片二進位資料存入 PostgreSQL，並回傳可公開存取的站內路徑。
 */
export async function saveUploadedImage(params: {
  ownerId: string;
  mimeType: string;
  data: Buffer;
}): Promise<{ id: string; url: string }> {
  await ensureUploadsTable();
  const pool = getPgPool();
  const id = randomUUID();
  const sizeBytes = params.data.byteLength;

  await pool.query(
    `INSERT INTO uploaded_images (id, owner_id, mime_type, data, size_bytes)
     VALUES ($1, $2, $3, $4, $5)`,
    [id, params.ownerId, params.mimeType, params.data, sizeBytes],
  );

  return {
    id,
    url: `/api/uploads/${id}`,
  };
}

/**
 * 依 ID 讀取已上傳圖片（公開網站渲染時使用）。
 */
export async function getUploadedImageById(id: string): Promise<UploadedImageRecord | null> {
  if (!/^[a-zA-Z0-9_-]+$/.test(id)) return null;
  await ensureUploadsTable();
  const pool = getPgPool();
  const res = await pool.query<{
    id: string;
    mime_type: string;
    data: Buffer;
    size_bytes: number;
  }>(
    `SELECT id, mime_type, data, size_bytes
     FROM uploaded_images
     WHERE id = $1
     LIMIT 1`,
    [id],
  );

  if (res.rows.length === 0) return null;
  const row = res.rows[0];
  return {
    id: row.id,
    mimeType: row.mime_type,
    data: row.data,
    sizeBytes: row.size_bytes,
  };
}
