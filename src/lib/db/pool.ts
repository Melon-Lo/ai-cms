import { Pool } from 'pg';

declare global {
  var __aiCmsPgPool: Pool | undefined;
}

/**
 * 取得全域共用的 PostgreSQL Pool（開發環境透過 globalThis 避免 HMR 重複建立連線池）。
 */
export function getPgPool(): Pool {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error('缺少 DATABASE_URL 環境變數，請於 .env 設定 PostgreSQL 連線字串。');
  }

  if (!globalThis.__aiCmsPgPool) {
    globalThis.__aiCmsPgPool = new Pool({
      connectionString,
      ssl: connectionString.includes('localhost')
        ? false
        : {
            rejectUnauthorized: false,
          },
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    });
  }

  return globalThis.__aiCmsPgPool;
}
