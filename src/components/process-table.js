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

  liveTimerId: null,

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
      <div class="flex items-center justify-between pb-3 border-b-2 border-zinc-950">
        <div>
          <h3 class="text-sm font-extrabold text-zinc-950">Dataset Proses</h3>
          <p class="text-[11px] text-zinc-700 font-medium">${currentAlgoName} • <span class="font-mono font-bold text-zinc-950">${processes.length} proses</span></p>
        </div>
        <button id="btn-share-sim" type="button" class="nb-btn px-2.5 py-1.5 rounded-lg bg-[#F3EFE4] hover:bg-[#FFE14D] text-zinc-950 text-[11px] font-bold inline-flex items-center space-x-1.5" title="Salin tautan skenario untuk dibagikan">
          <i data-lucide="share-2" class="w-3.5 h-3.5"></i>
          <span>Bagikan</span>
        </button>
      </div>

      <!-- Field Kondisional: Time Quantum (Round Robin) -->
      <div id="quantum-field-wrapper" class="${isRoundRobin ? 'flex' : 'hidden'} items-center justify-between gap-3 p-3 rounded-lg bg-[#DBEAFE] border-2 border-zinc-950">
        <label for="input-time-quantum" class="text-xs font-bold text-zinc-950 flex items-center space-x-1.5">
          <i data-lucide="clock" class="w-3.5 h-3.5"></i>
          <span>Time Quantum (q)</span>
        </label>
        <div class="flex items-center space-x-2">
          <input 
            type="number" 
            id="input-time-quantum" 
            min="1" 
            step="1" 
            value="${state.timeQuantum || 2}" 
            class="w-20 bg-white border-2 border-zinc-950 rounded-md px-2.5 py-1 text-xs text-zinc-950 font-mono font-bold text-center focus:outline-none"
            placeholder="2"
          >
          <span class="text-[11px] text-zinc-800 font-mono font-semibold">unit</span>
        </div>
      </div>

      <!-- Field Kondisional: Skala Prioritas -->
      <div id="priority-scale-wrapper" class="${isPriority ? 'flex' : 'hidden'} items-center justify-between gap-2 p-3 rounded-lg bg-[#FEF9C3] border-2 border-zinc-950">
        <span class="text-xs font-bold text-zinc-950">Skala Prioritas</span>
        <select id="select-priority-order" aria-label="Konvensi Skala Prioritas" class="bg-white border-2 border-zinc-950 rounded-md px-2.5 py-1 text-[11px] font-bold text-zinc-950 focus:outline-none">
          <option value="asc" ${(state.priorityOrder || 'asc') === 'asc' ? 'selected' : ''}>Kecil = Tinggi (1 &gt; 3)</option>
          <option value="desc" ${state.priorityOrder === 'desc' ? 'selected' : ''}>Besar = Tinggi (3 &gt; 1)</option>
        </select>
      </div>

      <!-- Tabel Input Proses -->
      <div class="overflow-x-auto rounded-lg border-2 border-zinc-950 bg-white">
        <table class="w-full text-left text-xs">
          <thead>
            <tr class="bg-[#F3EFE4] text-zinc-950 font-extrabold border-b-2 border-zinc-950 text-[11px]">
              <th class="py-2 px-2.5 w-8 text-center"></th>
              <th class="py-2 px-2">PID</th>
              <th class="py-2 px-2">AT</th>
              <th class="py-2 px-2">BT</th>
              ${isPriority ? `<th class="py-2 px-2">Prio</th>` : ''}
              <th class="py-2 px-2 text-center w-9"></th>
            </tr>
          </thead>
          <tbody id="process-table-body" class="divide-y-2 divide-zinc-200 text-zinc-950">
            ${processes.map((proc, index) => this.renderRow(proc, index, isPriority, processes.length)).join('')}
          </tbody>
        </table>
      </div>

      <!-- Baris Aksi Utama Ringkas -->
      <div class="flex flex-wrap items-center gap-2">
        <button id="btn-add-process" type="button" class="nb-btn flex-1 min-w-[115px] px-3 py-2 bg-[#4ADE80] hover:bg-[#22C55E] text-zinc-950 rounded-lg text-xs font-extrabold flex items-center justify-center space-x-1.5">
          <i data-lucide="plus" class="w-3.5 h-3.5"></i>
          <span>Tambah Proses</span>
        </button>

        <button id="btn-random-process" type="button" class="nb-btn px-3 py-2 bg-white hover:bg-[#F3EFE4] text-zinc-950 rounded-lg text-xs font-bold flex items-center space-x-1.5" title="Buat dataset proses acak yang valid">
          <i data-lucide="shuffle" class="w-3.5 h-3.5"></i>
          <span>Acak</span>
        </button>

        <button id="btn-toggle-csv" type="button" class="nb-btn px-3 py-2 bg-[#F3EFE4] hover:bg-[#FFE14D] text-zinc-950 rounded-lg text-xs font-bold flex items-center space-x-1.5" title="Buka alat tabel, CSV, dan reset">
          <i data-lucide="sliders" class="w-3.5 h-3.5"></i>
          <span>Alat</span>
        </button>
      </div>

      <!-- Preset Skenario Edukatif -->
      <div class="flex items-center gap-2">
        <select id="select-scenario-preset" aria-label="Pilih Preset Skenario Edukatif" class="flex-1 bg-white border-2 border-zinc-950 rounded-lg px-2.5 py-2 text-xs font-semibold text-zinc-950 focus:outline-none">
          <option value="">Muat skenario studi kasus...</option>
          ${SCENARIO_PRESETS.map(p => `<option value="${p.id}">${p.label}</option>`).join('')}
        </select>
        <button id="btn-run-simulation" type="button" class="nb-btn px-3.5 py-2 bg-[#FFE14D] hover:bg-[#FFD426] text-zinc-950 rounded-lg text-xs font-extrabold flex items-center space-x-1.5 shrink-0" title="Jalankan ulang kalkulasi simulasi">
          <i data-lucide="play" class="w-3.5 h-3.5 fill-current"></i>
          <span>Hitung</span>
        </button>
      </div>

      <!-- Drawer Alat Sekunder & Impor/Ekspor CSV (Hidden by default) -->
      <div id="csv-panel" class="hidden p-3.5 rounded-lg bg-[#FAF7F0] border-2 border-zinc-950 space-y-3 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b-2 border-zinc-950">
          <span class="text-[11px] font-extrabold text-zinc-950">Utilitas Dataset</span>
          <div class="flex flex-wrap items-center gap-1.5">
            <button id="btn-sort-at" type="button" class="px-2 py-1 rounded bg-white hover:bg-[#FFE14D] border border-zinc-950 text-zinc-950 text-[11px] font-bold">Urut AT</button>
            <button id="btn-load-sample" type="button" class="px-2 py-1 rounded bg-white hover:bg-[#FFE14D] border border-zinc-950 text-zinc-950 text-[11px] font-bold">Contoh PRD</button>
            <button id="btn-reset-process" type="button" class="px-2 py-1 rounded bg-[#FECDD3] hover:bg-[#FB7185] border border-zinc-950 text-zinc-950 text-[11px] font-bold">Reset</button>
          </div>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-1.5">
          <span class="font-extrabold text-zinc-950 text-[11px]">Impor / Ekspor CSV</span>
          <div class="flex items-center space-x-1.5">
            <button id="btn-csv-ai-prompt" type="button" class="px-2 py-1 rounded bg-[#FEF9C3] hover:bg-[#FFE14D] border border-zinc-950 text-zinc-950 text-[10px] font-bold">Prompt AI</button>
            <button id="btn-csv-template" type="button" class="px-2 py-1 rounded bg-white hover:bg-[#F3EFE4] border border-zinc-950 text-zinc-950 text-[10px] font-bold">Template</button>
            <button id="btn-csv-export-input" type="button" class="px-2 py-1 rounded bg-[#DCFCE7] hover:bg-[#4ADE80] border border-zinc-950 text-zinc-950 text-[10px] font-bold">Ekspor</button>
          </div>
        </div>
        <textarea id="csv-import-textarea" rows="3" class="w-full bg-white border-2 border-zinc-950 rounded-md p-2 text-[11px] font-mono text-zinc-950 focus:outline-none" placeholder="pid,arrival,burst${isPriority ? ',priority' : ''}&#10;P1,0,5${isPriority ? ',2' : ''}&#10;P2,1,3${isPriority ? ',1' : ''}"></textarea>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <label class="px-2.5 py-1.5 rounded-md bg-white hover:bg-[#F3EFE4] border border-zinc-950 text-zinc-950 text-[11px] font-bold cursor-pointer inline-flex items-center space-x-1.5">
            <i data-lucide="folder-open" class="w-3.5 h-3.5"></i>
            <span>Pilih .csv</span>
            <input id="csv-file-input" type="file" accept=".csv,text/csv" class="hidden">
          </label>
          <button id="btn-csv-apply" type="button" class="nb-btn px-3 py-1.5 rounded-md bg-[#60A5FA] hover:bg-[#3B82F6] text-zinc-950 text-[11px] font-extrabold">Terapkan CSV</button>
        </div>
      </div>

      <!-- Status Auto-Sync / Validasi -->
      <div id="process-stale-notice" class="hidden"></div>
      <div id="process-alert-container" class="space-y-2 empty:hidden"></div>
    `;

    this.attachEventListeners(el, state);
    refreshIcons();
  },

  /**
   * Render template string untuk satu baris proses
   */
  renderRow(proc, index, isPriority, totalProcesses) {
    const color = getProcessColor(proc.pid);
    const canDelete = totalProcesses > 1;

    return `
      <tr class="hover:bg-[#FAF7F0] transition-colors" data-row-index="${index}">
        <td class="py-1.5 px-2.5 text-center">
          <span data-row-dot="${index}" class="w-3 h-3 rounded-full inline-block border border-zinc-950" style="background-color: ${color}"></span>
        </td>
        <td class="py-1.5 px-1.5">
          <input 
            type="text" 
            class="input-proc-pid w-14 bg-white border-2 border-zinc-950 rounded px-2 py-1 text-xs text-zinc-950 font-mono font-bold uppercase focus:outline-none focus:bg-[#FEF9C3]" 
            value="${escapeHtml(proc.pid || '')}" 
            data-index="${index}"
            placeholder="P1"
          >
        </td>
        <td class="py-1.5 px-1.5">
          <input 
            type="number" 
            min="0" 
            step="1"
            class="input-proc-at w-14 bg-white border-2 border-zinc-950 rounded px-2 py-1 text-xs text-zinc-950 font-mono font-bold focus:outline-none focus:bg-[#FEF9C3]" 
            value="${proc.arrivalTime ?? 0}" 
            data-index="${index}"
          >
        </td>
        <td class="py-1.5 px-1.5">
          <input 
            type="number" 
            min="1" 
            step="1"
            class="input-proc-bt w-14 bg-white border-2 border-zinc-950 rounded px-2 py-1 text-xs text-zinc-950 font-mono font-bold focus:outline-none focus:bg-[#FEF9C3]" 
            value="${proc.burstTime ?? 1}" 
            data-index="${index}"
          >
        </td>
        ${isPriority ? `
          <td class="py-1.5 px-1.5">
            <input 
              type="number" 
              min="1" 
              step="1"
              class="input-proc-priority w-14 bg-[#FEF9C3] border-2 border-zinc-950 rounded px-2 py-1 text-xs text-zinc-950 font-mono font-bold focus:outline-none" 
              value="${proc.priority ?? 1}" 
              data-index="${index}"
            >
          </td>
        ` : ''}
        <td class="py-1.5 px-1.5 text-center">
          <button 
            type="button" 
            class="btn-delete-proc p-1 rounded border border-transparent text-zinc-700 hover:text-zinc-950 hover:bg-[#FECDD3] hover:border-zinc-950 transition-colors ${!canDelete ? 'opacity-25 cursor-not-allowed hover:bg-transparent hover:border-transparent' : ''}" 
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

    const scheduleLiveUpdate = (immediate = false) => {
      WorkspaceStorage.saveWorkspace(state);
      if (self.liveTimerId) clearTimeout(self.liveTimerId);
      const runNow = () => self.handleRunSimulation(container, state, { silentAlert: true });
      if (immediate) {
        runNow();
      } else {
        self.liveTimerId = setTimeout(runNow, 75);
      }
    };

    // 1. Input Time Quantum
    const tqInput = container.querySelector('#input-time-quantum');
    if (tqInput) {
      tqInput.addEventListener('input', (e) => {
        state.timeQuantum = parseInt(e.target.value, 10) || 0;
        scheduleLiveUpdate(false);
      });
    }

    // 1b. Konvensi Skala Prioritas
    const prioOrderSelect = container.querySelector('#select-priority-order');
    if (prioOrderSelect) {
      prioOrderSelect.addEventListener('change', (e) => {
        state.priorityOrder = e.target.value === 'desc' ? 'desc' : 'asc';
        scheduleLiveUpdate(true);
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
          scheduleLiveUpdate(false);
        }
      });
    });

    container.querySelectorAll('.input-proc-at').forEach(input => {
      input.addEventListener('input', (e) => {
        const idx = parseInt(e.target.getAttribute('data-index'), 10);
        if (state.processes[idx]) {
          state.processes[idx].arrivalTime = e.target.value === '' ? '' : Number(e.target.value);
          scheduleLiveUpdate(false);
        }
      });
    });

    container.querySelectorAll('.input-proc-bt').forEach(input => {
      input.addEventListener('input', (e) => {
        const idx = parseInt(e.target.getAttribute('data-index'), 10);
        if (state.processes[idx]) {
          state.processes[idx].burstTime = e.target.value === '' ? '' : Number(e.target.value);
          scheduleLiveUpdate(false);
        }
      });
    });

    container.querySelectorAll('.input-proc-priority').forEach(input => {
      input.addEventListener('input', (e) => {
        const idx = parseInt(e.target.getAttribute('data-index'), 10);
        if (state.processes[idx]) {
          state.processes[idx].priority = e.target.value === '' ? '' : Number(e.target.value);
          scheduleLiveUpdate(false);
        }
      });
    });

    // 3. Tombol Hapus Baris
    container.querySelectorAll('.btn-delete-proc').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-index'), 10);
        if (state.processes.length > 1) {
          state.processes.splice(idx, 1);
          WorkspaceStorage.saveWorkspace(state);
          self.render(container, state);
          self.handleRunSimulation(container, state, { silentAlert: true });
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
        WorkspaceStorage.saveWorkspace(state);
        self.render(container, state);
        self.handleRunSimulation(container, state, { silentAlert: true });
      });
    }

    // 5. Tombol Muat Data Contoh
    const btnSample = container.querySelector('#btn-load-sample');
    if (btnSample) {
      btnSample.addEventListener('click', () => {
        state.processes = JSON.parse(JSON.stringify(self.sampleData));
        state.timeQuantum = 2;
        WorkspaceStorage.saveWorkspace(state);
        self.render(container, state);
        self.handleRunSimulation(container, state, { silentAlert: true });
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
        WorkspaceStorage.saveWorkspace(state);
        if (typeof window !== 'undefined' && window.location.hash.startsWith('#sim=')) {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }
        self.render(container, state);
        self.handleRunSimulation(container, state, { silentAlert: true });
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
        WorkspaceStorage.saveWorkspace(state);
        self.render(container, state);
        self.handleRunSimulation(container, state, { silentAlert: true });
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
        WorkspaceStorage.saveWorkspace(state);
        self.render(container, state);
        self.handleRunSimulation(container, state, {
          silentAlert: false,
          overrideAlert: [`Preset "${preset.label}" dimuat & langsung disimulasikan (${preset.processes.length} proses).`]
        });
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
        WorkspaceStorage.saveWorkspace(state);
        self.render(container, state);
        self.handleRunSimulation(container, state, {
          silentAlert: false,
          overrideAlert: [`Berhasil mengimpor & mensimulasikan ${res.processes.length} proses dari CSV.`]
        });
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
        WorkspaceStorage.saveWorkspace(state);
        self.render(container, state);
        self.handleRunSimulation(container, state, { silentAlert: true });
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
  renderSimulationOutput(container, state, result, alertMessages, options = {}) {
    state.simulationResult = result;
    state.isResultStale = false;
    WorkspaceStorage.saveWorkspace(state);
    const staleBox = container.querySelector('#process-stale-notice');
    if (staleBox) staleBox.classList.add('hidden');
    TimelinePlayerComponent.render('gantt-chart-container', state.processes, result, {
      initialStep: 'end',
      title: 'Gantt Chart & Timeline Trace'
    });
    ResultTableComponent.render('results-table-container', result);
    StepExplanationComponent.render('step-explanation-container', result.steps, result.algorithmName, {
      onSelectStep: (step) => {
        TimelinePlayerComponent.seekToStepMatch('gantt-chart-container', step);
      }
    });
    const stepsBadge = typeof document !== 'undefined' ? document.getElementById('sim-steps-badge') : null;
    if (stepsBadge) {
      const count = Array.isArray(result.steps) ? result.steps.length : 0;
      stepsBadge.textContent = String(count);
      stepsBadge.classList.toggle('hidden', count === 0);
    }
    if (options.silentAlert) {
      this.clearAlert(container);
    } else {
      this.showAlert(container, 'success', alertMessages);
    }
  },

  /**
   * Menangani aksi klik tombol Hitung Simulasi atau pembaruan live otomatis
   */
  handleRunSimulation(container, state, options = {}) {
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
      const messages = options.overrideAlert || [
        `Simulasi ${result.algorithmName} diperbarui (${result.processResults.length} proses).`,
        `Rata-rata: WT = ${result.averageWaitingTime}u | TAT = ${result.averageTurnaroundTime}u | RT = ${result.averageResponseTime}u`
      ];
      this.renderSimulationOutput(container, state, result, messages, options);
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
        bg: 'bg-[#FECDD3] border-zinc-950 text-zinc-950',
        icon: 'alert-circle',
        title: 'Input Tidak Valid'
      },
      success: {
        bg: 'bg-[#DCFCE7] border-zinc-950 text-zinc-950',
        icon: 'check-circle-2',
        title: 'Siap Disimulasikan'
      },
      info: {
        bg: 'bg-[#DBEAFE] border-zinc-950 text-zinc-950',
        icon: 'info',
        title: 'Informasi'
      }
    };

    const config = styles[type] || styles.info;

    alertBox.innerHTML = `
      <div class="p-3 rounded-lg border-2 shadow-[2px_2px_0_#09090B] ${config.bg} text-xs space-y-1.5 fade-in">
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
