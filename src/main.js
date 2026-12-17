/**
 * CPU Scheduling Simulator - Main ES Module Entry Point (Vite)
 * Tanggung jawab: Mengimpor stylesheet dan seluruh modul aplikasi,
 * mengendalikan navigasi SPA, manajemen state, serta integrasi antarfitur.
 */

import { refreshIcons } from './utils/helpers.js';
import { getAlgorithmMeta } from './data/algorithms-meta.js';
import { LearningMaterials } from './data/learning-materials.js';
import { LearningProgress } from './utils/learning-progress.js';
import { WorkspaceStorage } from './utils/workspace-storage.js';
import { ProcessTableComponent } from './components/process-table.js';
import { GanttChartComponent } from './components/gantt-chart.js';
import { TimelinePlayerComponent } from './components/timeline-player.js';
import { ResultTableComponent } from './components/result-table.js';
import { StepExplanationComponent } from './components/step-explanation.js';
import { ComparisonChartComponent } from './components/comparison-chart.js';
import { LearningHubComponent } from './components/learning-hub.js';

// Application State
export const AppState = {
  currentView: 'dashboard',          // 'dashboard' (Landing) | 'simulation' | 'comparison' | 'learning'
  activeOutputTab: 'results',        // 'results' | 'steps' | 'guide'
  selectedAlgorithm: 'fcfs',         // 'fcfs' | 'sjf' | 'srtf' | 'priority' | 'priority-preemptive' | 'round-robin' | 'hrn'
  timeQuantum: 2,
  priorityOrder: 'asc',              // 'asc' (angka kecil = tinggi) | 'desc' (angka besar = tinggi)
  processes: [
    { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 2 },
    { pid: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
    { pid: 'P3', arrivalTime: 2, burstTime: 4, priority: 3 }
  ],
  simulationResult: null,
  isResultStale: false
};

/**
 * Mengganti tab detail pada panel output simulasi ('results' | 'steps' | 'guide')
 */
export function switchOutputTab(tabId = 'results') {
  AppState.activeOutputTab = tabId;
  const panels = {
    results: document.getElementById('results-table-container'),
    steps: document.getElementById('step-explanation-container'),
    guide: document.getElementById('algo-guide-container')
  };
  Object.entries(panels).forEach(([key, el]) => {
    if (!el) return;
    el.classList.toggle('hidden', key !== tabId);
  });

  document.querySelectorAll('.sim-output-tab').forEach(btn => {
    const active = btn.getAttribute('data-sim-tab') === tabId;
    btn.classList.toggle('active-tab', active);
    btn.classList.toggle('text-zinc-950', active);
    btn.classList.toggle('text-zinc-700', !active);
  });
}

/**
 * Mengganti tampilan antarmuka (SPA View Switcher)
 * @param {string} viewId - ID view tujuan ('dashboard', 'simulation', 'comparison', 'learning')
 */
export function switchView(viewId) {
  if (!viewId) return;
  AppState.currentView = viewId;

  // 1. Tampilkan view panel yang ditarget, sembunyikan yang lain
  const views = document.querySelectorAll('.view-panel');
  let targetFound = false;

  views.forEach(view => {
    if (view.id === `view-${viewId}`) {
      view.classList.remove('hidden');
      view.classList.add('fade-in');
      targetFound = true;
    } else {
      view.classList.add('hidden');
      view.classList.remove('fade-in');
    }
  });

  if (!targetFound) {
    console.warn(`View dengan ID 'view-${viewId}' tidak ditemukan.`);
  }

  // 2. Perbarui status aktif pada navigation links sidebar
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    if (link.getAttribute('data-view') === viewId) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // 3. Perbarui teks breadcrumb pada topbar (desktop & mobile)
  const titles = {
    dashboard: 'Beranda Utama',
    simulation: 'Simulation Workspace',
    comparison: 'Algorithm Comparison',
    learning: 'Belajar & Kuis'
  };
  const label = titles[viewId] || 'Beranda Utama';
  const breadcrumb = document.getElementById('breadcrumb-current');
  if (breadcrumb) breadcrumb.textContent = label;
  const mobileBreadcrumb = document.getElementById('mobile-breadcrumb-current');
  if (mobileBreadcrumb) mobileBreadcrumb.textContent = label;

  // Hentikan pemutar animasi bila berpindah view agar tidak berjalan di latar belakang
  if (viewId !== 'simulation') {
    const simPlayer = TimelinePlayerComponent.instances.get('gantt-chart-container');
    if (simPlayer) TimelinePlayerComponent.stopPlayback(simPlayer);
  }
  if (viewId !== 'learning') {
    const learnPlayer = TimelinePlayerComponent.instances.get('learning-step-player');
    if (learnPlayer) TimelinePlayerComponent.stopPlayback(learnPlayer);
  }

  // 4. Perbarui dashboard activity strip saat view dashboard aktif
  if (viewId === 'dashboard') {
    renderDashboardActivity();
  }

  // 5. Perbarui form input proses saat view simulation aktif
  if (viewId === 'simulation') {
    ProcessTableComponent.render('process-input-container', AppState);
  }

  // 5. Jalankan dan render benchmark saat view comparison aktif
  if (viewId === 'comparison') {
    ComparisonChartComponent.render('view-comparison', AppState, {
      onEditData: () => switchView('simulation')
    });
  }

  // 6. Render Media Pembelajaran saat view learning aktif
  if (viewId === 'learning') {
    LearningHubComponent.render('view-learning', AppState, {
      onTrySimulator: (preset) => loadExampleIntoSimulator(preset)
    });
  }

  // 7. Tutup sidebar mobile jika sedang terbuka
  closeMobileSidebar();

  // 8. Scroll ke bagian atas layar
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // 9. Refresh ikon Lucide
  refreshIcons();
}

/**
 * Memilih algoritma aktif pada ruang kerja simulasi
 * @param {string} algoKey - 'fcfs' | 'sjf' | 'priority' | 'round-robin' | 'hrn'
 */
export function selectAlgorithm(algoKey, options = {}) {
  if (!algoKey) return;
  const hadActiveResult = Boolean(AppState.simulationResult);
  const changedAlgo = AppState.selectedAlgorithm !== algoKey;
  AppState.selectedAlgorithm = algoKey;
  WorkspaceStorage.saveWorkspace(AppState);

  // Perbarui tab selector algoritma
  const algoTabs = document.querySelectorAll('.algo-tab');
  algoTabs.forEach(tab => {
    const tabAlgo = tab.getAttribute('data-algo-tab');
    if (tabAlgo === algoKey) {
      tab.classList.add('active', 'text-zinc-950');
      tab.classList.remove('text-zinc-700');
    } else {
      tab.classList.remove('active', 'text-zinc-950');
      tab.classList.add('text-zinc-700');
    }
  });

  // Re-render form input proses & panduan ringkas algoritma aktif
  ProcessTableComponent.render('process-input-container', AppState);
  renderAlgoGuide('algo-guide-container', algoKey);

  // Jika pengguna sedang melihat hasil simulasi lalu berpindah algoritma (atau datang dari Comparison), hitung otomatis
  const inputContainer = document.getElementById('process-input-container');
  const shouldAutoRun = options.autoRun === true || (hadActiveResult && changedAlgo && options.autoRun !== false);
  if (shouldAutoRun && inputContainer) {
    ProcessTableComponent.handleRunSimulation(inputContainer, AppState, { silentAlert: true });
    return;
  }

  // Sinkronkan panel hasil di sebelah kanan
  if (AppState.simulationResult && AppState.simulationResult.algorithm === algoKey) {
    const res = AppState.simulationResult;
    TimelinePlayerComponent.render('gantt-chart-container', AppState.processes, res, {
      initialStep: 'end',
      title: 'Visualisasi Gantt Chart & Pemutar Simulasi'
    });
    ResultTableComponent.render('results-table-container', res);
    StepExplanationComponent.render('step-explanation-container', res.steps, res.algorithmName, {
      onSelectStep: (step) => {
        TimelinePlayerComponent.seekToStepMatch('gantt-chart-container', step);
      }
    });
  } else {
    // Kosongkan hasil lama jika algoritma yang dipilih berbeda
    TimelinePlayerComponent.destroy('gantt-chart-container');
    GanttChartComponent.renderPlaceholder('gantt-chart-container');
    ResultTableComponent.renderPlaceholder('results-table-container');
    StepExplanationComponent.renderPlaceholder('step-explanation-container');
  }
}

/**
 * Memuat contoh data dari Media Pembelajaran atau Latihan Soal langsung ke Simulator
 * Menggunakan engine algoritma yang sudah ada tanpa duplikasi logika.
 * @param {{ algorithm: string, processes: Array, timeQuantum?: number, autoRun?: boolean }} preset
 */
export function loadExampleIntoSimulator(preset) {
  if (!preset || !Array.isArray(preset.processes)) return;

  AppState.processes = JSON.parse(JSON.stringify(preset.processes));
  if (preset.timeQuantum !== undefined && preset.timeQuantum !== null) {
    AppState.timeQuantum = Number(preset.timeQuantum) || 2;
  }
  if (preset.priorityOrder === 'desc' || preset.priorityOrder === 'asc') {
    AppState.priorityOrder = preset.priorityOrder;
  } else {
    AppState.priorityOrder = 'asc';
  }
  AppState.simulationResult = null;

  const targetAlgo = preset.algorithm || 'fcfs';
  selectAlgorithm(targetAlgo);
  switchView('simulation');

  const inputContainer = document.getElementById('process-input-container');
  if (preset.autoRun !== false && inputContainer) {
    ProcessTableComponent.handleRunSimulation(inputContainer, AppState, { silentAlert: true });
  }
}

/**
 * Membuka menu hamburger pada layar mobile
 */
export function openMobileSidebar() {
  const drawer = document.getElementById('mobile-nav-drawer');
  const btn = document.getElementById('mobile-menu-btn');
  drawer?.classList.remove('hidden');
  btn?.setAttribute('aria-expanded', 'true');
  if (btn) {
    btn.innerHTML = '<i id="mobile-menu-icon" data-lucide="x" class="w-5 h-5"></i>';
    refreshIcons();
  }
}

/**
 * Menutup menu hamburger pada layar mobile
 */
export function closeMobileSidebar() {
  const drawer = document.getElementById('mobile-nav-drawer');
  const btn = document.getElementById('mobile-menu-btn');
  if (drawer && !drawer.classList.contains('hidden')) {
    drawer.classList.add('hidden');
    btn?.setAttribute('aria-expanded', 'false');
    if (btn) {
      btn.innerHTML = '<i id="mobile-menu-icon" data-lucide="menu" class="w-5 h-5"></i>';
      refreshIcons();
    }
  }
}

/**
 * Setup Event Delegation untuk seluruh navigasi dan interaksi antarmuka
 */
function setupEventDelegation() {
  document.addEventListener('click', (e) => {
    // 1. Klik menu navigasi (sidebar & link bernavigasi data-view)
    const navLink = e.target.closest('[data-view]');
    if (navLink) {
      e.preventDefault();
      const targetView = navLink.getAttribute('data-view');
      if (targetView) switchView(targetView);
      return;
    }

    // 2. Klik tombol shortcut algoritma (data-algo pada landing page atau halaman komparasi)
    const algoBtn = e.target.closest('[data-algo]');
    if (algoBtn) {
      e.preventDefault();
      const algo = algoBtn.getAttribute('data-algo');
      if (algo) {
        const autoLaunch = AppState.currentView === 'comparison' || AppState.currentView === 'dashboard' || Boolean(AppState.simulationResult);
        switchView('simulation');
        selectAlgorithm(algo, { autoRun: autoLaunch });
      }
      return;
    }

    // 3. Klik tab selector algoritma pada ruang simulasi
    const algoTab = e.target.closest('[data-algo-tab]');
    if (algoTab) {
      e.preventDefault();
      const algo = algoTab.getAttribute('data-algo-tab');
      if (algo) selectAlgorithm(algo);
      return;
    }

    // 3b. Klik tab output detail pada Simulation Workspace
    const simTab = e.target.closest('[data-sim-tab]');
    if (simTab) {
      e.preventDefault();
      const tabId = simTab.getAttribute('data-sim-tab');
      if (tabId) switchOutputTab(tabId);
      return;
    }

    // 4. Toggle menu hamburger mobile
    if (e.target.closest('#mobile-menu-btn')) {
      e.preventDefault();
      const drawer = document.getElementById('mobile-nav-drawer');
      if (drawer?.classList.contains('hidden')) {
        openMobileSidebar();
      } else {
        closeMobileSidebar();
      }
      return;
    }

    // 5. Klik di luar navbar menutup mobile drawer jika terbuka
    if (!e.target.closest('#top-navbar')) {
      closeMobileSidebar();
    }

    // 6. Tombol Hero CTA "Mulai Simulasi" atau helper button ke simulasi
    if (e.target.closest('#hero-start-btn') || e.target.closest('.nav-switch-to-sim')) {
      e.preventDefault();
      switchView('simulation');
      return;
    }

    // 7. Tombol Hero CTA "Bandingkan Algoritma"
    if (e.target.closest('#hero-compare-btn')) {
      e.preventDefault();
      switchView('comparison');
      return;
    }

  // 8. Tombol "Pelajari Materi Lengkap" dari kartu panduan cepat algoritma di Simulation Workspace
    const learnModBtn = e.target.closest('[data-learn-module]');
    if (learnModBtn) {
      e.preventDefault();
      const modId = learnModBtn.getAttribute('data-learn-module');
      if (modId) {
        LearningHubComponent.internalState.subView = 'materials';
        LearningHubComponent.internalState.activeModuleId = modId;
        switchView('learning');
      }
      return;
    }
  });
}

/**
 * Merender ringkasan aktivitas belajar & workspace aktif di Dashboard
 */
export function renderDashboardActivity() {
  const el = document.getElementById('dashboard-activity-strip');
  if (!el) return;

  const totalModules = LearningMaterials.getAllModules().length;
  const stats = LearningProgress.getOverallStats(totalModules);
  const progress = LearningProgress.getProgress();
  const lastMod = progress.lastVisitedModule
    ? LearningMaterials.getModuleById(progress.lastVisitedModule)
    : LearningMaterials.getModuleById('fcfs');
  const activeAlgoMeta = getAlgorithmMeta(AppState.selectedAlgorithm);

  el.innerHTML = `
    <div class="dashboard-card p-5 bg-white flex items-center justify-between gap-4">
      <div class="space-y-1 min-w-0">
        <span class="inline-block px-2 py-0.5 rounded bg-[#FFE14D] border border-zinc-950 text-[10px] font-mono font-extrabold uppercase text-zinc-950">Workspace Tersimpan</span>
        <p class="text-sm font-extrabold text-zinc-950 truncate">${activeAlgoMeta.name} • ${AppState.processes.length} Proses</p>
        <p class="text-xs text-zinc-700 truncate">Lanjutkan simulasi dengan dataset terakhir Anda</p>
      </div>
      <button class="nav-switch-to-sim nb-btn px-3.5 py-2 rounded-lg bg-[#60A5FA] hover:bg-[#3B82F6] text-zinc-950 text-xs font-extrabold shrink-0">
        Lanjutkan →
      </button>
    </div>

    <div class="dashboard-card p-5 bg-white flex items-center justify-between gap-4">
      <div class="space-y-1 min-w-0">
        <span class="inline-block px-2 py-0.5 rounded bg-[#4ADE80] border border-zinc-950 text-[10px] font-mono font-extrabold uppercase text-zinc-950">Progres Belajar</span>
        <p class="text-sm font-extrabold text-zinc-950 truncate">${stats.completedCount}/${stats.totalModules} Modul (${stats.percentage}%) • Kuis Terbaik: ${stats.bestQuizScore}%</p>
        <p class="text-xs text-zinc-700 truncate">Terakhir dibuka: Modul ${lastMod?.code || 'C'} (${lastMod?.title || 'FCFS'})</p>
      </div>
      <button data-learn-module="${lastMod?.id || 'fcfs'}" class="nb-btn px-3.5 py-2 rounded-lg bg-[#F3EFE4] hover:bg-[#FFE14D] text-zinc-950 text-xs font-extrabold shrink-0">
        Buka Modul
      </button>
    </div>
  `;
  refreshIcons();
}

/**
 * Merender kartu panduan ringkas algoritma aktif di Simulation Workspace
 */
export function renderAlgoGuide(containerId, algoKey) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const meta = getAlgorithmMeta(algoKey);
  const isPreemptive = meta.type === 'Preemptive';

  el.innerHTML = `
    <div class="flex items-center justify-between gap-2 pb-2.5 border-b-2 border-zinc-950">
      <h3 class="text-sm font-extrabold text-zinc-950">Panduan Ringkas: ${meta.name}</h3>
      <span class="badge-pill ${isPreemptive ? 'bg-[#60A5FA] text-zinc-950' : 'bg-[#F3EFE4] text-zinc-950'}">
        ${meta.type}
      </span>
    </div>
    <p class="text-xs text-zinc-800 font-medium leading-relaxed">${meta.summary}</p>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
      <div class="p-3 rounded-lg bg-[#DCFCE7] border-2 border-zinc-950 space-y-1.5">
        <span class="font-extrabold text-zinc-950 block text-[10px] uppercase tracking-wider">Kelebihan</span>
        <ul class="space-y-1 text-zinc-900 font-medium">
          ${meta.pros.map(p => `<li class="flex items-start space-x-1.5"><span class="font-bold">+</span><span>${p}</span></li>`).join('')}
        </ul>
      </div>
      <div class="p-3 rounded-lg bg-[#FFE4E6] border-2 border-zinc-950 space-y-1.5">
        <span class="font-extrabold text-zinc-950 block text-[10px] uppercase tracking-wider">Kekurangan</span>
        <ul class="space-y-1 text-zinc-900 font-medium">
          ${meta.cons.map(c => `<li class="flex items-start space-x-1.5"><span class="font-bold">−</span><span>${c}</span></li>`).join('')}
        </ul>
      </div>
    </div>
    <div class="pt-1">
      <button data-learn-module="${meta.moduleId}" class="nb-btn px-3.5 py-2 rounded-lg bg-[#BFDBFE] hover:bg-[#93C5FD] text-zinc-950 text-xs font-extrabold inline-flex items-center space-x-1.5">
        <i data-lucide="graduation-cap" class="w-3.5 h-3.5"></i>
        <span>Buka Materi Lengkap di Belajar &amp; Kuis</span>
      </button>
    </div>
  `;
  refreshIcons();
}

/**
 * Inisialisasi Aplikasi
 */
export function initApp() {
  setupEventDelegation();

  const shared = typeof window !== 'undefined' ? WorkspaceStorage.decodeShareHash(window.location.hash) : null;
  const saved = shared || WorkspaceStorage.loadWorkspace();
  if (saved) {
    AppState.selectedAlgorithm = saved.selectedAlgorithm;
    AppState.timeQuantum = saved.timeQuantum;
    AppState.priorityOrder = saved.priorityOrder;
    AppState.processes = saved.processes;
  }

  switchOutputTab('results');
  selectAlgorithm(AppState.selectedAlgorithm, { autoRun: true });
  renderDashboardActivity();
  switchView(shared ? 'simulation' : 'dashboard');

  refreshIcons();
}

// Eksekusi inisialisasi yang aman untuk semua kondisi pemuatan DOM
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

// Ekspos API diagnostik opsional pada window untuk kemudahan debugging di DevTools
if (typeof window !== 'undefined') {
  window.CPUSimulator = {
    AppState,
    switchView,
    selectAlgorithm,
    loadExampleIntoSimulator,
    openMobileSidebar,
    closeMobileSidebar
  };
}
