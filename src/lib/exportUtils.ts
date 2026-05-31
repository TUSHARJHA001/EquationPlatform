import LZString from 'lz-string';
import type { SimulationModel, SimulationResult } from '../types';

// ---- JSON export -------------------------------------------------------
export function exportJSON(model: SimulationModel, result: SimulationResult | null): void {
  const payload = {
    model,
    result,
    exportedAt: new Date().toISOString(),
    version: 3,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  triggerDownload(blob, `${slugify(model.name)}.json`);
}

// ---- CSV export --------------------------------------------------------
export function exportCSV(model: SimulationModel, result: SimulationResult | null): void {
  if (!result || result.data.length === 0) {
    alert('No simulation data to export. Run a simulation first.');
    return;
  }
  const keys = Object.keys(result.data[0]);
  const header = keys.join(',');
  const rows = result.data.map(row => keys.map(k => row[k] ?? '').join(','));
  const csv = [header, ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  triggerDownload(blob, `${slugify(model.name)}.csv`);
}

// ---- Session save/load -------------------------------------------------
export function saveSession(model: SimulationModel): void {
  try {
    localStorage.setItem('eqp_v3_session', JSON.stringify(model));
  } catch {
    console.warn('Session save failed');
  }
}

export function loadSession(): SimulationModel | null {
  try {
    const raw = localStorage.getItem('eqp_v3_session');
    if (raw) return JSON.parse(raw) as SimulationModel;
  } catch { /* ignore */ }
  return null;
}

// ---- Shareable URL -----------------------------------------------------
export function buildShareURL(model: SimulationModel): string {
  const compressed = LZString.compressToEncodedURIComponent(JSON.stringify(model));
  const origin = window.location.origin + window.location.pathname;
  return `${origin}?share=${compressed}`;
}

export function loadShareURL(): SimulationModel | null {
  const params = new URLSearchParams(window.location.search);
  const share = params.get('share');
  if (!share) return null;
  try {
    const raw = LZString.decompressFromEncodedURIComponent(share);
    if (raw) return JSON.parse(raw) as SimulationModel;
  } catch { /* ignore */ }
  return null;
}

// ---- Helpers -----------------------------------------------------------
function slugify(name: string): string {
  return name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
