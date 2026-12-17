/**
 * CPU Scheduling Simulator - Step-by-Step Explanation Component
 * Tanggung jawab: Menampilkan kronologi dan penalaran algoritma saat memilih proses untuk dieksekusi,
 * termasuk peristiwa CPU IDLE dan perhitungan waktu secara detail.
 */

const StepExplanationComponent = {
  /**
   * Render langkah-langkah simulasi ke container target
   * @param {string|HTMLElement} container - Target container
   * @param {Array} steps - Array of step decision objects
   * @param {string} algorithmName - Nama algoritma
   */
  render(container, steps = [], algorithmName = 'FCFS (FIFO)') {
    const el = typeof container === 'string' ? document.getElementById(container) : container;
    if (!el) return;

    if (!steps || steps.length === 0) {
      this.renderPlaceholder(el);
      return;
    }

    el.innerHTML = `
      <!-- Header Step-by-Step -->
      <div class="flex items-center justify-between pb-3 border-b border-slate-800">
        <div class="flex items-center space-x-2">
          <div class="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
            <i data-lucide="help-circle" class="w-4 h-4"></i>
          </div>
          <div>
            <h3 class="text-sm font-bold text-white">Penjelasan Langkah-Langkah Perhitungan</h3>
            <p class="text-[11px] text-slate-400">Log Pengambilan Keputusan CPU • <span class="text-amber-400 font-semibold">${algorithmName}</span></p>
          </div>
        </div>
        <span class="text-[10px] bg-slate-800 text-slate-300 border border-slate-700 px-2 py-0.5 rounded font-mono">
          ${steps.length} Langkah
        </span>
      </div>

      <!-- Timeline Langkah-langkah -->
      <div class="space-y-3 pt-2">
        ${steps.map((step, idx) => {
          const isIdle = step.type === 'IDLE';

          return `
            <div class="p-3.5 rounded-xl border ${isIdle ? 'bg-slate-900/80 border-slate-700/80' : 'bg-slate-900/60 border-slate-800'} space-y-2">
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-2">
                  <span class="w-5 h-5 rounded-full ${isIdle ? 'bg-slate-700 text-slate-300' : 'bg-blue-600/20 text-blue-400 border border-blue-500/30'} flex items-center justify-center text-[10px] font-mono font-bold">
                    ${idx + 1}
                  </span>
                  <span class="text-xs font-bold text-white">${step.title}</span>
                </div>
                <span class="text-[10px] font-mono px-2 py-0.5 rounded ${isIdle ? 'bg-slate-800 text-slate-400' : 'bg-blue-950 text-blue-400 border border-blue-800/40'}">
                  t = ${step.time}
                </span>
              </div>

              <p class="text-xs text-slate-300 leading-relaxed pl-7">
                ${step.description}
              </p>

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

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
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

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = StepExplanationComponent;
}
if (typeof window !== 'undefined') {
  window.StepExplanationComponent = StepExplanationComponent;
}
