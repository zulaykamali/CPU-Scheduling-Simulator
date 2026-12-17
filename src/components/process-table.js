/**
 * CPU Scheduling Simulator - Process Table Input Component
 * Tanggung jawab: Mengelola form input proses interaktif, baris dinamis (tambah/hapus),
 * input kondisional (Priority & Time Quantum), serta sinkronisasi state.
 */

import { InputValidation } from '../utils/validation.js';
import { refreshIcons } from '../utils/helpers.js';
import { runFCFS } from '../algorithms/fcfs.js';
import { runSJF } from '../algorithms/sjf.js';
import { runPriority } from '../algorithms/priority.js';
import { runRoundRobin } from '../algorithms/round-robin.js';
import { runHRN } from '../algorithms/hrn.js';
import { GanttChartComponent } from './gantt-chart.js';
import { ResultTableComponent } from './result-table.js';
import { StepExplanationComponent } from './step-explanation.js';

export const ProcessTableComponent = {
  // Preset data contoh sesuai PRD dan instruksi pengguna
  sampleData: [
    { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 2 },
    { pid: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
    { pid: 'P3', arrivalTime: 2, burstTime: 4, priority: 3 }
  ],

  // Palet warna proses untuk tag identitas
  pidColors: ['#3B82F6', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6', '#06B6D4', '#F97316', '#14B8A6'],

  /**
   * Render seluruh komponen input ke dalam container target
   * @param {HTMLElement|string} container - Elemen atau ID container target
   * @param {Object} state - State aplikasi (AppState)
   */
  render(container, state) {
    const el = typeof container === 'string' ? document.getElementById(container) : container;
    if (!el) return;

    const isPriority = state.selectedAlgorithm === 'priority';
    const isRoundRobin = state.selectedAlgorithm === 'round-robin';
    const processes = state.processes || [];

    // Label algoritma yang sedang aktif
    const algoLabels = {
      'fcfs': 'FCFS (FIFO)',
      'sjf': 'SJF Non-Preemptive',
      'priority': 'Priority Scheduling',
      'round-robin': 'Round Robin',
      'hrn': 'HRN (Highest Response Ratio)'
    };
    const currentAlgoName = algoLabels[state.selectedAlgorithm] || 'Simulasi';

    el.innerHTML = `
      <!-- Header Form Input -->
      <div class="flex items-center justify-between pb-3 border-b border-slate-800">
        <div class="flex items-center space-x-2">
          <div class="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center border border-blue-500/20">
            <i data-lucide="list-plus" class="w-4 h-4"></i>
          </div>
          <div>
            <h3 class="text-sm font-bold text-white">Input Data Proses</h3>
            <p class="text-[11px] text-slate-400">Mode: <span class="text-blue-400 font-semibold">${currentAlgoName}</span></p>
          </div>
        </div>
        <span class="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full border border-slate-700 font-mono">
          ${processes.length} Proses
        </span>
      </div>

      <!-- Field Kondisional: Time Quantum (Hanya untuk Round Robin) -->
      <div id="quantum-field-wrapper" class="${isRoundRobin ? 'block' : 'hidden'} p-3.5 rounded-xl bg-blue-950/30 border border-blue-800/40 space-y-2">
        <div class="flex items-center justify-between">
          <label for="input-time-quantum" class="text-xs font-semibold text-blue-300 flex items-center space-x-1.5">
            <i data-lucide="clock" class="w-3.5 h-3.5 text-blue-400"></i>
            <span>Time Quantum (q)</span>
          </label>
          <span class="text-[10px] text-blue-400/80 bg-blue-900/40 px-2 py-0.5 rounded">Wajib > 0</span>
        </div>
        <div class="flex items-center space-x-2">
          <input 
            type="number" 
            id="input-time-quantum" 
            min="1" 
            step="1" 
            value="${state.timeQuantum || 2}" 
            class="w-full bg-slate-900/80 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            placeholder="Contoh: 2"
          >
          <span class="text-xs text-slate-400 font-mono">time unit</span>
        </div>
      </div>

      <!-- Tabel Input Proses -->
      <div class="space-y-2">
        <div class="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/50">
          <table class="w-full text-left text-xs">
            <thead>
              <tr class="bg-slate-800/60 text-slate-400 font-semibold border-b border-slate-800 text-[11px]">
                <th class="py-2.5 px-3 w-10 text-center">#</th>
                <th class="py-2.5 px-2">PID</th>
                <th class="py-2.5 px-2">Arrival (AT)</th>
                <th class="py-2.5 px-2">Burst (BT)</th>
                ${isPriority ? `<th class="py-2.5 px-2 text-amber-400">Priority</th>` : ''}
                <th class="py-2.5 px-2 text-center w-10">Aksi</th>
              </tr>
            </thead>
            <tbody id="process-table-body" class="divide-y divide-slate-800/60 text-slate-200">
              ${processes.map((proc, index) => this.renderRow(proc, index, isPriority, processes.length)).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Action Buttons (Tambah, Contoh, Reset) -->
      <div class="flex flex-wrap items-center gap-2 pt-1">
        <button id="btn-add-process" class="flex-1 min-w-[120px] px-3 py-2 bg-slate-800 hover:bg-slate-700 text-blue-400 hover:text-blue-300 border border-slate-700 rounded-lg text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all">
          <i data-lucide="plus" class="w-3.5 h-3.5"></i>
          <span>Tambah Proses</span>
        </button>

        <button id="btn-load-sample" class="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all" title="Muat Data Contoh PRD (P1: AT 0, BT 5; P2: AT 1, BT 3; P3: AT 2, BT 4)">
          <i data-lucide="file-text" class="w-3.5 h-3.5 text-amber-400"></i>
          <span>Data Contoh</span>
        </button>

        <button id="btn-reset-process" class="px-3 py-2 bg-slate-800/60 hover:bg-red-950/40 text-slate-400 hover:text-red-400 border border-slate-700/80 rounded-lg text-xs font-medium flex items-center space-x-1 transition-all" title="Reset Data Proses">
          <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
          <span>Reset</span>
        </button>
      </div>

      <!-- Primary Action: Hitung Simulasi -->
      <div class="pt-2">
        <button id="btn-run-simulation" class="w-full py-2.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/25 flex items-center justify-center space-x-2 transition-all">
          <i data-lucide="play" class="w-4 h-4 fill-current"></i>
          <span>Hitung Simulasi (${currentAlgoName})</span>
        </button>
      </div>

      <!-- Alert & Notification Container -->
      <div id="process-alert-container" class="space-y-2 empty:hidden"></div>
    `;

    // Pasang Event Listeners Form
    this.attachEventListeners(el, state);

    // Refresh ikon Lucide
    refreshIcons();
  },

  /**
   * Render template string untuk satu baris proses
   */
  renderRow(proc, index, isPriority, totalProcesses) {
    const color = this.pidColors[index % this.pidColors.length];
    const canDelete = totalProcesses > 1;

    return `
      <tr class="hover:bg-slate-800/40 transition-colors" data-row-index="${index}">
        <td class="py-2 px-3 text-center">
          <span class="w-2 h-2 rounded-full inline-block" style="background-color: ${color}"></span>
        </td>
        <td class="py-2 px-2">
          <input 
            type="text" 
            class="input-proc-pid w-16 bg-slate-900 border border-slate-700/80 rounded px-2 py-1 text-xs text-white font-mono uppercase focus:outline-none focus:border-blue-500" 
            value="${proc.pid || ''}" 
            data-index="${index}"
            placeholder="P1"
          >
        </td>
        <td class="py-2 px-2">
          <input 
            type="number" 
            min="0" 
            step="1"
            class="input-proc-at w-16 bg-slate-900 border border-slate-700/80 rounded px-2 py-1 text-xs text-white font-mono focus:outline-none focus:border-blue-500" 
            value="${proc.arrivalTime ?? 0}" 
            data-index="${index}"
          >
        </td>
        <td class="py-2 px-2">
          <input 
            type="number" 
            min="1" 
            step="1"
            class="input-proc-bt w-16 bg-slate-900 border border-slate-700/80 rounded px-2 py-1 text-xs text-white font-mono focus:outline-none focus:border-blue-500" 
            value="${proc.burstTime ?? 1}" 
            data-index="${index}"
          >
        </td>
        ${isPriority ? `
          <td class="py-2 px-2">
            <input 
              type="number" 
              min="1" 
              step="1"
              class="input-proc-priority w-16 bg-slate-900 border border-amber-600/50 rounded px-2 py-1 text-xs text-amber-300 font-mono focus:outline-none focus:border-amber-400" 
              value="${proc.priority ?? 1}" 
              data-index="${index}"
            >
          </td>
        ` : ''}
        <td class="py-2 px-2 text-center">
          <button 
            type="button" 
            class="btn-delete-proc p-1.5 rounded text-slate-500 hover:text-red-400 hover:bg-red-950/40 transition-colors ${!canDelete ? 'opacity-30 cursor-not-allowed hover:text-slate-500 hover:bg-transparent' : ''}" 
            data-index="${index}"
            ${!canDelete ? 'disabled title="Minimal 1 proses harus tersedia"' : 'title="Hapus proses ini"'}
          >
            <i data-lucide="trash-2" class="w-3.5 h-3.5 pointer-events-none"></i>
          </button>
        </td>
      </tr>
    `;
  },

  /**
   * Pasang seluruh pendengar interaksi pengguna pada form input
   */
  attachEventListeners(container, state) {
    const self = this;

    // 1. Input Time Quantum
    const tqInput = container.querySelector('#input-time-quantum');
    if (tqInput) {
      tqInput.addEventListener('input', (e) => {
        state.timeQuantum = parseInt(e.target.value, 10) || 0;
      });
    }

    // 2. Perubahan nilai baris tabel (PID, AT, BT, Priority)
    container.querySelectorAll('.input-proc-pid').forEach(input => {
      input.addEventListener('input', (e) => {
        const idx = parseInt(e.target.getAttribute('data-index'), 10);
        if (state.processes[idx]) {
          state.processes[idx].pid = e.target.value.trim().toUpperCase();
        }
      });
    });

    container.querySelectorAll('.input-proc-at').forEach(input => {
      input.addEventListener('input', (e) => {
        const idx = parseInt(e.target.getAttribute('data-index'), 10);
        if (state.processes[idx]) {
          state.processes[idx].arrivalTime = e.target.value === '' ? '' : Number(e.target.value);
        }
      });
    });

    container.querySelectorAll('.input-proc-bt').forEach(input => {
      input.addEventListener('input', (e) => {
        const idx = parseInt(e.target.getAttribute('data-index'), 10);
        if (state.processes[idx]) {
          state.processes[idx].burstTime = e.target.value === '' ? '' : Number(e.target.value);
        }
      });
    });

    container.querySelectorAll('.input-proc-priority').forEach(input => {
      input.addEventListener('input', (e) => {
        const idx = parseInt(e.target.getAttribute('data-index'), 10);
        if (state.processes[idx]) {
          state.processes[idx].priority = e.target.value === '' ? '' : Number(e.target.value);
        }
      });
    });

    // 3. Tombol Hapus Baris
    container.querySelectorAll('.btn-delete-proc').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt(btn.getAttribute('data-index'), 10);
        if (state.processes.length > 1) {
          state.processes.splice(idx, 1);
          self.render(container, state);
          self.clearAlert(container);
        } else {
          self.showAlert(container, 'error', ['Minimal satu proses harus tersedia dalam simulasi.']);
        }
      });
    });

    // 4. Tombol Tambah Proses
    const btnAdd = container.querySelector('#btn-add-process');
    if (btnAdd) {
      btnAdd.addEventListener('click', () => {
        const nextNum = state.processes.length + 1;
        state.processes.push({
          pid: `P${nextNum}`,
          arrivalTime: 0,
          burstTime: 2,
          priority: nextNum
        });
        self.render(container, state);
        self.clearAlert(container);
      });
    }

    // 5. Tombol Muat Data Contoh
    const btnSample = container.querySelector('#btn-load-sample');
    if (btnSample) {
      btnSample.addEventListener('click', () => {
        state.processes = JSON.parse(JSON.stringify(self.sampleData));
        state.timeQuantum = 2;
        self.render(container, state);
        self.showAlert(container, 'success', [
          'Data contoh berhasil dimuat (P1: AT 0, BT 5; P2: AT 1, BT 3; P3: AT 2, BT 4).'
        ]);
      });
    }

    // 6. Tombol Reset
    const btnReset = container.querySelector('#btn-reset-process');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        state.processes = [
          { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 1 }
        ];
        state.timeQuantum = 2;
        state.simulationResult = null;

        // Reset dan bersihkan hasil visualisasi lama
        GanttChartComponent.renderPlaceholder('gantt-chart-container');
        ResultTableComponent.renderPlaceholder('results-table-container');
        StepExplanationComponent.renderPlaceholder('step-explanation-container');

        self.render(container, state);
        self.showAlert(container, 'info', ['Data proses dan hasil perhitungan lama telah direset.']);
      });
    }

    // 7. Tombol Hitung Simulasi
    const btnRun = container.querySelector('#btn-run-simulation');
    if (btnRun) {
      btnRun.addEventListener('click', () => {
        self.handleRunSimulation(container, state);
      });
    }
  },

  /**
   * Merender hasil simulasi ke panel Gantt Chart, Tabel Hasil, dan Penjelasan Langkah
   */
  renderSimulationOutput(container, state, result, alertMessages) {
    state.simulationResult = result;
    GanttChartComponent.render('gantt-chart-container', result.ganttChart, result.totalExecutionTime);
    ResultTableComponent.render('results-table-container', result);
    StepExplanationComponent.render('step-explanation-container', result.steps, result.algorithmName);
    this.showAlert(container, 'success', alertMessages);
  },

  /**
   * Menangani aksi klik tombol Hitung Simulasi
   */
  handleRunSimulation(container, state) {
    const validation = InputValidation.validateProcesses(
      state.processes,
      state.selectedAlgorithm,
      state.timeQuantum
    );

    if (!validation.isValid) {
      this.showAlert(container, 'error', validation.errors);
      return;
    }

    const algorithmHandlers = {
      'fcfs': () => {
        const result = runFCFS(state.processes);
        return {
          result,
          messages: [
            `Simulasi FCFS (FIFO) berhasil dihitung (${result.processResults.length} proses).`,
            `Rata-rata: Waiting Time = ${result.averageWaitingTime}u | Turnaround Time = ${result.averageTurnaroundTime}u | Response Time = ${result.averageResponseTime}u`,
            `Hasil visualisasi Gantt Chart, tabel metrik, dan log langkah telah diperbarui.`
          ]
        };
      },
      'sjf': () => {
        const result = runSJF(state.processes);
        return {
          result,
          messages: [
            `Simulasi SJF Non-Preemptive berhasil dihitung (${result.processResults.length} proses).`,
            `Rata-rata: Waiting Time = ${result.averageWaitingTime}u | Turnaround Time = ${result.averageTurnaroundTime}u | Response Time = ${result.averageResponseTime}u`,
            `Hasil visualisasi Gantt Chart, tabel metrik, dan log langkah telah diperbarui.`
          ]
        };
      },
      'priority': () => {
        const result = runPriority(state.processes);
        return {
          result,
          messages: [
            `Simulasi Priority Scheduling Non-Preemptive berhasil dihitung (${result.processResults.length} proses).`,
            `Rata-rata: Waiting Time = ${result.averageWaitingTime}u | Turnaround Time = ${result.averageTurnaroundTime}u | Response Time = ${result.averageResponseTime}u`,
            `Hasil visualisasi Gantt Chart, tabel metrik, dan log langkah telah diperbarui.`
          ]
        };
      },
      'round-robin': () => {
        const result = runRoundRobin(state.processes, state.timeQuantum);
        return {
          result,
          messages: [
            `Simulasi Round Robin (Time Quantum = ${result.timeQuantum}) berhasil dihitung (${result.processResults.length} proses).`,
            `Rata-rata: Waiting Time = ${result.averageWaitingTime}u | Turnaround Time = ${result.averageTurnaroundTime}u | Response Time = ${result.averageResponseTime}u`,
            `Setiap potongan time slice telah divisualisasikan secara terpisah pada Gantt Chart.`
          ]
        };
      },
      'hrn': () => {
        const result = runHRN(state.processes);
        return {
          result,
          messages: [
            `Simulasi HRN (Highest Response Ratio Next) berhasil dihitung (${result.processResults.length} proses).`,
            `Rata-rata: Waiting Time = ${result.averageWaitingTime}u | Turnaround Time = ${result.averageTurnaroundTime}u | Response Time = ${result.averageResponseTime}u`,
            `Rincian Response Ratio setiap proses pada setiap momen keputusan ditampilkan pada log langkah.`
          ]
        };
      }
    };

    const handler = algorithmHandlers[state.selectedAlgorithm];
    if (handler) {
      const { result, messages } = handler();
      this.renderSimulationOutput(container, state, result, messages);
      return;
    }

    // Fallback bila algoritma tidak dikenal
    const pCount = state.processes.length;
    const algoName = state.selectedAlgorithm.toUpperCase();
    this.showAlert(container, 'info', [
      `Validasi Berhasil: ${pCount} proses valid dan tersimpan di memori state.`,
      `Algoritma [${algoName}] dijadwalkan pada tahap pengembangan berikutnya.`
    ]);
  },

  /**
   * Menampilkan pesan notifikasi atau error
   */
  showAlert(container, type, messages = []) {
    const alertBox = container.querySelector('#process-alert-container');
    if (!alertBox) return;

    if (messages.length === 0) {
      alertBox.innerHTML = '';
      return;
    }

    const styles = {
      error: {
        bg: 'bg-red-950/40 border-red-800/60 text-red-300',
        icon: 'alert-circle',
        title: 'Input Tidak Valid'
      },
      success: {
        bg: 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300',
        icon: 'check-circle-2',
        title: 'Siap Disimulasikan'
      },
      info: {
        bg: 'bg-blue-950/40 border-blue-800/60 text-blue-300',
        icon: 'info',
        title: 'Informasi'
      }
    };

    const config = styles[type] || styles.info;

    alertBox.innerHTML = `
      <div class="p-3 rounded-xl border ${config.bg} text-xs space-y-1.5 fade-in">
        <div class="flex items-center space-x-1.5 font-bold">
          <i data-lucide="${config.icon}" class="w-4 h-4 shrink-0"></i>
          <span>${config.title}</span>
        </div>
        <ul class="list-disc list-inside space-y-1 pl-1 text-[11px] leading-relaxed">
          ${messages.map(msg => `<li>${msg}</li>`).join('')}
        </ul>
      </div>
    `;

    refreshIcons();
  },

  /**
   * Membersihkan alert
   */
  clearAlert(container) {
    const alertBox = container.querySelector('#process-alert-container');
    if (alertBox) alertBox.innerHTML = '';
  }
};

export default ProcessTableComponent;
