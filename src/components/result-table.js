/**
 * CPU Scheduling Simulator - Results Table Component
 * Tanggung jawab: Menampilkan tabel hasil perhitungan metrik setiap proses (AT, BT, CT, TAT, WT, RT)
 * serta kartu ringkasan statistik rata-rata (Average WT, Average TAT, Average RT).
 */

const ResultTableComponent = {
  // Palet warna proses untuk tag identitas
  pidColors: ['#3B82F6', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6', '#06B6D4', '#F97316', '#14B8A6'],

  /**
   * Render tabel hasil dan kartu ringkasan
   * @param {string|HTMLElement} container - Target container
   * @param {Object} results - Objek hasil simulasi
   */
  render(container, results = null) {
    const el = typeof container === 'string' ? document.getElementById(container) : container;
    if (!el) return;

    if (!results || !results.processResults || results.processResults.length === 0) {
      this.renderPlaceholder(el);
      return;
    }

    const rows = results.processResults;
    const hasPriority = rows.some(r => r.priority !== null && r.priority !== undefined);

    el.innerHTML = `
      <!-- Header Tabel Hasil -->
      <div class="flex items-center justify-between pb-3 border-b border-slate-800">
        <div class="flex items-center space-x-2">
          <div class="w-7 h-7 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center border border-purple-500/20">
            <i data-lucide="calculator" class="w-4 h-4"></i>
          </div>
          <div>
            <h3 class="text-sm font-bold text-white">Tabel Hasil Perhitungan</h3>
            <p class="text-[11px] text-slate-400">Algoritma: <span class="text-purple-400 font-semibold">${results.algorithmName || 'Simulasi'}</span></p>
          </div>
        </div>
        <span class="text-[10px] bg-purple-950 text-purple-300 border border-purple-800/50 px-2 py-0.5 rounded font-mono">
          ${rows.length} Proses Selesai
        </span>
      </div>

      <!-- Kartu Ringkasan Statistik Rata-rata -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
        <!-- Average Waiting Time -->
        <div class="p-3.5 rounded-xl bg-amber-950/20 border border-amber-800/40 space-y-1">
          <span class="text-[11px] font-semibold text-amber-400 uppercase tracking-wider block">Avg Waiting Time</span>
          <div class="flex items-baseline space-x-1.5">
            <span class="text-xl font-bold font-mono text-white">${results.averageWaitingTime}</span>
            <span class="text-xs text-amber-400/80 font-mono">unit</span>
          </div>
          <span class="text-[10px] text-slate-400 block font-mono">Total WT / N</span>
        </div>

        <!-- Average Turnaround Time -->
        <div class="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-800/40 space-y-1">
          <span class="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider block">Avg Turnaround Time</span>
          <div class="flex items-baseline space-x-1.5">
            <span class="text-xl font-bold font-mono text-white">${results.averageTurnaroundTime}</span>
            <span class="text-xs text-emerald-400/80 font-mono">unit</span>
          </div>
          <span class="text-[10px] text-slate-400 block font-mono">Total TAT / N</span>
        </div>

        <!-- Average Response Time -->
        <div class="p-3.5 rounded-xl bg-blue-950/20 border border-blue-800/40 space-y-1">
          <span class="text-[11px] font-semibold text-blue-400 uppercase tracking-wider block">Avg Response Time</span>
          <div class="flex items-baseline space-x-1.5">
            <span class="text-xl font-bold font-mono text-white">${results.averageResponseTime}</span>
            <span class="text-xs text-blue-400/80 font-mono">unit</span>
          </div>
          <span class="text-[10px] text-slate-400 block font-mono">Total RT / N</span>
        </div>
      </div>

      <!-- Tabel Detail Setiap Proses -->
      <div class="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60 mt-3">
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
          <tbody class="divide-y divide-slate-800/60 text-slate-200 font-mono text-[11px]">
            ${rows.map((row, idx) => {
              const color = this.pidColors[idx % this.pidColors.length];
              return `
                <tr class="hover:bg-slate-800/40 transition-colors">
                  <td class="py-2.5 px-3 font-bold flex items-center space-x-1.5">
                    <span class="w-2 h-2 rounded-full inline-block" style="background-color: ${color}"></span>
                    <span>${row.pid}</span>
                  </td>
                  <td class="py-2.5 px-3 text-slate-300">${row.arrivalTime}</td>
                  <td class="py-2.5 px-3 text-slate-300">${row.burstTime}</td>
                  ${hasPriority ? `<td class="py-2.5 px-3 text-amber-300">${row.priority ?? '-'}</td>` : ''}
                  <td class="py-2.5 px-3 font-semibold text-blue-400">${row.completionTime}</td>
                  <td class="py-2.5 px-3 font-semibold text-emerald-400">${row.turnaroundTime}</td>
                  <td class="py-2.5 px-3 font-semibold text-amber-400">${row.waitingTime}</td>
                  <td class="py-2.5 px-3 font-semibold text-purple-400">${row.responseTime}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>

      <!-- Keterangan Rumus Perhitungan -->
      <div class="p-3 rounded-lg bg-slate-900/40 border border-slate-800 text-[10px] text-slate-400 font-mono flex flex-wrap gap-x-4 gap-y-1">
        <span><strong class="text-blue-400">CT</strong>: Waktu Selesai</span>
        <span><strong class="text-emerald-400">TAT</strong> = CT − AT</span>
        <span><strong class="text-amber-400">WT</strong> = TAT − BT</span>
        <span><strong class="text-purple-400">RT</strong> = First Start − AT</span>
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

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = ResultTableComponent;
}
if (typeof window !== 'undefined') {
  window.ResultTableComponent = ResultTableComponent;
}
