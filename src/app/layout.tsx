import type { Metadata } from 'next';
import {
  Inter,
  Noto_Sans_TC,
  Noto_Serif_TC,
  Playfair_Display,
  Space_Grotesk,
} from 'next/font/google';

import './globals.css';

const inter = Inter({
  variable: '--font-sans-display',
  subsets: ['latin'],
});

const playfair = Playfair_Display({
  variable: '--font-serif-display',
  subsets: ['latin'],
});

const spaceGrotesk = Space_Grotesk({
  variable: '--font-editorial-display',
  subsets: ['latin'],
});

const notoSansTc = Noto_Sans_TC({
  variable: '--font-noto-sans-tc',
  weight: ['400', '500', '700'],
  preload: false,
});

const notoSerifTc = Noto_Serif_TC({
  variable: '--font-noto-serif-tc',
  weight: ['400', '600', '700'],
  preload: false,
});

export const metadata: Metadata = {
  title: 'AI CMS — Phase 1 Block Renderer 預覽',
  description: 'AI 輔助形象網站 CMS 系統 Phase 1 靜態區塊與主題切換預覽',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-Hant"
      className={`${inter.variable} ${playfair.variable} ${spaceGrotesk.variable} ${notoSansTc.variable} ${notoSerifTc.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
