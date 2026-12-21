import { type Site, SiteSchema, type Theme } from '@/lib/schemas';

export const SAMPLE_THEME_PRESETS: Array<{
  id: string;
  label: string;
  theme: Theme;
}> = [
  {
    id: 'roastery-warm',
    label: '暖木烘焙風',
    theme: {
      brandName: '山嵐咖啡烘焙所',
      palette: {
        primary: '#2C241D',
        accent: '#B86B35',
        background: '#FAF7F2',
        surface: '#F1EAE0',
        text: '#1F1914',
        mutedText: '#6E6257',
      },
      typography: 'elegant-serif',
      radius: 'md',
    },
  },
  {
    id: 'kyoto-forest',
    label: '京都深綠風',
    theme: {
      brandName: '山嵐咖啡烘焙所',
      palette: {
        primary: '#1B3A2F',
        accent: '#C28E5C',
        background: '#F6F7F4',
        surface: '#E8EDE6',
        text: '#15211C',
        mutedText: '#55665F',
      },
      typography: 'modern-sans',
      radius: 'sm',
    },
  },
  {
    id: 'editorial-dark',
    label: '暗夜極簡風',
    theme: {
      brandName: '山嵐咖啡烘焙所',
      palette: {
        primary: '#18181B',
        accent: '#E07A5F',
        background: '#0F0F12',
        surface: '#1A1A20',
        text: '#F4F4F5',
        mutedText: '#A1A1AA',
      },
      typography: 'bold-editorial',
      radius: 'none',
    },
  },
  {
    id: 'nordic-blue',
    label: '北歐清新風',
    theme: {
      brandName: '山嵐咖啡烘焙所',
      palette: {
        primary: '#1E3A5F',
        accent: '#3B82A6',
        background: '#FFFFFF',
        surface: '#F1F5F9',
        text: '#0F172A',
        mutedText: '#64748B',
      },
      typography: 'modern-sans',
      radius: 'full',
    },
  },
];

export const SAMPLE_SITE: Site = SiteSchema.parse({
  theme: SAMPLE_THEME_PRESETS[0].theme,
  pages: [
    {
      slug: 'home',
      title: '首頁',
      blocks: [
        {
          id: 'hero_1',
          type: 'hero',
          variant: 'full-bg',
          props: {
            badge: 'EST. 2018 · TAIPEI ROASTERY',
            title: '把每一杯山嵐的風味，留在你的日常裡',
            subtitle:
              '我們與全球單一莊園小農直接合作，以小批次手工烘焙保留產區風土，為重視生活細節的人打造純粹且富層次的精品咖啡體驗。',
            ctaText: '預約品飲與合作',
            ctaHref: '#contact_1',
            imageUrl:
              'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1800&q=80',
            imageQuery: 'specialty coffee shop warm interior',
          },
        },
        {
          id: 'stats_1',
          type: 'stats',
          variant: 'horizontal-bar',
          props: {
            heading: '品牌實績與品質承諾',
            items: [
              {
                value: '18+',
                label: '合作產區莊園',
                description: '直接貿易涵蓋衣索比亞、哥倫比亞與瓜地馬拉。',
              },
              {
                value: '48h',
                label: '新鮮烘焙出貨',
                description: '接單後小批次烘焙，鎖住最佳養豆風味期。',
              },
              {
                value: '120+',
                label: '企業與餐廳夥伴',
                description: '提供客製化配方豆與吧檯技術顧問服務。',
              },
              {
                value: '4.9',
                label: '顧客平均評分',
                description: '來自超過 3,200 筆真實訂閱與門市回饋。',
              },
            ],
          },
        },
        {
          id: 'about_1',
          type: 'about',
          variant: 'story-timeline',
          props: {
            heading: '從一間六坪烘焙室，到連結產地與城市',
            description:
              '山嵐相信好咖啡不需要過度包裝，它源自對土地的尊重、對火候的耐心，以及每次沖煮時的專注。',
            items: [
              {
                label: '2018',
                title: '台北大稻埕第一台烘焙機',
                content:
                  '由兩位杯測師在老屋二樓啟動，堅持每週只烘焙十公斤以內的小批次豆單，專注研究淺中焙花果調。',
                imageUrl:
                  'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1200&q=80',
              },
              {
                label: '2021',
                title: '建立莊園直接貿易計畫',
                content:
                  '每年親訪衣索比亞與中南美洲產區，以高於市價 35% 收購生豆，與小農共同研發厭氧與水洗後製法。',
                imageUrl:
                  'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=1200&q=80',
              },
              {
                label: '2025',
                title: '旗艦體驗空間與企業咖啡方案',
                content:
                  '結合手沖吧檯、烘焙教室與企業訂閱，讓精品咖啡自然融入更多人的工作與居家節奏。',
                imageUrl:
                  'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80',
              },
            ],
          },
        },
        {
          id: 'services_1',
          type: 'services',
          variant: 'bento-grid',
          props: {
            heading: '我們提供的核心服務',
            subheading: '從每日居家手沖到商業空間配方設計，陪你找到最適合的風味。',
            items: [
              {
                title: '季節單品咖啡豆訂閱',
                description:
                  '由 Q-Grader 杯測師每月精選兩支當季微批次豆單，附專屬沖煮參數卡，新鮮直送到府。',
                icon: 'coffee',
              },
              {
                title: '商業空間客製配方',
                description:
                  '為咖啡廳、飯店與選物店量身設計義式與手沖配方，並提供設備校正與吧檯教育訓練。',
                icon: 'compass',
              },
              {
                title: '企業茶水間精品方案',
                description:
                  '彈性週配新鮮熟豆與耳掛包，協助企業打造更有溫度的辦公空間與會議接待體驗。',
                icon: 'users',
              },
              {
                title: '手沖與感官杯測工作坊',
                description:
                  '每週末於旗艦門市開設小班課程，從研磨粗細到水溫控制，輕鬆掌握穩定萃取的關鍵。',
                icon: 'layers',
              },
            ],
          },
        },
        {
          id: 'portfolio_1',
          type: 'portfolio',
          variant: 'masonry-gallery',
          props: {
            heading: '精選合作與豆單企劃',
            items: [
              {
                title: '晨霧衣索比亞耶加雪菲',
                category: '季節微批次',
                summary: '茉莉花、佛手柑與白桃尾韻，乾淨明亮的淺焙代表作。',
                imageUrl:
                  'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80',
              },
              {
                title: '木質調飯店聯名耳掛禮盒',
                category: '品牌聯名',
                summary: '為北投溫泉旅宿打造的限量禮盒，結合在地茶香與焙火甜感。',
                imageUrl:
                  'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80',
              },
              {
                title: '深焙可可義式配方 No.04',
                category: '商業配方',
                summary: '黑巧克力與烤榛果香氣，搭配鮮奶依然厚實圓潤。',
                imageUrl:
                  'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80',
              },
              {
                title: '設計師辦公室咖啡角改造',
                category: '企業方案',
                summary: '規劃全自動與手沖雙系統吧檯，讓團隊每天擁有片刻喘息。',
                imageUrl:
                  'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&w=900&q=80',
              },
              {
                title: '秋日手沖感官體驗展',
                category: '活動策展',
                summary: '三天超過 600 位咖啡迷參與的產地風味對比品飲會。',
                imageUrl:
                  'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=80',
              },
              {
                title: '永續循環豆袋包裝計畫',
                category: '永續實踐',
                summary: '導入可回收單一材質包裝與門市自備容器折抵優惠。',
                imageUrl:
                  'https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&w=900&q=80',
              },
            ],
          },
        },
        {
          id: 'testimonials_1',
          type: 'testimonials',
          variant: 'quote-cards',
          props: {
            heading: '合作夥伴與顧客的真實回饋',
            items: [
              {
                quote:
                  '山嵐替我們調整的義式配方穩定度極高，開張一年多來，每天早上都有熟客指定要喝這杯拿鐵。',
                author: '林致遠',
                role: '慢步選物咖啡 主理人',
              },
              {
                quote:
                  '自從辦公室導入山嵐的雙週訂閱方案，下午會議的氣氛真的不一樣了，同事甚至會互相分享沖煮筆記。',
                author: '陳思妤',
                role: '北嶼設計工作室 營運總監',
              },
              {
                quote:
                  '每包豆子附上的風味小卡和建議水溫非常貼心，就算剛接觸手沖的新手也能穩定沖出甘甜味。',
                author: '張家豪',
                role: '訂閱會員（第 18 個月）',
              },
            ],
          },
        },
        {
          id: 'faq_1',
          type: 'faq',
          variant: 'two-column-split',
          props: {
            heading: '常見問題',
            items: [
              {
                question: '咖啡豆是接單後才烘焙嗎？保存期限多久？',
                answer:
                  '是的，我們每週一與週四進行小批次接單烘焙，並於 48 小時內寄出。建議於烘焙日後 7–30 天內品飲風味最佳，未開封常溫可保存 3 個月。',
              },
              {
                question: '可以依照沖煮器材協助代客研磨嗎？',
                answer:
                  '可以！下單或訂閱時可備註 V60 手沖、聰明濾杯、摩卡壺或義式機，我們會在出貨前使用商業平刀磨豆機精準研磨。',
              },
              {
                question: '企業或餐廳合作有最低訂購量限制嗎？',
                answer:
                  '商業客製配方建議單月 10 公斤起，企業茶水間訂閱則提供 2 公斤起的彈性方案，歡迎先預約免費樣豆試飲。',
              },
            ],
          },
        },
        {
          id: 'contact_1',
          type: 'contact',
          variant: 'form-with-info',
          props: {
            heading: '預約品飲，或聊聊你的空間需求',
            description:
              '無論是想替咖啡店尋找穩定的主力配方豆、規劃企業茶水間，或預約週末手沖課程，都歡迎直接填寫表單與我們聯繫。',
            email: 'hello@mistroasters.tw',
            phone: '02-2550-8812',
            address: '台北市大同區迪化街一段 142 巷 8 號',
            ctaText: '送出詢問',
          },
        },
      ],
    },
  ],
});
