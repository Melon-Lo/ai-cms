'use client';

import { useEffect } from 'react';

import { SAMPLE_SITE } from '@/lib/mock/sample-site';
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

  useEffect(() => {
    initSite(siteId, SAMPLE_SITE);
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
      <TopBar />
      <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <ChatPanel />
        <PreviewCanvas />
      </main>
    </div>
  );
}
