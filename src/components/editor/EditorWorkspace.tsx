'use client';

import { useEffect, useState } from 'react';

import { SAMPLE_SITE } from '@/lib/mock/sample-site';
import type { Site } from '@/lib/schemas';
import { useEditorStore } from '@/store/useEditorStore';

import { ChatPanel } from './ChatPanel';
import { PreviewCanvas } from './PreviewCanvas';
import { TopBar } from './TopBar';

export interface EditorWorkspaceProps {
  siteId: string;
}

export function EditorWorkspace({ siteId }: EditorWorkspaceProps) {
  const initSite = useEditorStore((s) => s.initSite);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const cancelPreviewPatch = useEditorStore((s) => s.cancelPreviewPatch);
  const setSelectedBlockId = useEditorStore((s) => s.setSelectedBlockId);
  const hasPreview = useEditorStore((s) => s.previewPatch !== null);

  const [initialSlug, setInitialSlug] = useState(siteId);
  const [initialPublished, setInitialPublished] = useState(false);

  useEffect(() => {
    let active = true;
    initSite(siteId, SAMPLE_SITE);

    // 嘗試從 PostgreSQL 讀取先前儲存的草稿；若尚未存檔（404）則維持範例資料。
    fetch(`/api/sites/${encodeURIComponent(siteId)}`)
      .then(async (res) => {
        if (!res.ok || !active) return;
        const data = (await res.json()) as {
          slug?: string;
          draft?: Site;
          published?: Site | null;
        };
        if (active && data.draft) {
          initSite(siteId, data.draft);
          if (data.slug) setInitialSlug(data.slug);
          setInitialPublished(Boolean(data.published));
        }
      })
      .catch(() => {
        // 離線或未建表時維持本機範例資料
      });

    return () => {
      active = false;
    };
  }, [siteId, initSite]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !isEditable) {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y' && !isEditable) {
        e.preventDefault();
        redo();
        return;
      }

      if (e.key === 'Escape') {
        if (hasPreview) {
          cancelPreviewPatch();
        } else {
          setSelectedBlockId(null);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, cancelPreviewPatch, setSelectedBlockId, hasPreview]);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-zinc-100">
      <TopBar initialSlug={initialSlug} initialPublished={initialPublished} />
      <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <ChatPanel />
        <PreviewCanvas />
      </main>
    </div>
  );
}
