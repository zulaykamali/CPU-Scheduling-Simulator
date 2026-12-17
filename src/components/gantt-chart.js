/**
 * CPU Scheduling Simulator - Gantt Chart Component
 * Tanggung jawab: Merender diagram Gantt secara proporsional berdasarkan durasi eksekusi,
 * menampilkan label PID, penanda waktu mulai & selesai, serta visualisasi blok CPU IDLE.
 */

const GanttChartComponent = {
  // Palet warna cerah dan elegan untuk blok proses
  colorMap: {
    'P1': '#3B82F6', // Blue
    'P2': '#10B981', // Emerald
    'P3': '#F59E0B', // Amber
    'P4': '#EC4899', // Pink
    'P5': '#8B5CF6', // Purple
    'P6': '#06B6D4', // Cyan
    'P7': '#F97316', // Orange
    'P8': '#14B8A6'  // Teal
  },

  getColor(pid) {
    if (pid === 'IDLE') return '#475569';
    if (this.colorMap[pid]) return this.colorMap[pid];
    // Hash sederhana jika PID lebih dari P8
    const colors = Object.values(this.colorMap);
    let hash = 0;
    for (let i = 0; i < pid.length; i++) {
      hash = pid.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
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
      <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div class="flex items-center space-x-2">
          <div class="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
            <i data-lucide="bar-chart-horizontal" class="w-4 h-4"></i>
          </div>
          <div>
            <h3 class="text-sm font-bold text-white">Visualisasi Gantt Chart</h3>
            <p class="text-[11px] text-slate-400">Total Waktu Eksekusi: <span class="font-mono text-emerald-400 font-bold">${totalTime} unit</span></p>
          </div>
        </div>

        <!-- Legend -->
        <div class="flex flex-wrap items-center gap-1.5 text-[11px]">
          ${uniquePIDs.map(pid => {
            const color = this.getColor(pid);
            const isIdle = pid === 'IDLE';
            return `
              <span class="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300 font-mono">
                <span class="w-2 h-2 rounded-full" style="background-color: ${color}"></span>
                <span>${pid}</span>
              </span>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Timeline Bar Wrapper (Overflow Scrollable) -->
      <div class="space-y-2 pt-2">
        <div class="overflow-x-auto pb-4 pt-1">
          <div class="min-w-[480px]">
            <!-- Blok-blok Gantt Chart -->
            <div class="flex items-stretch h-14 w-full rounded-xl overflow-hidden border border-slate-700/80 bg-slate-900 shadow-inner">
              ${ganttData.map(item => {
                const percentage = Math.max((item.duration / totalTime) * 100, 8); // minimal 8% width agar teks terbaca
                const color = this.getColor(item.pid);

                if (item.isIdle) {
                  return `
                    <div 
                      class="relative flex flex-col items-center justify-center border-r border-slate-700/60 transition-all group select-none"
                      style="flex: ${item.duration} 0 auto; min-width: 65px; background: repeating-linear-gradient(45deg, rgba(51, 65, 85, 0.4), rgba(51, 65, 85, 0.4) 8px, rgba(30, 41, 59, 0.7) 8px, rgba(30, 41, 59, 0.7) 16px);"
                      title="CPU IDLE (${item.start} - ${item.end}, durasi: ${item.duration})"
                    >
                      <span class="text-xs font-mono font-bold text-slate-400 tracking-wider">IDLE</span>
                      <span class="text-[10px] font-mono text-slate-500">${item.duration}u</span>
                    </div>
                  `;
                }

                return `
                  <div 
                    class="relative flex flex-col items-center justify-center border-r border-slate-900/60 transition-all hover:brightness-110 group select-none text-white shadow-sm"
                    style="flex: ${item.duration} 0 auto; min-width: 65px; background: linear-gradient(180deg, ${color}DD 0%, ${color} 100%);"
                    title="Proses ${item.pid} (${item.start} - ${item.end}, durasi: ${item.duration})"
                  >
                    <span class="text-xs font-bold font-mono tracking-wide drop-shadow-sm">${item.pid}</span>
                    <span class="text-[10px] opacity-85 font-mono drop-shadow-sm">${item.duration}u</span>
                  </div>
                `;
              }).join('')}
            </div>

            <!-- Titik Waktu di Bawah Blok Gantt (Time Markers) -->
            <div class="flex w-full pt-1.5 font-mono text-[11px] text-slate-400">
              ${ganttData.map((item, idx) => {
                const isLast = idx === ganttData.length - 1;
                return `
                  <div class="flex justify-between" style="flex: ${item.duration} 0 auto; min-width: 65px;">
                    <span class="text-left -ml-1 text-slate-400 font-semibold">${item.start}</span>
                    ${isLast ? `<span class="text-right -mr-1 text-emerald-400 font-bold">${item.end}</span>` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <p class="text-[11px] text-slate-500 italic">
          * Angka di bawah blok menunjukkan titik waktu (time unit) saat proses mulai dan selesai.
        </p>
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
          <i data-lucide="bar-chart-horizontal" class="w-4 h-4 text-emerald-400"></i>
          <span>Visualisasi Gantt Chart</span>
        </h3>
        <span class="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono">Belum Dijalankan</span>
      </div>
      <div class="py-10 text-center text-slate-400 text-xs space-y-2">
        <div class="w-10 h-10 rounded-xl bg-slate-800/80 mx-auto flex items-center justify-center text-slate-500 border border-slate-700">
          <i data-lucide="clock" class="w-5 h-5"></i>
        </div>
        <p class="text-slate-400 font-medium">Gantt Chart Siap Dirender</p>
        <p class="text-[11px] text-slate-500 max-w-sm mx-auto">
          Klik tombol <strong>Hitung Simulasi</strong> pada form input untuk memvisualisasikan urutan eksekusi proses dan blok CPU IDLE secara proporsional.
        </p>
      </div>
    `;

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = GanttChartComponent;
}
if (typeof window !== 'undefined') {
  window.GanttChartComponent = GanttChartComponent;
}
