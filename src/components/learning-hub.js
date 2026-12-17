/**
 * CPU Scheduling Simulator - Media Pembelajaran (Learning Hub) Component
 * Tanggung jawab: Merender halaman Media Pembelajaran dalam arsitektur SPA:
 * - Dashboard Media Pembelajaran (Hero, 4 kartu fitur, Progress Belajar LocalStorage, Silabus A-G)
 * - Viewer Materi Dasar terstruktur (Tahap 1: Modul C - FCFS/FIFO lengkap + tombol "Coba di Simulator")
 * - Sub-navigasi terencana untuk Tips & Trik, Latihan Soal, dan Step-by-Step Learning
 */

const LearningHubComponent = {
  // Sub-state navigasi internal di dalam Media Pembelajaran
  internalState: {
    subView: 'dashboard',    // 'dashboard' | 'materials' | 'tips' | 'quiz' | 'step-learning'
    activeModuleId: 'fcfs'   // Default ke FCFS pada Tahap 1
  },

  /**
   * Mendapatkan dependensi data materi secara aman (Browser & Node.js)
   */
  getMaterials() {
    if (typeof window !== 'undefined' && window.LearningMaterials) {
      return window.LearningMaterials;
    }
    if (typeof require !== 'undefined') {
      return require('../data/learning-materials.js');
    }
    return null;
  },

  /**
   * Mendapatkan dependensi progress manager secara aman
   */
  getProgressManager() {
    if (typeof window !== 'undefined' && window.LearningProgress) {
      return window.LearningProgress;
    }
    if (typeof require !== 'undefined') {
      return require('../utils/learning-progress.js');
    }
    return null;
  },

  /**
   * Render utama ke container #view-learning
   * @param {string|HTMLElement} container
   * @param {Object} appState
   */
  render(container, appState) {
    const el = typeof container === 'string' ? document.getElementById(container) : container;
    if (!el) return;

    const materialsStore = this.getMaterials();
    const progressMgr = this.getProgressManager();
    if (!materialsStore || !progressMgr) {
      el.innerHTML = `<div class="p-6 text-red-400 text-sm">Gagal memuat modul data Media Pembelajaran.</div>`;
      return;
    }

    const modules = materialsStore.getAllModules();
    const progress = progressMgr.getProgress();
    const stats = progressMgr.getOverallStats(modules.length);

    // Render top sub-navigation bar + active sub-view
    el.innerHTML = `
      ${this.renderSubNavBar()}
      <div id="learning-subview-content" class="space-y-6 fade-in">
        ${this.renderSubViewContent(modules, progress, stats, appState)}
      </div>
    `;

    this.attachEventListeners(el, appState);

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  },

  /**
   * Render bar navigasi internal Media Pembelajaran
   */
  renderSubNavBar() {
    const current = this.internalState.subView;
    const tabs = [
      { id: 'dashboard', label: 'Beranda Belajar', icon: 'compass' },
      { id: 'materials', label: 'Materi Dasar', icon: 'book-open' },
      { id: 'tips', label: 'Tips & Trik', icon: 'lightbulb' },
      { id: 'quiz', label: 'Latihan Soal', icon: 'clipboard-check' },
      { id: 'step-learning', label: 'Step-by-Step', icon: 'footprints' }
    ];

    return `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div class="flex items-center space-x-2.5">
          <div class="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <i data-lucide="graduation-cap" class="w-4 h-4"></i>
          </div>
          <div>
            <h2 class="text-base md:text-lg font-bold text-white leading-tight">Media Pembelajaran</h2>
            <p class="text-[11px] text-slate-400">Pusat Edukasi CPU Scheduling • Sistem Operasi</p>
          </div>
        </div>

        <div class="flex flex-wrap items-center bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs gap-1">
          ${tabs.map(t => {
            const isActive = current === t.id;
            return `
              <button 
                data-learning-subview="${t.id}" 
                class="px-3 py-1.5 rounded-lg font-medium flex items-center space-x-1.5 transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                }"
              >
                <i data-lucide="${t.icon}" class="w-3.5 h-3.5"></i>
                <span>${t.label}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  },

  /**
   * Memilih konten sub-view yang dirender
   */
  renderSubViewContent(modules, progress, stats, appState) {
    switch (this.internalState.subView) {
      case 'materials':
        return this.renderMaterialsView(modules, progress);
      case 'tips':
        return this.renderUpcomingSection({
          icon: 'lightbulb',
          color: 'amber',
          phase: 'Tahap 3',
          title: 'Tips & Trik Pengerjaan Soal CPU Scheduling',
          description:
            'Panduan praktis menyusun Gantt Chart, menentukan proses siap di Ready Queue, rumus cepat CT/TAT/WT/RT, penanganan CPU IDLE, strategi ujian manual, dan pengecekan kesalahan umum.',
          plannedTopics: [
            'Cara Cepat Menyusun Gantt Chart Tanpa Salah Garis Waktu',
            'Strategi Menentukan Proses Siap (Arrival Time vs Current Time)',
            'Tips Khusus FCFS, SJF, Priority, Round Robin, & HRN',
            'Cara Mengatasi Celah CPU IDLE & Tie-Breaker Saat Ujian',
            'Daftar Kesalahan Umum Mahasiswa dan Cara Memverifikasi Hasil Akhir'
          ]
        });
      case 'quiz':
        return this.renderUpcomingSection({
          icon: 'clipboard-check',
          color: 'emerald',
          phase: 'Tahap 4',
          title: 'Latihan Soal Interaktif & Evaluasi Pemahaman',
          description:
            'Uji penguasaan materi melalui soal pilihan ganda, perhitungan CT/TAT/WT/RT, penentuan urutan eksekusi, penyusunan Gantt Chart, dan koreksi kesalahan hitung dengan pembahasan lengkap.',
          plannedTopics: [
            '7 Kategori Latihan: Konsep, FCFS, SJF, Priority, Round Robin, HRN, & Metrik',
            '3 Tingkat Kesulitan: Dasar, Menengah, dan Lanjutan',
            'Minimal 5 Soal Terverifikasi per Algoritma',
            'Pemeriksaan Jawaban Otomatis, Skor & Riwayat Skor Terbaik di LocalStorage',
            'Pembahasan Lengkap Mengapa Jawaban Benar atau Salah'
          ]
        });
      case 'step-learning':
        return this.renderUpcomingSection({
          icon: 'footprints',
          color: 'purple',
          phase: 'Tahap 5',
          title: 'Step-by-Step Interactive Learning',
          description:
            'Pelajari eksekusi CPU detik demi detik secara interaktif. Amati perubahan Ready Queue, Remaining Burst Time, dan pembentukan Gantt Chart blok demi blok.',
          plannedTopics: [
            'Kontrol Penuh: Langkah Berikutnya, Langkah Sebelumnya, Reset & Mulai dari Awal',
            'Visualisasi Pembentukan Gantt Chart secara Bertahap',
            'Pemantauan Ready Queue & Remaining Burst Time Tiap Transisi',
            'Penjelasan Keputusan CPU di Setiap Titik Waktu',
            'Mode "Coba Data Sendiri" Menggunakan Engine Algoritma Asli'
          ]
        });
      case 'dashboard':
      default:
        return this.renderDashboardView(modules, progress, stats);
    }
  },

  /**
   * 1. DASHBOARD MEDIA PEMBELAJARAN
   */
  renderDashboardView(modules, progress, stats) {
    const fcfsCompleted = progress.completedModules.includes('fcfs');

    return `
      <!-- Hero Section -->
      <section class="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 border border-slate-700/60 p-6 md:p-8 shadow-xl">
        <div class="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div class="max-w-2xl space-y-3">
            <div class="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-[11px] font-semibold uppercase tracking-wider">
              <i data-lucide="book-open-check" class="w-3.5 h-3.5"></i>
              <span>Kurikulum Sistem Operasi</span>
            </div>
            <h1 class="text-2xl md:text-3xl font-extrabold text-white tracking-tight leading-tight">
              Belajar <span class="gradient-text">CPU Scheduling</span> Secara Terstruktur
            </h1>
            <p class="text-xs md:text-sm text-slate-300 leading-relaxed">
              Kuasai teori dasar, rumus metrik waktu, teknik penyusunan Gantt Chart, hingga latihan soal ujian Sistem Operasi. Setiap modul terhubung langsung ke Simulator untuk eksperimen mandiri.
            </p>
            <div class="pt-2 flex flex-wrap items-center gap-3">
              <button data-open-module="fcfs" class="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center space-x-2 shadow-lg shadow-blue-600/25 transition-all">
                <i data-lucide="play-circle" class="w-4 h-4"></i>
                <span>${fcfsCompleted ? 'Ulangi Modul FCFS (FIFO)' : 'Mulai Belajar: Modul FCFS (FIFO)'}</span>
              </button>
              <button data-learning-subview="materials" class="px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 font-medium text-xs flex items-center space-x-2 transition-all">
                <i data-lucide="layers" class="w-4 h-4"></i>
                <span>Lihat Silabus Materi (7 Modul)</span>
              </button>
            </div>
          </div>

          <!-- Kartu Progress Belajar (LocalStorage) -->
          <div class="lg:w-80 shrink-0 p-5 rounded-xl bg-slate-900/80 border border-slate-700/70 space-y-3.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-white flex items-center space-x-1.5">
                <i data-lucide="trending-up" class="w-4 h-4 text-emerald-400"></i>
                <span>Progress Belajar Anda</span>
              </span>
              <span class="text-xs font-mono font-bold text-blue-400">${stats.percentage}%</span>
            </div>

            <!-- Progress Bar -->
            <div class="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700/60">
              <div 
                class="h-full bg-gradient-to-r from-blue-600 to-emerald-500 rounded-full transition-all duration-500"
                style="width: ${stats.percentage}%"
              ></div>
            </div>

            <div class="grid grid-cols-2 gap-2.5 text-[11px]">
              <div class="p-2.5 rounded-lg bg-slate-800/70 border border-slate-700/40">
                <span class="text-slate-400 block">Materi Selesai</span>
                <span class="text-sm font-bold font-mono text-white">${stats.completedCount} / ${stats.totalModules}</span>
              </div>
              <div class="p-2.5 rounded-lg bg-slate-800/70 border border-slate-700/40">
                <span class="text-slate-400 block">Skor Terbaik Kuis</span>
                <span class="text-sm font-bold font-mono text-emerald-400">${stats.bestQuizScore > 0 ? stats.bestQuizScore + '%' : 'Belum Ada'}</span>
              </div>
            </div>

            <div class="flex items-center justify-between pt-1 text-[10px] text-slate-400 border-t border-slate-800">
              <span>Tersimpan otomatis di browser</span>
              ${stats.completedCount > 0 || stats.quizzesCompleted > 0 ? `
                <button id="btn-reset-learning-progress" class="text-red-400 hover:text-red-300 font-medium underline">Reset Progress</button>
              ` : ''}
            </div>
          </div>
        </div>
      </section>

      <!-- 4 Kartu Fitur Utama Media Pembelajaran -->
      <section class="space-y-3">
        <div>
          <h3 class="text-base md:text-lg font-bold text-white">Pilar Pembelajaran Interaktif</h3>
          <p class="text-xs text-slate-400">Empat komponen utama untuk memahami teori hingga mahir mengerjakan soal penjadwalan CPU</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <!-- Kartu 1: Materi Dasar -->
          <div data-learning-subview="materials" class="dashboard-card p-5 flex flex-col justify-between space-y-4 cursor-pointer border-t-2 border-t-blue-500 group">
            <div class="space-y-2.5">
              <div class="flex items-center justify-between">
                <div class="w-9 h-9 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center border border-blue-500/20">
                  <i data-lucide="book-open" class="w-5 h-5"></i>
                </div>
                <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-950/60 text-emerald-400 border border-emerald-700/50">
                  Modul FCFS Aktif
                </span>
              </div>
              <h4 class="text-sm font-bold text-white group-hover:text-blue-400 transition-colors">Materi Dasar (A–G)</h4>
              <p class="text-xs text-slate-400 leading-relaxed">
                Penjelasan akademis konsep CPU Scheduling, rumus metrik, contoh soal lengkap, dan kesalahan umum.
              </p>
            </div>
            <div class="flex items-center justify-between text-xs font-semibold text-blue-400 pt-2 border-t border-slate-800">
              <span>Buka Materi Dasar</span>
              <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
            </div>
          </div>

          <!-- Kartu 2: Tips & Trik -->
          <div data-learning-subview="tips" class="dashboard-card p-5 flex flex-col justify-between space-y-4 cursor-pointer border-t-2 border-t-amber-500 group">
            <div class="space-y-2.5">
              <div class="flex items-center justify-between">
                <div class="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
                  <i data-lucide="lightbulb" class="w-5 h-5"></i>
                </div>
                <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                  Tahap 3
                </span>
              </div>
              <h4 class="text-sm font-bold text-white group-hover:text-amber-400 transition-colors">Tips & Trik Ujian</h4>
              <p class="text-xs text-slate-400 leading-relaxed">
                Strategi menyusun Gantt Chart manual, mengatasi CPU IDLE, dan memverifikasi hitungan secara cepat.
              </p>
            </div>
            <div class="flex items-center justify-between text-xs font-semibold text-amber-400 pt-2 border-t border-slate-800">
              <span>Lihat Rencana Tips</span>
              <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
            </div>
          </div>

          <!-- Kartu 3: Latihan Soal -->
          <div data-learning-subview="quiz" class="dashboard-card p-5 flex flex-col justify-between space-y-4 cursor-pointer border-t-2 border-t-emerald-500 group">
            <div class="space-y-2.5">
              <div class="flex items-center justify-between">
                <div class="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                  <i data-lucide="clipboard-check" class="w-5 h-5"></i>
                </div>
                <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                  Tahap 4
                </span>
              </div>
              <h4 class="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">Latihan Soal</h4>
              <p class="text-xs text-slate-400 leading-relaxed">
                Bank soal interaktif per algoritma dan metrik dengan penilaian otomatis serta pembahasan lengkap.
              </p>
            </div>
            <div class="flex items-center justify-between text-xs font-semibold text-emerald-400 pt-2 border-t border-slate-800">
              <span>Lihat Rencana Kuis</span>
              <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
            </div>
          </div>

          <!-- Kartu 4: Step-by-Step Learning -->
          <div data-learning-subview="step-learning" class="dashboard-card p-5 flex flex-col justify-between space-y-4 cursor-pointer border-t-2 border-t-purple-500 group">
            <div class="space-y-2.5">
              <div class="flex items-center justify-between">
                <div class="w-9 h-9 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center border border-purple-500/20">
                  <i data-lucide="footprints" class="w-5 h-5"></i>
                </div>
                <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                  Tahap 5
                </span>
              </div>
              <h4 class="text-sm font-bold text-white group-hover:text-purple-400 transition-colors">Step-by-Step Learning</h4>
              <p class="text-xs text-slate-400 leading-relaxed">
                Simulasi bertahap tombol demi tombol untuk melihat Ready Queue, Remaining BT, dan Gantt Chart tumbuh.
              </p>
            </div>
            <div class="flex items-center justify-between text-xs font-semibold text-purple-400 pt-2 border-t border-slate-800">
              <span>Lihat Rencana Simulasi</span>
              <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
            </div>
          </div>
        </div>
      </section>

      <!-- Peta Kurikulum & Navigasi Setiap Modul Materi Dasar (A - G) -->
      <section class="space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 class="text-base md:text-lg font-bold text-white">Silabus Modul Materi Dasar (A–G)</h3>
            <p class="text-xs text-slate-400">Klik modul untuk mempelajari materi dan memantau indikator penyelesaian Anda</p>
          </div>
          <span class="text-[11px] font-mono text-slate-400 bg-slate-900 px-3 py-1 rounded-lg border border-slate-800">
            ${stats.completedCount} dari ${stats.totalModules} Modul Selesai
          </span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${modules.map(mod => {
            const isCompleted = progress.completedModules.includes(mod.id);
            const isReady = mod.isImplemented;

            return `
              <div 
                data-open-module="${mod.id}" 
                class="dashboard-card p-5 flex flex-col justify-between space-y-4 cursor-pointer relative group ${
                  isReady ? 'border-blue-500/30' : 'opacity-90'
                }"
              >
                <div class="space-y-3">
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center space-x-2">
                      <span class="w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center ${
                        isCompleted
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : isReady
                            ? 'bg-blue-600/20 text-blue-400 border border-blue-500/40'
                            : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }">
                        ${mod.code}
                      </span>
                      <span class="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                        ${mod.badge}
                      </span>
                    </div>

                    ${isCompleted ? `
                      <span class="inline-flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        <i data-lucide="check-circle-2" class="w-3 h-3"></i>
                        <span>Selesai</span>
                      </span>
                    ` : isReady ? `
                      <span class="inline-flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/30">
                        <i data-lucide="sparkles" class="w-3 h-3"></i>
                        <span>Tersedia</span>
                      </span>
                    ` : `
                      <span class="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-800/80 text-slate-400 border border-slate-700">
                        ${mod.phaseLabel}
                      </span>
                    `}
                  </div>

                  <div>
                    <h4 class="text-sm font-bold text-white group-hover:text-blue-400 transition-colors">${mod.title}</h4>
                    <p class="text-[11px] text-slate-400">${mod.subtitle}</p>
                  </div>

                  <ul class="space-y-1 text-[11px] text-slate-300">
                    ${mod.topics.slice(0, 3).map(topic => `
                      <li class="flex items-start space-x-1.5">
                        <i data-lucide="chevron-right" class="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5"></i>
                        <span class="line-clamp-1">${topic}</span>
                      </li>
                    `).join('')}
                  </ul>
                </div>

                <div class="pt-3 border-t border-slate-800 flex items-center justify-between text-xs font-semibold ${
                  isReady ? 'text-blue-400' : 'text-slate-400'
                }">
                  <span>${isReady ? 'Pelajari Modul Ini' : 'Lihat Rencana Topik'}</span>
                  <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    `;
  },

  /**
   * 2. HALAMAN MATERI DASAR (Syllabus Rail + Detail Konten Modul)
   */
  renderMaterialsView(modules, progress) {
    const activeMod = modules.find(m => m.id === this.internalState.activeModuleId) || modules[2]; // default FCFS

    return `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- Sidebar Daftar Modul A - G -->
        <aside class="lg:col-span-4 xl:col-span-3 dashboard-card p-4 space-y-3 lg:sticky lg:top-20">
          <div class="flex items-center justify-between pb-2.5 border-b border-slate-800">
            <span class="text-xs font-bold uppercase tracking-wider text-slate-300">Daftar Modul (A–G)</span>
            <button data-learning-subview="dashboard" class="text-[11px] text-blue-400 hover:text-blue-300 flex items-center space-x-1 font-medium">
              <i data-lucide="arrow-left" class="w-3 h-3"></i>
              <span>Beranda</span>
            </button>
          </div>

          <div class="space-y-1.5">
            ${modules.map(mod => {
              const isActive = mod.id === activeMod.id;
              const isCompleted = progress.completedModules.includes(mod.id);

              return `
                <button 
                  data-select-module="${mod.id}" 
                  class="w-full text-left p-2.5 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                    isActive
                      ? 'bg-blue-600/15 border-blue-500/50 text-white'
                      : 'bg-slate-900/40 border-slate-800/80 text-slate-300 hover:bg-slate-800/70'
                  }"
                >
                  <div class="flex items-center space-x-2.5 min-w-0">
                    <span class="w-6 h-6 rounded-md font-mono text-[11px] font-bold flex items-center justify-center shrink-0 ${
                      isActive
                        ? 'bg-blue-600 text-white'
                        : isCompleted
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-slate-800 text-slate-400'
                    }">
                      ${mod.code}
                    </span>
                    <div class="min-w-0">
                      <p class="text-xs font-semibold truncate">${mod.title}</p>
                      <p class="text-[10px] ${mod.isImplemented ? 'text-blue-400' : 'text-slate-500'}">
                        ${mod.isImplemented ? 'Materi Lengkap' : mod.phaseLabel}
                      </p>
                    </div>
                  </div>
                  ${isCompleted ? `
                    <i data-lucide="check-circle-2" class="w-4 h-4 text-emerald-400 shrink-0"></i>
                  ` : ''}
                </button>
              `;
            }).join('')}
          </div>
        </aside>

        <!-- Konten Detail Modul Aktif -->
        <div class="lg:col-span-8 xl:col-span-9 space-y-6">
          ${activeMod.isImplemented && activeMod.content
            ? this.renderFullModuleContent(activeMod, progress)
            : this.renderModuleScaffold(activeMod)
          }
        </div>
      </div>
    `;
  },

  /**
   * Merender konten lengkap modul (seperti Modul C: FCFS / FIFO)
   */
  renderFullModuleContent(mod, progress) {
    const c = mod.content;
    const ex = c.exampleCase;
    const isCompleted = progress.completedModules.includes(mod.id);

    return `
      <!-- Header Modul -->
      <div class="dashboard-card p-6 space-y-4 border-t-2 border-t-blue-500">
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-400 text-[11px] font-mono font-bold">
                Modul ${mod.code}
              </span>
              <span class="px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300 text-[11px] font-medium">
                ${mod.badge}
              </span>
              ${mod.estimatedMinutes ? `
                <span class="text-[11px] text-slate-400 flex items-center space-x-1">
                  <i data-lucide="clock" class="w-3 h-3"></i>
                  <span>Estimasi ${mod.estimatedMinutes} menit</span>
                </span>
              ` : ''}
            </div>
            <h1 class="text-xl md:text-2xl font-extrabold text-white">${mod.title}</h1>
            <p class="text-xs text-slate-400">${mod.subtitle}</p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button 
              data-toggle-complete="${mod.id}" 
              class="px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center space-x-1.5 border transition-all ${
                isCompleted
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/25'
                  : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
              }"
            >
              <i data-lucide="${isCompleted ? 'check-circle-2' : 'circle'}" class="w-4 h-4"></i>
              <span>${isCompleted ? 'Materi Selesai' : 'Tandai Selesai'}</span>
            </button>

            <button 
              data-try-simulator="${mod.id}" 
              class="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center space-x-1.5 shadow-lg shadow-blue-600/25 transition-all"
            >
              <i data-lucide="play" class="w-3.5 h-3.5 fill-current"></i>
              <span>Coba di Simulator</span>
            </button>
          </div>
        </div>
      </div>

      <!-- 1. Pengertian & Karakteristik -->
      <div class="dashboard-card p-6 space-y-5">
        <div class="space-y-2">
          <h3 class="text-sm font-bold text-white flex items-center space-x-2">
            <i data-lucide="info" class="w-4 h-4 text-blue-400"></i>
            <span>1. Pengertian ${mod.title}</span>
          </h3>
          <p class="text-xs md:text-sm text-slate-300 leading-relaxed">${c.definition}</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800">
          ${c.characteristics.map(ch => `
            <div class="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">${ch.label}</span>
              <span class="text-xs font-medium text-slate-200 mt-0.5 block">${ch.value}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- 2. Cara Kerja Algoritma -->
      <div class="dashboard-card p-6 space-y-3">
        <h3 class="text-sm font-bold text-white flex items-center space-x-2">
          <i data-lucide="workflow" class="w-4 h-4 text-emerald-400"></i>
          <span>2. Cara Kerja Algoritma</span>
        </h3>
        <ol class="space-y-2.5 text-xs text-slate-300">
          ${c.howItWorks.map((item, idx) => `
            <li class="flex items-start space-x-3 p-2.5 rounded-lg bg-slate-900/40 border border-slate-800/70">
              <span class="w-5 h-5 rounded-full bg-blue-600/20 text-blue-400 border border-blue-500/30 font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                ${idx + 1}
              </span>
              <span class="leading-relaxed">${item}</span>
            </li>
          `).join('')}
        </ol>
      </div>

      <!-- 3. Rumus Metrik Perhitungan -->
      <div class="dashboard-card p-6 space-y-4">
        <h3 class="text-sm font-bold text-white flex items-center space-x-2">
          <i data-lucide="sigma" class="w-4 h-4 text-purple-400"></i>
          <span>3. Rumus Perhitungan Metrik</span>
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          ${c.formulas.map(f => `
            <div class="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1.5">
              <span class="text-xs font-bold text-white block">${f.name}</span>
              <code class="block font-mono text-xs text-blue-400 bg-slate-950/70 px-2.5 py-1.5 rounded-lg border border-slate-800">${f.formula}</code>
              <p class="text-[11px] text-slate-400 leading-relaxed">${f.note}</p>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- 4. Contoh Soal, Langkah Penyelesaian, Gantt Chart & Tabel Hasil -->
      <div class="dashboard-card p-6 space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div>
            <h3 class="text-sm font-bold text-white flex items-center space-x-2">
              <i data-lucide="calculator" class="w-4 h-4 text-amber-400"></i>
              <span>4. Contoh Soal & Penyelesaian Lengkap</span>
            </h3>
            <p class="text-xs text-slate-400 mt-1">${ex.description}</p>
          </div>
          <button 
            data-try-simulator="${mod.id}" 
            class="px-3 py-1.5 rounded-lg bg-blue-600/15 hover:bg-blue-600 text-blue-400 hover:text-white border border-blue-500/30 text-xs font-semibold flex items-center space-x-1.5 transition-all"
          >
            <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
            <span>Coba di Simulator</span>
          </button>
        </div>

        <!-- Tabel Input Contoh Data Proses -->
        <div class="space-y-2">
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-300">A. Data Proses Contoh</h4>
          <div class="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60">
            <table class="w-full text-left text-xs font-mono">
              <thead>
                <tr class="bg-slate-800/70 text-slate-400 border-b border-slate-800">
                  <th class="py-2.5 px-4">Process ID</th>
                  <th class="py-2.5 px-4">Arrival Time (AT)</th>
                  <th class="py-2.5 px-4">Burst Time (BT)</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60 text-slate-200">
                ${ex.processes.map(p => `
                  <tr>
                    <td class="py-2 px-4 font-bold text-blue-400">${p.pid}</td>
                    <td class="py-2 px-4">${p.arrivalTime}</td>
                    <td class="py-2 px-4">${p.burstTime}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Langkah Penyelesaian -->
        <div class="space-y-2.5">
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-300">B. Langkah Penyelesaian</h4>
          <div class="space-y-2.5">
            ${ex.steps.map((s, idx) => `
              <div class="p-3.5 rounded-xl bg-slate-900/50 border border-slate-800 space-y-1.5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="text-xs font-bold text-white">${idx + 1}. ${s.title}</span>
                  <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-950 text-blue-400 border border-blue-800/40">
                    Ready Queue: ${s.readyQueue.join(' → ')}
                  </span>
                </div>
                <p class="text-xs text-slate-300 leading-relaxed">${s.detail}</p>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Gantt Chart Contoh -->
        <div class="space-y-2.5">
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-300">C. Gantt Chart Contoh</h4>
          <div class="overflow-x-auto pb-2">
            <div class="min-w-[420px]">
              <div class="flex items-stretch h-12 w-full rounded-xl overflow-hidden border border-slate-700/80 bg-slate-900">
                ${ex.ganttChart.map(block => `
                  <div 
                    class="flex flex-col items-center justify-center border-r border-slate-900/60 text-white font-mono"
                    style="flex: ${block.duration} 0 auto; min-width: 70px; background: linear-gradient(180deg, ${block.color}DD 0%, ${block.color} 100%);"
                  >
                    <span class="text-xs font-bold">${block.pid}</span>
                    <span class="text-[10px] opacity-85">${block.duration}u</span>
                  </div>
                `).join('')}
              </div>
              <div class="flex w-full pt-1.5 font-mono text-[11px] text-slate-400">
                ${ex.ganttChart.map((block, idx) => {
                  const isLast = idx === ex.ganttChart.length - 1;
                  return `
                    <div class="flex justify-between" style="flex: ${block.duration} 0 auto; min-width: 70px;">
                      <span class="font-semibold">${block.start}</span>
                      ${isLast ? `<span class="font-bold text-emerald-400">${block.end}</span>` : ''}
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>
        </div>

        <!-- Tabel Hasil CT, TAT, WT, RT -->
        <div class="space-y-3">
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-300">D. Hasil Perhitungan CT, TAT, WT, dan RT</h4>
          <div class="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60">
            <table class="w-full text-left text-xs font-mono">
              <thead>
                <tr class="bg-slate-800/70 text-slate-400 border-b border-slate-800 text-[11px]">
                  <th class="py-2.5 px-3">PID</th>
                  <th class="py-2.5 px-3">AT</th>
                  <th class="py-2.5 px-3">BT</th>
                  <th class="py-2.5 px-3 text-blue-400">CT</th>
                  <th class="py-2.5 px-3 text-emerald-400">TAT (CT − AT)</th>
                  <th class="py-2.5 px-3 text-amber-400">WT (TAT − BT)</th>
                  <th class="py-2.5 px-3 text-purple-400">RT (Start − AT)</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60 text-slate-200 text-[11px]">
                ${ex.results.map(r => `
                  <tr>
                    <td class="py-2.5 px-3 font-bold text-white">${r.pid}</td>
                    <td class="py-2.5 px-3">${r.at}</td>
                    <td class="py-2.5 px-3">${r.bt}</td>
                    <td class="py-2.5 px-3 font-bold text-blue-400">${r.ct}</td>
                    <td class="py-2.5 px-3 text-emerald-400">${r.tatCalc}</td>
                    <td class="py-2.5 px-3 text-amber-400">${r.wtCalc}</td>
                    <td class="py-2.5 px-3 text-purple-400">${r.rtCalc}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
            <div class="p-3 rounded-xl bg-amber-950/20 border border-amber-800/40">
              <span class="text-[10px] text-amber-400 uppercase block font-sans font-semibold">Average Waiting Time</span>
              <span class="text-sm font-bold text-white block mt-0.5">${ex.averages.awt} unit</span>
              <span class="text-[10px] text-slate-400">${ex.averages.awtFormula}</span>
            </div>
            <div class="p-3 rounded-xl bg-emerald-950/20 border border-emerald-800/40">
              <span class="text-[10px] text-emerald-400 uppercase block font-sans font-semibold">Average Turnaround Time</span>
              <span class="text-sm font-bold text-white block mt-0.5">${ex.averages.atat} unit</span>
              <span class="text-[10px] text-slate-400">${ex.averages.atatFormula}</span>
            </div>
            <div class="p-3 rounded-xl bg-blue-950/20 border border-blue-800/40">
              <span class="text-[10px] text-blue-400 uppercase block font-sans font-semibold">Average Response Time</span>
              <span class="text-sm font-bold text-white block mt-0.5">${ex.averages.art} unit</span>
              <span class="text-[10px] text-slate-400">${ex.averages.artFormula}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 5. Kelebihan & Kekurangan -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="dashboard-card p-5 space-y-3 border-t-2 border-t-emerald-500">
          <h3 class="text-sm font-bold text-emerald-400 flex items-center space-x-2">
            <i data-lucide="thumbs-up" class="w-4 h-4"></i>
            <span>5. Kelebihan ${mod.title}</span>
          </h3>
          <ul class="space-y-2 text-xs text-slate-300">
            ${c.pros.map(p => `
              <li class="flex items-start space-x-2">
                <i data-lucide="check" class="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5"></i>
                <span class="leading-relaxed">${p}</span>
              </li>
            `).join('')}
          </ul>
        </div>

        <div class="dashboard-card p-5 space-y-3 border-t-2 border-t-red-500">
          <h3 class="text-sm font-bold text-red-400 flex items-center space-x-2">
            <i data-lucide="thumbs-down" class="w-4 h-4"></i>
            <span>6. Kekurangan ${mod.title}</span>
          </h3>
          <ul class="space-y-2 text-xs text-slate-300">
            ${c.cons.map(con => `
              <li class="flex items-start space-x-2">
                <i data-lucide="x" class="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5"></i>
                <span class="leading-relaxed">${con}</span>
              </li>
            `).join('')}
          </ul>
        </div>
      </div>

      <!-- 6. Kesalahan Umum -->
      <div class="dashboard-card p-5 space-y-3 border-t-2 border-t-amber-500 bg-amber-950/10">
        <h3 class="text-sm font-bold text-amber-400 flex items-center space-x-2">
          <i data-lucide="alert-triangle" class="w-4 h-4"></i>
          <span>7. Kesalahan Umum yang Harus Dihindari</span>
        </h3>
        <ul class="space-y-2 text-xs text-slate-300">
          ${c.commonMistakes.map(m => `
            <li class="flex items-start space-x-2 p-2.5 rounded-lg bg-slate-900/60 border border-amber-900/30">
              <i data-lucide="alert-circle" class="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5"></i>
              <span class="leading-relaxed">${m}</span>
            </li>
          `).join('')}
        </ul>
      </div>

      <!-- Footer Action Bar -->
      <div class="dashboard-card p-5 flex flex-col sm:flex-row items-center justify-between gap-4 bg-gradient-to-r from-slate-900 to-blue-950/50">
        <div class="text-xs text-slate-300">
          <strong class="text-white block">Siap menguji pemahaman Anda secara langsung?</strong>
          <span>Muat contoh proses ini ke Simulation Workspace dan ubah parameternya sesuka Anda.</span>
        </div>
        <div class="flex flex-wrap items-center gap-2.5 shrink-0">
          <button 
            data-toggle-complete="${mod.id}" 
            class="px-4 py-2 rounded-lg text-xs font-semibold border transition-all flex items-center space-x-1.5 ${
              isCompleted
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
            }"
          >
            <i data-lucide="${isCompleted ? 'check-circle-2' : 'check'}" class="w-4 h-4"></i>
            <span>${isCompleted ? 'Sudah Selesai' : 'Tandai Materi Selesai'}</span>
          </button>

          <button 
            data-try-simulator="${mod.id}" 
            class="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/25 flex items-center space-x-1.5 transition-all"
          >
            <i data-lucide="play" class="w-3.5 h-3.5 fill-current"></i>
            <span>Coba di Simulator</span>
          </button>
        </div>
      </div>
    `;
  },

  /**
   * Merender kerangka modul yang dijadwalkan pada tahap berikutnya (bukan placeholder kosong, melainkan silabus topik)
   */
  renderModuleScaffold(mod) {
    return `
      <div class="dashboard-card p-6 space-y-5 border-t-2 border-t-slate-600">
        <div class="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800">
          <div class="space-y-1">
            <div class="flex items-center space-x-2">
              <span class="px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300 text-[11px] font-mono font-bold">
                Modul ${mod.code}
              </span>
              <span class="px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[11px] font-semibold">
                Dijadwalkan pada ${mod.phaseLabel}
              </span>
            </div>
            <h2 class="text-xl font-bold text-white mt-1">${mod.title}</h2>
            <p class="text-xs text-slate-400">${mod.subtitle}</p>
          </div>

          <button data-select-module="fcfs" class="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center space-x-1.5 transition-all">
            <i data-lucide="book-open" class="w-3.5 h-3.5"></i>
            <span>Buka Modul Tersedia: FCFS (FIFO)</span>
          </button>
        </div>

        <div class="space-y-3">
          <h3 class="text-xs font-bold uppercase tracking-wider text-slate-300">Cakupan Topik Resmi Modul ${mod.code}</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            ${mod.topics.map((topic, idx) => `
              <div class="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center space-x-2.5 text-xs text-slate-300">
                <span class="w-5 h-5 rounded-md bg-slate-800 text-slate-400 font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                  ${idx + 1}
                </span>
                <span>${topic}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="p-4 rounded-xl bg-blue-950/20 border border-blue-800/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div class="text-slate-300">
            <strong class="text-blue-400 block">Status Pengembangan Tahap 1</strong>
            <span>Materi mendalam modul ini akan diimplementasikan setelah persetujuan tahap pertama. Sementara ini, Anda dapat mempelajari <strong>Modul C: FCFS / FIFO</strong> atau mencoba simulasi langsung.</span>
          </div>
          ${mod.algorithmKey ? `
            <button data-algo="${mod.algorithmKey}" class="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white border border-slate-600 font-semibold shrink-0 flex items-center space-x-1.5">
              <i data-lucide="sliders" class="w-3.5 h-3.5 text-blue-400"></i>
              <span>Buka di Simulator</span>
            </button>
          ` : ''}
        </div>
      </div>
    `;
  },

  /**
   * Merender halaman informasi terstruktur untuk sub-fitur tahap berikutnya (Tips, Kuis, Step Learning)
   */
  renderUpcomingSection({ icon, color, phase, title, description, plannedTopics }) {
    const colorMap = {
      amber: 'border-t-amber-500 text-amber-400 bg-amber-500/10 border-amber-500/30',
      emerald: 'border-t-emerald-500 text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
      purple: 'border-t-purple-500 text-purple-400 bg-purple-500/10 border-purple-500/30'
    };
    const accent = colorMap[color] || colorMap.amber;

    return `
      <div class="dashboard-card p-6 md:p-8 space-y-6 border-t-2 ${accent.split(' ')[0]}">
        <div class="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800">
          <div class="flex items-start space-x-3.5">
            <div class="w-11 h-11 rounded-xl ${accent.split(' ').slice(1).join(' ')} border flex items-center justify-center shrink-0">
              <i data-lucide="${icon}" class="w-6 h-6"></i>
            </div>
            <div class="space-y-1">
              <span class="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                Dijadwalkan pada ${phase}
              </span>
              <h3 class="text-lg md:text-xl font-bold text-white">${title}</h3>
              <p class="text-xs text-slate-400 max-w-2xl leading-relaxed">${description}</p>
            </div>
          </div>

          <button data-learning-subview="dashboard" class="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center space-x-1.5">
            <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
            <span>Kembali ke Beranda Belajar</span>
          </button>
        </div>

        <div class="space-y-3">
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-300">Cakupan Fitur yang Disiapkan</h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${plannedTopics.map((topic, idx) => `
              <div class="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-start space-x-3 text-xs text-slate-300">
                <span class="w-5 h-5 rounded-full bg-slate-800 text-slate-400 font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  ${idx + 1}
                </span>
                <span>${topic}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="pt-2 flex flex-wrap items-center gap-3">
          <button data-open-module="fcfs" class="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center space-x-1.5">
            <i data-lucide="book-open" class="w-3.5 h-3.5"></i>
            <span>Pelajari Modul FCFS Sekarang</span>
          </button>
        </div>
      </div>
    `;
  },

  /**
   * Pasang event listeners di dalam container Media Pembelajaran
   */
  attachEventListeners(container, appState) {
    const self = this;
    const progressMgr = this.getProgressManager();

    // 1. Sub-view tab navigation
    container.querySelectorAll('[data-learning-subview]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const targetSub = btn.getAttribute('data-learning-subview');
        if (targetSub) {
          self.internalState.subView = targetSub;
          self.render(container, appState);
        }
      });
    });

    // 2. Buka modul dari kartu silabus di Dashboard Media Pembelajaran
    container.querySelectorAll('[data-open-module]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const modId = btn.getAttribute('data-open-module');
        if (modId) {
          self.internalState.subView = 'materials';
          self.internalState.activeModuleId = modId;
          progressMgr?.setLastVisitedModule(modId);
          self.render(container, appState);
        }
      });
    });

    // 3. Pilih modul di sidebar Materi Dasar
    container.querySelectorAll('[data-select-module]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const modId = btn.getAttribute('data-select-module');
        if (modId) {
          self.internalState.activeModuleId = modId;
          progressMgr?.setLastVisitedModule(modId);
          self.render(container, appState);
        }
      });
    });

    // 4. Toggle Tandai Selesai pada modul
    container.querySelectorAll('[data-toggle-complete]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const modId = btn.getAttribute('data-toggle-complete');
        if (modId && progressMgr) {
          progressMgr.toggleModuleCompleted(modId);
          self.render(container, appState);
        }
      });
    });

    // 5. Tombol "Coba di Simulator" dari Modul Materi
    container.querySelectorAll('[data-try-simulator]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const modId = btn.getAttribute('data-try-simulator');
        const mod = self.getMaterials()?.getModuleById(modId);
        const preset = mod?.content?.simulatorPreset;

        if (preset && typeof window.loadExampleIntoSimulator === 'function') {
          window.loadExampleIntoSimulator(preset);
        }
      });
    });

    // 6. Tombol Reset Progress Belajar
    const btnResetProgress = container.querySelector('#btn-reset-learning-progress');
    if (btnResetProgress) {
      btnResetProgress.addEventListener('click', (e) => {
        e.preventDefault();
        if (progressMgr) {
          progressMgr.resetProgress();
          self.render(container, appState);
        }
      });
    }
  }
};

// Ekspor untuk Node.js testing dan browser window
if (typeof module !== 'undefined' && module.exports) {
  module.exports = LearningHubComponent;
}
if (typeof window !== 'undefined') {
  window.LearningHubComponent = LearningHubComponent;
}
