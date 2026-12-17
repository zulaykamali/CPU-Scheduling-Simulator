/**
 * CPU Scheduling Simulator - Step-by-Step Explanation Component
 * Menampilkan kronologi dan penalaran algoritma saat memilih proses untuk dieksekusi,
 * termasuk filter tipe event (Eksekusi/Preempt/IDLE), badge Ready Queue & Response Ratio,
 * serta integrasi klik untuk menyinkronkan posisi TimelinePlayer.
 */

import { getProcessColor, escapeHtml, refreshIcons } from '../utils/helpers.js';

export const StepExplanationComponent = {
  /**
   * Render langkah-langkah simulasi ke container target
   * @param {string|HTMLElement} container - Target container
   * @param {Array} steps - Array of step decision objects
   * @param {string} algorithmName - Nama algoritma
   * @param {Object} options - { onSelectStep?: (step) => void, activeFilter?: string }
   */
  render(container, steps = [], algorithmName = 'FCFS (FIFO)', options = {}) {
    const el = typeof container === 'string' ? document.getElementById(container) : container;
    if (!el) return;

    if (!steps || steps.length === 0) {
      this.renderPlaceholder(el);
      return;
    }

    const activeFilter = options.activeFilter || 'ALL';
    const hasIdle = steps.some(s => s.type === 'IDLE');
    const hasPreempt = steps.some(s => s.type === 'PREEMPT');
    const filteredSteps = activeFilter === 'ALL' ? steps : steps.filter(s => s.type === activeFilter);

    const filterBtns = [
      { key: 'ALL', label: `Semua (${steps.length})` },
      { key: 'EXECUTE', label: `Eksekusi (${steps.filter(s => s.type === 'EXECUTE').length})` }
    ];
    if (hasPreempt) {
      filterBtns.push({ key: 'PREEMPT', label: `Preempt (${steps.filter(s => s.type === 'PREEMPT').length})` });
    }
    if (hasIdle) {
      filterBtns.push({ key: 'IDLE', label: `IDLE (${steps.filter(s => s.type === 'IDLE').length})` });
    }

    el.innerHTML = `
      <!-- Header Step-by-Step -->
      <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div class="flex items-center space-x-2">
          <div class="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
            <i data-lucide="help-circle" class="w-4 h-4"></i>
          </div>
          <div>
            <h3 class="text-sm font-bold text-white">Penjelasan Langkah-Langkah Perhitungan</h3>
            <p class="text-[11px] text-slate-400">Log Pengambilan Keputusan CPU • <span class="text-amber-400 font-semibold">${algorithmName}</span></p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-1 text-[10px]">
          ${filterBtns.map(b => `
            <button data-step-filter="${b.key}" class="px-2 py-1 rounded-lg border font-mono transition-all ${
              activeFilter === b.key
                ? 'bg-amber-600/25 border-amber-500/60 text-amber-200 font-bold'
                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
            }">${b.label}</button>
          `).join('')}
        </div>
      </div>

      <!-- Timeline Langkah-langkah -->
      <div class="space-y-3 pt-2">
        ${filteredSteps.map((step) => {
          const isIdle = step.type === 'IDLE';
          const isPreempt = step.type === 'PREEMPT';
          const originalNum = step.stepNumber || (steps.indexOf(step) + 1);

          const cardCls = isIdle
            ? 'bg-slate-900/80 border-slate-700/80'
            : isPreempt
              ? 'bg-rose-950/15 border-rose-800/40'
              : 'bg-slate-900/60 border-slate-800';

          const badgeCls = isIdle
            ? 'bg-slate-700 text-slate-300'
            : isPreempt
              ? 'bg-rose-600/20 text-rose-300 border border-rose-500/40'
              : 'bg-blue-600/20 text-blue-400 border border-blue-500/30';

          return `
            <div 
              data-step-card="${originalNum}"
              class="p-3.5 rounded-xl border ${cardCls} space-y-2 transition-all ${typeof options.onSelectStep === 'function' ? 'cursor-pointer hover:border-blue-500/50' : ''}"
              title="${typeof options.onSelectStep === 'function' ? 'Klik untuk menyinkronkan ke Timeline Player' : ''}"
            >
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center space-x-2">
                  <span class="w-5 h-5 rounded-full ${badgeCls} flex items-center justify-center text-[10px] font-mono font-bold">
                    ${originalNum}
                  </span>
                  ${!isIdle && step.pid ? `<span class="w-2 h-2 rounded-full shrink-0" style="background-color: ${getProcessColor(step.pid)}"></span>` : ''}
                  <span class="text-xs font-bold text-white">${escapeHtml(step.title)}</span>
                </div>
                <div class="flex items-center space-x-1.5">
                  ${step.responseRatio !== undefined ? `
                    <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-950/60 text-indigo-300 border border-indigo-700/40">
                      RR=${step.responseRatio}
                    </span>
                  ` : ''}
                  ${isPreempt ? `
                    <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-950/60 text-rose-300 border border-rose-700/40">
                      Preempt
                    </span>
                  ` : ''}
                  <span class="text-[10px] font-mono px-2 py-0.5 rounded ${isIdle ? 'bg-slate-800 text-slate-400' : 'bg-blue-950 text-blue-400 border border-blue-800/40'}">
                    t = ${step.time}${step.end !== undefined ? `–${step.end}` : ''}
                  </span>
                </div>
              </div>

              <p class="text-xs text-slate-300 leading-relaxed pl-7">
                ${escapeHtml(step.description)}
              </p>

              ${step.readyQueueState ? `
                <div class="pl-7 text-[10px] font-mono text-slate-400">
                  Antrean Siap: <span class="text-slate-200">[${escapeHtml(step.readyQueueState)}]</span>
                </div>
              ` : ''}

              ${!isIdle && step.ct !== undefined ? `
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 pl-7 pt-1 font-mono text-[11px]">
                  <div class="bg-slate-800/60 p-1.5 rounded border border-slate-700/40">
                    <span class="text-slate-400 block text-[9px] uppercase">Waktu Selesai (CT)</span>
                    <span class="text-blue-400 font-bold">${step.ct}</span>
                  </div>
                  <div class="bg-slate-800/60 p-1.5 rounded border border-slate-700/40">
                    <span class="text-slate-400 block text-[9px] uppercase">Turnaround (TAT)</span>
                    <span class="text-emerald-400 font-bold">${step.tat}</span>
                  </div>
                  <div class="bg-slate-800/60 p-1.5 rounded border border-slate-700/40">
                    <span class="text-slate-400 block text-[9px] uppercase">Waiting Time (WT)</span>
                    <span class="text-amber-400 font-bold">${step.wt}</span>
                  </div>
                  <div class="bg-slate-800/60 p-1.5 rounded border border-slate-700/40">
                    <span class="text-slate-400 block text-[9px] uppercase">Response Time (RT)</span>
                    <span class="text-purple-400 font-bold">${step.rt}</span>
                  </div>
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;

    el.querySelectorAll('[data-step-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextFilter = btn.getAttribute('data-step-filter') || 'ALL';
        this.render(el, steps, algorithmName, { ...options, activeFilter: nextFilter });
      });
    });

    if (typeof options.onSelectStep === 'function') {
      const cards = el.querySelectorAll('[data-step-card]');
      cards.forEach(card => {
        card.addEventListener('click', () => {
          cards.forEach(c => c.classList.remove('ring-2', 'ring-blue-500/70'));
          card.classList.add('ring-2', 'ring-blue-500/70');
          const num = Number(card.getAttribute('data-step-card'));
          const stepObj = steps.find((s, i) => (s.stepNumber || i + 1) === num);
          if (stepObj) options.onSelectStep(stepObj);
        });
      });
    }

    refreshIcons();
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
          <i data-lucide="help-circle" class="w-4 h-4 text-amber-400"></i>
          <span>Penjelasan Langkah Perhitungan</span>
        </h3>
        <span class="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono">Belum Dijalankan</span>
      </div>
      <div class="py-6 text-center text-slate-500 text-xs">
        Log kronologis pemilihan proses di Ready Queue akan ditampilkan di sini saat simulasi dihitung.
      </div>
    `;

    refreshIcons();
  }
};

export default StepExplanationComponent;
