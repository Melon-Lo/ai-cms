import { type NextRequest, NextResponse } from 'next/server';

import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createOpenAI } from '@ai-sdk/openai';
import { generateText, type LanguageModel, stepCountIs } from 'ai';
import { z } from 'zod';

import { buildSystemPrompt, type SiteContext, SiteContextSchema } from '@/lib/ai/system-prompt';
import { type AiToolAction, createCmsTools } from '@/lib/ai/tools';
import { getCurrentUser } from '@/lib/auth/session';
import { type AiQuotaSummary, getUserDailyQuota, recordUserAiUsage } from '@/lib/db/ai-usage';
import { createNextThemePreset } from '@/lib/mock/preview-candidates';

const ChatRequestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().min(1).max(4000),
      }),
    )
    .min(1)
    .max(30),
  context: SiteContextSchema,
});

// 簡易記憶體 Rate Limit（MVP 單機用；正式環境可換成 Upstash Redis）
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const ipBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const bucket = ipBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    ipBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (bucket.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }
  bucket.count += 1;
  return true;
}

function resolveModel(): { model: LanguageModel; provider: 'google' | 'openai' } | null {
  const forcedProvider = process.env.AI_PROVIDER?.trim().toLowerCase();
  const customModel = process.env.AI_MODEL?.trim();
  const googleKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();

  if (forcedProvider === 'openai' && openaiKey) {
    const openai = createOpenAI({ apiKey: openaiKey });
    return { model: openai(customModel || 'gpt-4o-mini'), provider: 'openai' };
  }

  if (forcedProvider === 'google' && googleKey) {
    const google = createGoogleGenerativeAI({ apiKey: googleKey });
    return { model: google(customModel || 'gemini-3.5-flash-lite'), provider: 'google' };
  }

  if (googleKey) {
    const google = createGoogleGenerativeAI({ apiKey: googleKey });
    return { model: google(customModel || 'gemini-3.5-flash-lite'), provider: 'google' };
  }

  if (openaiKey) {
    const openai = createOpenAI({ apiKey: openaiKey });
    return { model: openai(customModel || 'gpt-4o-mini'), provider: 'openai' };
  }

  return null;
}

async function buildDemoFallbackResponse(
  userText: string,
  context: SiteContext,
): Promise<{ text: string; toolActions: AiToolAction[] }> {
  const notice = '（目前未設定 AI API Key，由本機 Demo 模式模擬）';

  if (/主題|配色|顏色|字體|圓角|深綠|換色|風格|極簡|咖啡|暖|冷|暗|亮|奢華/.test(userText)) {
    const next = createNextThemePreset(context.currentTheme);
    return {
      text: `已為你準備「${next.label}」樣式預覽，請在畫布上方打勾保留或打叉放棄。${notice}`,
      toolActions: [
        {
          type: 'update_theme_style',
          payload: {
            palette: next.theme.palette,
            typography: next.theme.typography,
            radius: next.theme.radius,
            clearColorOverrides: false,
            previewOnly: true,
          },
        },
      ],
    };
  }

  return {
    text: `你可以直接請我調整全站配色／字體／圓角、修改任一區塊文案或版型、新增／刪除／排序區塊，或搜尋圖片。所有變更都會先在聊天室提供「原本的」與「修改過後的」選項讓你預覽並打勾確認。${notice}`,
    toolActions: [],
  };
}

export async function POST(request: NextRequest) {
  const clientIp =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    request.headers.get('x-real-ip') ??
    'local';

  if (!checkRateLimit(clientIp)) {
    return NextResponse.json({ error: '請求過於頻繁，請稍後再試。' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: '無效的 JSON 請求內容。' }, { status: 400 });
  }

  const parsed = ChatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: '請求格式驗證失敗', details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { messages, context } = parsed.data;
  const user = await getCurrentUser().catch(() => null);
  let currentQuota: AiQuotaSummary | null = null;

  if (user) {
    try {
      currentQuota = await getUserDailyQuota(user.id);
    } catch (err) {
      console.error('[/api/chat] load quota error:', err);
    }
  }

  const resolved = resolveModel();

  if (!resolved) {
    const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user')?.content ?? '';
    const fallback = await buildDemoFallbackResponse(lastUserMessage, context);
    return NextResponse.json({
      mode: 'demo',
      provider: null,
      text: fallback.text,
      toolActions: fallback.toolActions,
      quota: currentQuota,
    });
  }

  if (currentQuota && currentQuota.tokensRemaining <= 0) {
    return NextResponse.json(
      {
        error: '今日 AI Token 額度已用完，將於明日（台灣時間 00:00）重置。',
        quota: currentQuota,
      },
      { status: 429 },
    );
  }

  try {
    const toolActions: AiToolAction[] = [];
    const tools = createCmsTools((action) => {
      toolActions.push(action);
    });

    const result = await generateText({
      model: resolved.model,
      system: buildSystemPrompt(context),
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
      tools,
      stopWhen: stepCountIs(3),
      maxOutputTokens: 4096,
    });

    let updatedQuota = currentQuota;
    if (user) {
      try {
        const usage = result.totalUsage ?? result.usage;
        updatedQuota = await recordUserAiUsage({
          userId: user.id,
          inputTokens: usage?.inputTokens,
          outputTokens: usage?.outputTokens,
          totalTokens: usage?.totalTokens,
        });
      } catch (err) {
        console.error('[/api/chat] record usage error:', err);
      }
    }

    return NextResponse.json({
      mode: 'live',
      provider: resolved.provider,
      text: result.text || '已完成操作，請確認右側畫布變化。',
      toolActions,
      quota: updatedQuota,
    });
  } catch (err) {
    console.error('[/api/chat] AI execution error:', err);
    return NextResponse.json(
      { error: 'AI 服務暫時無法回應，請確認 API Key 或稍後再試。' },
      { status: 500 },
    );
  }
}
