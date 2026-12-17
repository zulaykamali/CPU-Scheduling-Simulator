/**
 * CPU Scheduling Simulator - Gantt Chart Component
 * Tanggung jawab: Merender diagram Gantt secara proporsional berdasarkan durasi eksekusi,
 * menampilkan label PID, penanda waktu mulai & selesai, serta visualisasi blok CPU IDLE.
 */

import { getProcessColor, escapeHtml, refreshIcons } from '../utils/helpers.js';
import { buildProcessSwimlanes } from '../utils/timeline-snapshots.js';

export const GanttChartComponent = {
  getColor(pid) {
    return getProcessColor(pid);
  },

  /**
   * Menghitung skala piksel per unit waktu yang proporsional namun tetap terbaca
   */
  computeTrackLayout(ganttData = [], totalTime = 0) {
    const safeTotal = Math.max(1, Number(totalTime) || 1);
    const pxPerUnit = Math.max(22, Math.min(54, Math.floor(620 / safeTotal)));
    const items = ganttData.map(item => {
      const dur = Number(item.duration ?? (item.end - item.start)) || 1;
      const widthPx = Math.max(Math.round(dur * pxPerUnit), 38);
      return { ...item, duration: dur, widthPx };
    });
    const totalWidthPx = items.reduce((acc, it) => acc + it.widthPx, 0);
    return { items, totalWidthPx, pxPerUnit };
  },

  /**
   * Merender markup track Gantt + penanda waktu (dapat dipakai ulang oleh TimelinePlayer)
   */
  renderTimelineTrack(ganttData = [], totalTime = 0, options = {}) {
    const { items, totalWidthPx } = this.computeTrackLayout(ganttData, totalTime);
    const activeIndex = options.activeIndex ?? -1;
    const isClickable = Boolean(options.clickable);
    const isProgressive = Boolean(options.progressive);
    const safeTotal = Math.max(1, Number(totalTime) || 1);
    const executedSum = items.reduce((acc, it) => acc + it.duration, 0);
    const remainingFuture = isProgressive ? Math.max(0, safeTotal - executedSum) : 0;

    const pxPerUnit = Math.max(22, Math.min(54, Math.floor(620 / safeTotal)));
    const fullTargetWidth = isProgressive ? Math.max(Math.round(safeTotal * pxPerUnit), 420) : Math.max(totalWidthPx, 420);

    return `
      <div class="overflow-x-auto pb-3 pt-1">
        <div style="width: ${fullTargetWidth}px; min-width: 100%;">
          <!-- Blok-blok Gantt Chart -->
          <div class="flex items-stretch h-14 w-full rounded-lg overflow-hidden border-2 border-zinc-950 bg-[#F3EFE4] shadow-[3px_3px_0_#09090B]">
            ${items.map((item, idx) => {
              const color = this.getColor(item.pid);
              const isHighlighted = idx === activeIndex;
              const ringCls = isHighlighted ? 'ring-2 ring-zinc-950 ring-inset brightness-110 z-10' : '';
              const clickCls = isClickable ? 'cursor-pointer' : '';
              const clickAttr = isClickable ? `data-gantt-seg-index="${idx}"` : '';
              const widthStyle = isProgressive
                ? `width: ${(item.duration / safeTotal) * 100}%; flex: 0 0 ${(item.duration / safeTotal) * 100}%;`
                : `width: ${item.widthPx}px; flex: 1 0 ${item.widthPx}px;`;

              if (item.isIdle) {
                return `
                  <div 
                    ${clickAttr}
                    class="relative flex flex-col items-center justify-center border-r-2 border-zinc-950 ${remainingFuture === 0 ? 'last:border-r-0' : ''} transition-all group select-none ${ringCls} ${clickCls}"
                    style="${widthStyle} background: repeating-linear-gradient(45deg, #E4E4E7, #E4E4E7 7px, #F4F4F5 7px, #F4F4F5 14px);"
                    title="CPU IDLE (${item.start} - ${item.end}, durasi: ${item.duration})${isClickable ? ' • Klik untuk lompat ke langkah ini' : ''}"
                  >
                    <span class="text-[10px] font-mono font-extrabold text-zinc-900 tracking-wider">IDLE</span>
                    <span class="text-[9px] font-mono font-bold text-zinc-700">${item.duration}u</span>
                  </div>
                `;
              }

              return `
                <div 
                  ${clickAttr}
                  class="relative flex flex-col items-center justify-center border-r-2 border-zinc-950 ${remainingFuture === 0 ? 'last:border-r-0' : ''} transition-all hover:brightness-105 group select-none text-white ${ringCls} ${clickCls}"
                  style="${widthStyle} background-color: ${color};"
                  title="Proses ${escapeHtml(item.pid)} (${item.start} - ${item.end}, durasi: ${item.duration})${isClickable ? ' • Klik untuk lompat ke langkah ini' : ''}"
                >
                  <span class="text-xs font-extrabold font-mono tracking-wide drop-shadow-[0_1px_0_rgba(0,0,0,0.65)]">${escapeHtml(item.pid)}</span>
                  <span class="text-[10px] font-bold font-mono drop-shadow-[0_1px_0_rgba(0,0,0,0.65)]">${item.duration}u</span>
                </div>
              `;
            }).join('')}
            ${remainingFuture > 0 ? `
              <div
                style="width: ${(remainingFuture / safeTotal) * 100}%; flex: 0 0 ${(remainingFuture / safeTotal) * 100}%;"
                class="flex items-center justify-center bg-[#FAF7F0] text-[10px] font-mono font-semibold text-zinc-400 select-none"
              >
                ${items.length === 0 ? `t = 0 / ${safeTotal}u (Siap Diputar)` : ''}
              </div>
            ` : ''}
          </div>

          <!-- Titik Waktu di Bawah Blok Gantt (Time Markers) -->
          <div class="flex w-full pt-1 font-mono text-[11px] text-zinc-900">
            ${items.map((item, idx) => {
              const isLast = idx === items.length - 1;
              const markerStyle = isProgressive
                ? `width: ${(item.duration / safeTotal) * 100}%; flex: 0 0 ${(item.duration / safeTotal) * 100}%;`
                : `width: ${item.widthPx}px; flex: 1 0 ${item.widthPx}px;`;
              return `
                <div class="flex justify-between items-start relative" style="${markerStyle}">
                  <div class="flex flex-col items-start">
                    <span class="w-0.5 h-1.5 bg-zinc-950 mb-0.5"></span>
                    <span class="text-left -ml-1 text-zinc-950 font-extrabold tabular-nums">${item.start}</span>
                  </div>
                  ${isLast ? `
                    <div class="flex flex-col items-end">
                      <span class="w-0.5 h-1.5 bg-zinc-950 mb-0.5"></span>
                      <span class="text-right -mr-1 px-1 rounded bg-[#FFE14D] border border-zinc-950 text-zinc-950 font-extrabold tabular-nums">${item.end}</span>
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
            ${remainingFuture > 0 ? `
              <div class="flex justify-end items-start" style="width: ${(remainingFuture / safeTotal) * 100}%; flex: 0 0 ${(remainingFuture / safeTotal) * 100}%;">
                <div class="flex flex-col items-end">
                  <span class="w-0.5 h-1.5 bg-zinc-400 mb-0.5"></span>
                  <span class="text-right -mr-1 text-zinc-500 font-bold tabular-nums">${safeTotal}</span>
                </div>
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  },

  /**
   * Merender track status per proses (Swimlane) sejajar di bawah Gantt CPU
   * Menampilkan kapan proses tiba & antre saat proses lain jalan, serta kapan proses terjeda/belum selesai.
   */
  renderProcessSwimlanes(processes = [], result = null, options = {}) {
    if (!result || !Array.isArray(processes) || processes.length === 0) return '';
    const totalTime = Number(result.totalExecutionTime) || 0;
    if (totalTime <= 0) return '';

    const safeTotal = Math.max(1, totalTime);
    const uptoTime = options.uptoTime !== undefined ? Number(options.uptoTime) : safeTotal;
    const lanes = buildProcessSwimlanes(processes, result, uptoTime);
    if (lanes.length === 0) return '';

    const pxPerUnit = Math.max(22, Math.min(54, Math.floor(620 / safeTotal)));
    const fullTargetWidth = Math.max(Math.round(safeTotal * pxPerUnit), 420);
    const remainingFuture = Math.max(0, safeTotal - uptoTime);

    return `
      <div class="space-y-2 pt-1">
        <div class="flex flex-wrap items-center justify-between gap-2 text-[10px]">
          <span class="font-extrabold uppercase tracking-wider text-zinc-950">Jejak Status Tiap Proses (t = 0–${uptoTime})</span>
          <div class="flex flex-wrap items-center gap-2 font-mono font-bold text-zinc-800">
            <span class="inline-flex items-center space-x-1"><span class="w-2.5 h-2.5 rounded-sm bg-[#60A5FA] border border-zinc-950 inline-block"></span><span>Eksekusi</span></span>
            <span class="inline-flex items-center space-x-1"><span class="w-2.5 h-2.5 rounded-sm bg-[#FEF9C3] border border-zinc-950 inline-block"></span><span>Tiba &amp; Antre</span></span>
            <span class="inline-flex items-center space-x-1"><span class="w-2.5 h-2.5 rounded-sm bg-[#FECDD3] border border-zinc-950 inline-block"></span><span>Belum Selesai (Tertunda)</span></span>
            <span class="inline-flex items-center space-x-1"><span class="w-2.5 h-2.5 rounded-sm bg-[#DCFCE7] border border-zinc-950 inline-block"></span><span>Selesai</span></span>
          </div>
        </div>

        <div class="overflow-x-auto pb-1">
          <div style="width: ${fullTargetWidth}px; min-width: 100%;" class="rounded-lg border-2 border-zinc-950 bg-white divide-y-2 divide-zinc-950 overflow-hidden">
            ${lanes.map(lane => {
              const color = this.getColor(lane.pid);
              const arrivedByNow = lane.arrivalTime <= uptoTime;
              const isDoneByNow = uptoTime >= lane.completionTime;
              return `
                <div class="flex items-stretch h-7">
                  <div class="w-20 shrink-0 px-2 bg-[#F3EFE4] border-r-2 border-zinc-950 flex items-center justify-between text-[10px] font-mono font-extrabold text-zinc-950">
                    <span class="flex items-center space-x-1">
                      <span class="w-2 h-2 rounded-full border border-zinc-950" style="background-color: ${color}"></span>
                      <span>${escapeHtml(lane.pid)}</span>
                    </span>
                    <span class="text-[9px] ${arrivedByNow ? 'text-zinc-950' : 'text-zinc-500'}">@${lane.arrivalTime}</span>
                  </div>
                  <div class="flex-1 flex items-stretch bg-[#FAF7F0]">
                    ${lane.segments.map(seg => {
                      const pct = (seg.duration / safeTotal) * 100;
                      const styleBase = `width: ${pct}%; flex: 0 0 ${pct}%;`;
                      if (seg.state === 'running') {
                        return `<div style="${styleBase} background-color: ${color};" class="border-r border-zinc-950/60 flex items-center justify-center text-[9px] font-mono font-extrabold text-white" title="${escapeHtml(lane.pid)} Eksekusi CPU (${seg.start}–${seg.end})">${seg.duration >= 1 ? 'RUN' : ''}</div>`;
                      }
                      if (seg.state === 'waiting_initial') {
                        return `<div style="${styleBase}" class="bg-[#FEF9C3] border-r border-zinc-950/40 flex items-center justify-center text-[9px] font-mono font-bold text-zinc-900" title="${escapeHtml(lane.pid)} Sudah tiba (AT=${lane.arrivalTime}) &amp; menunggu giliran (${seg.start}–${seg.end})">${seg.duration >= 2 ? 'ANTRE' : ''}</div>`;
                      }
                      if (seg.state === 'preempted_wait') {
                        return `<div style="${styleBase} background: repeating-linear-gradient(45deg, #FECDD3, #FECDD3 5px, #FFE4E6 5px, #FFE4E6 10px);" class="border-r border-zinc-950/50 flex items-center justify-center text-[9px] font-mono font-extrabold text-zinc-950" title="${escapeHtml(lane.pid)} Belum selesai / tertunda (${seg.start}–${seg.end})">${seg.duration >= 2 ? 'TERTUNDA' : ''}</div>`;
                      }
                      if (seg.state === 'completed') {
                        return `<div style="${styleBase}" class="bg-[#DCFCE7]/70 flex items-center justify-center text-[9px] font-mono font-bold text-emerald-900" title="${escapeHtml(lane.pid)} Selesai pada t=${lane.completionTime}">${seg.duration >= 2 ? '✔' : ''}</div>`;
                      }
                      return `<div style="${styleBase}" class="bg-[#FAF7F0]" title="${escapeHtml(lane.pid)} Belum tiba (tiba @t=${lane.arrivalTime})"></div>`;
                    }).join('')}
                    ${remainingFuture > 0 ? `<div style="width: ${(remainingFuture / safeTotal) * 100}%; flex: 0 0 ${(remainingFuture / safeTotal) * 100}%;" class="bg-white/60"></div>` : ''}
                  </div>
                  <div class="w-14 shrink-0 px-1.5 border-l-2 border-zinc-950 bg-white flex items-center justify-center text-[9px] font-mono font-extrabold text-zinc-950">
                    ${isDoneByNow ? '✔' : (arrivedByNow ? 'SIAP' : 'BELUM')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  },

  /**
   * Render diagram Gantt ke container
   * @param {string|HTMLElement} container - Target container
   * @param {Array} ganttData - Array of { pid, start, end, duration, isIdle }
   * @param {number} totalTime - Total waktu simulasi
   */
  render(container, ganttData = [], totalTime = 0) {
    const el = typeof container === 'string' ? document.getElementById(container) : container;
    if (!el) return;

    if (!ganttData || ganttData.length === 0 || totalTime <= 0) {
      this.renderPlaceholder(el);
      return;
    }

    // Ekstrak PID unik untuk legend
    const uniquePIDs = Array.from(new Set(ganttData.map(item => item.pid)));

    el.innerHTML = `
      <!-- Header Gantt Chart -->
      <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-zinc-950">
        <div>
          <h3 class="text-sm font-extrabold text-zinc-950">Visualisasi Gantt Chart</h3>
          <p class="text-[11px] text-zinc-700 font-medium">Total Durasi: <span class="font-mono text-zinc-950 font-extrabold tabular-nums">${totalTime} unit</span></p>
        </div>

        <!-- Legend -->
        <div class="flex flex-wrap items-center gap-1.5 text-[11px]">
          ${uniquePIDs.map(pid => {
            const color = this.getColor(pid);
            return `
              <span class="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-[#F3EFE4] border border-zinc-950 text-zinc-950 font-mono font-bold">
                <span class="w-2.5 h-2.5 rounded-full border border-zinc-950" style="background-color: ${color}"></span>
                <span>${escapeHtml(pid)}</span>
              </span>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Timeline Bar Wrapper (Overflow Scrollable) -->
      <div class="space-y-2 pt-2">
        ${this.renderTimelineTrack(ganttData, totalTime)}
        <p class="text-[11px] text-zinc-600 font-medium italic">
          * Lebar setiap blok berskala proporsional terhadap durasinya; angka di bawah menunjukkan titik waktu mulai dan selesai.
        </p>
      </div>
    `;

    refreshIcons();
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
          <i data-lucide="bar-chart-horizontal" class="w-4 h-4"></i>
          <span>Visualisasi Gantt Chart</span>
        </h3>
        <span class="text-[10px] bg-[#F3EFE4] border border-zinc-950 text-zinc-950 px-2 py-0.5 rounded font-mono font-bold">Belum Dijalankan</span>
      </div>
      <div class="py-10 text-center text-zinc-700 text-xs space-y-2">
        <p class="text-zinc-950 font-bold">Gantt Chart Siap Dirender</p>
        <p class="text-[11px] text-zinc-600 max-w-sm mx-auto">
          Klik tombol Hitung pada form input untuk memvisualisasikan urutan eksekusi proses.
        </p>
      </div>
    `;

    refreshIcons();
  }
};

export default GanttChartComponent;
