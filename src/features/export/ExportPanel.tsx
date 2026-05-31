import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Download, FileJson, FileSpreadsheet, Link, Check, Save } from 'lucide-react';
import { useSimStore } from '../simulation/models/simulationStore';
import { useUIStore } from '../visualization/uiStore';
import { exportJSON, exportCSV, buildShareURL, saveSession } from '../../lib/exportUtils';

export function ExportPanel() {
  const { exportDialogOpen, setExportDialog } = useUIStore();
  const { model, result } = useSimStore();
  const [copied, setCopied] = useState(false);

  if (!exportDialogOpen) return null;

  const handleCopyURL = async () => {
    const url = buildShareURL(model);
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSaveSession = () => {
    saveSession(model);
    setExportDialog(false);
  };

  const actions = [
    {
      icon: <FileJson size={16} />,
      label: 'Export JSON',
      desc: 'Full model + simulation results',
      color: '#22d3ee',
      onClick: () => { exportJSON(model, result); setExportDialog(false); },
    },
    {
      icon: <FileSpreadsheet size={16} />,
      label: 'Export CSV',
      desc: 'Chart data as spreadsheet',
      color: '#34d399',
      onClick: () => { exportCSV(model, result); setExportDialog(false); },
    },
    {
      icon: copied ? <Check size={16} /> : <Link size={16} />,
      label: copied ? 'Copied!' : 'Copy Share URL',
      desc: 'Shareable link with model encoded',
      color: '#818cf8',
      onClick: handleCopyURL,
    },
    {
      icon: <Save size={16} />,
      label: 'Save Session',
      desc: 'Restore on next visit',
      color: '#fbbf24',
      onClick: handleSaveSession,
    },
  ];

  return (
    <AnimatePresence>
      {exportDialogOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)' }}
          onClick={() => setExportDialog(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
            onClick={e => e.stopPropagation()}
            className="w-full max-w-sm panel p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Export & Share</h3>
              <button onClick={() => setExportDialog(false)} className="btn-icon"><X size={14} /></button>
            </div>

            <div className="space-y-2">
              {actions.map(a => (
                <motion.button
                  key={a.label}
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={a.onClick}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl border text-left transition-all"
                  style={{ borderColor: 'var(--border)', background: 'var(--bg-surface)' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = `${a.color}40`; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; }}
                >
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `${a.color}18`, color: a.color }}>
                    {a.icon}
                  </div>
                  <div>
                    <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{a.label}</p>
                    <p className="text-xs" style={{ color: 'var(--text-dim)' }}>{a.desc}</p>
                  </div>
                  <Download size={13} className="ml-auto flex-shrink-0" style={{ color: 'var(--text-dim)' }} />
                </motion.button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
