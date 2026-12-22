import { type NextRequest, NextResponse } from 'next/server';

import { getUploadedImageById } from '@/lib/db/uploads';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  if (!id.trim()) {
    return NextResponse.json({ error: '缺少圖片 ID' }, { status: 400 });
  }

  try {
    const image = await getUploadedImageById(id);
    if (!image) {
      return NextResponse.json({ error: '找不到圖片' }, { status: 404 });
    }

    return new NextResponse(new Uint8Array(image.data), {
      status: 200,
      headers: {
        'Content-Type': image.mimeType,
        'Content-Length': String(image.sizeBytes),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (err) {
    console.error('[GET /api/uploads/[id]] error:', err);
    return NextResponse.json({ error: '讀取圖片失敗' }, { status: 500 });
  }
}
