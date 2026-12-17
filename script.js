/**
 * CPU Scheduling Simulator - Main Application Controller
 * Tanggung jawab: Pengendali navigasi Single Page Application (SPA), interaksi antarmuka,
 * dan manajemen state dasar (Vanilla JavaScript tanpa dependensi modul eksternal).
 */

// Application State
const AppState = {
  currentView: 'dashboard',          // 'dashboard' | 'simulation' | 'comparison'
  selectedAlgorithm: 'fcfs',         // 'fcfs' | 'sjf' | 'priority' | 'round-robin' | 'hrn'
  timeQuantum: 2,
  processes: [
    { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 2 },
    { pid: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
    { pid: 'P3', arrivalTime: 2, burstTime: 4, priority: 3 }
  ],
  simulationResult: null
};

/**
 * Inisialisasi ikon Lucide secara aman
 */
function initIcons() {
  try {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  } catch (err) {
    console.warn('Lucide icons initialization warning:', err);
  }
}

/**
 * Mengganti tampilan antarmuka (SPA View Switcher)
 * @param {string} viewId - ID view tujuan ('dashboard', 'simulation', 'comparison')
 */
function switchView(viewId) {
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

  // 3. Perbarui teks breadcrumb pada topbar
  const breadcrumb = document.getElementById('breadcrumb-current');
  if (breadcrumb) {
    const titles = {
      dashboard: 'Dashboard Pembelajaran',
      simulation: 'Simulation Workspace',
      comparison: 'Algorithm Comparison',
      learning: 'Media Pembelajaran'
    };
    breadcrumb.textContent = titles[viewId] || 'Dashboard';
  }

  // 4. Perbarui form input proses saat view simulation aktif
  if (viewId === 'simulation' && window.ProcessTableComponent) {
    window.ProcessTableComponent.render('process-input-container', AppState);
  }

  // 5. Jalankan dan render benchmark saat view comparison aktif
  if (viewId === 'comparison' && window.ComparisonChartComponent) {
    window.ComparisonChartComponent.render('view-comparison', AppState);
  }

  // 6. Render Media Pembelajaran saat view learning aktif
  if (viewId === 'learning' && window.LearningHubComponent) {
    window.LearningHubComponent.render('view-learning', AppState);
  }

  // 7. Tutup sidebar mobile jika sedang terbuka
  closeMobileSidebar();

  // 8. Scroll ke bagian atas layar
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // 9. Refresh ikon Lucide
  initIcons();
}

/**
 * Memilih algoritma aktif pada ruang kerja simulasi
 * @param {string} algoKey - 'fcfs' | 'sjf' | 'priority' | 'round-robin' | 'hrn'
 */
function selectAlgorithm(algoKey) {
  if (!algoKey) return;
  AppState.selectedAlgorithm = algoKey;

  // Perbarui tab selector algoritma
  const algoTabs = document.querySelectorAll('.algo-tab');
  algoTabs.forEach(tab => {
    const tabAlgo = tab.getAttribute('data-algo-tab');
    if (tabAlgo === algoKey) {
      tab.classList.add('active', 'bg-blue-600', 'text-white');
      tab.classList.remove('text-slate-400');
    } else {
      tab.classList.remove('active', 'bg-blue-600', 'text-white');
      tab.classList.add('text-slate-400');
    }
  });

  // Re-render form input proses agar kolom kondisional (Priority / Time Quantum) otomatis menyesuaikan
  if (window.ProcessTableComponent) {
    window.ProcessTableComponent.render('process-input-container', AppState);
  }

  // Sinkronkan panel hasil di sebelah kanan
  if (AppState.simulationResult && AppState.simulationResult.algorithm === algoKey) {
    const res = AppState.simulationResult;
    window.GanttChartComponent?.render('gantt-chart-container', res.ganttChart, res.totalExecutionTime);
    window.ResultTableComponent?.render('results-table-container', res);
    window.StepExplanationComponent?.render('step-explanation-container', res.steps, res.algorithmName);
  } else {
    // Kosongkan hasil lama jika algoritma yang dipilih berbeda
    window.GanttChartComponent?.renderPlaceholder('gantt-chart-container');
    window.ResultTableComponent?.renderPlaceholder('results-table-container');
    window.StepExplanationComponent?.renderPlaceholder('step-explanation-container');
  }
}

/**
 * Membuka sidebar pada layar mobile
 */
function openMobileSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  sidebar?.classList.remove('-translate-x-full');
  overlay?.classList.remove('hidden');
}

/**
 * Menutup sidebar pada layar mobile
 */
function closeMobileSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  sidebar?.classList.add('-translate-x-full');
  overlay?.classList.add('hidden');
}

/**
 * Setup Event Delegation untuk seluruh navigasi dan interaksi antarmuka
 * Menggunakan document-level event delegation agar tahan terhadap re-render ikon dan nested children (<i>, <svg>, <span>)
 */
function setupEventDelegation() {
  document.addEventListener('click', function(e) {
    // 1. Klik menu navigasi (sidebar & link bernavigasi data-view)
    const navLink = e.target.closest('[data-view]');
    if (navLink) {
      e.preventDefault();
      const targetView = navLink.getAttribute('data-view');
      if (targetView) switchView(targetView);
      return;
    }

    // 2. Klik tombol shortcut algoritma (data-algo pada dashboard atau sidebar)
    const algoBtn = e.target.closest('[data-algo]');
    if (algoBtn) {
      e.preventDefault();
      const algo = algoBtn.getAttribute('data-algo');
      if (algo) {
        selectAlgorithm(algo);
        switchView('simulation');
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

    // 4. Tombol buka sidebar mobile
    if (e.target.closest('#mobile-menu-btn')) {
      e.preventDefault();
      openMobileSidebar();
      return;
    }

    // 5. Tombol tutup sidebar mobile atau klik backdrop overlay
    if (e.target.closest('#sidebar-close-btn') || e.target.closest('#sidebar-overlay')) {
      e.preventDefault();
      closeMobileSidebar();
      return;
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
  });
}

/**
 * Memuat contoh data dari Media Pembelajaran atau Latihan Soal langsung ke Simulator
 * Menggunakan engine algoritma yang sudah ada tanpa duplikasi logika.
 * @param {{ algorithm: string, processes: Array, timeQuantum?: number, autoRun?: boolean }} preset
 */
function loadExampleIntoSimulator(preset) {
  if (!preset || !Array.isArray(preset.processes)) return;

  AppState.processes = JSON.parse(JSON.stringify(preset.processes));
  if (preset.timeQuantum !== undefined && preset.timeQuantum !== null) {
    AppState.timeQuantum = Number(preset.timeQuantum) || 2;
  }
  AppState.simulationResult = null;

  const targetAlgo = preset.algorithm || 'fcfs';
  selectAlgorithm(targetAlgo);
  switchView('simulation');

  // Jalankan simulasi otomatis menggunakan engine algoritma yang sudah ada agar hasil langsung terlihat
  // sementara form input tetap dapat diedit oleh pengguna
  const inputContainer = document.getElementById('process-input-container');
  if (preset.autoRun !== false && inputContainer && window.ProcessTableComponent) {
    window.ProcessTableComponent.handleRunSimulation(inputContainer, AppState);
  }
}

/**
 * Inisialisasi Aplikasi
 */
function initApp() {
  setupEventDelegation();
  // Render awal form input data proses
  if (window.ProcessTableComponent) {
    window.ProcessTableComponent.render('process-input-container', AppState);
  }
  // Render awal panel visualisasi di sebelah kanan
  if (window.GanttChartComponent) {
    window.GanttChartComponent.renderPlaceholder('gantt-chart-container');
  }
  if (window.ResultTableComponent) {
    window.ResultTableComponent.renderPlaceholder('results-table-container');
  }
  if (window.StepExplanationComponent) {
    window.StepExplanationComponent.renderPlaceholder('step-explanation-container');
  }
  initIcons();
  console.log('CPU Scheduling Simulator initialized successfully (SPA, Process Input & FCFS Ready)');
}

// Eksekusi inisialisasi yang aman untuk semua kondisi pemuatan DOM
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  // DOM telah siap saat skrip dieksekusi
  initApp();
}

// Mengekspos fungsi dan state ke window agar mudah diakses/diuji
window.CPUSimulator = {
  AppState,
  switchView,
  selectAlgorithm,
  loadExampleIntoSimulator,
  openMobileSidebar,
  closeMobileSidebar
};
window.switchView = switchView;
window.selectAlgorithm = selectAlgorithm;
window.loadExampleIntoSimulator = loadExampleIntoSimulator;
window.AppState = AppState;
