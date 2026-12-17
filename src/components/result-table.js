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
        waitingTime: { name: 'Average Waiting Time (AWT)', symbol: 'Avg WT', formula: 'Σ WT / N', color: 'text-amber-800', val: results.averageWaitingTime },
        turnaroundTime: { name: 'Average Turnaround Time (ATAT)', symbol: 'Avg TAT', formula: 'Σ TAT / N', color: 'text-emerald-800', val: results.averageTurnaroundTime },
        responseTime: { name: 'Average Response Time (ART)', symbol: 'Avg RT', formula: 'Σ RT / N', color: 'text-blue-800', val: results.averageResponseTime }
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
        color: 'text-emerald-800',
        expression: 'TAT = CT − AT',
        substitution: `${row.completionTime} − ${row.arrivalTime} = ${row.turnaroundTime}`,
        sources: ['completionTime', 'arrivalTime']
      };
    }
    if (metricKey === 'waitingTime') {
      return {
        title: `Waiting Time (${row.pid})`,
        color: 'text-amber-800',
        expression: 'WT = TAT − BT',
        substitution: `${row.turnaroundTime} − ${row.burstTime} = ${row.waitingTime}`,
        sources: ['turnaroundTime', 'burstTime']
      };
    }
    if (metricKey === 'responseTime') {
      return {
        title: `Response Time (${row.pid})`,
        color: 'text-purple-800',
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
      <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-zinc-950">
        <div>
          <h3 class="text-sm font-extrabold text-zinc-950">Hasil &amp; Metrik Perhitungan</h3>
          <p class="text-[11px] text-zinc-700 font-medium">${results.algorithmName || 'Simulasi'} • <span class="font-mono font-bold text-zinc-950">${rows.length} proses</span></p>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <button id="btn-toggle-manual-check" type="button" class="nb-btn px-2.5 py-1 rounded-md text-[11px] font-bold inline-flex items-center space-x-1 ${
            isManual
              ? 'bg-[#FFE14D] text-zinc-950'
              : 'bg-white hover:bg-[#FEF9C3] text-zinc-950'
          }" title="Sembunyikan kunci dan uji kemampuan hitung manual Anda">
            <i data-lucide="edit" class="w-3 h-3"></i>
            <span>${isManual ? 'Keluar Uji Manual' : 'Uji Hitung Manual'}</span>
          </button>
          <button id="btn-print-results" type="button" class="nb-btn px-2.5 py-1 rounded-md bg-white hover:bg-[#F3EFE4] text-zinc-950 text-[11px] font-bold inline-flex items-center space-x-1" title="Cetak atau Simpan sebagai PDF">
            <i data-lucide="printer" class="w-3 h-3"></i>
            <span>PDF</span>
          </button>
          <button id="btn-export-results-csv" type="button" class="nb-btn px-2.5 py-1 rounded-md bg-white hover:bg-[#DCFCE7] text-zinc-950 text-[11px] font-bold inline-flex items-center space-x-1" title="Unduh hasil tabel ke CSV">
            <i data-lucide="download" class="w-3 h-3"></i>
            <span>CSV</span>
          </button>
          <button id="btn-compare-from-results" type="button" data-view="comparison" class="nb-btn px-2.5 py-1 rounded-md bg-[#60A5FA] hover:bg-[#3B82F6] text-zinc-950 text-[11px] font-extrabold inline-flex items-center space-x-1" title="Bandingkan dataset ini ke seluruh 7 algoritma">
            <i data-lucide="git-compare" class="w-3 h-3"></i>
            <span>Bandingkan</span>
          </button>
        </div>
      </div>

      <!-- Strip Ringkasan Metrik Rata-rata & Sistem -->
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        <div class="p-3 rounded-lg bg-[#FEF9C3] border-2 border-zinc-950 space-y-0.5">
          <span class="text-[10px] font-bold text-zinc-800 block">Avg Waiting</span>
          <span class="text-base font-extrabold font-mono text-zinc-950 tabular-nums">${isManual && !evalRes ? '???' : `${results.averageWaitingTime}u`}</span>
        </div>
        <div class="p-3 rounded-lg bg-[#DCFCE7] border-2 border-zinc-950 space-y-0.5">
          <span class="text-[10px] font-bold text-zinc-800 block">Avg Turnaround</span>
          <span class="text-base font-extrabold font-mono text-zinc-950 tabular-nums">${isManual && !evalRes ? '???' : `${results.averageTurnaroundTime}u`}</span>
        </div>
        <div class="p-3 rounded-lg bg-[#DBEAFE] border-2 border-zinc-950 space-y-0.5">
          <span class="text-[10px] font-bold text-zinc-800 block">Avg Response</span>
          <span class="text-base font-extrabold font-mono text-zinc-950 tabular-nums">${isManual && !evalRes ? '???' : `${results.averageResponseTime}u`}</span>
        </div>
        <div class="p-3 rounded-lg bg-[#FAF7F0] border-2 border-zinc-950 space-y-0.5">
          <span class="text-[10px] font-bold text-zinc-700 block">CPU Util</span>
          <span class="text-base font-extrabold font-mono text-zinc-950 tabular-nums">${sys.cpuUtilization ?? 100}%</span>
        </div>
        <div class="p-3 rounded-lg bg-[#FAF7F0] border-2 border-zinc-950 space-y-0.5">
          <span class="text-[10px] font-bold text-zinc-700 block">Throughput</span>
          <span class="text-base font-extrabold font-mono text-zinc-950 tabular-nums">${sys.throughput ?? 0}/u</span>
        </div>
        <div class="p-3 rounded-lg bg-[#FAF7F0] border-2 border-zinc-950 space-y-0.5">
          <span class="text-[10px] font-bold text-zinc-700 block">Context Switch</span>
          <span class="text-base font-extrabold font-mono text-zinc-950 tabular-nums">${sys.contextSwitches ?? 0}x</span>
        </div>
      </div>

      <!-- Tabel Detail Setiap Proses (dengan Interactive Formula Inspector) -->
      <div class="overflow-x-auto rounded-lg border-2 border-zinc-950 bg-white">
        <table class="w-full text-left text-xs">
          <thead>
            <tr class="bg-[#F3EFE4] text-zinc-950 font-extrabold border-b-2 border-zinc-950 text-[11px]">
              <th class="py-2.5 px-3">PID</th>
              <th class="py-2.5 px-3">AT</th>
              <th class="py-2.5 px-3">BT</th>
              ${hasPriority ? `<th class="py-2.5 px-3">Prio</th>` : ''}
              <th class="py-2.5 px-3">CT</th>
              <th class="py-2.5 px-3">TAT</th>
              <th class="py-2.5 px-3">WT</th>
              <th class="py-2.5 px-3">RT</th>
            </tr>
          </thead>
          <tbody class="divide-y-2 divide-zinc-200 text-zinc-950 font-mono text-[11px] tabular-nums">
            ${rows.map((row, idx) => {
              const color = getProcessColor(row.pid);
              if (isManual) {
                const renderManualInput = (metricKey) => {
                  const key = `${idx}:${metricKey}`;
                  const val = this.manualState.inputs[key] ?? '';
                  const check = evalRes?.details[key];
                  let borderCls = 'border-zinc-950 bg-white text-zinc-950';
                  if (check) {
                    borderCls = check.isCorrect
                      ? 'border-zinc-950 bg-[#DCFCE7] text-zinc-950 font-extrabold'
                      : 'border-zinc-950 bg-[#FECDD3] text-zinc-950 font-extrabold';
                  }
                  return `
                    <td class="py-2 px-2">
                      <div class="flex items-center space-x-1">
                        <input type="number" step="1" data-manual-input="${key}" value="${val}" class="w-14 border-2 rounded px-1.5 py-1 text-xs font-mono text-center focus:outline-none ${borderCls}" placeholder="?">
                        ${check && !check.isCorrect ? `<span class="text-[10px] text-emerald-800 font-extrabold" title="Jawaban benar: ${check.expected}">→${check.expected}</span>` : ''}
                      </div>
                    </td>
                  `;
                };

                return `
                  <tr class="hover:bg-[#FAF7F0] transition-colors" data-result-row="${idx}">
                    <td class="py-2.5 px-3 font-extrabold flex items-center space-x-1.5">
                      <span class="w-2.5 h-2.5 rounded-full inline-block border border-zinc-950" style="background-color: ${color}"></span>
                      <span>${escapeHtml(row.pid)}</span>
                    </td>
                    <td class="py-2.5 px-3 font-semibold text-zinc-800">${row.arrivalTime}</td>
                    <td class="py-2.5 px-3 font-semibold text-zinc-800">${row.burstTime}</td>
                    ${hasPriority ? `<td class="py-2.5 px-3 font-semibold text-zinc-900">${row.priority ?? '-'}</td>` : ''}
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
                <tr class="hover:bg-[#FAF7F0] transition-colors" data-result-row="${idx}">
                  <td class="py-2.5 px-3">
                    <div class="font-extrabold flex items-center space-x-1.5">
                      <span class="w-2.5 h-2.5 rounded-full inline-block shrink-0 border border-zinc-950" style="background-color: ${color}"></span>
                      <span>${escapeHtml(row.pid)}</span>
                      ${execInfo && execInfo.preemptions > 0 ? `<span class="text-[9px] px-1.5 py-0.5 rounded bg-[#FECDD3] border border-zinc-950 text-zinc-950 font-sans font-extrabold" title="Terinterupsi ${execInfo.preemptions}x (${execInfo.segmentCount} segmen)">${execInfo.segmentCount} seg</span>` : ''}
                    </div>
                    ${execInfo ? `<div class="text-[10px] text-zinc-600 font-semibold pl-4 mt-0.5" title="Interval eksekusi CPU">[${execInfo.intervalsText}]</div>` : ''}
                  </td>
                  <td class="py-2.5 px-3 text-zinc-700 font-semibold transition-colors" data-cell-row="${idx}" data-cell-col="arrivalTime">${row.arrivalTime}</td>
                  <td class="py-2.5 px-3 text-zinc-700 font-semibold transition-colors" data-cell-row="${idx}" data-cell-col="burstTime">${row.burstTime}</td>
                  ${hasPriority ? `<td class="py-2.5 px-3 text-zinc-800 font-semibold">${row.priority ?? '-'}</td>` : ''}
                  <td class="py-2.5 px-3 font-extrabold text-zinc-950 transition-colors" data-cell-row="${idx}" data-cell-col="completionTime">${row.completionTime}</td>
                  <td tabindex="0" class="inspect-cell py-2.5 px-3 font-extrabold text-emerald-800 cursor-help underline decoration-2 decoration-emerald-700/60 underline-offset-4 transition-colors focus:outline-none" data-inspect-row="${idx}" data-inspect-metric="turnaroundTime" data-cell-row="${idx}" data-cell-col="turnaroundTime">${row.turnaroundTime}</td>
                  <td tabindex="0" class="inspect-cell py-2.5 px-3 font-extrabold text-amber-800 cursor-help underline decoration-2 decoration-amber-700/60 underline-offset-4 transition-colors focus:outline-none" data-inspect-row="${idx}" data-inspect-metric="waitingTime" data-cell-row="${idx}" data-cell-col="waitingTime">${row.waitingTime}</td>
                  <td tabindex="0" class="inspect-cell py-2.5 px-3 font-extrabold text-purple-800 cursor-help underline decoration-2 decoration-purple-700/60 underline-offset-4 transition-colors focus:outline-none" data-inspect-row="${idx}" data-inspect-metric="responseTime" data-cell-row="${idx}" data-cell-col="responseTime">${row.responseTime}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
          ${isManual ? '' : `
          <tfoot>
            <tr class="bg-[#F3EFE4] border-t-2 border-zinc-950 font-mono text-[11px] tabular-nums">
              <td class="py-2.5 px-3 font-sans font-extrabold text-zinc-950" colspan="${hasPriority ? 5 : 4}">Rata-rata</td>
              <td tabindex="0" class="inspect-cell py-2.5 px-3 font-extrabold text-emerald-800 cursor-help underline decoration-2 underline-offset-4 focus:outline-none" data-inspect-row="avg" data-inspect-metric="turnaroundTime">${results.averageTurnaroundTime}</td>
              <td tabindex="0" class="inspect-cell py-2.5 px-3 font-extrabold text-amber-800 cursor-help underline decoration-2 underline-offset-4 focus:outline-none" data-inspect-row="avg" data-inspect-metric="waitingTime">${results.averageWaitingTime}</td>
              <td tabindex="0" class="inspect-cell py-2.5 px-3 font-extrabold text-purple-800 cursor-help underline decoration-2 underline-offset-4 focus:outline-none" data-inspect-row="avg" data-inspect-metric="responseTime">${results.averageResponseTime}</td>
            </tr>
          </tfoot>
          `}
        </table>
      </div>

      ${isManual ? `
        <div class="p-3.5 rounded-lg bg-[#FEF9C3] border-2 border-zinc-950 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div class="text-zinc-950 font-semibold">
            ${evalRes
              ? `Skor Hitungan Manual: <strong class="font-mono font-extrabold">${evalRes.correctCells}/${evalRes.totalCells} sel benar (${evalRes.scorePct}%)</strong>`
              : 'Hitung nilai CT, TAT, WT, dan RT berdasarkan Gantt Chart di atas, lalu klik periksa.'}
          </div>
          <div class="flex items-center space-x-2">
            <button id="btn-manual-clear" type="button" class="nb-btn px-3 py-1.5 rounded-lg bg-white text-zinc-950 text-[11px] font-bold">Kosongkan</button>
            <button id="btn-manual-verify" type="button" class="nb-btn px-3.5 py-1.5 rounded-lg bg-[#4ADE80] text-zinc-950 text-[11px] font-extrabold">Periksa Jawaban Saya</button>
          </div>
        </div>
      ` : `
        <!-- Interactive Formula Inspector Bar -->
        <div id="formula-inspector-bar" class="p-3 rounded-lg bg-[#FAF7F0] border-2 border-zinc-950 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div class="flex items-center space-x-2 text-zinc-800 font-medium text-[11px]">
            <i data-lucide="sigma" class="w-4 h-4 shrink-0"></i>
            <span>Arahkan kursor atau klik sel <strong class="text-emerald-800">TAT</strong>, <strong class="text-amber-800">WT</strong>, <strong class="text-purple-800">RT</strong>, atau <strong class="text-zinc-950">Rata-rata</strong> untuk melihat substitusi rumus.</span>
          </div>
        </div>

        ${diagnostics.length > 0 ? `
          <!-- Diagnostik Deterministik Simulasi -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-[11px]">
            ${diagnostics.map(d => `
              <div class="p-2.5 rounded-lg bg-white border-2 border-zinc-950 space-y-0.5">
                <div class="text-[10px] font-extrabold uppercase tracking-wider text-zinc-950">${d.label}</div>
                <p class="text-zinc-700 font-medium leading-snug">${d.detail}</p>
              </div>
            `).join('')}
          </div>
        ` : ''}
      `}

      <!-- Keterangan Rumus Perhitungan -->
      <div class="px-3 py-2 rounded-lg bg-[#F3EFE4] border-2 border-zinc-950 text-[10px] text-zinc-900 font-mono font-semibold flex flex-wrap gap-x-4 gap-y-1">
        <span><strong class="text-zinc-950">CT</strong> Selesai</span>
        <span><strong class="text-zinc-950">TAT</strong> = CT − AT</span>
        <span><strong class="text-zinc-950">WT</strong> = TAT − BT</span>
        <span><strong class="text-zinc-950">RT</strong> = First Start − AT</span>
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
        c.classList.remove('ring-2', 'ring-inset', 'ring-zinc-950', 'bg-[#FFE14D]', 'bg-[#FEF9C3]');
      });
    };

    const showInspection = (rowIdx, metricKey, triggerEl) => {
      clearHighlights();
      const info = this.getFormulaInfo(results, rowIdx, metricKey);
      if (!info || !inspectorBar) return;

      if (triggerEl) {
        triggerEl.classList.add('ring-2', 'ring-inset', 'ring-zinc-950', 'bg-[#FFE14D]');
      }

      if (rowIdx === 'avg' && info.highlightCol) {
        el.querySelectorAll(`[data-cell-col="${info.highlightCol}"]`).forEach(c => {
          c.classList.add('ring-2', 'ring-inset', 'ring-zinc-950', 'bg-[#FEF9C3]');
        });
      } else {
        info.sources.forEach(srcCol => {
          const srcCell = el.querySelector(`[data-cell-row="${rowIdx}"][data-cell-col="${srcCol}"]`);
          if (srcCell) {
            srcCell.classList.add('ring-2', 'ring-inset', 'ring-zinc-950', 'bg-[#FEF9C3]');
          }
        });
      }

      inspectorBar.innerHTML = `
        <div class="flex items-center space-x-2">
          <span class="px-2 py-0.5 rounded bg-[#FFE14D] border border-zinc-950 text-[10px] font-extrabold text-zinc-950">${info.title}</span>
          <span class="font-mono text-[11px] font-bold text-zinc-950">${info.expression}</span>
        </div>
        <div class="font-mono text-xs font-extrabold text-zinc-950 bg-white px-2.5 py-1 rounded-md border-2 border-zinc-950 tabular-nums">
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
      <div class="flex items-center justify-between pb-3 border-b-2 border-zinc-950">
        <h3 class="text-sm font-extrabold text-zinc-950 flex items-center space-x-2">
          <i data-lucide="calculator" class="w-4 h-4"></i>
          <span>Tabel Hasil &amp; Metrik Rata-rata</span>
        </h3>
        <span class="text-[10px] bg-[#F3EFE4] border border-zinc-950 text-zinc-950 px-2 py-0.5 rounded font-mono font-bold">Belum Dijalankan</span>
      </div>
      <div class="py-10 text-center text-zinc-700 text-xs space-y-2">
        <p class="text-zinc-950 font-bold">Tabel Hasil Perhitungan Siap</p>
        <p class="text-[11px] text-zinc-600 max-w-sm mx-auto">
          Hasil CT, TAT, WT, dan RT akan dihitung otomatis saat simulasi dijalankan.
        </p>
      </div>
    `;

    refreshIcons();
  }
};

export default ResultTableComponent;
