/**
 * CPU Scheduling Simulator - Process Table Input Component
 * Tanggung jawab: Mengelola form input proses interaktif, baris dinamis (tambah/hapus),
 * input kondisional (Priority & Time Quantum), serta sinkronisasi state.
 */

import { InputValidation } from '../utils/validation.js';
import { getProcessColor, escapeHtml, refreshIcons } from '../utils/helpers.js';
import { getAlgorithmMeta, runAlgorithmByKey } from '../data/algorithms-meta.js';
import { SCENARIO_PRESETS, generateRandomProcesses } from '../data/scenario-presets.js';
import { CSVUtils } from '../utils/csv.js';
import { WorkspaceStorage } from '../utils/workspace-storage.js';
import { GanttChartComponent } from './gantt-chart.js';
import { TimelinePlayerComponent } from './timeline-player.js';
import { ResultTableComponent } from './result-table.js';
import { StepExplanationComponent } from './step-explanation.js';

export const ProcessTableComponent = {
  // Preset data contoh sesuai PRD dan instruksi pengguna
  sampleData: [
    { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 2 },
    { pid: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
    { pid: 'P3', arrivalTime: 2, burstTime: 4, priority: 3 }
  ],

  /**
   * Menghasilkan PID unik berikutnya (P1, P2, ...) agar tidak bentrok setelah penghapusan baris
   */
  generateNextPID(processes = []) {
    const used = new Set(
      (processes || []).map(p => String(p.pid || '').trim().toUpperCase())
    );
    let n = 1;
    while (used.has(`P${n}`)) {
      n++;
    }
    return `P${n}`;
  },

  /**
   * Render seluruh komponen input ke dalam container target
   * @param {HTMLElement|string} container - Elemen atau ID container target
   * @param {Object} state - State aplikasi (AppState)
   */
  render(container, state) {
    const el = typeof container === 'string' ? document.getElementById(container) : container;
    if (!el) return;

    const algoMeta = getAlgorithmMeta(state.selectedAlgorithm);
    const isPriority = algoMeta.requiresPriority;
    const isRoundRobin = algoMeta.requiresQuantum;
    const processes = state.processes || [];
    const currentAlgoName = algoMeta.name || 'Simulasi';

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
        <div class="flex items-center space-x-1.5">
          <button id="btn-share-sim" type="button" class="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-blue-300 border border-slate-700 text-[10px] font-semibold inline-flex items-center space-x-1 transition-all" title="Salin tautan simulasi untuk dibagikan">
            <i data-lucide="share-2" class="w-3 h-3"></i>
            <span>Bagikan</span>
          </button>
          <span class="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full border border-slate-700 font-mono">
            ${processes.length} Proses
          </span>
        </div>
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

      <!-- Field Kondisional: Skala Prioritas (Hanya untuk Priority NP & P) -->
      <div id="priority-scale-wrapper" class="${isPriority ? 'block' : 'hidden'} p-3 rounded-xl bg-amber-950/25 border border-amber-700/40 space-y-2">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-semibold text-amber-300 flex items-center space-x-1.5">
            <i data-lucide="arrow-up-down" class="w-3.5 h-3.5 text-amber-400"></i>
            <span>Konvensi Skala Prioritas</span>
          </span>
          <select id="select-priority-order" aria-label="Konvensi Skala Prioritas" class="bg-slate-900 border border-amber-700/50 rounded-lg px-2.5 py-1 text-[11px] text-amber-200 focus:outline-none focus:border-amber-400">
            <option value="asc" ${(state.priorityOrder || 'asc') === 'asc' ? 'selected' : ''}>Angka Kecil = Tinggi (1 &gt; 3)</option>
            <option value="desc" ${state.priorityOrder === 'desc' ? 'selected' : ''}>Angka Besar = Tinggi (3 &gt; 1)</option>
          </select>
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

      <!-- Action Buttons (Tambah, Preset, Random, Reset, CSV) -->
      <div class="flex flex-wrap items-center gap-2 pt-1">
        <button id="btn-add-process" class="flex-1 min-w-[115px] px-3 py-2 bg-slate-800 hover:bg-slate-700 text-blue-400 hover:text-blue-300 border border-slate-700 rounded-lg text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all">
          <i data-lucide="plus" class="w-3.5 h-3.5"></i>
          <span>Tambah Proses</span>
        </button>

        <button id="btn-random-process" class="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-emerald-400 hover:text-emerald-300 border border-slate-700 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all" title="Generate dataset proses acak yang valid">
          <i data-lucide="shuffle" class="w-3.5 h-3.5"></i>
          <span>Acak</span>
        </button>

        <button id="btn-toggle-csv" class="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all" title="Impor atau ekspor data proses dalam format CSV">
          <i data-lucide="file-spreadsheet" class="w-3.5 h-3.5 text-cyan-400"></i>
          <span>CSV</span>
        </button>

        <button id="btn-reset-process" class="px-3 py-2 bg-slate-800/60 hover:bg-red-950/40 text-slate-400 hover:text-red-400 border border-slate-700/80 rounded-lg text-xs font-medium flex items-center space-x-1 transition-all" title="Reset Data Proses">
          <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
          <span>Reset</span>
        </button>
      </div>

      <!-- Preset Skenario Edukatif & Sort AT -->
      <div class="flex items-center gap-2 pt-0.5">
        <select id="select-scenario-preset" aria-label="Pilih Preset Skenario Edukatif" class="flex-1 bg-slate-900/90 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-200 focus:outline-none focus:border-blue-500">
          <option value="">-- Muat Preset Skenario Edukatif --</option>
          ${SCENARIO_PRESETS.map(p => `<option value="${p.id}">${p.label}</option>`).join('')}
        </select>
        <button id="btn-sort-at" type="button" class="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-[11px] font-semibold flex items-center space-x-1 transition-all shrink-0" title="Urutkan tabel berdasarkan Arrival Time (AT) menaik">
          <i data-lucide="arrow-up-narrow-wide" class="w-3.5 h-3.5 text-blue-400"></i>
          <span>Urut AT</span>
        </button>
        <button id="btn-load-sample" class="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 rounded-lg text-[11px] font-semibold flex items-center space-x-1 transition-all shrink-0" title="Muat Data Contoh PRD (P1, P2, P3)">
          <i data-lucide="file-text" class="w-3.5 h-3.5"></i>
          <span>Contoh</span>
        </button>
      </div>

      <!-- Panel Impor / Ekspor CSV (Collapsible) -->
      <div id="csv-panel" class="hidden p-3.5 rounded-xl bg-slate-900/90 border border-cyan-800/50 space-y-3 text-xs">
        <div class="flex items-center justify-between">
          <span class="font-bold text-cyan-300 flex items-center space-x-1.5">
            <i data-lucide="upload" class="w-3.5 h-3.5"></i>
            <span>Impor / Ekspor CSV</span>
          </span>
          <div class="flex items-center space-x-1.5">
            <button id="btn-csv-ai-prompt" type="button" class="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 text-[10px] font-medium border border-slate-700" title="Salin prompt AI untuk konversi tabel soal menjadi CSV">Salin Prompt AI</button>
            <button id="btn-csv-template" type="button" class="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-medium border border-slate-700">Template</button>
            <button id="btn-csv-export-input" type="button" class="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-emerald-300 text-[10px] font-medium border border-slate-700">Ekspor Data</button>
          </div>
        </div>
        <textarea id="csv-import-textarea" rows="4" class="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-[11px] font-mono text-slate-200 focus:outline-none focus:border-cyan-500" placeholder="pid,arrival,burst${isPriority ? ',priority' : ''}&#10;P1,0,5${isPriority ? ',2' : ''}&#10;P2,1,3${isPriority ? ',1' : ''}"></textarea>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <label class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] cursor-pointer inline-flex items-center space-x-1.5">
            <i data-lucide="folder-open" class="w-3.5 h-3.5 text-cyan-400"></i>
            <span>Pilih File .csv</span>
            <input id="csv-file-input" type="file" accept=".csv,text/csv" class="hidden">
          </label>
          <button id="btn-csv-apply" type="button" class="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-semibold">Terapkan CSV</button>
        </div>
      </div>

      <!-- Primary Action: Hitung Simulasi -->
      <div class="pt-2">
        <button id="btn-run-simulation" class="w-full py-2.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/25 flex items-center justify-center space-x-2 transition-all">
          <i data-lucide="play" class="w-4 h-4 fill-current"></i>
          <span>Hitung Simulasi (${currentAlgoName})</span>
        </button>
      </div>

      <!-- Stale Result Notice -->
      <div id="process-stale-notice" class="${state.isResultStale && state.simulationResult ? '' : 'hidden'} p-3 rounded-xl bg-amber-950/35 border border-amber-700/50 text-amber-200 text-[11px] flex items-center space-x-2">
        <i data-lucide="alert-triangle" class="w-4 h-4 text-amber-400 shrink-0"></i>
        <span>Data proses atau parameter berubah. Klik <strong>Hitung Simulasi</strong> untuk memperbarui hasil di sebelah kanan.</span>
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
    const color = getProcessColor(proc.pid);
    const canDelete = totalProcesses > 1;

    return `
      <tr class="hover:bg-slate-800/40 transition-colors" data-row-index="${index}">
        <td class="py-2 px-3 text-center">
          <span data-row-dot="${index}" class="w-2 h-2 rounded-full inline-block" style="background-color: ${color}"></span>
        </td>
        <td class="py-2 px-2">
          <input 
            type="text" 
            class="input-proc-pid w-16 bg-slate-900 border border-slate-700/80 rounded px-2 py-1 text-xs text-white font-mono uppercase focus:outline-none focus:border-blue-500" 
            value="${escapeHtml(proc.pid || '')}" 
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

    const markStale = () => {
      WorkspaceStorage.saveWorkspace(state);
      if (state.simulationResult) {
        state.isResultStale = true;
        const staleBox = container.querySelector('#process-stale-notice');
        if (staleBox) staleBox.classList.remove('hidden');
      }
    };

    // 1. Input Time Quantum
    const tqInput = container.querySelector('#input-time-quantum');
    if (tqInput) {
      tqInput.addEventListener('input', (e) => {
        state.timeQuantum = parseInt(e.target.value, 10) || 0;
        markStale();
      });
    }

    // 1b. Konvensi Skala Prioritas
    const prioOrderSelect = container.querySelector('#select-priority-order');
    if (prioOrderSelect) {
      prioOrderSelect.addEventListener('change', (e) => {
        state.priorityOrder = e.target.value === 'desc' ? 'desc' : 'asc';
        markStale();
      });
    }

    // 2. Perubahan nilai baris tabel (PID, AT, BT, Priority)
    container.querySelectorAll('.input-proc-pid').forEach(input => {
      input.addEventListener('input', (e) => {
        const idx = parseInt(e.target.getAttribute('data-index'), 10);
        if (state.processes[idx]) {
          const nextPid = e.target.value.trim().toUpperCase();
          state.processes[idx].pid = nextPid;
          const dot = container.querySelector(`[data-row-dot="${idx}"]`);
          if (dot) dot.style.backgroundColor = getProcessColor(nextPid);
          markStale();
        }
      });
    });

    container.querySelectorAll('.input-proc-at').forEach(input => {
      input.addEventListener('input', (e) => {
        const idx = parseInt(e.target.getAttribute('data-index'), 10);
        if (state.processes[idx]) {
          state.processes[idx].arrivalTime = e.target.value === '' ? '' : Number(e.target.value);
          markStale();
        }
      });
    });

    container.querySelectorAll('.input-proc-bt').forEach(input => {
      input.addEventListener('input', (e) => {
        const idx = parseInt(e.target.getAttribute('data-index'), 10);
        if (state.processes[idx]) {
          state.processes[idx].burstTime = e.target.value === '' ? '' : Number(e.target.value);
          markStale();
        }
      });
    });

    container.querySelectorAll('.input-proc-priority').forEach(input => {
      input.addEventListener('input', (e) => {
        const idx = parseInt(e.target.getAttribute('data-index'), 10);
        if (state.processes[idx]) {
          state.processes[idx].priority = e.target.value === '' ? '' : Number(e.target.value);
          markStale();
        }
      });
    });

    // 3. Tombol Hapus Baris
    container.querySelectorAll('.btn-delete-proc').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt(btn.getAttribute('data-index'), 10);
        if (state.processes.length > 1) {
          state.processes.splice(idx, 1);
          if (state.simulationResult) state.isResultStale = true;
          WorkspaceStorage.saveWorkspace(state);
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
        const nextPid = self.generateNextPID(state.processes);
        const numericSuffix = parseInt(nextPid.replace(/\D+/g, ''), 10) || (state.processes.length + 1);
        state.processes.push({
          pid: nextPid,
          arrivalTime: 0,
          burstTime: 2,
          priority: numericSuffix
        });
        if (state.simulationResult) state.isResultStale = true;
        WorkspaceStorage.saveWorkspace(state);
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
        if (state.simulationResult) state.isResultStale = true;
        WorkspaceStorage.saveWorkspace(state);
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
        state.isResultStale = false;
        WorkspaceStorage.saveWorkspace(state);
        if (typeof window !== 'undefined' && window.location.hash.startsWith('#sim=')) {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }

        // Reset dan bersihkan hasil visualisasi lama
        TimelinePlayerComponent.destroy('gantt-chart-container');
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

    // 8. Tombol Randomize Dataset
    const btnRandom = container.querySelector('#btn-random-process');
    if (btnRandom) {
      btnRandom.addEventListener('click', () => {
        state.processes = generateRandomProcesses(Math.max(3, Math.min(6, state.processes.length || 4)));
        if (state.simulationResult) state.isResultStale = true;
        WorkspaceStorage.saveWorkspace(state);
        self.render(container, state);
        self.showAlert(container, 'info', [`Dataset acak (${state.processes.length} proses) berhasil dibuat. Klik Hitung Simulasi untuk melihat hasilnya.`]);
      });
    }

    // 9. Dropdown Preset Skenario Edukatif
    const presetSelect = container.querySelector('#select-scenario-preset');
    if (presetSelect) {
      presetSelect.addEventListener('change', (e) => {
        const preset = SCENARIO_PRESETS.find(p => p.id === e.target.value);
        if (!preset) return;
        state.processes = JSON.parse(JSON.stringify(preset.processes));
        if (preset.timeQuantum) state.timeQuantum = preset.timeQuantum;
        if (state.simulationResult) state.isResultStale = true;
        WorkspaceStorage.saveWorkspace(state);
        self.render(container, state);
        self.showAlert(container, 'success', [`Preset "${preset.label}" dimuat (${preset.processes.length} proses). Rekomendasi: uji pada ${preset.recommendedAlgo.toUpperCase()}.`]);
      });
    }

    // 10. Toggle & Aksi Panel CSV
    const csvPanel = container.querySelector('#csv-panel');
    const btnToggleCsv = container.querySelector('#btn-toggle-csv');
    if (btnToggleCsv && csvPanel) {
      btnToggleCsv.addEventListener('click', () => {
        csvPanel.classList.toggle('hidden');
      });
    }

    const btnCsvTemplate = container.querySelector('#btn-csv-template');
    if (btnCsvTemplate) {
      btnCsvTemplate.addEventListener('click', () => {
        const isPriority = getAlgorithmMeta(state.selectedAlgorithm).requiresPriority;
        CSVUtils.downloadCSV('processqueue-template.csv', CSVUtils.getTemplateCSV(isPriority));
      });
    }

    const btnCsvAiPrompt = container.querySelector('#btn-csv-ai-prompt');
    if (btnCsvAiPrompt) {
      btnCsvAiPrompt.addEventListener('click', async () => {
        const meta = getAlgorithmMeta(state.selectedAlgorithm);
        const promptText = CSVUtils.buildAIPrompt(meta.name, meta.requiresPriority);
        try {
          if (navigator?.clipboard?.writeText) {
            await navigator.clipboard.writeText(promptText);
            btnCsvAiPrompt.textContent = 'Tersalin!';
            setTimeout(() => { btnCsvAiPrompt.textContent = 'Salin Prompt AI'; }, 1800);
          } else {
            self.showAlert(container, 'info', [promptText]);
          }
        } catch {
          self.showAlert(container, 'info', [promptText]);
        }
      });
    }

    const btnCsvExportInput = container.querySelector('#btn-csv-export-input');
    if (btnCsvExportInput) {
      btnCsvExportInput.addEventListener('click', () => {
        const isPriority = getAlgorithmMeta(state.selectedAlgorithm).requiresPriority;
        CSVUtils.downloadCSV('dataset-proses.csv', CSVUtils.processesToCSV(state.processes, isPriority));
      });
    }

    const csvTextarea = container.querySelector('#csv-import-textarea');
    const csvFileInput = container.querySelector('#csv-file-input');
    if (csvFileInput && csvTextarea) {
      csvFileInput.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          csvTextarea.value = String(reader.result || '');
        };
        reader.readAsText(file);
      });
    }

    const btnCsvApply = container.querySelector('#btn-csv-apply');
    if (btnCsvApply && csvTextarea) {
      btnCsvApply.addEventListener('click', () => {
        const isPriority = getAlgorithmMeta(state.selectedAlgorithm).requiresPriority;
        const res = CSVUtils.parseProcessCSV(csvTextarea.value, isPriority);
        if (!res.ok) {
          self.showAlert(container, 'error', [res.error]);
          return;
        }
        state.processes = res.processes;
        if (state.simulationResult) state.isResultStale = true;
        WorkspaceStorage.saveWorkspace(state);
        self.render(container, state);
        self.showAlert(container, 'success', [`Berhasil mengimpor ${res.processes.length} proses dari CSV.`]);
      });
    }

    // Enter di input tabel menjalankan simulasi langsung
    container.querySelectorAll('.input-proc-pid, .input-proc-at, .input-proc-bt, .input-proc-priority, #input-time-quantum').forEach(inp => {
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          self.handleRunSimulation(container, state);
        }
      });
    });

    // Tombol Urutkan berdasarkan Arrival Time
    const btnSortAt = container.querySelector('#btn-sort-at');
    if (btnSortAt) {
      btnSortAt.addEventListener('click', () => {
        state.processes.sort((a, b) => (Number(a.arrivalTime) || 0) - (Number(b.arrivalTime) || 0));
        if (state.simulationResult) state.isResultStale = true;
        WorkspaceStorage.saveWorkspace(state);
        self.render(container, state);
        self.showAlert(container, 'info', ['Baris proses diurutkan berdasarkan Arrival Time (AT) menaik.']);
      });
    }

    // 11. Tombol Bagikan Tautan Simulasi (#sim=...)
    const btnShare = container.querySelector('#btn-share-sim');
    if (btnShare) {
      btnShare.addEventListener('click', async () => {
        const hash = WorkspaceStorage.encodeShareHash(state);
        const shareUrl = `${window.location.origin}${window.location.pathname}${hash}`;
        window.history.replaceState(null, '', hash);
        try {
          if (navigator?.clipboard?.writeText) {
            await navigator.clipboard.writeText(shareUrl);
            self.showAlert(container, 'success', ['Tautan skenario simulasi berhasil disalin ke clipboard!']);
          } else {
            self.showAlert(container, 'info', [`Tautan skenario: ${shareUrl}`]);
          }
        } catch {
          self.showAlert(container, 'info', [`Tautan skenario: ${shareUrl}`]);
        }
      });
    }
  },

  /**
   * Merender hasil simulasi ke panel Gantt Chart, Tabel Hasil, dan Penjelasan Langkah
   */
  renderSimulationOutput(container, state, result, alertMessages) {
    state.simulationResult = result;
    state.isResultStale = false;
    WorkspaceStorage.saveWorkspace(state);
    const staleBox = container.querySelector('#process-stale-notice');
    if (staleBox) staleBox.classList.add('hidden');
    TimelinePlayerComponent.render('gantt-chart-container', state.processes, result, {
      initialStep: 'end',
      title: 'Visualisasi Gantt Chart & Pemutar Simulasi'
    });
    ResultTableComponent.render('results-table-container', result);
    StepExplanationComponent.render('step-explanation-container', result.steps, result.algorithmName, {
      onSelectStep: (step) => {
        TimelinePlayerComponent.seekToStepMatch('gantt-chart-container', step);
      }
    });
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

    try {
      const result = runAlgorithmByKey(state.selectedAlgorithm, state.processes, state.timeQuantum, {
        priorityOrder: state.priorityOrder || 'asc'
      });
      const messages = [
        `Simulasi ${result.algorithmName} berhasil dihitung (${result.processResults.length} proses).`,
        `Rata-rata: WT = ${result.averageWaitingTime}u | TAT = ${result.averageTurnaroundTime}u | RT = ${result.averageResponseTime}u`,
        result.systemMetrics
          ? `Utilitas CPU: ${result.systemMetrics.cpuUtilization}% | Context Switch: ${result.systemMetrics.contextSwitches}x | Throughput: ${result.systemMetrics.throughput}/u`
          : `Hasil visualisasi Gantt Chart, tabel metrik, dan log langkah telah diperbarui.`
      ];
      this.renderSimulationOutput(container, state, result, messages);
    } catch (err) {
      const pCount = state.processes.length;
      const algoName = state.selectedAlgorithm.toUpperCase();
      this.showAlert(container, 'error', [
        `Gagal menjalankan simulasi [${algoName}] untuk ${pCount} proses: ${err.message}`
      ]);
    }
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
          ${messages.map(msg => `<li>${escapeHtml(msg)}</li>`).join('')}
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
