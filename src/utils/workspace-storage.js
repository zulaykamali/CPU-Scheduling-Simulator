/**
 * Workspace Persistence & Shareable URL Utility
 * Menyimpan konfigurasi ruang kerja ke localStorage dan mendukung berbagi skenario via URL hash (#sim=...).
 */

const VALID_ALGOS = new Set([
  'fcfs',
  'sjf',
  'srtf',
  'priority',
  'priority-preemptive',
  'round-robin',
  'hrn'
]);

function toBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64) {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
  const bin = atob(padded);
  const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export const WorkspaceStorage = {
  STORAGE_KEY: 'cpu_scheduling_workspace_v1',

  saveWorkspace(state) {
    try {
      const storage = typeof globalThis !== 'undefined' ? globalThis.localStorage : null;
      if (!storage || !state) return false;
      const payload = {
        selectedAlgorithm: VALID_ALGOS.has(state.selectedAlgorithm) ? state.selectedAlgorithm : 'fcfs',
        timeQuantum: Number(state.timeQuantum) || 2,
        priorityOrder: state.priorityOrder === 'desc' ? 'desc' : 'asc',
        processes: Array.isArray(state.processes) ? state.processes : []
      };
      storage.setItem(this.STORAGE_KEY, JSON.stringify(payload));
      return true;
    } catch {
      return false;
    }
  },

  loadWorkspace() {
    try {
      const storage = typeof globalThis !== 'undefined' ? globalThis.localStorage : null;
      if (!storage) return null;
      const raw = storage.getItem(this.STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.processes) || parsed.processes.length === 0) {
        return null;
      }
      return {
        selectedAlgorithm: VALID_ALGOS.has(parsed.selectedAlgorithm) ? parsed.selectedAlgorithm : 'fcfs',
        timeQuantum: Math.max(1, parseInt(parsed.timeQuantum, 10) || 2),
        priorityOrder: parsed.priorityOrder === 'desc' ? 'desc' : 'asc',
        processes: parsed.processes.map((p, idx) => ({
          pid: String(p.pid || `P${idx + 1}`).trim().toUpperCase(),
          arrivalTime: p.arrivalTime ?? 0,
          burstTime: p.burstTime ?? 1,
          priority: p.priority ?? (idx + 1)
        }))
      };
    } catch {
      return null;
    }
  },

  encodeShareHash(state) {
    const compact = {
      a: VALID_ALGOS.has(state.selectedAlgorithm) ? state.selectedAlgorithm : 'fcfs',
      q: Math.max(1, parseInt(state.timeQuantum, 10) || 2),
      o: state.priorityOrder === 'desc' ? 'desc' : 'asc',
      p: (state.processes || []).map(proc => [
        String(proc.pid || '').trim().toUpperCase(),
        Number(proc.arrivalTime) || 0,
        Math.max(1, Number(proc.burstTime) || 1),
        Math.max(1, Number(proc.priority) || 1)
      ])
    };
    return `#sim=${toBase64Url(JSON.stringify(compact))}`;
  },

  decodeShareHash(hashString) {
    try {
      if (!hashString || !String(hashString).startsWith('#sim=')) return null;
      const token = String(hashString).slice(5).trim();
      if (!token) return null;
      const data = JSON.parse(fromBase64Url(token));
      if (!data || !Array.isArray(data.p) || data.p.length === 0) return null;

      return {
        selectedAlgorithm: VALID_ALGOS.has(data.a) ? data.a : 'fcfs',
        timeQuantum: Math.max(1, parseInt(data.q, 10) || 2),
        priorityOrder: data.o === 'desc' ? 'desc' : 'asc',
        processes: data.p.slice(0, 50).map((row, idx) => ({
          pid: String(row[0] || `P${idx + 1}`).trim().toUpperCase(),
          arrivalTime: Math.max(0, parseInt(row[1], 10) || 0),
          burstTime: Math.max(1, parseInt(row[2], 10) || 1),
          priority: Math.max(1, parseInt(row[3], 10) || 1)
        }))
      };
    } catch {
      return null;
    }
  }
};

export default WorkspaceStorage;
