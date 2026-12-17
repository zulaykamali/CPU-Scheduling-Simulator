/**
 * CPU Scheduling Simulator - Algorithm Comparison View & Chart Component
 * Tanggung jawab: Mengeksekusi kelima algoritma penjadwalan sekaligus pada dataset proses yang sama,
 * merender tabel komparasi metrik, ringkasan algoritma terbaik, dan visualisasi grafik performa (Chart.js / CSS Bar).
 */

import Chart from 'chart.js/auto';
import { ALGORITHMS_META, runAlgorithmByKey } from '../data/algorithms-meta.js';
import { SCENARIO_PRESETS } from '../data/scenario-presets.js';
import { InputValidation } from '../utils/validation.js';
import { VisualExport } from '../utils/export-visual.js';
import { CSVUtils } from '../utils/csv.js';
import { WorkspaceStorage } from '../utils/workspace-storage.js';
import { GanttChartComponent } from './gantt-chart.js';
import { getProcessColor, escapeHtml, refreshIcons } from '../utils/helpers.js';

export const ComparisonChartComponent = {
  chartInstances: {},
  sortState: {
    key: 'default',
    dir: 'asc'
  },

  /**
   * Mengurutkan baris benchmark sesuai kolom peringkat tanpa mengubah array sumber
   */
  sortBenchmarkResults(benchmarkResults = [], sortKey = 'default', dir = 'asc') {
    if (!sortKey || sortKey === 'default') return [...benchmarkResults];
    const factor = dir === 'desc' ? -1 : 1;
    const getVal = (b) => {
      switch (sortKey) {
        case 'awt': return b.result.averageWaitingTime;
        case 'atat': return b.result.averageTurnaroundTime;
        case 'art': return b.result.averageResponseTime;
        case 'cs': return b.result.systemMetrics?.contextSwitches ?? 0;
        case 'total': return b.result.totalExecutionTime;
        default: return 0;
      }
    };
    return benchmarkResults
      .map((item, idx) => ({ item, idx }))
      .sort((a, b) => {
        const diff = (getVal(a.item) - getVal(b.item)) * factor;
        return diff !== 0 ? diff : a.idx - b.idx;
      })
      .map(x => x.item);
  },

  // Dataset benchmark default
  defaultBenchmarkData: [
    { pid: 'P1', arrivalTime: 0, burstTime: 6, priority: 3 },
    { pid: 'P2', arrivalTime: 1, burstTime: 4, priority: 1 },
    { pid: 'P3', arrivalTime: 2, burstTime: 2, priority: 2 },
    { pid: 'P4', arrivalTime: 3, burstTime: 5, priority: 4 }
  ],

  /**
   * Menjalankan seluruh 7 algoritma CPU Scheduling pada kumpulan proses yang sama
   * @param {Array} processes - Dataset proses
   * @param {number} timeQuantum - Nilai Time Quantum
   */
  runAllBenchmarks(processes, timeQuantum = 2, options = {}) {
    const priorityOrder = options.priorityOrder === 'desc' ? 'desc' : 'asc';
    return ALGORITHMS_META.map(meta => ({
      key: meta.key,
      name: meta.requiresQuantum ? `Round Robin (q=${timeQuantum})` : meta.name,
      shortName: meta.shortName,
      type: meta.type,
      special: meta.requiresQuantum
        ? `Time Quantum = ${timeQuantum}`
        : meta.requiresPriority
          ? (priorityOrder === 'desc' ? 'Prioritas (Besar=Tinggi)' : 'Prioritas (Kecil=Tinggi)')
          : meta.special,
      result: meta.run(processes, timeQuantum, { priorityOrder })
    }));
  },

  /**
   * Analisis sensitivitas Time Quantum Round Robin untuk q = 1..maxQ
   */
  analyzeQuantumSensitivity(processes, maxQuantum = 8) {
    const maxBT = Math.max(1, ...processes.map(p => Number(p.burstTime) || 1));
    const upper = Math.min(10, Math.max(6, Math.min(maxQuantum, maxBT + 1)));
    const rows = [];
    for (let q = 1; q <= upper; q++) {
      const res = runAlgorithmByKey('round-robin', processes, q);
      rows.push({
        quantum: q,
        awt: res.averageWaitingTime,
        atat: res.averageTurnaroundTime,
        art: res.averageResponseTime,
        contextSwitches: res.systemMetrics?.contextSwitches ?? 0
      });
    }
    return rows;
  },

  /**
   * Render seluruh halaman perbandingan algoritma
   * @param {string|HTMLElement} container - Target container (#view-comparison)
   * @param {Object} state - State aplikasi (AppState)
   * @param {Object} callbacks - Opsional { onEditData }
   */
  render(container, state, callbacks = {}) {
    const el = typeof container === 'string' ? document.getElementById(container) : container;
    if (!el) return;

    // Pastikan minimal ada proses yang tersedia
    let processes = state.processes;
    if (!processes || processes.length === 0) {
      processes = this.defaultBenchmarkData;
      state.processes = JSON.parse(JSON.stringify(this.defaultBenchmarkData));
    }
    const rawTQ = state.timeQuantum ?? 2;
    const validation = InputValidation.validateProcesses(processes, 'priority', rawTQ);
    const tqNum = Number(rawTQ);
    if (!Number.isInteger(tqNum) || tqNum <= 0) {
      validation.isValid = false;
      validation.errors.push('Time Quantum Round Robin harus berupa bilangan bulat positif (> 0).');
    }

    if (!validation.isValid) {
      Object.values(this.chartInstances).forEach(chart => {
        if (chart && typeof chart.destroy === 'function') chart.destroy();
      });
      this.chartInstances = {};

      el.innerHTML = `
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <h2 class="text-xl md:text-2xl font-bold text-white">Algorithm Comparison</h2>
            <p class="text-xs text-slate-400">Validasi dataset diperlukan sebelum menjalankan benchmark</p>
          </div>
          <button id="btn-compare-edit-data" class="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all">
            <i data-lucide="edit" class="w-3.5 h-3.5"></i>
            <span>Perbaiki Data Proses</span>
          </button>
        </div>
        <div class="p-5 rounded-xl bg-red-950/40 border border-red-800/60 text-red-200 space-y-2 text-xs">
          <div class="flex items-center space-x-2 font-bold text-red-300">
            <i data-lucide="alert-circle" class="w-4 h-4"></i>
            <span>Dataset Proses Tidak Valid untuk Benchmark</span>
          </div>
          <ul class="list-disc list-inside space-y-1 text-red-200/90">
            ${validation.errors.map(err => `<li>${err}</li>`).join('')}
          </ul>
        </div>
      `;
      this.attachEventListeners(el, state, callbacks);
      refreshIcons();
      return;
    }

    const tq = Math.max(1, parseInt(rawTQ, 10) || 2);
    const priorityOrder = state.priorityOrder === 'desc' ? 'desc' : 'asc';

    // Jalankan seluruh 7 algoritma
    const benchmarkResults = this.runAllBenchmarks(processes, tq, { priorityOrder });
    const sortedRows = this.sortBenchmarkResults(benchmarkResults, this.sortState.key, this.sortState.dir);

    // Cari nilai terbaik (terkecil) untuk masing-masing metrik
    const minWT = Math.min(...benchmarkResults.map(b => b.result.averageWaitingTime));
    const minTAT = Math.min(...benchmarkResults.map(b => b.result.averageTurnaroundTime));
    const minRT = Math.min(...benchmarkResults.map(b => b.result.averageResponseTime));

    const bestWTAlgo = benchmarkResults.filter(b => b.result.averageWaitingTime === minWT).map(b => b.name).join(', ');
    const bestTATAlgo = benchmarkResults.filter(b => b.result.averageTurnaroundTime === minTAT).map(b => b.name).join(', ');
    const bestRTAlgo = benchmarkResults.filter(b => b.result.averageResponseTime === minRT).map(b => b.name).join(', ');

    const quantumRows = this.analyzeQuantumSensitivity(processes, Math.max(8, tq));
    const bestQuantumWT = quantumRows.reduce((best, r) => (r.awt < best.awt ? r : best), quantumRows[0]);

    el.innerHTML = `
      <!-- Header Section -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div class="flex items-center space-x-2">
            <span class="px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-[11px] font-semibold uppercase">
              Benchmarking Engine
            </span>
            <span class="text-xs text-slate-400">• ${benchmarkResults.length} Algoritma Unik</span>
          </div>
          <h2 class="text-xl md:text-2xl font-bold text-white mt-1">Algorithm Comparison</h2>
          <p class="text-xs text-slate-400">Evaluasi performa FCFS, SJF (NP), SRTF (P), Priority (NP &amp; P), Round Robin, dan HRN pada dataset proses yang identik</p>
        </div>

        <!-- Tombol Aksi Cepat -->
        <div class="flex flex-wrap items-center gap-2">
          <button id="btn-compare-export-csv" class="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all" title="Unduh tabel perbandingan dan analisis quantum ke CSV">
            <i data-lucide="download" class="w-3.5 h-3.5 text-cyan-400"></i>
            <span>Ekspor CSV</span>
          </button>
          <button id="btn-compare-print" class="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all" title="Cetak atau Simpan Benchmark sebagai PDF">
            <i data-lucide="printer" class="w-3.5 h-3.5 text-emerald-400"></i>
            <span>Cetak / PDF</span>
          </button>
          <button id="btn-compare-edit-data" class="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all">
            <i data-lucide="edit" class="w-3.5 h-3.5 text-blue-400"></i>
            <span>Edit Data Proses</span>
          </button>
          <button id="btn-compare-re-run" class="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow-lg shadow-blue-600/25 transition-all">
            <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
            <span>Jalankan Ulang Benchmark</span>
          </button>
        </div>
      </div>

      <!-- Dataset & Parameter Banner -->
      <div class="dashboard-card p-4 bg-slate-900/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="space-y-1.5">
          <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Dataset Aktif yang Dibandingkan:</span>
          <div class="flex flex-wrap items-center gap-2">
            ${processes.map(p => `
              <span class="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200">
                <span class="w-2 h-2 rounded-full inline-block" style="background-color: ${getProcessColor(p.pid)}"></span>
                <strong class="text-white">${escapeHtml(p.pid)}</strong>
                <span class="text-slate-400 text-[11px]">(AT:${p.arrivalTime}, BT:${p.burstTime}, Prio:${p.priority ?? 1})</span>
              </span>
            `).join('')}
          </div>
        </div>

        <!-- Parameter Controls: Preset Skenario, Time Quantum (RR) & Skala Prioritas -->
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <div class="flex items-center space-x-2 bg-slate-800/80 p-2 rounded-xl border border-slate-700">
            <label for="compare-select-preset" class="text-xs font-semibold text-cyan-300">Skenario:</label>
            <select id="compare-select-preset" class="bg-slate-900 border border-slate-600 rounded px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-cyan-400">
              <option value="">-- Muat Preset --</option>
              ${SCENARIO_PRESETS.map(p => `<option value="${p.id}">${p.label}</option>`).join('')}
            </select>
          </div>

          <div class="flex items-center space-x-2 bg-slate-800/80 p-2 rounded-xl border border-slate-700">
            <label for="compare-input-tq" class="text-xs font-semibold text-blue-300">Quantum (RR):</label>
            <input 
              type="number" 
              id="compare-input-tq" 
              min="1" 
              step="1" 
              value="${tq}" 
              class="w-14 bg-slate-900 border border-slate-600 rounded px-2 py-1 text-xs text-white font-mono text-center focus:outline-none focus:border-blue-500"
            >
            <button id="btn-update-tq" class="px-2 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-medium">Update</button>
          </div>

          <div class="flex items-center space-x-2 bg-slate-800/80 p-2 rounded-xl border border-slate-700">
            <label for="compare-priority-order" class="text-xs font-semibold text-amber-300">Prioritas:</label>
            <select id="compare-priority-order" class="bg-slate-900 border border-slate-600 rounded px-2 py-1 text-xs text-amber-200 focus:outline-none focus:border-amber-400">
              <option value="asc" ${priorityOrder === 'asc' ? 'selected' : ''}>Kecil = Tinggi</option>
              <option value="desc" ${priorityOrder === 'desc' ? 'selected' : ''}>Besar = Tinggi</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Kartu Ringkasan Algoritma Terbaik (Highlight Cards) -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <!-- Best Waiting Time Card -->
        <div class="dashboard-card p-5 space-y-2.5 border-t-2 border-t-amber-500 relative overflow-hidden group">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center space-x-1.5">
              <i data-lucide="award" class="w-4 h-4"></i>
              <span>Paling Minim Waktu Tunggu</span>
            </span>
            <span class="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded font-mono font-bold">AWT Terbaik</span>
          </div>
          <div>
            <h4 class="text-base font-extrabold text-white group-hover:text-amber-400 transition-colors">${bestWTAlgo}</h4>
            <p class="text-xs text-slate-400">Rata-rata Waktu Tunggu: <strong class="text-amber-400 font-mono text-sm">${minWT}</strong> unit waktu</p>
          </div>
          <div class="text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
            Algoritma ini paling efisien dalam mengurangi waktu tunggu proses di Ready Queue.
          </div>
        </div>

        <!-- Best Turnaround Time Card -->
        <div class="dashboard-card p-5 space-y-2.5 border-t-2 border-t-emerald-500 relative overflow-hidden group">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center space-x-1.5">
              <i data-lucide="zap" class="w-4 h-4"></i>
              <span>Total Siklus Tercepat</span>
            </span>
            <span class="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-mono font-bold">ATAT Terbaik</span>
          </div>
          <div>
            <h4 class="text-base font-extrabold text-white group-hover:text-emerald-400 transition-colors">${bestTATAlgo}</h4>
            <p class="text-xs text-slate-400">Rata-rata Turnaround Time: <strong class="text-emerald-400 font-mono text-sm">${minTAT}</strong> unit waktu</p>
          </div>
          <div class="text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
            Algoritma ini menyelesaikan seluruh siklus proses (dari tiba hingga selesai) paling cepat.
          </div>
        </div>

        <!-- Best Response Time Card -->
        <div class="dashboard-card p-5 space-y-2.5 border-t-2 border-t-blue-500 relative overflow-hidden group">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center space-x-1.5">
              <i data-lucide="activity" class="w-4 h-4"></i>
              <span>Paling Cepat Merespons</span>
            </span>
            <span class="text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded font-mono font-bold">ART Terbaik</span>
          </div>
          <div>
            <h4 class="text-base font-extrabold text-white group-hover:text-blue-400 transition-colors">${bestRTAlgo}</h4>
            <p class="text-xs text-slate-400">Rata-rata Response Time: <strong class="text-blue-400 font-mono text-sm">${minRT}</strong> unit waktu</p>
          </div>
          <div class="text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
            Algoritma ini mengalokasikan CPU pertama kali kepada proses dengan penundaan paling minimal.
          </div>
        </div>
      </div>

      <!-- Tabel Perbandingan Komprehensif -->
      <div class="dashboard-card p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <h3 class="text-sm font-bold text-white flex items-center space-x-2">
            <i data-lucide="table" class="w-4 h-4 text-blue-400"></i>
            <span>Tabel Perbandingan ${benchmarkResults.length} Algoritma</span>
          </h3>
          <div class="flex items-center space-x-2">
            ${this.sortState.key !== 'default' ? `<button id="btn-compare-sort-reset" type="button" class="text-[10px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-blue-300 border border-slate-700 font-mono">Reset Urutan</button>` : ''}
            <span class="text-[10px] text-slate-400 font-mono">Klik kolom metrik untuk urutkan</span>
          </div>
        </div>

        <div class="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60">
          <table class="w-full text-left text-xs">
            <thead>
              <tr class="bg-slate-800/70 text-slate-400 font-semibold border-b border-slate-800 text-[11px]">
                <th class="py-3 px-4">Algoritma</th>
                <th class="py-3 px-3">Tipe Eksekusi</th>
                <th class="py-3 px-3">Prinsip Penjadwalan</th>
                ${[
                  { key: 'awt', label: 'Avg WT', cls: 'text-amber-400' },
                  { key: 'atat', label: 'Avg TAT', cls: 'text-emerald-400' },
                  { key: 'art', label: 'Avg RT', cls: 'text-blue-400' },
                  { key: 'cs', label: 'Context Switch', cls: 'text-cyan-400' },
                  { key: 'total', label: 'Total Durasi', cls: 'text-slate-300' }
                ].map(col => {
                  const isSorted = this.sortState.key === col.key;
                  const arrow = isSorted ? (this.sortState.dir === 'asc' ? ' ▲' : ' ▼') : '';
                  return `<th class="py-3 px-3 ${col.cls} text-center"><button type="button" data-compare-sort="${col.key}" class="inline-flex items-center justify-center hover:underline focus:outline-none ${isSorted ? 'underline font-bold' : ''}">${col.label}${arrow}</button></th>`;
                }).join('')}
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/60 text-slate-200 text-xs">
              ${sortedRows.map(b => {
                const isBestWT = b.result.averageWaitingTime === minWT;
                const isBestTAT = b.result.averageTurnaroundTime === minTAT;
                const isBestRT = b.result.averageResponseTime === minRT;
                const csCount = b.result.systemMetrics?.contextSwitches ?? 0;

                return `
                  <tr class="hover:bg-slate-800/40 transition-colors">
                    <td class="py-3 px-4 font-bold text-white flex items-center space-x-2">
                      <span>${b.name}</span>
                    </td>
                    <td class="py-3 px-3">
                      <span class="badge-pill ${b.type === 'Preemptive' ? 'bg-blue-950 text-blue-400 border border-blue-800/40' : 'bg-slate-800 text-slate-400 border border-slate-700/60'} text-[10px]">
                        ${b.type}
                      </span>
                    </td>
                    <td class="py-3 px-3 text-slate-400 text-[11px]">${b.special}</td>
                    <td class="py-3 px-3 font-mono text-center ${isBestWT ? 'text-amber-400 font-bold bg-amber-500/10 rounded-lg' : 'text-slate-300'}">
                      <span>${b.result.averageWaitingTime}</span>
                      ${isBestWT ? '<span class="text-[9px] ml-1 bg-amber-500/20 text-amber-300 px-1 py-0.5 rounded font-sans">Terbaik</span>' : ''}
                    </td>
                    <td class="py-3 px-3 font-mono text-center ${isBestTAT ? 'text-emerald-400 font-bold bg-emerald-500/10 rounded-lg' : 'text-slate-300'}">
                      <span>${b.result.averageTurnaroundTime}</span>
                      ${isBestTAT ? '<span class="text-[9px] ml-1 bg-emerald-500/20 text-emerald-300 px-1 py-0.5 rounded font-sans">Terbaik</span>' : ''}
                    </td>
                    <td class="py-3 px-3 font-mono text-center ${isBestRT ? 'text-blue-400 font-bold bg-blue-500/10 rounded-lg' : 'text-slate-300'}">
                      <span>${b.result.averageResponseTime}</span>
                      ${isBestRT ? '<span class="text-[9px] ml-1 bg-blue-500/20 text-blue-300 px-1 py-0.5 rounded font-sans">Terbaik</span>' : ''}
                    </td>
                    <td class="py-3 px-3 font-mono text-center text-cyan-300">${csCount}x</td>
                    <td class="py-3 px-3 font-mono text-center text-slate-400">${b.result.totalExecutionTime}u</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Perbandingan Visual Gantt Chart 7 Algoritma -->
      <div class="dashboard-card p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div>
            <h3 class="text-sm font-bold text-white flex items-center space-x-2">
              <i data-lucide="layers" class="w-4 h-4 text-emerald-400"></i>
              <span>Perbandingan Visual Gantt Chart (${benchmarkResults.length} Algoritma)</span>
            </h3>
            <p class="text-[11px] text-slate-400">Bandingkan pola eksekusi, preemption, dan celah IDLE antaralgoritma secara langsung</p>
          </div>
          <span class="text-[10px] text-slate-400 font-mono">Klik algoritma untuk membuka di Simulator</span>
        </div>

        <div class="space-y-4">
          ${benchmarkResults.map(b => {
            const csCount = b.result.systemMetrics?.contextSwitches ?? 0;
            return `
              <div class="p-3.5 rounded-xl bg-slate-900/55 border border-slate-800 space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex items-center space-x-2">
                    <button data-algo="${b.key}" class="text-xs font-bold text-white hover:text-blue-400 transition-colors flex items-center space-x-1.5">
                      <span>${b.name}</span>
                      <i data-lucide="arrow-up-right" class="w-3.5 h-3.5 text-slate-400"></i>
                    </button>
                    <span class="badge-pill ${b.type === 'Preemptive' ? 'bg-blue-950 text-blue-400 border border-blue-800/40' : 'bg-slate-800 text-slate-400 border border-slate-700/60'} text-[10px]">
                      ${b.type}
                    </span>
                  </div>
                  <div class="flex flex-wrap items-center gap-2 text-[10px] font-mono tabular-nums">
                    <span class="px-2 py-0.5 rounded bg-amber-950/40 border border-amber-800/40 text-amber-300">AWT: ${b.result.averageWaitingTime}u</span>
                    <span class="px-2 py-0.5 rounded bg-emerald-950/40 border border-emerald-800/40 text-emerald-300">ATAT: ${b.result.averageTurnaroundTime}u</span>
                    <span class="px-2 py-0.5 rounded bg-cyan-950/40 border border-cyan-800/40 text-cyan-300">CS: ${csCount}x</span>
                  </div>
                </div>
                ${GanttChartComponent.renderTimelineTrack(b.result.ganttChart, b.result.totalExecutionTime)}
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Section Visualisasi Grafik Perbandingan -->
      <div class="space-y-6">
        <!-- Grafik Multi-Metrik Konsolidasi (Chart.js) -->
        <div class="dashboard-card p-5 space-y-4">
          <div class="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h3 class="text-sm font-bold text-white flex items-center space-x-2">
                <i data-lucide="bar-chart-3" class="w-4 h-4 text-indigo-400"></i>
                <span>Grafik Perbandingan Metrik (AWT, ATAT, ART)</span>
              </h3>
              <p class="text-[11px] text-slate-400">Visualisasi bar chart komparatif untuk setiap algoritma penjadwalan</p>
            </div>
            <div class="flex flex-wrap items-center gap-3 text-[11px] font-mono">
              <span class="flex items-center space-x-1 text-amber-400"><span class="w-2.5 h-2.5 rounded bg-amber-500 inline-block"></span><span>Avg WT</span></span>
              <span class="flex items-center space-x-1 text-emerald-400"><span class="w-2.5 h-2.5 rounded bg-emerald-500 inline-block"></span><span>Avg TAT</span></span>
              <span class="flex items-center space-x-1 text-blue-400"><span class="w-2.5 h-2.5 rounded bg-blue-500 inline-block"></span><span>Avg RT</span></span>
              <button id="btn-export-comparison-png" type="button" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-sans text-[10px] font-semibold inline-flex items-center space-x-1">
                <i data-lucide="download" class="w-3 h-3 text-emerald-400"></i>
                <span>Ekspor Grafik PNG</span>
              </button>
            </div>
          </div>
          
          <div class="relative h-72 w-full">
            <canvas id="consolidated-comparison-chart"></canvas>
          </div>
        </div>

        <!-- 3 Grafik Spesifik Per Metrik -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
          <!-- Grafik 1: Average Waiting Time -->
          <div class="dashboard-card p-4 space-y-3 border-t-2 border-t-amber-500">
            <div class="flex items-center justify-between">
              <h4 class="text-xs font-bold text-white uppercase tracking-wider text-amber-400">Grafik Avg Waiting Time</h4>
              <span class="text-[10px] text-slate-400 font-mono">Nilai lebih kecil = Lebih baik</span>
            </div>
            <div class="relative h-44 w-full">
              <canvas id="chart-awt"></canvas>
            </div>
          </div>

          <!-- Grafik 2: Average Turnaround Time -->
          <div class="dashboard-card p-4 space-y-3 border-t-2 border-t-emerald-500">
            <div class="flex items-center justify-between">
              <h4 class="text-xs font-bold text-white uppercase tracking-wider text-emerald-400">Grafik Avg Turnaround Time</h4>
              <span class="text-[10px] text-slate-400 font-mono">Nilai lebih kecil = Lebih baik</span>
            </div>
            <div class="relative h-44 w-full">
              <canvas id="chart-atat"></canvas>
            </div>
          </div>

          <!-- Grafik 3: Average Response Time -->
          <div class="dashboard-card p-4 space-y-3 border-t-2 border-t-blue-500">
            <div class="flex items-center justify-between">
              <h4 class="text-xs font-bold text-white uppercase tracking-wider text-blue-400">Grafik Avg Response Time</h4>
              <span class="text-[10px] text-slate-400 font-mono">Nilai lebih kecil = Lebih baik</span>
            </div>
            <div class="relative h-44 w-full">
              <canvas id="chart-art"></canvas>
            </div>
          </div>
        </div>

        <!-- Analisis Sensitivitas Time Quantum Round Robin -->
        <div class="dashboard-card p-5 space-y-4 border-t-2 border-t-cyan-500">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <div>
              <h3 class="text-sm font-bold text-white flex items-center space-x-2">
                <i data-lucide="trending-up" class="w-4 h-4 text-cyan-400"></i>
                <span>Analisis Sensitivitas Time Quantum (Round Robin)</span>
              </h3>
              <p class="text-[11px] text-slate-400">
                Menunjukkan trade-off antara Avg WT, Avg RT, dan jumlah Context Switch untuk q = 1 s.d. ${quantumRows.length}
              </p>
            </div>
            <span class="text-[11px] font-mono bg-cyan-950/60 border border-cyan-800/50 text-cyan-300 px-2.5 py-1 rounded-lg">
              AWT Terendah pada q=${bestQuantumWT.quantum} (${bestQuantumWT.awt}u)
            </span>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div class="lg:col-span-7 relative h-60 w-full">
              <canvas id="chart-quantum-sensitivity"></canvas>
            </div>
            <div class="lg:col-span-5 overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60">
              <table class="w-full text-left text-[11px] font-mono tabular-nums">
                <thead>
                  <tr class="bg-slate-800/70 text-slate-400 border-b border-slate-800">
                    <th class="py-2 px-2.5">q</th>
                    <th class="py-2 px-2.5 text-amber-400">AWT</th>
                    <th class="py-2 px-2.5 text-emerald-400">ATAT</th>
                    <th class="py-2 px-2.5 text-blue-400">ART</th>
                    <th class="py-2 px-2.5 text-cyan-400">CS</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-800/60 text-slate-200">
                  ${quantumRows.map(r => `
                    <tr class="${r.quantum === tq ? 'bg-blue-600/15 font-bold' : 'hover:bg-slate-800/40'}">
                      <td class="py-1.5 px-2.5 text-white">q=${r.quantum}${r.quantum === tq ? ' ★' : ''}</td>
                      <td class="py-1.5 px-2.5 text-amber-300">${r.awt}</td>
                      <td class="py-1.5 px-2.5 text-emerald-300">${r.atat}</td>
                      <td class="py-1.5 px-2.5 text-blue-300">${r.art}</td>
                      <td class="py-1.5 px-2.5 text-cyan-300">${r.contextSwitches}x</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;

    // Pasang Event Listeners pada Halaman Komparasi
    this.attachEventListeners(el, state, callbacks, { benchmarkResults, processes, quantumRows });

    // Inisialisasi Grafik Chart.js
    this.renderCharts(benchmarkResults, quantumRows);

    // Refresh ikon Lucide
    refreshIcons();
  },

  /**
   * Menggambar grafik perbandingan menggunakan Chart.js (dengan fallback visual)
   */
  renderCharts(benchmarkResults, quantumRows = []) {
    if (typeof Chart === 'undefined') {
      console.warn('Library Chart.js tidak ditemukan, grafik dilewati.');
      return;
    }

    // Bersihkan instance chart lama agar tidak overlap saat re-render
    Object.values(this.chartInstances).forEach(chart => {
      if (chart && typeof chart.destroy === 'function') chart.destroy();
    });
    this.chartInstances = {};

    const labels = benchmarkResults.map(b => b.name);
    const awtData = benchmarkResults.map(b => b.result.averageWaitingTime);
    const atatData = benchmarkResults.map(b => b.result.averageTurnaroundTime);
    const artData = benchmarkResults.map(b => b.result.averageResponseTime);

    // Konfigurasi dasar tema dark mode untuk Chart.js
    const commonChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: '#94A3B8', font: { family: 'Poppins', size: 11 } }
        },
        tooltip: {
          backgroundColor: '#1E293B',
          titleColor: '#F8FAFC',
          bodyColor: '#94A3B8',
          borderColor: '#334155',
          borderWidth: 1,
          padding: 10
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(51, 65, 85, 0.4)' },
          ticks: { color: '#94A3B8', font: { family: 'Poppins', size: 10 } }
        },
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(51, 65, 85, 0.4)' },
          ticks: { color: '#94A3B8', font: { family: 'Poppins', size: 10 } }
        }
      }
    };

    // 1. Chart Konsolidasi Multi-Metrik
    const consolidatedCanvas = document.getElementById('consolidated-comparison-chart');
    if (consolidatedCanvas) {
      this.chartInstances.consolidated = new Chart(consolidatedCanvas, {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              label: 'Avg Waiting Time (AWT)',
              data: awtData,
              backgroundColor: 'rgba(245, 158, 11, 0.75)',
              borderColor: '#F59E0B',
              borderWidth: 1.5,
              borderRadius: 6
            },
            {
              label: 'Avg Turnaround Time (ATAT)',
              data: atatData,
              backgroundColor: 'rgba(16, 185, 129, 0.75)',
              borderColor: '#10B981',
              borderWidth: 1.5,
              borderRadius: 6
            },
            {
              label: 'Avg Response Time (ART)',
              data: artData,
              backgroundColor: 'rgba(59, 130, 246, 0.75)',
              borderColor: '#3B82F6',
              borderWidth: 1.5,
              borderRadius: 6
            }
          ]
        },
        options: commonChartOptions
      });
    }

    const shortLabels = benchmarkResults.map(b => b.shortName || b.name);
    // 2. Chart Spesifik AWT
    const awtCanvas = document.getElementById('chart-awt');
    if (awtCanvas) {
      this.chartInstances.awt = new Chart(awtCanvas, {
        type: 'bar',
        data: {
          labels: shortLabels,
          datasets: [{
            label: 'AWT',
            data: awtData,
            backgroundColor: '#F59E0BDD',
            borderRadius: 6
          }]
        },
        options: {
          ...commonChartOptions,
          plugins: { ...commonChartOptions.plugins, legend: { display: false } }
        }
      });
    }

    // 3. Chart Spesifik ATAT
    const atatCanvas = document.getElementById('chart-atat');
    if (atatCanvas) {
      this.chartInstances.atat = new Chart(atatCanvas, {
        type: 'bar',
        data: {
          labels: shortLabels,
          datasets: [{
            label: 'ATAT',
            data: atatData,
            backgroundColor: '#10B981DD',
            borderRadius: 6
          }]
        },
        options: {
          ...commonChartOptions,
          plugins: { ...commonChartOptions.plugins, legend: { display: false } }
        }
      });
    }

    // 4. Chart Spesifik ART
    const artCanvas = document.getElementById('chart-art');
    if (artCanvas) {
      this.chartInstances.art = new Chart(artCanvas, {
        type: 'bar',
        data: {
          labels: shortLabels,
          datasets: [{
            label: 'ART',
            data: artData,
            backgroundColor: '#3B82F6DD',
            borderRadius: 6
          }]
        },
        options: {
          ...commonChartOptions,
          plugins: { ...commonChartOptions.plugins, legend: { display: false } }
        }
      });
    }

    // 5. Chart Sensitivitas Time Quantum
    const qCanvas = document.getElementById('chart-quantum-sensitivity');
    if (qCanvas && quantumRows.length > 0) {
      this.chartInstances.quantum = new Chart(qCanvas, {
        type: 'line',
        data: {
          labels: quantumRows.map(r => `q=${r.quantum}`),
          datasets: [
            {
              label: 'Avg WT',
              data: quantumRows.map(r => r.awt),
              borderColor: '#F59E0B',
              backgroundColor: 'rgba(245, 158, 11, 0.2)',
              tension: 0.25
            },
            {
              label: 'Avg RT',
              data: quantumRows.map(r => r.art),
              borderColor: '#3B82F6',
              backgroundColor: 'rgba(59, 130, 246, 0.2)',
              tension: 0.25
            },
            {
              label: 'Context Switches',
              data: quantumRows.map(r => r.contextSwitches),
              borderColor: '#06B6D4',
              backgroundColor: 'rgba(6, 182, 212, 0.2)',
              borderDash: [4, 4],
              tension: 0.25
            }
          ]
        },
        options: commonChartOptions
      });
    }
  },

  /**
   * Setup event listeners interaktif pada halaman komparasi
   */
  attachEventListeners(container, state, callbacks = {}, exportContext = null) {
    const self = this;

    // Tombol Edit Data: Pindah ke Workspace Simulasi
    const btnEdit = container.querySelector('#btn-compare-edit-data');
    if (btnEdit) {
      btnEdit.addEventListener('click', () => {
        if (typeof callbacks.onEditData === 'function') {
          callbacks.onEditData();
        }
      });
    }

    // Tombol Jalankan Ulang Benchmark
    const btnReRun = container.querySelector('#btn-compare-re-run');
    if (btnReRun) {
      btnReRun.addEventListener('click', () => {
        self.render(container, state, callbacks);
      });
    }

    // Update Time Quantum khusus Round Robin
    const btnUpdateTQ = container.querySelector('#btn-update-tq');
    const inputTQ = container.querySelector('#compare-input-tq');
    if (btnUpdateTQ && inputTQ) {
      btnUpdateTQ.addEventListener('click', () => {
        const val = parseInt(inputTQ.value, 10);
        if (!isNaN(val) && val > 0) {
          state.timeQuantum = val;
          WorkspaceStorage.saveWorkspace(state);
          self.render(container, state, callbacks);
        }
      });
    }

    // Muat Preset Skenario langsung dari Halaman Komparasi
    const presetSelect = container.querySelector('#compare-select-preset');
    if (presetSelect) {
      presetSelect.addEventListener('change', (e) => {
        const preset = SCENARIO_PRESETS.find(p => p.id === e.target.value);
        if (!preset) return;
        state.processes = JSON.parse(JSON.stringify(preset.processes));
        if (preset.timeQuantum) state.timeQuantum = preset.timeQuantum;
        state.simulationResult = null;
        state.isResultStale = false;
        WorkspaceStorage.saveWorkspace(state);
        self.render(container, state, callbacks);
      });
    }

    // Update Skala Prioritas
    const prioOrderSelect = container.querySelector('#compare-priority-order');
    if (prioOrderSelect) {
      prioOrderSelect.addEventListener('change', (e) => {
        state.priorityOrder = e.target.value === 'desc' ? 'desc' : 'asc';
        WorkspaceStorage.saveWorkspace(state);
        self.render(container, state, callbacks);
      });
    }

    // Urutkan kolom tabel perbandingan
    container.querySelectorAll('[data-compare-sort]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-compare-sort');
        if (!key) return;
        if (self.sortState.key === key) {
          self.sortState.dir = self.sortState.dir === 'asc' ? 'desc' : 'asc';
        } else {
          self.sortState.key = key;
          self.sortState.dir = 'asc';
        }
        self.render(container, state, callbacks);
      });
    });

    const btnSortReset = container.querySelector('#btn-compare-sort-reset');
    if (btnSortReset) {
      btnSortReset.addEventListener('click', () => {
        self.sortState = { key: 'default', dir: 'asc' };
        self.render(container, state, callbacks);
      });
    }

    // Ekspor Benchmark CSV
    const btnCompareCsv = container.querySelector('#btn-compare-export-csv');
    if (btnCompareCsv && exportContext) {
      btnCompareCsv.addEventListener('click', () => {
        const csvStr = CSVUtils.benchmarkToCSV(
          exportContext.benchmarkResults,
          exportContext.processes,
          exportContext.quantumRows
        );
        CSVUtils.downloadCSV('benchmark-cpu-scheduling.csv', csvStr);
      });
    }

    // Cetak / Save-as-PDF
    const btnComparePrint = container.querySelector('#btn-compare-print');
    if (btnComparePrint) {
      btnComparePrint.addEventListener('click', () => {
        if (typeof window !== 'undefined' && typeof window.print === 'function') {
          window.print();
        }
      });
    }

    // Ekspor Grafik Konsolidasi ke PNG
    const btnExportPng = container.querySelector('#btn-export-comparison-png');
    if (btnExportPng) {
      btnExportPng.addEventListener('click', () => {
        const canvas = container.querySelector('#consolidated-comparison-chart');
        VisualExport.downloadCanvasPNG('comparison-chart.png', canvas);
      });
    }
  }
};

export default ComparisonChartComponent;
