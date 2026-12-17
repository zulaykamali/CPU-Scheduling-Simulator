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
      <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-zinc-950">
        <div>
          <h3 class="text-sm font-extrabold text-zinc-950">Log Keputusan Penjadwalan</h3>
          <p class="text-[11px] text-zinc-700 font-medium">${algorithmName} • klik langkah untuk menyinkronkan ke Gantt Player</p>
        </div>

        <div class="flex flex-wrap items-center gap-1 text-[10px]">
          ${filterBtns.map(b => `
            <button data-step-filter="${b.key}" class="px-2.5 py-1 rounded-md border-2 border-zinc-950 font-mono font-bold transition-colors ${
              activeFilter === b.key
                ? 'bg-[#FFE14D] text-zinc-950 shadow-[2px_2px_0_#09090B]'
                : 'bg-white text-zinc-800 hover:bg-[#F3EFE4]'
            }">${b.label}</button>
          `).join('')}
        </div>
      </div>

      <!-- Timeline Langkah-langkah -->
      <div class="space-y-2.5 pt-1">
        ${filteredSteps.map((step) => {
          const isIdle = step.type === 'IDLE';
          const isPreempt = step.type === 'PREEMPT';
          const originalNum = step.stepNumber || (steps.indexOf(step) + 1);

          const cardCls = isIdle
            ? 'bg-[#F3EFE4] border-zinc-950'
            : isPreempt
              ? 'bg-[#FFF1F2] border-zinc-950'
              : 'bg-white border-zinc-950';

          const badgeCls = isIdle
            ? 'bg-zinc-200 text-zinc-950 border border-zinc-950'
            : isPreempt
              ? 'bg-[#FECDD3] text-zinc-950 border border-zinc-950'
              : 'bg-[#FFE14D] text-zinc-950 border border-zinc-950';

          return `
            <div 
              data-step-card="${originalNum}"
              class="p-3.5 rounded-lg border-2 ${cardCls} space-y-2 transition-all ${typeof options.onSelectStep === 'function' ? 'cursor-pointer hover:shadow-[3px_3px_0_#09090B]' : ''}"
              title="${typeof options.onSelectStep === 'function' ? 'Klik untuk menyinkronkan ke Timeline Player' : ''}"
            >
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center space-x-2">
                  <span class="w-5 h-5 rounded-md ${badgeCls} flex items-center justify-center text-[10px] font-mono font-extrabold">
                    ${originalNum}
                  </span>
                  ${!isIdle && step.pid ? `<span class="w-2.5 h-2.5 rounded-full shrink-0 border border-zinc-950" style="background-color: ${getProcessColor(step.pid)}"></span>` : ''}
                  <span class="text-xs font-extrabold text-zinc-950">${escapeHtml(step.title)}</span>
                </div>
                <div class="flex items-center space-x-1.5">
                  ${step.responseRatio !== undefined ? `
                    <span class="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#E9D5FF] text-zinc-950 border border-zinc-950">
                      RR=${step.responseRatio}
                    </span>
                  ` : ''}
                  ${isPreempt ? `
                    <span class="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#FECDD3] text-zinc-950 border border-zinc-950">
                      Preempt
                    </span>
                  ` : ''}
                  <span class="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#F3EFE4] text-zinc-950 border border-zinc-950">
                    t = ${step.time}${step.end !== undefined ? `–${step.end}` : ''}
                  </span>
                </div>
              </div>

              <p class="text-xs text-zinc-800 font-medium leading-relaxed pl-7">
                ${escapeHtml(step.description)}
              </p>

              ${step.readyQueueState ? `
                <div class="pl-7 text-[10px] font-mono text-zinc-700 font-semibold">
                  Antrean Siap: <span class="text-zinc-950 font-extrabold">[${escapeHtml(step.readyQueueState)}]</span>
                </div>
              ` : ''}

              ${!isIdle && step.ct !== undefined ? `
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 pl-7 pt-1 font-mono text-[11px]">
                  <div class="bg-[#DBEAFE] p-1.5 rounded border border-zinc-950">
                    <span class="text-zinc-700 block text-[9px] font-bold uppercase">CT</span>
                    <span class="text-zinc-950 font-extrabold">${step.ct}</span>
                  </div>
                  <div class="bg-[#DCFCE7] p-1.5 rounded border border-zinc-950">
                    <span class="text-zinc-700 block text-[9px] font-bold uppercase">TAT</span>
                    <span class="text-zinc-950 font-extrabold">${step.tat}</span>
                  </div>
                  <div class="bg-[#FEF9C3] p-1.5 rounded border border-zinc-950">
                    <span class="text-zinc-700 block text-[9px] font-bold uppercase">WT</span>
                    <span class="text-zinc-950 font-extrabold">${step.wt}</span>
                  </div>
                  <div class="bg-[#F3E8FF] p-1.5 rounded border border-zinc-950">
                    <span class="text-zinc-700 block text-[9px] font-bold uppercase">RT</span>
                    <span class="text-zinc-950 font-extrabold">${step.rt}</span>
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
          cards.forEach(c => c.classList.remove('shadow-[4px_4px_0_#09090B]', 'bg-[#FEF9C3]'));
          card.classList.add('shadow-[4px_4px_0_#09090B]', 'bg-[#FEF9C3]');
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
      <div class="flex items-center justify-between pb-3 border-b-2 border-zinc-950">
        <h3 class="text-sm font-extrabold text-zinc-950 flex items-center space-x-2">
          <i data-lucide="help-circle" class="w-4 h-4"></i>
          <span>Log Keputusan Penjadwalan</span>
        </h3>
        <span class="text-[10px] bg-[#F3EFE4] border border-zinc-950 text-zinc-950 px-2 py-0.5 rounded font-mono font-bold">Belum Dijalankan</span>
      </div>
      <div class="py-6 text-center text-zinc-700 text-xs font-medium">
        Log kronologis pemilihan proses di Ready Queue akan ditampilkan di sini saat simulasi dihitung.
      </div>
    `;

    refreshIcons();
  }
};

export default StepExplanationComponent;
