export type ImageOrientation = 'landscape' | 'portrait' | 'square';

export interface BrandImageResult {
  id: string;
  url: string;
  alt: string;
  photographer?: string;
  source: 'unsplash' | 'pexels' | 'fallback';
}

export interface ImageSearchResponse {
  source: 'unsplash' | 'pexels' | 'fallback';
  query: string;
  orientation: ImageOrientation;
  images: BrandImageResult[];
}

const FALLBACK_CATALOG: Array<{ keywords: string[]; images: Omit<BrandImageResult, 'source'>[] }> =
  [
    {
      keywords: ['coffee', 'cafe', 'roastery', 'espresso', 'latte', '咖啡', '烘焙'],
      images: [
        {
          id: 'fb_coffee_1',
          url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=80',
          alt: '溫暖光線下的精品咖啡館吧檯與手沖器具',
          photographer: 'Unsplash Curated',
        },
        {
          id: 'fb_coffee_2',
          url: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1400&q=80',
          alt: '手沖咖啡細膩注入的瞬間',
          photographer: 'Unsplash Curated',
        },
        {
          id: 'fb_coffee_3',
          url: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1400&q=80',
          alt: '拉花拿鐵與木質桌面氛圍',
          photographer: 'Unsplash Curated',
        },
        {
          id: 'fb_coffee_4',
          url: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1400&q=80',
          alt: '現代極簡咖啡廳室內空間',
          photographer: 'Unsplash Curated',
        },
        {
          id: 'fb_coffee_5',
          url: 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&w=1400&q=80',
          alt: '新鮮烘焙咖啡豆近拍質感',
          photographer: 'Unsplash Curated',
        },
        {
          id: 'fb_coffee_6',
          url: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=1400&q=80',
          alt: '雙人對飲的精品咖啡桌景',
          photographer: 'Unsplash Curated',
        },
      ],
    },
    {
      keywords: [
        'office',
        'studio',
        'design',
        'team',
        'workspace',
        '設計',
        '辦公室',
        '團隊',
        '工作室',
      ],
      images: [
        {
          id: 'fb_studio_1',
          url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80',
          alt: '明亮極簡的現代設計工作室空間',
          photographer: 'Unsplash Curated',
        },
        {
          id: 'fb_studio_2',
          url: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1400&q=80',
          alt: '通透明亮的會議與協作空間',
          photographer: 'Unsplash Curated',
        },
        {
          id: 'fb_studio_3',
          url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1400&q=80',
          alt: '團隊圍坐討論品牌企劃',
          photographer: 'Unsplash Curated',
        },
        {
          id: 'fb_studio_4',
          url: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1400&q=80',
          alt: '簡潔俐落的創意工作桌面',
          photographer: 'Unsplash Curated',
        },
      ],
    },
    {
      keywords: ['architecture', 'interior', 'minimal', 'hotel', '建築', '空間', '極簡', '旅宿'],
      images: [
        {
          id: 'fb_arch_1',
          url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80',
          alt: '現代感建築外觀與自然光影',
          photographer: 'Unsplash Curated',
        },
        {
          id: 'fb_arch_2',
          url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=80',
          alt: '溫潤木質與留白的室內設計',
          photographer: 'Unsplash Curated',
        },
        {
          id: 'fb_arch_3',
          url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80',
          alt: '開放式質感起居空間',
          photographer: 'Unsplash Curated',
        },
        {
          id: 'fb_arch_4',
          url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1400&q=80',
          alt: '日系簡約居家角落',
          photographer: 'Unsplash Curated',
        },
      ],
    },
  ];

function getFallbackImages(query: string, perPage: number): BrandImageResult[] {
  const lower = query.toLowerCase();
  const matched =
    FALLBACK_CATALOG.find((group) => group.keywords.some((kw) => lower.includes(kw))) ??
    FALLBACK_CATALOG[0];

  return matched.images.slice(0, perPage).map((img) => ({
    ...img,
    source: 'fallback' as const,
  }));
}

async function searchUnsplash(
  query: string,
  orientation: ImageOrientation,
  perPage: number,
  accessKey: string,
): Promise<BrandImageResult[] | null> {
  const params = new URLSearchParams({
    query,
    orientation: orientation === 'square' ? 'squarish' : orientation,
    per_page: String(perPage),
    content_filter: 'high',
  });

  const res = await fetch(`https://api.unsplash.com/search/photos?${params.toString()}`, {
    headers: {
      Authorization: `Client-ID ${accessKey}`,
      'Accept-Version': 'v1',
    },
    next: { revalidate: 300 },
  });

  if (!res.ok) return null;

  const data = (await res.json()) as {
    results?: Array<{
      id: string;
      alt_description: string | null;
      description: string | null;
      urls: { regular: string };
      user?: { name?: string };
    }>;
  };

  if (!data.results || data.results.length === 0) return null;

  return data.results.map((item) => ({
    id: item.id,
    url: item.urls.regular,
    alt: item.alt_description ?? item.description ?? query,
    photographer: item.user?.name,
    source: 'unsplash' as const,
  }));
}

async function searchPexels(
  query: string,
  orientation: ImageOrientation,
  perPage: number,
  apiKey: string,
): Promise<BrandImageResult[] | null> {
  const params = new URLSearchParams({
    query,
    orientation,
    per_page: String(perPage),
  });

  const res = await fetch(`https://api.pexels.com/v1/search?${params.toString()}`, {
    headers: {
      Authorization: apiKey,
    },
    next: { revalidate: 300 },
  });

  if (!res.ok) return null;

  const data = (await res.json()) as {
    photos?: Array<{
      id: number;
      alt?: string;
      photographer?: string;
      src: { large2x?: string; large: string };
    }>;
  };

  if (!data.photos || data.photos.length === 0) return null;

  return data.photos.map((photo) => ({
    id: String(photo.id),
    url: photo.src.large2x ?? photo.src.large,
    alt: photo.alt ?? query,
    photographer: photo.photographer,
    source: 'pexels' as const,
  }));
}

/**
 * 搜尋品牌用圖：依序嘗試 Unsplash API → Pexels API → 內建精選 Fallback 佔位圖。
 */
export async function searchBrandImages(
  query: string,
  orientation: ImageOrientation = 'landscape',
  perPage = 6,
): Promise<ImageSearchResponse> {
  const safeQuery = query.trim() || 'specialty coffee minimalist interior';
  const safePerPage = Math.min(Math.max(perPage, 1), 12);

  try {
    const unsplashKey = process.env.UNSPLASH_ACCESS_KEY?.trim();
    if (unsplashKey) {
      const results = await searchUnsplash(safeQuery, orientation, safePerPage, unsplashKey);
      if (results && results.length > 0) {
        return { source: 'unsplash', query: safeQuery, orientation, images: results };
      }
    }

    const pexelsKey = process.env.PEXELS_API_KEY?.trim();
    if (pexelsKey) {
      const results = await searchPexels(safeQuery, orientation, safePerPage, pexelsKey);
      if (results && results.length > 0) {
        return { source: 'pexels', query: safeQuery, orientation, images: results };
      }
    }
  } catch (err) {
    console.warn('[searchBrandImages] external image API failed, using fallback:', err);
  }

  return {
    source: 'fallback',
    query: safeQuery,
    orientation,
    images: getFallbackImages(safeQuery, safePerPage),
  };
}
