import type { CSSProperties } from 'react';

import type { Block } from '@/lib/schemas/blocks';

import { AboutBlock } from './AboutBlock';
import { ContactBlock } from './ContactBlock';
import { FaqBlock } from './FaqBlock';
import { HeroBlock } from './HeroBlock';
import { PortfolioBlock } from './PortfolioBlock';
import { ServicesBlock } from './ServicesBlock';
import { StatsBlock } from './StatsBlock';
import { TestimonialsBlock } from './TestimonialsBlock';

export interface BlockRendererProps {
  block: Block;
}

function renderBlock(block: Block) {
  switch (block.type) {
    case 'hero':
      return <HeroBlock id={block.id} variant={block.variant} props={block.props} />;
    case 'about':
      return <AboutBlock id={block.id} variant={block.variant} props={block.props} />;
    case 'services':
      return <ServicesBlock id={block.id} variant={block.variant} props={block.props} />;
    case 'stats':
      return <StatsBlock id={block.id} variant={block.variant} props={block.props} />;
    case 'portfolio':
      return <PortfolioBlock id={block.id} variant={block.variant} props={block.props} />;
    case 'testimonials':
      return <TestimonialsBlock id={block.id} variant={block.variant} props={block.props} />;
    case 'faq':
      return <FaqBlock id={block.id} variant={block.variant} props={block.props} />;
    case 'contact':
      return <ContactBlock id={block.id} variant={block.variant} props={block.props} />;
    default: {
      const _exhaustive: never = block;
      return _exhaustive;
    }
  }
}

/**
 * 純 UI 區塊渲染器：依據 block.type 與 variant 映射至對應的純展示元件。
 * 不耦合任何編輯器狀態（useEditorStore），讓預覽畫布與公開頁面 /sites/[slug] 可直接共用。
 */
export function BlockRenderer({ block }: BlockRendererProps) {
  const { paddingX, paddingY } = block.props;
  if (paddingX === undefined && paddingY === undefined) {
    return renderBlock(block);
  }
  const padStyle = {
    ...(paddingX !== undefined ? { '--cms-pad-x': `${paddingX}px` } : {}),
    ...(paddingY !== undefined ? { '--cms-pad-y': `${paddingY}px` } : {}),
  } as CSSProperties;
  return (
    <div
      data-cms-pad-x={paddingX !== undefined ? 'custom' : undefined}
      data-cms-pad-y={paddingY !== undefined ? 'custom' : undefined}
      style={padStyle}
    >
      {renderBlock(block)}
    </div>
  );
}
