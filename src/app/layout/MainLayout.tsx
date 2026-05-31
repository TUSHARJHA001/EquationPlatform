import React from 'react';
import { LeftPanel } from './LeftPanel';
import { CenterPanel } from './CenterPanel';
import { HistoryPanel } from './HistoryPanel';
import { ExportPanel } from '../../features/export/ExportPanel';

export function MainLayout() {
  return (
    <div className="flex h-screen w-screen overflow-hidden" style={{ background: 'var(--bg-app)', color: 'var(--text-primary)' }}>
      <LeftPanel />
      <div className="flex-1 min-w-0">
        <CenterPanel />
      </div>
      <HistoryPanel />
      <ExportPanel />
    </div>
  );
}
