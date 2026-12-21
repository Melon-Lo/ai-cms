import { type NextRequest, NextResponse } from 'next/server';

import { type ImageOrientation, searchBrandImages } from '@/lib/images/search';

const ALLOWED_ORIENTATIONS = new Set<ImageOrientation>(['landscape', 'portrait', 'square']);

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const query = searchParams.get('q')?.trim() ?? '';
  const rawOrientation = searchParams.get('orientation') ?? 'landscape';
  const orientation: ImageOrientation = ALLOWED_ORIENTATIONS.has(rawOrientation as ImageOrientation)
    ? (rawOrientation as ImageOrientation)
    : 'landscape';

  const rawPerPage = Number(searchParams.get('perPage') ?? '6');
  const perPage = Number.isFinite(rawPerPage) ? rawPerPage : 6;

  if (!query) {
    return NextResponse.json({ error: '缺少搜尋關鍵字 q' }, { status: 400 });
  }

  const result = await searchBrandImages(query, orientation, perPage);
  return NextResponse.json(result);
}
