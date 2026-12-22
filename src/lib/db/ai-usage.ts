import { getPgPool } from './pool';

export interface AiQuotaSummary {
  date: string;
  requestsUsed: number;
  requestsLimit: number;
  requestsRemaining: number;
  tokensUsed: number;
  tokensLimit: number;
  tokensRemaining: number;
  inputTokens: number;
  outputTokens: number;
}

interface AiUsageRow {
  usage_date: string | Date;
  request_count: number;
  input_tokens: number;
  output_tokens: number;
  total_tokens: number;
}

let tableInitialized = false;

function getQuotaLimits(): { requestsLimit: number; tokensLimit: number } {
  const rawReq = Number(process.env.AI_DAILY_REQUEST_LIMIT);
  const rawTok = Number(process.env.AI_DAILY_TOKEN_LIMIT);

  return {
    requestsLimit: Number.isFinite(rawReq) && rawReq > 0 ? Math.floor(rawReq) : 50,
    tokensLimit: Number.isFinite(rawTok) && rawTok > 0 ? Math.floor(rawTok) : 100_000,
  };
}

/**
 * 取得台灣時區（Asia/Taipei）今天的日期字串（YYYY-MM-DD）。
 */
export function getTodayUsageDate(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Taipei',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function buildSummary(date: string, row?: AiUsageRow): AiQuotaSummary {
  const { requestsLimit, tokensLimit } = getQuotaLimits();
  const requestsUsed = row ? Number(row.request_count) : 0;
  const inputTokens = row ? Number(row.input_tokens) : 0;
  const outputTokens = row ? Number(row.output_tokens) : 0;
  const tokensUsed = row ? Number(row.total_tokens) : 0;

  return {
    date,
    requestsUsed,
    requestsLimit,
    requestsRemaining: Math.max(0, requestsLimit - requestsUsed),
    tokensUsed,
    tokensLimit,
    tokensRemaining: Math.max(0, tokensLimit - tokensUsed),
    inputTokens,
    outputTokens,
  };
}

/**
 * 冪等建立 ai_usage 資料表（首次查詢時執行一次）。
 */
export async function ensureAiUsageTable(): Promise<void> {
  if (tableInitialized) return;
  const pool = getPgPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS ai_usage (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      usage_date DATE NOT NULL,
      request_count INTEGER NOT NULL DEFAULT 0,
      input_tokens INTEGER NOT NULL DEFAULT 0,
      output_tokens INTEGER NOT NULL DEFAULT 0,
      total_tokens INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (user_id, usage_date)
    );
  `);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_ai_usage_date ON ai_usage (usage_date);`);
  tableInitialized = true;
}

export async function getUserDailyQuota(userId: string): Promise<AiQuotaSummary> {
  await ensureAiUsageTable();
  const pool = getPgPool();
  const date = getTodayUsageDate();

  const res = await pool.query<AiUsageRow>(
    `SELECT usage_date::text, request_count, input_tokens, output_tokens, total_tokens
     FROM ai_usage
     WHERE user_id = $1 AND usage_date = $2::date
     LIMIT 1`,
    [userId, date],
  );

  return buildSummary(date, res.rows[0]);
}

export async function recordUserAiUsage(params: {
  userId: string;
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
}): Promise<AiQuotaSummary> {
  await ensureAiUsageTable();
  const pool = getPgPool();
  const date = getTodayUsageDate();

  const input = Math.max(0, Math.round(params.inputTokens ?? 0));
  const output = Math.max(0, Math.round(params.outputTokens ?? 0));
  const total = Math.max(input + output, Math.round(params.totalTokens ?? 0));

  const res = await pool.query<AiUsageRow>(
    `INSERT INTO ai_usage (user_id, usage_date, request_count, input_tokens, output_tokens, total_tokens, updated_at)
     VALUES ($1, $2::date, 1, $3, $4, $5, NOW())
     ON CONFLICT (user_id, usage_date) DO UPDATE
       SET request_count = ai_usage.request_count + 1,
           input_tokens = ai_usage.input_tokens + EXCLUDED.input_tokens,
           output_tokens = ai_usage.output_tokens + EXCLUDED.output_tokens,
           total_tokens = ai_usage.total_tokens + EXCLUDED.total_tokens,
           updated_at = NOW()
     RETURNING usage_date::text, request_count, input_tokens, output_tokens, total_tokens`,
    [params.userId, date, input, output, total],
  );

  return buildSummary(date, res.rows[0]);
}
