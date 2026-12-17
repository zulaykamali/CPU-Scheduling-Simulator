/**
 * Interactive Timeline Player & Live Ready Queue Component
 * Menyediakan pemutaran kronologis (Play/Pause, Previous, Next, Reset, Speed, Scrubber, Jump-to-Step)
 * beserta visualisasi CPU Core, Live Ready Queue, Remaining Burst Time, dan Gantt Chart progresif.
 * Digunakan baik di Simulation Workspace maupun di Media Pembelajaran (Tahap 5: Step-by-Step).
 */

import { buildTimelineSnapshots } from '../utils/timeline-snapshots.js';
import { GanttChartComponent } from './gantt-chart.js';
import { VisualExport } from '../utils/export-visual.js';
import { escapeHtml, refreshIcons } from '../utils/helpers.js';

export const TimelinePlayerComponent = {
  // Simpan state player per container ID agar tidak bentrok antar-tab & bebas memory leak
  instances: new Map(),

  destroy(containerId) {
    const inst = this.instances.get(containerId);
    if (inst && inst.timerId) {
      clearInterval(inst.timerId);
      inst.timerId = null;
    }
    this.instances.delete(containerId);
  },

  /**
   * Melompat ke snapshot yang cocok dengan step tertentu (dari StepExplanationComponent)
   */
  seekToStepMatch(containerId, step) {
    const state = this.instances.get(containerId);
    if (!state || !step) return false;
    this.stopPlayback(state);

    const targetTime = step.start ?? step.time;
    const isIdle = step.type === 'IDLE';
    let idx = state.snapshots.findIndex(s =>
      s.time === targetTime && (isIdle ? s.status === 'idle' : s.activePid === step.pid)
    );
    if (idx === -1) {
      idx = state.snapshots.findIndex(s =>
        !isIdle && s.activePid === step.pid && targetTime >= s.time && (s.endTime === undefined || targetTime < s.endTime)
      );
    }
    if (idx === -1) return false;
    state.stepIndex = idx;
    this.renderUI(state);
    return true;
  },

  /**
   * Render Timeline Player ke container target
   * @param {string|HTMLElement} container
   * @param {Array} processes
   * @param {Object} result - hasil dari engine algoritma
   * @param {Object} options - { initialStep?: 'start'|'end', title?: string }
   */
  render(container, processes, result, options = {}) {
    const el = typeof container === 'string' ? document.getElementById(container) : container;
    if (!el || !result || !result.ganttChart?.length) return;

    const containerId = el.id || 'default-player';
    this.destroy(containerId);

    const snapshots = buildTimelineSnapshots(processes, result);
    if (snapshots.length === 0) return;

    const startIdx = options.initialStep === 'start' ? 0 : snapshots.length - 1;
    const state = {
      el,
      containerId,
      processes,
      result,
      snapshots,
      stepIndex: startIdx,
      isPlaying: false,
      speed: 1,
      timerId: null,
      title: options.title || 'Pemutar Simulasi & Ready Queue'
    };

    this.instances.set(containerId, state);
    el.setAttribute('tabindex', '0');
    el.classList.add('focus:outline-none');
    if (!el.dataset.playerKeyBound) {
      el.dataset.playerKeyBound = '1';
      el.addEventListener('keydown', (e) => {
        const activeInst = this.instances.get(containerId);
        if (!activeInst) return;
        const tag = e.target?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          this.stopPlayback(activeInst);
          if (activeInst.stepIndex < activeInst.snapshots.length - 1) {
            activeInst.stepIndex++;
            this.renderUI(activeInst);
          }
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          this.stopPlayback(activeInst);
          if (activeInst.stepIndex > 0) {
            activeInst.stepIndex--;
            this.renderUI(activeInst);
          }
        } else if (e.key === ' ' && tag !== 'BUTTON') {
          e.preventDefault();
          if (activeInst.isPlaying) {
            this.stopPlayback(activeInst);
            this.renderUI(activeInst);
          } else {
            this.startPlayback(activeInst);
          }
        }
      });
    }
    this.renderUI(state);
  },

  stopPlayback(state) {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
    state.isPlaying = false;
  },

  startPlayback(state) {
    if (!document.body.contains(state.el)) {
      this.destroy(state.containerId);
      return;
    }
    if (state.stepIndex >= state.snapshots.length - 1) {
      state.stepIndex = 0;
    }
    state.isPlaying = true;
    if (state.timerId) clearInterval(state.timerId);

    const intervalMs = Math.max(250, Math.round(1100 / state.speed));
    state.timerId = setInterval(() => {
      if (!document.body.contains(state.el)) {
        this.destroy(state.containerId);
        return;
      }
      if (state.stepIndex < state.snapshots.length - 1) {
        state.stepIndex++;
        this.renderUI(state);
      } else {
        this.stopPlayback(state);
        this.renderUI(state);
      }
    }, intervalMs);

    this.renderUI(state);
  },

  renderUI(state) {
    const snap = state.snapshots[state.stepIndex];
    const totalSteps = state.snapshots.length - 1;
    const totalTime = state.result.totalExecutionTime;

    const statusBadges = {
      initial: { label: 'Awal', cls: 'bg-slate-800 text-slate-300 border-slate-700' },
      running: { label: 'Berjalan', cls: 'bg-emerald-950/70 text-emerald-300 border-emerald-700/60' },
      idle: { label: 'CPU IDLE', cls: 'bg-amber-950/60 text-amber-300 border-amber-700/50' },
      completed: { label: 'Selesai', cls: 'bg-blue-950/70 text-blue-300 border-blue-700/60' }
    };
    const badge = statusBadges[snap.status] || statusBadges.initial;

    const activeColor = snap.activePid ? GanttChartComponent.getColor(snap.activePid) : '#475569';
    const allPids = state.processes.map(p => String(p.pid).trim().toUpperCase());

    state.el.innerHTML = `
      <!-- Header Player -->
      <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div class="flex items-center space-x-2">
          <div class="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
            <i data-lucide="play-circle" class="w-4 h-4"></i>
          </div>
          <div>
            <h3 class="text-sm font-bold text-white">${state.title}</h3>
            <p class="text-[11px] text-slate-400">
              ${state.result.algorithmName} • Total Durasi: <span class="font-mono text-emerald-400 font-bold tabular-nums">${totalTime}u</span>
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <button data-player-export="svg" class="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[10px] font-semibold inline-flex items-center space-x-1" title="Unduh Gantt Chart sebagai SVG">
            <i data-lucide="image" class="w-3 h-3 text-cyan-400"></i>
            <span>SVG</span>
          </button>
          <button data-player-export="png" class="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[10px] font-semibold inline-flex items-center space-x-1" title="Unduh Gantt Chart sebagai PNG">
            <i data-lucide="download" class="w-3 h-3 text-emerald-400"></i>
            <span>PNG</span>
          </button>
          <span class="text-[10px] font-mono px-2.5 py-0.5 rounded-full border ${badge.cls}">
            ${badge.label}
          </span>
          <span class="text-[11px] font-mono bg-slate-900 border border-slate-700 px-2.5 py-0.5 rounded-lg text-slate-200 tabular-nums">
            t = <strong>${snap.time}</strong>${snap.endTime !== undefined && snap.status !== 'completed' && snap.status !== 'initial' ? `–${snap.endTime}` : ''}
          </span>
        </div>
      </div>

      <!-- Kontrol Pemutaran -->
      <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-900/75 border border-slate-800">
        <div class="flex items-center space-x-1.5">
          <button data-player-action="toggle" class="px-3 py-1.5 rounded-lg ${state.isPlaying ? 'bg-amber-600 hover:bg-amber-500' : 'bg-blue-600 hover:bg-blue-500'} text-white text-xs font-semibold flex items-center space-x-1.5 transition-all">
            <i data-lucide="${state.isPlaying ? 'pause' : 'play'}" class="w-3.5 h-3.5"></i>
            <span>${state.isPlaying ? 'Jeda' : (state.stepIndex >= totalSteps ? 'Putar Ulang' : 'Putar')}</span>
          </button>
          <button data-player-action="prev" ${state.stepIndex <= 0 ? 'disabled' : ''} class="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 disabled:opacity-35 disabled:cursor-not-allowed" title="Langkah Sebelumnya">
            <i data-lucide="skip-back" class="w-3.5 h-3.5"></i>
          </button>
          <button data-player-action="next" ${state.stepIndex >= totalSteps ? 'disabled' : ''} class="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 disabled:opacity-35 disabled:cursor-not-allowed" title="Langkah Berikutnya">
            <i data-lucide="skip-forward" class="w-3.5 h-3.5"></i>
          </button>
          <button data-player-action="reset" class="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700" title="Kembali ke Awal (t = 0)">
            <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
          </button>
        </div>

        <!-- Scrubber & Jump-to-Step -->
        <div class="flex items-center space-x-2 flex-1 min-w-[160px] max-w-xs px-1">
          <input data-player-action="scrub" type="range" min="0" max="${totalSteps}" value="${state.stepIndex}" class="w-full accent-blue-500 cursor-pointer" aria-label="Slider langkah simulasi">
          <span class="text-[11px] font-mono text-slate-400 shrink-0 tabular-nums">${state.stepIndex}/${totalSteps}</span>
        </div>

        <!-- Speed & Jump Select -->
        <div class="flex items-center space-x-1.5">
          <div class="flex items-center bg-slate-800 rounded-lg p-0.5 border border-slate-700 text-[10px] font-mono">
            ${[0.5, 1, 2, 4].map(sp => `
              <button data-player-speed="${sp}" class="px-1.5 py-1 rounded ${state.speed === sp ? 'bg-blue-600 text-white font-bold' : 'text-slate-400 hover:text-white'}">${sp}x</button>
            `).join('')}
          </div>
          <select data-player-action="jump" aria-label="Lompat ke langkah" class="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-[10px] text-slate-200 font-mono max-w-[130px] focus:outline-none focus:border-blue-500">
            ${state.snapshots.map(s => `<option value="${s.index}" ${s.index === state.stepIndex ? 'selected' : ''}>#${s.index}: t=${s.time} (${escapeHtml(s.activePid || s.status.toUpperCase())})</option>`).join('')}
          </select>
        </div>
      </div>

      <!-- 4-State Process Lifecycle (Belum Tiba, Ready, Running, Selesai) -->
      <div class="grid grid-cols-1 md:grid-cols-12 gap-3">
        <!-- CPU Core Slot (Running) -->
        <div class="md:col-span-4 p-3 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
          <div class="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
            <span>Running (CPU Core)</span>
            <i data-lucide="cpu" class="w-3.5 h-3.5 text-blue-400"></i>
          </div>
          ${snap.activePid ? `
            <div class="flex items-center justify-between p-2.5 rounded-lg border border-white/10 shadow-sm" style="background: linear-gradient(135deg, ${activeColor}33 0%, ${activeColor}18 100%); border-color: ${activeColor}66;">
              <div class="flex items-center space-x-2">
                <span class="w-2.5 h-2.5 rounded-full animate-pulse" style="background-color: ${activeColor}"></span>
                <span class="font-mono font-bold text-sm text-white">${escapeHtml(snap.activePid)}</span>
              </div>
              <div class="text-right font-mono text-[10px] text-slate-200 tabular-nums">
                <div>Durasi blok: <strong>${snap.activeDuration}u</strong></div>
                <div class="text-slate-400">Sisa: ${snap.activeRemainingBefore}u → ${snap.activeRemainingAfter}u</div>
              </div>
            </div>
          ` : `
            <div class="p-2.5 rounded-lg bg-slate-800/70 border border-slate-700/60 text-xs font-mono text-slate-400 text-center">
              ${snap.status === 'completed' ? 'Semua Proses Selesai' : (snap.status === 'idle' ? 'CPU IDLE (Kosong)' : 'Menunggu Dispatch')}
            </div>
          `}
        </div>

        <!-- Live Ready Queue -->
        <div class="md:col-span-8 p-3 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
          <div class="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
            <span>Ready Queue (Siap pada t = ${snap.time})</span>
            <span class="font-mono text-slate-300">${snap.readyQueue.length} Antre</span>
          </div>
          <div class="flex flex-wrap items-center gap-2 min-h-[42px]">
            ${snap.readyQueue.length > 0 ? snap.readyQueue.map((q, qIdx) => {
              const qColor = GanttChartComponent.getColor(q.pid);
              return `
                <div class="inline-flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-[11px] font-mono">
                  <span class="text-[9px] text-slate-500">#${qIdx + 1}</span>
                  <span class="w-2 h-2 rounded-full" style="background-color: ${qColor}"></span>
                  <strong class="text-white">${escapeHtml(q.pid)}</strong>
                  <span class="text-slate-400">Sisa:${q.remainingTime}u</span>
                  ${q.priority !== null ? `<span class="text-amber-400">P:${q.priority}</span>` : ''}
                </div>
              `;
            }).join('') : `
              <span class="text-xs text-slate-500 italic">Ready Queue kosong pada titik waktu ini.</span>
            `}
          </div>
        </div>
      </div>

      <!-- New (Belum Tiba) & Terminated (Selesai) Lifecycle Strip -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
        <div class="p-2.5 rounded-xl bg-slate-900/55 border border-slate-800 flex flex-wrap items-center gap-1.5">
          <span class="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mr-1">Belum Tiba:</span>
          ${(snap.upcomingProcesses || []).length > 0 ? snap.upcomingProcesses.map(u => `
            <span class="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-slate-300 tabular-nums">
              ${escapeHtml(u.pid)} <span class="text-slate-500">@t=${u.arrivalTime}</span>
            </span>
          `).join('') : '<span class="text-slate-500 italic">Semua proses sudah tiba</span>'}
        </div>

        <div class="p-2.5 rounded-xl bg-slate-900/55 border border-slate-800 flex flex-wrap items-center gap-1.5">
          <span class="text-[10px] uppercase tracking-wider text-emerald-400/80 font-semibold mr-1">Selesai (${snap.completedPids.length}):</span>
          ${snap.completedPids.length > 0 ? snap.completedPids.map(pid => `
            <span class="px-2 py-0.5 rounded bg-emerald-950/50 border border-emerald-800/40 font-mono text-emerald-300">
              ✔ ${escapeHtml(pid)}
            </span>
          `).join('') : '<span class="text-slate-500 italic">Belum ada</span>'}
        </div>
      </div>

      <!-- Remaining Burst Tracker Chips -->
      <div class="flex flex-wrap items-center gap-2 text-[10px] font-mono">
        <span class="text-slate-400 uppercase font-sans font-semibold mr-1">Sisa Burst:</span>
        ${allPids.map(pid => {
          const rem = snap.remainingTimes[pid] ?? 0;
          const isDone = snap.completedPids.includes(pid) || rem === 0;
          const isRunning = snap.activePid === pid;
          return `
            <span class="px-2 py-0.5 rounded border tabular-nums ${
              isRunning
                ? 'bg-blue-950/70 border-blue-500/60 text-blue-200 font-bold'
                : isDone
                  ? 'bg-emerald-950/40 border-emerald-800/40 text-emerald-400 line-through opacity-75'
                  : 'bg-slate-800/80 border-slate-700 text-slate-300'
            }">
              ${escapeHtml(pid)}: ${rem}u
            </span>
          `;
        }).join('')}
      </div>

      <!-- Gantt Chart Progresif -->
      <div class="pt-1">
        ${snap.ganttSegments.length > 0
          ? GanttChartComponent.renderTimelineTrack(snap.ganttSegments, totalTime, { activeIndex: snap.segmentIndex, clickable: true })
          : `<div class="h-16 rounded-xl border border-dashed border-slate-700/80 bg-slate-900/40 flex items-center justify-center text-xs text-slate-500">Gantt Chart akan terisi secara bertahap saat simulasi diputar (klik Play atau Langkah Berikutnya).</div>`
        }
      </div>

      <!-- Narasi Keputusan Langkah Aktif -->
      <div class="p-3 rounded-xl bg-blue-950/20 border border-blue-800/40 text-xs space-y-1">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="font-bold text-blue-300">${escapeHtml(snap.title)}</span>
          <span class="text-[10px] font-mono text-slate-500">Klik blok Gantt atau gunakan tombol ← / → / Space</span>
        </div>
        <p class="text-slate-300 leading-relaxed text-[11px]">${escapeHtml(snap.description)}</p>
      </div>
    `;

    this.attachPlayerListeners(state);
    refreshIcons();
  },

  attachPlayerListeners(state) {
    const el = state.el;
    el.querySelector('[data-player-action="toggle"]')?.addEventListener('click', () => {
      if (state.isPlaying) {
        this.stopPlayback(state);
        this.renderUI(state);
      } else {
        this.startPlayback(state);
      }
    });

    el.querySelector('[data-player-action="prev"]')?.addEventListener('click', () => {
      this.stopPlayback(state);
      if (state.stepIndex > 0) {
        state.stepIndex--;
        this.renderUI(state);
      }
    });

    el.querySelector('[data-player-action="next"]')?.addEventListener('click', () => {
      this.stopPlayback(state);
      if (state.stepIndex < state.snapshots.length - 1) {
        state.stepIndex++;
        this.renderUI(state);
      }
    });

    el.querySelector('[data-player-action="reset"]')?.addEventListener('click', () => {
      this.stopPlayback(state);
      state.stepIndex = 0;
      this.renderUI(state);
    });

    el.querySelector('[data-player-action="scrub"]')?.addEventListener('input', (e) => {
      this.stopPlayback(state);
      state.stepIndex = Number(e.target.value) || 0;
      this.renderUI(state);
    });

    el.querySelector('[data-player-action="jump"]')?.addEventListener('change', (e) => {
      this.stopPlayback(state);
      state.stepIndex = Number(e.target.value) || 0;
      this.renderUI(state);
    });

    el.querySelectorAll('[data-player-speed]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.speed = Number(btn.getAttribute('data-player-speed')) || 1;
        if (state.isPlaying) {
          this.startPlayback(state);
        } else {
          this.renderUI(state);
        }
      });
    });

    el.querySelectorAll('[data-gantt-seg-index]').forEach(segEl => {
      segEl.addEventListener('click', () => {
        const segIdx = Number(segEl.getAttribute('data-gantt-seg-index'));
        if (!Number.isNaN(segIdx) && segIdx + 1 < state.snapshots.length) {
          this.stopPlayback(state);
          state.stepIndex = segIdx + 1;
          this.renderUI(state);
        }
      });
    });

    el.querySelectorAll('[data-player-export]').forEach(btn => {
      btn.addEventListener('click', () => {
        const format = btn.getAttribute('data-player-export');
        const slug = String(state.result.algorithm || 'gantt').toLowerCase();
        const { svg, width, height } = VisualExport.generateGanttSVG(
          state.result.ganttChart,
          state.result.totalExecutionTime,
          {
            title: `Gantt Chart — ${state.result.algorithmName}`,
            getColor: (pid) => GanttChartComponent.getColor(pid)
          }
        );
        if (format === 'svg') {
          VisualExport.downloadSVG(`gantt-${slug}.svg`, svg);
        } else if (format === 'png') {
          VisualExport.downloadPNGFromSVG(`gantt-${slug}.png`, svg, width, height);
        }
      });
    });
  }
};

export default TimelinePlayerComponent;
