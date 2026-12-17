/**
 * CPU Scheduling Simulator - Results Table Component
 * Menampilkan tabel hasil perhitungan metrik setiap proses (AT, BT, CT, TAT, WT, RT),
 * ringkasan rata-rata & metrik sistem (CPU Utilization, Throughput, Context Switches),
 * serta Interactive Formula Inspector (sorot sel sumber + substitusi angka aktual).
 */

import { getProcessColor, escapeHtml, refreshIcons } from '../utils/helpers.js';
import { MetricCalculations } from '../utils/calculations.js';
import { CSVUtils } from '../utils/csv.js';

export const ResultTableComponent = {
  manualState: {
    active: false,
    inputs: {},
    checked: false
  },

  /**
   * Mengevaluasi jawaban hitungan manual siswa terhadap hasil engine
   */
  evaluateManualAnswers(results, userInputs = {}) {
    const metrics = ['completionTime', 'turnaroundTime', 'waitingTime', 'responseTime'];
    const details = {};
    let totalCells = 0;
    let correctCells = 0;

    (results?.processResults || []).forEach((row, idx) => {
      metrics.forEach(m => {
        totalCells++;
        const key = `${idx}:${m}`;
        const raw = userInputs[key];
        const hasVal = raw !== undefined && raw !== null && String(raw).trim() !== '';
        const parsed = hasVal ? Number(raw) : NaN;
        const expected = Number(row[m]);
        const isCorrect = hasVal && Number.isFinite(parsed) && parsed === expected;
        if (isCorrect) correctCells++;
        details[key] = { expected, userValue: raw ?? '', isCorrect };
      });
    });

    const scorePct = totalCells > 0 ? Math.round((correctCells / totalCells) * 100) : 0;
    return { totalCells, correctCells, scorePct, details };
  },

  /**
   * Membangun deskripsi substitusi rumus untuk sel tertentu
   */
  getFormulaInfo(results, rowIndex, metricKey) {
    const rows = results.processResults;
    if (rowIndex === 'avg') {
      const labels = {
        waitingTime: { name: 'Average Waiting Time (AWT)', symbol: 'Avg WT', formula: 'Σ WT / N', color: 'text-amber-400', val: results.averageWaitingTime },
        turnaroundTime: { name: 'Average Turnaround Time (ATAT)', symbol: 'Avg TAT', formula: 'Σ TAT / N', color: 'text-emerald-400', val: results.averageTurnaroundTime },
        responseTime: { name: 'Average Response Time (ART)', symbol: 'Avg RT', formula: 'Σ RT / N', color: 'text-blue-400', val: results.averageResponseTime }
      };
      const meta = labels[metricKey];
      if (!meta) return null;
      const vals = rows.map(r => r[metricKey]);
      return {
        title: meta.name,
        color: meta.color,
        expression: `${meta.symbol} = ${meta.formula}`,
        substitution: `(${vals.join(' + ')}) / ${rows.length} = ${meta.val}`,
        sources: [],
        highlightCol: metricKey
      };
    }

    const row = rows[Number(rowIndex)];
    if (!row) return null;

    if (metricKey === 'turnaroundTime') {
      return {
        title: `Turnaround Time (${row.pid})`,
        color: 'text-emerald-400',
        expression: 'TAT = CT − AT',
        substitution: `${row.completionTime} − ${row.arrivalTime} = ${row.turnaroundTime}`,
        sources: ['completionTime', 'arrivalTime']
      };
    }
    if (metricKey === 'waitingTime') {
      return {
        title: `Waiting Time (${row.pid})`,
        color: 'text-amber-400',
        expression: 'WT = TAT − BT',
        substitution: `${row.turnaroundTime} − ${row.burstTime} = ${row.waitingTime}`,
        sources: ['turnaroundTime', 'burstTime']
      };
    }
    if (metricKey === 'responseTime') {
      return {
        title: `Response Time (${row.pid})`,
        color: 'text-purple-400',
        expression: 'RT = First Start − AT',
        substitution: `${row.firstStartTime} − ${row.arrivalTime} = ${row.responseTime}`,
        sources: ['arrivalTime']
      };
    }
    return null;
  },

  /**
   * Render tabel hasil dan kartu ringkasan
   */
  render(container, results = null, options = {}) {
    const el = typeof container === 'string' ? document.getElementById(container) : container;
    if (!el) return;

    if (!results || !results.processResults || results.processResults.length === 0) {
      this.manualState = { active: false, inputs: {}, checked: false };
      this.renderPlaceholder(el);
      return;
    }

    if (options.resetManual !== false && !options.preserveManual) {
      this.manualState = { active: false, inputs: {}, checked: false };
    }

    const rows = results.processResults;
    const hasPriority = rows.some(r => r.priority !== null && r.priority !== undefined);
    const sys = results.systemMetrics || {};
    const execSummary = MetricCalculations.summarizeProcessExecutions(results.ganttChart || []);
    const diagnostics = MetricCalculations.analyzeSimulationDiagnostics(results);
    const isManual = this.manualState.active;
    const evalRes = isManual && this.manualState.checked
      ? this.evaluateManualAnswers(results, this.manualState.inputs)
      : null;

    el.innerHTML = `
      <!-- Header Tabel Hasil -->
      <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div class="flex items-center space-x-2">
          <div class="w-7 h-7 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center border border-purple-500/20">
            <i data-lucide="calculator" class="w-4 h-4"></i>
          </div>
          <div>
            <h3 class="text-sm font-bold text-white">Tabel Hasil Perhitungan</h3>
            <p class="text-[11px] text-slate-400">Algoritma: <span class="text-purple-400 font-semibold">${results.algorithmName || 'Simulasi'}</span></p>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <button id="btn-toggle-manual-check" type="button" class="px-2.5 py-1 rounded-lg border text-[10px] font-semibold inline-flex items-center space-x-1 transition-all ${
            isManual
              ? 'bg-amber-600/25 border-amber-500 text-amber-200'
              : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-slate-700'
          }" title="Sembunyikan kunci dan uji kemampuan hitung manual Anda">
            <i data-lucide="edit" class="w-3 h-3"></i>
            <span>${isManual ? 'Keluar Uji Manual' : 'Uji Hitung Manual'}</span>
          </button>
          <button id="btn-print-results" type="button" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[10px] font-semibold inline-flex items-center space-x-1 transition-all" title="Cetak atau Simpan sebagai PDF">
            <i data-lucide="printer" class="w-3 h-3 text-blue-400"></i>
            <span>Cetak / PDF</span>
          </button>
          <button id="btn-export-results-csv" type="button" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[10px] font-semibold inline-flex items-center space-x-1 transition-all" title="Unduh hasil tabel ke CSV">
            <i data-lucide="download" class="w-3 h-3 text-emerald-400"></i>
            <span>Ekspor CSV</span>
          </button>
          <button id="btn-compare-from-results" type="button" data-view="comparison" class="px-2.5 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/40 text-[10px] font-semibold inline-flex items-center space-x-1 transition-all" title="Bandingkan dataset ini ke seluruh 7 algoritma">
            <i data-lucide="git-compare" class="w-3 h-3"></i>
            <span>Bandingkan</span>
          </button>
          <span class="text-[10px] bg-purple-950 text-purple-300 border border-purple-800/50 px-2 py-0.5 rounded font-mono">
            ${rows.length} Proses Selesai
          </span>
        </div>
      </div>

      <!-- Kartu Ringkasan Statistik Rata-rata -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
        <div class="p-3.5 rounded-xl bg-amber-950/20 border border-amber-800/40 space-y-1">
          <span class="text-[11px] font-semibold text-amber-400 uppercase tracking-wider block">Avg Waiting Time</span>
          <div class="flex items-baseline space-x-1.5">
            <span class="text-xl font-bold font-mono text-white tabular-nums">${isManual && !evalRes ? '???' : results.averageWaitingTime}</span>
            <span class="text-xs text-amber-400/80 font-mono">unit</span>
          </div>
          <span class="text-[10px] text-slate-400 block font-mono">Total WT / N</span>
        </div>

        <div class="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-800/40 space-y-1">
          <span class="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider block">Avg Turnaround Time</span>
          <div class="flex items-baseline space-x-1.5">
            <span class="text-xl font-bold font-mono text-white tabular-nums">${isManual && !evalRes ? '???' : results.averageTurnaroundTime}</span>
            <span class="text-xs text-emerald-400/80 font-mono">unit</span>
          </div>
          <span class="text-[10px] text-slate-400 block font-mono">Total TAT / N</span>
        </div>

        <div class="p-3.5 rounded-xl bg-blue-950/20 border border-blue-800/40 space-y-1">
          <span class="text-[11px] font-semibold text-blue-400 uppercase tracking-wider block">Avg Response Time</span>
          <div class="flex items-baseline space-x-1.5">
            <span class="text-xl font-bold font-mono text-white tabular-nums">${isManual && !evalRes ? '???' : results.averageResponseTime}</span>
            <span class="text-xs text-blue-400/80 font-mono">unit</span>
          </div>
          <span class="text-[10px] text-slate-400 block font-mono">Total RT / N</span>
        </div>
      </div>

      <!-- Strip Metrik Sistem -->
      <div class="grid grid-cols-3 gap-2.5 text-[11px]">
        <div class="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800 flex items-center justify-between">
          <span class="text-slate-400">CPU Utilization</span>
          <span class="font-mono font-bold text-emerald-400 tabular-nums">${sys.cpuUtilization ?? 100}%</span>
        </div>
        <div class="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800 flex items-center justify-between">
          <span class="text-slate-400">Throughput</span>
          <span class="font-mono font-bold text-cyan-400 tabular-nums">${sys.throughput ?? 0}/u</span>
        </div>
        <div class="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800 flex items-center justify-between">
          <span class="text-slate-400">Context Switch</span>
          <span class="font-mono font-bold text-amber-400 tabular-nums">${sys.contextSwitches ?? 0}x</span>
        </div>
      </div>

      <!-- Tabel Detail Setiap Proses (dengan Interactive Formula Inspector) -->
      <div class="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60 mt-2">
        <table class="w-full text-left text-xs">
          <thead>
            <tr class="bg-slate-800/70 text-slate-400 font-semibold border-b border-slate-800 text-[11px]">
              <th class="py-2.5 px-3">PID</th>
              <th class="py-2.5 px-3">Arrival (AT)</th>
              <th class="py-2.5 px-3">Burst (BT)</th>
              ${hasPriority ? `<th class="py-2.5 px-3 text-amber-400">Priority</th>` : ''}
              <th class="py-2.5 px-3 text-blue-400">Completion (CT)</th>
              <th class="py-2.5 px-3 text-emerald-400">Turnaround (TAT)</th>
              <th class="py-2.5 px-3 text-amber-400">Waiting (WT)</th>
              <th class="py-2.5 px-3 text-purple-400">Response (RT)</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/60 text-slate-200 font-mono text-[11px] tabular-nums">
            ${rows.map((row, idx) => {
              const color = getProcessColor(row.pid);
              if (isManual) {
                const renderManualInput = (metricKey) => {
                  const key = `${idx}:${metricKey}`;
                  const val = this.manualState.inputs[key] ?? '';
                  const check = evalRes?.details[key];
                  let borderCls = 'border-slate-700 bg-slate-950 text-white';
                  if (check) {
                    borderCls = check.isCorrect
                      ? 'border-emerald-500 bg-emerald-950/40 text-emerald-200'
                      : 'border-rose-500 bg-rose-950/40 text-rose-200';
                  }
                  return `
                    <td class="py-2 px-2">
                      <div class="flex items-center space-x-1">
                        <input type="number" step="1" data-manual-input="${key}" value="${val}" class="w-14 border rounded px-1.5 py-1 text-xs font-mono text-center focus:outline-none focus:border-blue-400 ${borderCls}" placeholder="?">
                        ${check && !check.isCorrect ? `<span class="text-[10px] text-emerald-400 font-bold" title="Jawaban benar: ${check.expected}">→${check.expected}</span>` : ''}
                      </div>
                    </td>
                  `;
                };

                return `
                  <tr class="hover:bg-slate-800/40 transition-colors" data-result-row="${idx}">
                    <td class="py-2.5 px-3 font-bold flex items-center space-x-1.5">
                      <span class="w-2 h-2 rounded-full inline-block" style="background-color: ${color}"></span>
                      <span>${escapeHtml(row.pid)}</span>
                    </td>
                    <td class="py-2.5 px-3 text-slate-300">${row.arrivalTime}</td>
                    <td class="py-2.5 px-3 text-slate-300">${row.burstTime}</td>
                    ${hasPriority ? `<td class="py-2.5 px-3 text-amber-300">${row.priority ?? '-'}</td>` : ''}
                    ${renderManualInput('completionTime')}
                    ${renderManualInput('turnaroundTime')}
                    ${renderManualInput('waitingTime')}
                    ${renderManualInput('responseTime')}
                  </tr>
                `;
              }

              const pidKey = String(row.pid || '').trim().toUpperCase();
              const execInfo = execSummary[pidKey];
              return `
                <tr class="hover:bg-slate-800/40 transition-colors" data-result-row="${idx}">
                  <td class="py-2.5 px-3">
                    <div class="font-bold flex items-center space-x-1.5">
                      <span class="w-2 h-2 rounded-full inline-block shrink-0" style="background-color: ${color}"></span>
                      <span>${escapeHtml(row.pid)}</span>
                      ${execInfo && execInfo.preemptions > 0 ? `<span class="text-[9px] px-1.5 py-0.5 rounded bg-rose-950/70 border border-rose-700/50 text-rose-300 font-sans font-semibold" title="Terinterupsi ${execInfo.preemptions}x (${execInfo.segmentCount} segmen)">${execInfo.segmentCount} seg</span>` : ''}
                    </div>
                    ${execInfo ? `<div class="text-[10px] text-slate-400 font-normal pl-3.5 mt-0.5" title="Interval eksekusi CPU">[${execInfo.intervalsText}]</div>` : ''}
                  </td>
                  <td class="py-2.5 px-3 text-slate-300 transition-colors" data-cell-row="${idx}" data-cell-col="arrivalTime">${row.arrivalTime}</td>
                  <td class="py-2.5 px-3 text-slate-300 transition-colors" data-cell-row="${idx}" data-cell-col="burstTime">${row.burstTime}</td>
                  ${hasPriority ? `<td class="py-2.5 px-3 text-amber-300">${row.priority ?? '-'}</td>` : ''}
                  <td class="py-2.5 px-3 font-semibold text-blue-400 transition-colors" data-cell-row="${idx}" data-cell-col="completionTime">${row.completionTime}</td>
                  <td tabindex="0" class="inspect-cell py-2.5 px-3 font-semibold text-emerald-400 cursor-help underline decoration-dotted decoration-emerald-500/50 underline-offset-4 transition-colors focus:outline-none" data-inspect-row="${idx}" data-inspect-metric="turnaroundTime" data-cell-row="${idx}" data-cell-col="turnaroundTime">${row.turnaroundTime}</td>
                  <td tabindex="0" class="inspect-cell py-2.5 px-3 font-semibold text-amber-400 cursor-help underline decoration-dotted decoration-amber-500/50 underline-offset-4 transition-colors focus:outline-none" data-inspect-row="${idx}" data-inspect-metric="waitingTime" data-cell-row="${idx}" data-cell-col="waitingTime">${row.waitingTime}</td>
                  <td tabindex="0" class="inspect-cell py-2.5 px-3 font-semibold text-purple-400 cursor-help underline decoration-dotted decoration-purple-500/50 underline-offset-4 transition-colors focus:outline-none" data-inspect-row="${idx}" data-inspect-metric="responseTime" data-cell-row="${idx}" data-cell-col="responseTime">${row.responseTime}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
          ${isManual ? '' : `
          <tfoot>
            <tr class="bg-slate-800/50 border-t border-slate-700 font-mono text-[11px] tabular-nums">
              <td class="py-2.5 px-3 font-sans font-bold text-slate-300" colspan="${hasPriority ? 5 : 4}">Rata-rata</td>
              <td tabindex="0" class="inspect-cell py-2.5 px-3 font-bold text-emerald-400 cursor-help underline decoration-dotted decoration-emerald-500/50 underline-offset-4 focus:outline-none" data-inspect-row="avg" data-inspect-metric="turnaroundTime">${results.averageTurnaroundTime}</td>
              <td tabindex="0" class="inspect-cell py-2.5 px-3 font-bold text-amber-400 cursor-help underline decoration-dotted decoration-amber-500/50 underline-offset-4 focus:outline-none" data-inspect-row="avg" data-inspect-metric="waitingTime">${results.averageWaitingTime}</td>
              <td tabindex="0" class="inspect-cell py-2.5 px-3 font-bold text-purple-400 cursor-help underline decoration-dotted decoration-purple-500/50 underline-offset-4 focus:outline-none" data-inspect-row="avg" data-inspect-metric="responseTime">${results.averageResponseTime}</td>
            </tr>
          </tfoot>
          `}
        </table>
      </div>

      ${isManual ? `
        <div class="p-3.5 rounded-xl bg-amber-950/20 border border-amber-700/50 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div class="text-slate-200">
            ${evalRes
              ? `Skor Hitungan Manual: <strong class="${evalRes.scorePct >= 75 ? 'text-emerald-400' : 'text-amber-300'} font-mono">${evalRes.correctCells}/${evalRes.totalCells} sel benar (${evalRes.scorePct}%)</strong>`
              : 'Hitung nilai CT, TAT, WT, dan RT berdasarkan Gantt Chart di atas, lalu klik periksa.'}
          </div>
          <div class="flex items-center space-x-2">
            <button id="btn-manual-clear" type="button" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-[11px] font-medium">Kosongkan</button>
            <button id="btn-manual-verify" type="button" class="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold">Periksa Jawaban Saya</button>
          </div>
        </div>
      ` : `
        <!-- Interactive Formula Inspector Bar -->
        <div id="formula-inspector-bar" class="p-3 rounded-xl bg-slate-900/70 border border-slate-700/80 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-all">
          <div class="flex items-center space-x-2 text-slate-400 text-[11px]">
            <i data-lucide="sigma" class="w-4 h-4 text-blue-400 shrink-0"></i>
            <span>Arahkan kursor atau klik nilai <strong class="text-emerald-400">TAT</strong>, <strong class="text-amber-400">WT</strong>, <strong class="text-purple-400">RT</strong>, atau <strong class="text-slate-200">Rata-rata</strong> untuk inspeksi substitusi rumus.</span>
          </div>
        </div>

        ${diagnostics.length > 0 ? `
          <!-- Diagnostik Deterministik Simulasi -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-2 text-[11px]">
            ${diagnostics.map(d => {
              const toneMap = {
                emerald: 'bg-emerald-950/25 border-emerald-800/40 text-emerald-300',
                amber: 'bg-amber-950/25 border-amber-800/40 text-amber-300',
                blue: 'bg-blue-950/25 border-blue-800/40 text-blue-300',
                rose: 'bg-rose-950/25 border-rose-800/40 text-rose-300'
              };
              const cls = toneMap[d.tone] || toneMap.blue;
              return `
                <div class="p-2.5 rounded-lg border ${cls} space-y-0.5">
                  <div class="text-[10px] font-bold uppercase tracking-wider">${d.label}</div>
                  <p class="text-slate-300 leading-snug">${d.detail}</p>
                </div>
              `;
            }).join('')}
          </div>
        ` : ''}
      `}

      <!-- Keterangan Rumus Perhitungan -->
      <div class="p-3 rounded-lg bg-slate-900/40 border border-slate-800 text-[10px] text-slate-400 font-mono flex flex-wrap gap-x-4 gap-y-1">
        <span><strong class="text-blue-400">CT</strong>: Waktu Selesai</span>
        <span><strong class="text-emerald-400">TAT</strong> = CT − AT</span>
        <span><strong class="text-amber-400">WT</strong> = TAT − BT</span>
        <span><strong class="text-purple-400">RT</strong> = First Start − AT</span>
      </div>
    `;

    this.attachInspectorListeners(el, results);
    refreshIcons();
  },

  /**
   * Memasang event hover/focus/click untuk menyorot sel sumber & menampilkan substitusi rumus
   */
  attachInspectorListeners(el, results) {
    const inspectorBar = el.querySelector('#formula-inspector-bar');
    const allCells = el.querySelectorAll('[data-cell-row][data-cell-col]');
    const inspectCells = el.querySelectorAll('.inspect-cell');

    const clearHighlights = () => {
      allCells.forEach(c => {
        c.classList.remove('ring-2', 'ring-inset', 'ring-blue-400', 'bg-blue-500/15', 'ring-white/40');
      });
    };

    const showInspection = (rowIdx, metricKey, triggerEl) => {
      clearHighlights();
      const info = this.getFormulaInfo(results, rowIdx, metricKey);
      if (!info || !inspectorBar) return;

      if (triggerEl) {
        triggerEl.classList.add('ring-2', 'ring-inset', 'ring-white/40', 'bg-blue-500/15');
      }

      if (rowIdx === 'avg' && info.highlightCol) {
        el.querySelectorAll(`[data-cell-col="${info.highlightCol}"]`).forEach(c => {
          c.classList.add('ring-2', 'ring-inset', 'ring-blue-400', 'bg-blue-500/15');
        });
      } else {
        info.sources.forEach(srcCol => {
          const srcCell = el.querySelector(`[data-cell-row="${rowIdx}"][data-cell-col="${srcCol}"]`);
          if (srcCell) {
            srcCell.classList.add('ring-2', 'ring-inset', 'ring-blue-400', 'bg-blue-500/15');
          }
        });
      }

      inspectorBar.innerHTML = `
        <div class="flex items-center space-x-2">
          <span class="px-2 py-0.5 rounded bg-blue-950 border border-blue-700/50 text-[10px] font-bold ${info.color}">${info.title}</span>
          <span class="font-mono text-[11px] text-slate-300">${info.expression}</span>
        </div>
        <div class="font-mono text-xs font-bold text-white bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-700 tabular-nums">
          ${info.substitution}
        </div>
      `;
    };

    inspectCells.forEach(cell => {
      const rowIdx = cell.getAttribute('data-inspect-row');
      const metricKey = cell.getAttribute('data-inspect-metric');
      cell.addEventListener('mouseenter', () => showInspection(rowIdx, metricKey, cell));
      cell.addEventListener('focus', () => showInspection(rowIdx, metricKey, cell));
      cell.addEventListener('click', () => showInspection(rowIdx, metricKey, cell));
    });

    const btnExport = el.querySelector('#btn-export-results-csv');
    if (btnExport) {
      btnExport.addEventListener('click', () => {
        const slug = String(results.algorithm || 'simulasi').toLowerCase();
        CSVUtils.downloadCSV(`hasil-${slug}.csv`, CSVUtils.resultsToCSV(results));
      });
    }

    const btnPrint = el.querySelector('#btn-print-results');
    if (btnPrint) {
      btnPrint.addEventListener('click', () => {
        if (typeof window !== 'undefined' && typeof window.print === 'function') {
          window.print();
        }
      });
    }

    el.querySelector('#btn-toggle-manual-check')?.addEventListener('click', () => {
      this.manualState.active = !this.manualState.active;
      this.manualState.checked = false;
      this.render(el, results, { preserveManual: true });
    });

    el.querySelectorAll('[data-manual-input]').forEach(inp => {
      inp.addEventListener('input', (e) => {
        const key = e.target.getAttribute('data-manual-input');
        this.manualState.inputs[key] = e.target.value;
      });
    });

    el.querySelector('#btn-manual-verify')?.addEventListener('click', () => {
      this.manualState.checked = true;
      this.render(el, results, { preserveManual: true });
    });

    el.querySelector('#btn-manual-clear')?.addEventListener('click', () => {
      this.manualState.inputs = {};
      this.manualState.checked = false;
      this.render(el, results, { preserveManual: true });
    });
  },

  /**
   * Mengembalikan tampilan ke kondisi placeholder default bersih
   */
  renderPlaceholder(container) {
    const el = typeof container === 'string' ? document.getElementById(container) : container;
    if (!el) return;

    el.innerHTML = `
      <div class="flex items-center justify-between pb-3 border-b border-slate-800">
        <h3 class="text-sm font-bold text-white flex items-center space-x-2">
          <i data-lucide="calculator" class="w-4 h-4 text-purple-400"></i>
          <span>Tabel Hasil & Metrik Rata-rata</span>
        </h3>
        <span class="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono">Belum Dijalankan</span>
      </div>
      <div class="py-10 text-center text-slate-400 text-xs space-y-2">
        <div class="w-10 h-10 rounded-xl bg-slate-800/80 mx-auto flex items-center justify-center text-slate-500 border border-slate-700">
          <i data-lucide="table" class="w-5 h-5"></i>
        </div>
        <p class="text-slate-400 font-medium">Tabel Hasil Perhitungan Siap</p>
        <p class="text-[11px] text-slate-500 max-w-sm mx-auto">
          Hasil Completion Time (CT), Turnaround Time (TAT), Waiting Time (WT), dan Response Time (RT) akan dihitung otomatis saat simulasi dijalankan.
        </p>
      </div>
    `;

    refreshIcons();
  }
};

export default ResultTableComponent;
