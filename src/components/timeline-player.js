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
    state.showDetails = true;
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
      showDetails: options.showDetails !== false,
      title: options.title || 'Gantt Chart & Timeline Trace'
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
            activeInst.showDetails = true;
            this.renderUI(activeInst);
          }
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          this.stopPlayback(activeInst);
          if (activeInst.stepIndex > 0) {
            activeInst.stepIndex--;
            activeInst.showDetails = true;
            this.renderUI(activeInst);
          }
        } else if (e.key === ' ' && tag !== 'BUTTON') {
          e.preventDefault();
          if (activeInst.isPlaying) {
            this.stopPlayback(activeInst);
            this.renderUI(activeInst);
          } else {
            activeInst.showDetails = true;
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

    const intervalMs = Math.max(160, Math.round(750 / state.speed));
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
      initial: { label: 'Awal', cls: 'bg-[#F3EFE4] text-zinc-950 border-zinc-950' },
      running: { label: 'Berjalan', cls: 'bg-[#FFE14D] text-zinc-950 border-zinc-950' },
      idle: { label: 'CPU IDLE', cls: 'bg-zinc-200 text-zinc-950 border-zinc-950' },
      completed: { label: 'Selesai', cls: 'bg-[#4ADE80] text-zinc-950 border-zinc-950' }
    };
    const badge = statusBadges[snap.status] || statusBadges.initial;

    const activeColor = snap.activePid ? GanttChartComponent.getColor(snap.activePid) : '#71717A';
    const allPids = state.processes.map(p => String(p.pid).trim().toUpperCase());

    state.el.innerHTML = `
      <!-- Header Player -->
      <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-zinc-950">
        <div>
          <h3 class="text-sm font-extrabold text-zinc-950">${state.title}</h3>
          <p class="text-[11px] text-zinc-700 font-medium">
            ${state.result.algorithmName} • Total <span class="font-mono text-zinc-950 font-extrabold tabular-nums">${totalTime}u</span>
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <button data-player-export="svg" class="nb-btn px-2 py-1 rounded-md bg-white hover:bg-[#F3EFE4] text-zinc-950 text-[10px] font-bold inline-flex items-center space-x-1" title="Unduh Gantt Chart sebagai SVG">
            <i data-lucide="image" class="w-3 h-3"></i>
            <span>SVG</span>
          </button>
          <button data-player-export="png" class="nb-btn px-2 py-1 rounded-md bg-white hover:bg-[#F3EFE4] text-zinc-950 text-[10px] font-bold inline-flex items-center space-x-1" title="Unduh Gantt Chart sebagai PNG">
            <i data-lucide="download" class="w-3 h-3"></i>
            <span>PNG</span>
          </button>
          <span class="text-[10px] font-mono font-extrabold px-2 py-0.5 rounded border-2 ${badge.cls}">
            ${badge.label}
          </span>
          <span class="text-[11px] font-mono font-bold bg-[#F3EFE4] border-2 border-zinc-950 px-2 py-0.5 rounded-md text-zinc-950 tabular-nums">
            t = <strong>${snap.time}</strong>${snap.endTime !== undefined && snap.status !== 'completed' && snap.status !== 'initial' ? `–${snap.endTime}` : ''}
          </span>
        </div>
      </div>

      <!-- Gantt Chart Progresif & Jejak Status Tiap Proses -->
      <div class="space-y-3">
        ${GanttChartComponent.renderTimelineTrack(snap.ganttSegments, totalTime, { activeIndex: snap.segmentIndex, clickable: true, progressive: true })}
        ${GanttChartComponent.renderProcessSwimlanes(state.processes, state.result, { uptoTime: snap.time })}
      </div>

      <!-- Kontrol Pemutaran Ringkas -->
      <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-[#F3EFE4] border-2 border-zinc-950">
        <div class="flex items-center space-x-1.5">
          <button data-player-action="toggle" class="nb-btn px-2.5 py-1.5 rounded-md ${state.isPlaying ? 'bg-[#FB7185]' : 'bg-[#FFE14D]'} text-zinc-950 text-xs font-extrabold flex items-center space-x-1.5">
            <i data-lucide="${state.isPlaying ? 'pause' : 'play'}" class="w-3.5 h-3.5"></i>
            <span>${state.isPlaying ? 'Jeda' : (state.stepIndex >= totalSteps ? 'Putar Ulang' : 'Putar')}</span>
          </button>
          <button data-player-action="prev" ${state.stepIndex <= 0 ? 'disabled' : ''} class="p-1.5 rounded-md bg-white hover:bg-[#FFE14D] text-zinc-950 border-2 border-zinc-950 disabled:opacity-35 disabled:cursor-not-allowed" title="Mundur 1 unit waktu">
            <i data-lucide="skip-back" class="w-3.5 h-3.5"></i>
          </button>
          <button data-player-action="next" ${state.stepIndex >= totalSteps ? 'disabled' : ''} class="p-1.5 rounded-md bg-white hover:bg-[#FFE14D] text-zinc-950 border-2 border-zinc-950 disabled:opacity-35 disabled:cursor-not-allowed" title="Maju 1 unit waktu">
            <i data-lucide="skip-forward" class="w-3.5 h-3.5"></i>
          </button>
          <button data-player-action="next-event" ${state.stepIndex >= totalSteps ? 'disabled' : ''} class="px-2 py-1 rounded-md bg-white hover:bg-[#BFDBFE] text-zinc-950 border-2 border-zinc-950 text-[10px] font-extrabold disabled:opacity-35 disabled:cursor-not-allowed" title="Lompat ke event penting berikutnya (kedatangan/preempt/selesai)">
            Event →
          </button>
          <button data-player-action="reset" class="p-1.5 rounded-md bg-white hover:bg-[#FECDD3] text-zinc-950 border-2 border-zinc-950" title="Kembali ke Awal (t = 0)">
            <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
          </button>
        </div>

        <!-- Scrubber -->
        <div class="flex items-center space-x-2 flex-1 min-w-[130px] max-w-xs px-1">
          <input data-player-action="scrub" type="range" min="0" max="${totalSteps}" value="${state.stepIndex}" class="w-full accent-zinc-950 cursor-pointer" aria-label="Slider waktu simulasi">
          <span class="text-[11px] font-mono font-bold text-zinc-950 shrink-0 tabular-nums">t=${snap.time}/${totalTime}</span>
        </div>

        <!-- Speed & Detail Toggle -->
        <div class="flex items-center space-x-1.5">
          <div class="flex items-center bg-white rounded-md p-0.5 border-2 border-zinc-950 text-[10px] font-mono font-bold">
            ${[0.5, 1, 2, 4].map(sp => `
              <button data-player-speed="${sp}" class="px-1.5 py-0.5 rounded ${state.speed === sp ? 'bg-[#FFE14D] text-zinc-950 border border-zinc-950' : 'text-zinc-700 hover:text-zinc-950'}">${sp}x</button>
            `).join('')}
          </div>
          <button data-player-action="toggle-details" type="button" class="px-2.5 py-1 rounded-md border-2 border-zinc-950 text-[10px] font-extrabold transition-colors ${
            state.showDetails
              ? 'bg-[#60A5FA] text-zinc-950'
              : 'bg-white text-zinc-950 hover:bg-[#FFE14D]'
          }">
            ${state.showDetails ? 'Tutup Detail Queue' : 'Detail CPU & Queue'}
          </button>
        </div>
      </div>

      ${state.showDetails ? `
        <!-- 4-State Process Lifecycle (Expanded saat stepping atau dibuka pengguna) -->
        <div class="space-y-2.5 pt-1">
          <div class="grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <div class="md:col-span-4 p-3 rounded-lg bg-[#FAF7F0] border-2 border-zinc-950 space-y-1.5">
              <div class="flex items-center justify-between text-[10px] uppercase tracking-wider text-zinc-950 font-extrabold">
                <span>Running (CPU)</span>
                ${snap.quantumLimit !== null && snap.activePid ? `<span class="px-1.5 py-0.5 rounded bg-[#FFE14D] border border-zinc-950 font-mono text-[9px]">q=${snap.quantumUsed ?? 0}/${snap.quantumLimit}</span>` : `<i data-lucide="cpu" class="w-3.5 h-3.5"></i>`}
              </div>
              ${snap.activePid ? `
                <div class="flex items-center justify-between p-2 rounded-md border-2 border-zinc-950 bg-white">
                  <div class="flex items-center space-x-2">
                    <span class="w-2.5 h-2.5 rounded-full border border-zinc-950" style="background-color: ${activeColor}"></span>
                    <span class="font-mono font-extrabold text-xs text-zinc-950">${escapeHtml(snap.activePid)}</span>
                  </div>
                  <div class="text-right font-mono text-[10px] font-bold text-zinc-800 tabular-nums">
                    sisa ${snap.activeRemainingBefore}u → ${snap.activeRemainingAfter}u
                  </div>
                </div>
              ` : `
                <div class="p-2 rounded-md bg-white border-2 border-zinc-950 text-xs font-mono font-bold text-zinc-800 text-center">
                  ${snap.status === 'completed' ? 'Semua Proses Selesai' : (snap.status === 'idle' ? 'CPU IDLE' : 'Menunggu Dispatch')}
                </div>
              `}
            </div>

            <div class="md:col-span-8 p-3 rounded-lg bg-[#FAF7F0] border-2 border-zinc-950 space-y-1.5">
              <div class="flex items-center justify-between text-[10px] uppercase tracking-wider text-zinc-950 font-extrabold">
                <span>Ready Queue (t = ${snap.time})</span>
                <span class="font-mono text-zinc-950">${snap.readyQueue.length} Antre</span>
              </div>
              <div class="flex flex-wrap items-center gap-1.5 min-h-[34px]">
                ${snap.readyQueue.length > 0 ? snap.readyQueue.map((q, qIdx) => {
                  const qColor = GanttChartComponent.getColor(q.pid);
                  return `
                    <div class="inline-flex items-center space-x-1.5 px-2 py-1 rounded-md bg-white border-2 border-zinc-950 text-[11px] font-mono">
                      <span class="text-[9px] text-zinc-600 font-bold">#${qIdx + 1}</span>
                      <span class="w-2 h-2 rounded-full border border-zinc-950" style="background-color: ${qColor}"></span>
                      <strong class="text-zinc-950">${escapeHtml(q.pid)}</strong>
                      ${q.isPreempted ? `<span class="px-1 rounded bg-[#FECDD3] border border-zinc-950 text-[9px] font-extrabold text-zinc-950" title="Sudah mulai dieksekusi sebelumnya namun belum selesai">Tertunda</span>` : ''}
                      <span class="text-zinc-800 font-semibold">Sisa:${q.remainingTime}u</span>
                      <span class="text-zinc-600 font-bold">WT:${q.waitingSoFar ?? 0}u</span>
                      ${q.responseRatio !== null && q.responseRatio !== undefined ? `<span class="px-1 rounded bg-[#E9D5FF] border border-zinc-950 text-[9px] font-extrabold text-zinc-950">RR:${q.responseRatio}</span>` : ''}
                      ${q.priority !== null && q.priority !== undefined && (state.result.algorithm === 'priority' || state.result.algorithm === 'priority-preemptive') ? `<span class="px-1 rounded bg-[#FEF9C3] border border-zinc-950 text-[9px] font-extrabold text-zinc-950">P:${q.priority}</span>` : ''}
                    </div>
                  `;
                }).join('') : `
                  <span class="text-xs text-zinc-600 font-medium italic">Kosong pada titik waktu ini</span>
                `}
              </div>
            </div>
          </div>

          <!-- Status Lengkap Semua Proses pada t (Tiba, Antre, Tertunda/Belum Selesai, Running, Selesai) -->
          ${Array.isArray(snap.processStates) && snap.processStates.length > 0 ? `
            <div class="p-3 rounded-lg bg-white border-2 border-zinc-950 space-y-2">
              <div class="flex items-center justify-between text-[10px] uppercase tracking-wider font-extrabold text-zinc-950">
                <span>Status Semua Proses pada t = ${snap.time}</span>
                <span class="font-mono text-zinc-600">Lifecycle Langsung</span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-[11px]">
                ${snap.processStates.map(ps => {
                  const pColor = GanttChartComponent.getColor(ps.pid);
                  const badgeStyles = {
                    running: 'bg-[#60A5FA] text-zinc-950',
                    waiting: 'bg-[#FEF9C3] text-zinc-950',
                    preempted: 'bg-[#FECDD3] text-zinc-950',
                    upcoming: 'bg-[#F3EFE4] text-zinc-700',
                    completed: 'bg-[#DCFCE7] text-zinc-950'
                  };
                  const bCls = badgeStyles[ps.state] || badgeStyles.upcoming;
                  return `
                    <div class="p-2 rounded-md border-2 border-zinc-950 ${ps.state === 'running' ? 'bg-[#DBEAFE]/40' : 'bg-[#FAF7F0]'} flex items-center justify-between gap-2">
                      <div class="flex items-center space-x-1.5 font-mono font-extrabold text-zinc-950">
                        <span class="w-2.5 h-2.5 rounded-full border border-zinc-950 shrink-0" style="background-color: ${pColor}"></span>
                        <span>${escapeHtml(ps.pid)}</span>
                      </div>
                      <span class="px-1.5 py-0.5 rounded border border-zinc-950 text-[10px] font-bold ${bCls} truncate">${escapeHtml(ps.label)}</span>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          ` : ''}

          <!-- Transisi 4-State Lifecycle (New & Terminated) -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
            <div class="p-2.5 rounded-lg bg-white border-2 border-zinc-950 flex flex-wrap items-center gap-1.5">
              <span class="text-[10px] uppercase tracking-wider text-zinc-950 font-extrabold mr-1">Belum Tiba:</span>
              ${(snap.upcomingProcesses || []).length > 0 ? snap.upcomingProcesses.map(u => `
                <span class="px-1.5 py-0.5 rounded bg-[#F3EFE4] border border-zinc-950 font-mono font-bold text-zinc-950 tabular-nums">
                  ${escapeHtml(u.pid)} @${u.arrivalTime}
                </span>
              `).join('') : '<span class="text-zinc-600 font-medium italic">Semua tiba</span>'}
            </div>
            <div class="p-2.5 rounded-lg bg-white border-2 border-zinc-950 flex flex-wrap items-center gap-1.5">
              <span class="text-[10px] uppercase tracking-wider text-zinc-950 font-extrabold mr-1">Selesai (${snap.completedPids.length}/${allPids.length}):</span>
              ${snap.completedPids.length > 0 ? snap.completedPids.map(pid => `
                <span class="px-1.5 py-0.5 rounded bg-[#DCFCE7] border border-zinc-950 font-mono font-bold text-zinc-950">
                  ✔ ${escapeHtml(pid)}
                </span>
              `).join('') : '<span class="text-zinc-600 font-medium italic">Belum ada</span>'}
            </div>
          </div>

          <!-- Narasi Keputusan & Badge Transisi Teori -->
          <div class="p-3 rounded-lg bg-[#FEF9C3] border-2 border-zinc-950 text-xs space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="font-extrabold text-zinc-950">${escapeHtml(snap.title)}</span>
              <span class="text-[10px] font-mono font-bold text-zinc-700">Klik blok Gantt / tekan ← → Space</span>
            </div>
            ${Array.isArray(snap.events) && snap.events.length > 0 ? `
              <div class="flex flex-wrap gap-1.5">
                ${snap.events.map(ev => {
                  const evColors = {
                    arrive: 'bg-[#DBEAFE]',
                    dispatch: 'bg-[#4ADE80]',
                    preempt: 'bg-[#FECDD3]',
                    complete: 'bg-[#E9D5FF]',
                    continue: 'bg-white',
                    idle: 'bg-zinc-200'
                  };
                  const evBg = evColors[ev.kind] || 'bg-white';
                  return `<span class="px-2 py-0.5 rounded ${evBg} border border-zinc-950 text-[10px] font-mono font-extrabold text-zinc-950">${escapeHtml(ev.badge)}</span>`;
                }).join('')}
              </div>
            ` : ''}
            <p class="text-zinc-900 font-medium leading-relaxed text-[11px]">${escapeHtml(snap.description)}</p>
          </div>
        </div>
      ` : ''}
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
        state.showDetails = true;
        this.startPlayback(state);
      }
    });

    el.querySelector('[data-player-action="prev"]')?.addEventListener('click', () => {
      this.stopPlayback(state);
      if (state.stepIndex > 0) {
        state.stepIndex--;
        state.showDetails = true;
        this.renderUI(state);
      }
    });

    el.querySelector('[data-player-action="next"]')?.addEventListener('click', () => {
      this.stopPlayback(state);
      if (state.stepIndex < state.snapshots.length - 1) {
        state.stepIndex++;
        state.showDetails = true;
        this.renderUI(state);
      }
    });

    el.querySelector('[data-player-action="next-event"]')?.addEventListener('click', () => {
      this.stopPlayback(state);
      const nextKeyIdx = state.snapshots.findIndex((s, i) => i > state.stepIndex && s.isKeyEvent);
      state.stepIndex = nextKeyIdx !== -1 ? nextKeyIdx : state.snapshots.length - 1;
      state.showDetails = true;
      this.renderUI(state);
    });

    el.querySelector('[data-player-action="reset"]')?.addEventListener('click', () => {
      this.stopPlayback(state);
      state.stepIndex = 0;
      state.showDetails = true;
      this.renderUI(state);
    });

    el.querySelector('[data-player-action="scrub"]')?.addEventListener('input', (e) => {
      this.stopPlayback(state);
      state.stepIndex = Number(e.target.value) || 0;
      state.showDetails = true;
      this.renderUI(state);
    });

    el.querySelector('[data-player-action="toggle-details"]')?.addEventListener('click', () => {
      state.showDetails = !state.showDetails;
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
        const segObj = state.snapshots[state.stepIndex]?.ganttSegments?.[segIdx] || state.result.ganttChart[segIdx];
        if (segObj) {
          const targetIdx = state.snapshots.findIndex(s => s.time === segObj.start && s.status !== 'completed');
          if (targetIdx !== -1) {
            this.stopPlayback(state);
            state.stepIndex = targetIdx;
            state.showDetails = true;
            this.renderUI(state);
          }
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
