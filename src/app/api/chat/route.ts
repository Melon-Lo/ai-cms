import { type NextRequest, NextResponse } from 'next/server';

import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createOpenAI } from '@ai-sdk/openai';
import { generateText, type LanguageModel, stepCountIs } from 'ai';
import { z } from 'zod';

import { buildSystemPrompt, type SiteContext, SiteContextSchema } from '@/lib/ai/system-prompt';
import { type AiToolAction, createCmsTools } from '@/lib/ai/tools';
import { getCurrentUser } from '@/lib/auth/session';
import { type AiQuotaSummary, getUserDailyQuota, recordUserAiUsage } from '@/lib/db/ai-usage';
import { searchBrandImages } from '@/lib/images/search';
import {
  createAddFaqCandidates,
  createAddServicesCandidates,
  createNextThemePreset,
  createReplaceBlockCandidates,
} from '@/lib/mock/preview-candidates';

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
  const notice = '（目前未設定 AI API Key，由本機 Demo 模式模擬 `/api/chat` Tool Calling）';

  if (/圖片|照片|找圖|換圖|image|photo/i.test(userText)) {
    const keyword = /辦公室|團隊|設計/.test(userText)
      ? 'minimalist design studio office'
      : /建築|空間|旅宿/.test(userText)
        ? 'minimalist architecture interior'
        : 'specialty coffee cafe interior';
    const result = await searchBrandImages(keyword, 'landscape', 4);
    return {
      text: `已透過圖片搜尋服務（來源：${result.source}）為你找到 ${result.images.length} 張素材，可直接點擊套用至目前選取區塊。${notice}`,
      toolActions: [
        {
          type: 'fetch_brand_images',
          payload: {
            blockId: context.selectedBlockId ?? context.pageOutline[0]?.id ?? 'hero_1',
            searchKeywords: keyword,
            orientation: 'landscape',
            images: result.images,
            source: result.source,
          },
        },
      ],
    };
  }

  if (/主題|配色|深綠|換色|風格/.test(userText) && !context.selectedBlock) {
    const next = createNextThemePreset(context.currentTheme);
    return {
      text: `已為你準備「${next.label}」全域主題預覽，請在畫布上方確認套用或取消。${notice}`,
      toolActions: [
        {
          type: 'update_theme_style',
          payload: {
            brandName: next.theme.brandName,
            palette: next.theme.palette,
            typography: next.theme.typography,
            radius: next.theme.radius,
            previewOnly: true,
          },
        },
      ],
    };
  }

  if (/faq|常見問題|問答/i.test(userText)) {
    const candidates = createAddFaqCandidates();
    return {
      text: `已準備 2 種「常見問題」候選版型，Hover 下方卡片可即時預覽比對。${notice}`,
      toolActions: [
        {
          type: 'propose_block_preview',
          payload: {
            action: 'add',
            insertAfterBlockId: context.selectedBlockId ?? undefined,
            label: '預覽中：新增常見問題區塊',
            candidates,
          },
        },
      ],
    };
  }

  if (/新增|服務|區塊/.test(userText)) {
    const candidates = createAddServicesCandidates();
    return {
      text: `已準備 3 種「核心服務」候選版型，滑鼠移過卡片就能在右側畫布預覽。${notice}`,
      toolActions: [
        {
          type: 'propose_block_preview',
          payload: {
            action: 'add',
            insertAfterBlockId: context.selectedBlockId ?? undefined,
            label: '預覽中：新增核心服務區塊',
            candidates,
          },
        },
      ],
    };
  }

  if (context.selectedBlock) {
    const candidates = createReplaceBlockCandidates(context.selectedBlock);
    return {
      text: `已針對「${context.selectedBlock.id}」產生 ${candidates.length} 種版型變體供即時預覽。${notice}`,
      toolActions: [
        {
          type: 'propose_block_preview',
          payload: {
            action: 'replace',
            targetBlockId: context.selectedBlock.id,
            label: `預覽中：切換 ${context.selectedBlock.type} 風格`,
            candidates,
          },
        },
      ],
    };
  }

  return {
    text: `已收到你的需求！若要啟用真實 LLM Tool Calling，請於 .env.local 設定 GOOGLE_GENERATIVE_AI_API_KEY 或 OPENAI_API_KEY。現在你也可以試著輸入「新增服務區塊」、「幫我找咖啡廳圖片」、「新增 FAQ」或「換主題配色」。${notice}`,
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

  if (currentQuota && (currentQuota.requestsRemaining <= 0 || currentQuota.tokensRemaining <= 0)) {
    return NextResponse.json(
      {
        error: '今日 AI 使用額度已用完，將於明日（台灣時間 00:00）重置。',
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
