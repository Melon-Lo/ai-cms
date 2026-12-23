import { type NextRequest, NextResponse } from 'next/server';

import { getCurrentUser } from '@/lib/auth/session';
import { saveUploadedImage } from '@/lib/db/uploads';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);
const MIME_ALIASES: Record<string, string> = {
  'image/jpg': 'image/jpeg',
  'image/pjpeg': 'image/jpeg',
};
const EXT_TO_MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
};
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

function resolveImageMimeType(file: File): string | null {
  const rawType = file.type.trim().toLowerCase();
  const normalized = MIME_ALIASES[rawType] ?? rawType;
  if (ALLOWED_MIME_TYPES.has(normalized)) return normalized;

  if (!normalized || normalized === 'application/octet-stream') {
    const ext = file.name.split('.').pop()?.trim().toLowerCase() ?? '';
    return EXT_TO_MIME[ext] ?? null;
  }

  return null;
}

export async function POST(request: NextRequest) {
  let user;
  try {
    user = await getCurrentUser();
  } catch (err) {
    console.error('[POST /api/uploads] auth error:', err);
    return NextResponse.json({ error: '驗證登入狀態失敗' }, { status: 500 });
  }

  if (!user) {
    return NextResponse.json({ error: '請先登入後再上傳圖片' }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: '無效的上傳格式，請選擇圖片檔案' }, { status: 400 });
  }

  const file = formData.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: '缺少圖片檔案' }, { status: 400 });
  }

  const mimeType = resolveImageMimeType(file);
  if (!mimeType) {
    return NextResponse.json(
      { error: '僅支援 JPG、PNG、WebP、GIF 或 AVIF 格式的圖片' },
      { status: 400 },
    );
  }

  if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: '圖片大小不可超過 10 MB' }, { status: 400 });
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const saved = await saveUploadedImage({
      ownerId: user.id,
      mimeType,
      data: buffer,
    });
    return NextResponse.json(saved, { status: 201 });
  } catch (err) {
    console.error('[POST /api/uploads] db error:', err);
    return NextResponse.json({ error: '圖片儲存失敗，請稍後再試' }, { status: 500 });
  }
}
