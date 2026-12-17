/**
 * CPU Scheduling Simulator - Media Pembelajaran (Learning Hub) Component
 * Tanggung jawab: Merender halaman Media Pembelajaran dalam arsitektur SPA:
 * - Dashboard Media Pembelajaran (Hero, 4 kartu fitur, Progress Belajar LocalStorage, Silabus A-G)
 * - Viewer Materi Dasar terstruktur (Tahap 1: Modul C - FCFS/FIFO lengkap + tombol "Coba di Simulator")
 * - Sub-navigasi terencana untuk Tips & Trik, Latihan Soal, dan Step-by-Step Learning
 */

import { LearningMaterials } from '../data/learning-materials.js';
import { QUIZ_QUESTIONS } from '../data/quiz-questions.js';
import { TIPS_CONTENT } from '../data/tips-content.js';
import { ALGORITHMS_META, runAlgorithmByKey } from '../data/algorithms-meta.js';
import { InputValidation } from '../utils/validation.js';
import { LearningProgress } from '../utils/learning-progress.js';
import { GanttChartComponent } from './gantt-chart.js';
import { TimelinePlayerComponent } from './timeline-player.js';
import { refreshIcons } from '../utils/helpers.js';

export const LearningHubComponent = {
  // Sub-state navigasi internal di dalam Media Pembelajaran
  internalState: {
    subView: 'dashboard',    // 'dashboard' | 'materials' | 'tips' | 'quiz' | 'step-learning'
    activeModuleId: 'fcfs',
    quizAnswers: {},
    quizSubmitted: false,
    quizFilter: 'Semua',
    quizDifficulty: 'Semua',
    stepAlgoKey: 'round-robin',
    stepUseAppData: false,
    stepQuantum: 2
  },

  /**
   * Render utama ke container #view-learning
   * @param {string|HTMLElement} container
   * @param {Object} appState
   * @param {Object} callbacks - Opsional { onTrySimulator }
   */
  render(container, appState, callbacks = {}) {
    const el = typeof container === 'string' ? document.getElementById(container) : container;
    if (!el) return;

    const modules = LearningMaterials.getAllModules();
    const progress = LearningProgress.getProgress();
    const stats = LearningProgress.getOverallStats(modules.length);

    // Render top sub-navigation bar + active sub-view
    el.innerHTML = `
      ${this.renderSubNavBar()}
      <div id="learning-subview-content" class="space-y-6 fade-in">
        ${this.renderSubViewContent(modules, progress, stats, appState)}
      </div>
    `;

    this.attachEventListeners(el, appState, callbacks);
    if (this.internalState.subView === 'step-learning') {
      this.mountStepPlayer(el, appState);
    }
    refreshIcons();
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
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b-2 border-zinc-950">
        <div class="flex items-center space-x-2.5">
          <div class="w-9 h-9 rounded-lg bg-[#FFE14D] border-2 border-zinc-950 shadow-[2px_2px_0_#09090B] flex items-center justify-center text-zinc-950">
            <i data-lucide="graduation-cap" class="w-5 h-5"></i>
          </div>
          <div>
            <h2 class="text-base md:text-lg font-extrabold text-zinc-950 leading-tight">Media Pembelajaran</h2>
            <p class="text-[11px] text-zinc-700 font-medium">Pusat Edukasi CPU Scheduling • Sistem Operasi</p>
          </div>
        </div>

        <div class="flex flex-wrap items-center bg-[#F3EFE4] p-1 rounded-lg border-2 border-zinc-950 shadow-[2px_2px_0_#09090B] text-xs gap-1">
          ${tabs.map(t => {
            const isActive = current === t.id;
            return `
              <button 
                data-learning-subview="${t.id}" 
                class="px-3 py-1.5 rounded-md font-bold flex items-center space-x-1.5 transition-all ${
                  isActive
                    ? 'bg-[#FFE14D] text-zinc-950 border-2 border-zinc-950 shadow-[2px_2px_0_#09090B]'
                    : 'text-zinc-800 hover:bg-white border-2 border-transparent hover:border-zinc-950'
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
        return this.renderTipsView();
      case 'quiz':
        return this.renderQuizView(progress);
      case 'step-learning':
        return this.renderStepLearningView(appState);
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
      <section class="dashboard-card p-6 md:p-8 bg-white">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div class="max-w-2xl space-y-3">
            <div class="inline-flex items-center space-x-2 px-3 py-1 rounded-md bg-[#FFE14D] border-2 border-zinc-950 text-zinc-950 text-[11px] font-mono font-extrabold uppercase tracking-wider">
              <i data-lucide="book-open-check" class="w-3.5 h-3.5"></i>
              <span>Kurikulum Sistem Operasi</span>
            </div>
            <h1 class="text-2xl md:text-3xl font-extrabold text-zinc-950 tracking-tight leading-tight">
              Belajar CPU Scheduling Secara Terstruktur
            </h1>
            <p class="text-xs md:text-sm text-zinc-700 font-medium leading-relaxed">
              Kuasai teori dasar, rumus metrik waktu, teknik penyusunan Gantt Chart, hingga latihan soal ujian Sistem Operasi. Setiap modul terhubung langsung ke Simulator untuk eksperimen mandiri.
            </p>
            <div class="pt-2 flex flex-wrap items-center gap-3">
              <button data-open-module="fcfs" class="nb-btn px-4 py-2.5 rounded-lg bg-[#FFE14D] text-zinc-950 font-extrabold text-xs flex items-center space-x-2">
                <i data-lucide="play-circle" class="w-4 h-4"></i>
                <span>${fcfsCompleted ? 'Ulangi Modul FCFS (FIFO)' : 'Mulai Belajar: Modul FCFS (FIFO)'}</span>
              </button>
              <button data-learning-subview="materials" class="nb-btn px-4 py-2.5 rounded-lg bg-[#FAF7F0] text-zinc-950 font-bold text-xs flex items-center space-x-2">
                <i data-lucide="layers" class="w-4 h-4"></i>
                <span>Lihat Silabus Materi (7 Modul)</span>
              </button>
            </div>
          </div>

          <!-- Kartu Progress Belajar -->
          <div class="lg:w-80 shrink-0 p-5 rounded-lg bg-[#FAF7F0] border-2 border-zinc-950 shadow-[4px_4px_0_#09090B] space-y-3.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-extrabold text-zinc-950 flex items-center space-x-1.5">
                <i data-lucide="trending-up" class="w-4 h-4"></i>
                <span>Progress Belajar Anda</span>
              </span>
              <span class="text-xs font-mono font-extrabold text-zinc-950">${stats.percentage}%</span>
            </div>

            <div class="w-full h-3 bg-white rounded-full overflow-hidden border-2 border-zinc-950">
              <div 
                class="h-full bg-[#4ADE80] transition-all duration-500"
                style="width: ${stats.percentage}%"
              ></div>
            </div>

            <div class="grid grid-cols-2 gap-2.5 text-[11px]">
              <div class="p-2.5 rounded-md bg-white border-2 border-zinc-950">
                <span class="text-zinc-600 font-bold block">Materi Selesai</span>
                <span class="text-sm font-extrabold font-mono text-zinc-950">${stats.completedCount} / ${stats.totalModules}</span>
              </div>
              <div class="p-2.5 rounded-md bg-white border-2 border-zinc-950">
                <span class="text-zinc-600 font-bold block">Skor Kuis Terbaik</span>
                <span class="text-sm font-extrabold font-mono text-zinc-950">${stats.bestQuizScore > 0 ? stats.bestQuizScore + '%' : 'Belum Ada'}</span>
              </div>
            </div>

            <div class="flex items-center justify-between pt-1 text-[10px] text-zinc-700 font-medium border-t-2 border-zinc-950">
              <span>Tersimpan otomatis di browser</span>
              ${stats.completedCount > 0 || stats.quizzesCompleted > 0 ? `
                <button id="btn-reset-learning-progress" class="text-rose-700 hover:underline font-extrabold">Reset Progress</button>
              ` : ''}
            </div>
          </div>
        </div>
      </section>

      <!-- 4 Kartu Fitur Utama Media Pembelajaran -->
      <section class="space-y-3">
        <div>
          <h3 class="text-base md:text-lg font-extrabold text-zinc-950">Pilar Pembelajaran Interaktif</h3>
          <p class="text-xs text-zinc-700 font-medium">Empat komponen utama untuk memahami teori hingga mahir mengerjakan soal penjadwalan CPU</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div data-learning-subview="materials" class="dashboard-card p-5 bg-[#DBEAFE] flex flex-col justify-between space-y-4 cursor-pointer">
            <div class="space-y-2.5">
              <div class="flex items-center justify-between">
                <span class="badge-pill bg-white text-zinc-950">7 Modul Aktif</span>
                <i data-lucide="book-open" class="w-5 h-5 text-zinc-950"></i>
              </div>
              <h4 class="text-sm font-extrabold text-zinc-950">Materi Dasar (A–G)</h4>
              <p class="text-xs text-zinc-800 font-medium leading-relaxed">Penjelasan akademis konsep CPU Scheduling, rumus metrik, contoh soal lengkap, dan kesalahan umum.</p>
            </div>
            <div class="flex items-center justify-between text-xs font-extrabold text-zinc-950 pt-2 border-t-2 border-zinc-950">
              <span>Buka Materi Dasar</span>
              <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
            </div>
          </div>

          <div data-learning-subview="tips" class="dashboard-card p-5 bg-[#FEF9C3] flex flex-col justify-between space-y-4 cursor-pointer">
            <div class="space-y-2.5">
              <div class="flex items-center justify-between">
                <span class="badge-pill bg-white text-zinc-950">${TIPS_CONTENT.length} Strategi</span>
                <i data-lucide="lightbulb" class="w-5 h-5 text-zinc-950"></i>
              </div>
              <h4 class="text-sm font-extrabold text-zinc-950">Tips &amp; Trik Ujian</h4>
              <p class="text-xs text-zinc-800 font-medium leading-relaxed">Strategi menyusun Gantt Chart manual, mengatasi CPU IDLE, dan memverifikasi hitungan secara cepat.</p>
            </div>
            <div class="flex items-center justify-between text-xs font-extrabold text-zinc-950 pt-2 border-t-2 border-zinc-950">
              <span>Buka Tips &amp; Trik</span>
              <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
            </div>
          </div>

          <div data-learning-subview="quiz" class="dashboard-card p-5 bg-[#DCFCE7] flex flex-col justify-between space-y-4 cursor-pointer">
            <div class="space-y-2.5">
              <div class="flex items-center justify-between">
                <span class="badge-pill bg-white text-zinc-950">${QUIZ_QUESTIONS.length} Soal Aktif</span>
                <i data-lucide="clipboard-check" class="w-5 h-5 text-zinc-950"></i>
              </div>
              <h4 class="text-sm font-extrabold text-zinc-950">Latihan Soal</h4>
              <p class="text-xs text-zinc-800 font-medium leading-relaxed">Bank soal interaktif per algoritma dan metrik dengan penilaian otomatis serta pembahasan lengkap.</p>
            </div>
            <div class="flex items-center justify-between text-xs font-extrabold text-zinc-950 pt-2 border-t-2 border-zinc-950">
              <span>Mulai Latihan Soal</span>
              <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
            </div>
          </div>

          <div data-learning-subview="step-learning" class="dashboard-card p-5 bg-[#F3E8FF] flex flex-col justify-between space-y-4 cursor-pointer">
            <div class="space-y-2.5">
              <div class="flex items-center justify-between">
                <span class="badge-pill bg-white text-zinc-950">7 Algoritma</span>
                <i data-lucide="footprints" class="w-5 h-5 text-zinc-950"></i>
              </div>
              <h4 class="text-sm font-extrabold text-zinc-950">Step-by-Step Learning</h4>
              <p class="text-xs text-zinc-800 font-medium leading-relaxed">Simulasi bertahap tombol demi tombol untuk melihat Ready Queue, Remaining BT, dan Gantt Chart tumbuh.</p>
            </div>
            <div class="flex items-center justify-between text-xs font-extrabold text-zinc-950 pt-2 border-t-2 border-zinc-950">
              <span>Buka Pemutar Langkah</span>
              <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
            </div>
          </div>
        </div>
      </section>

      <!-- Peta Kurikulum & Navigasi Setiap Modul Materi Dasar (A - G) -->
      <section class="space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 class="text-base md:text-lg font-extrabold text-zinc-950">Silabus Modul Materi Dasar (A–G)</h3>
            <p class="text-xs text-zinc-700 font-medium">Klik modul untuk mempelajari materi dan memantau indikator penyelesaian Anda</p>
          </div>
          <span class="text-[11px] font-mono font-bold text-zinc-950 bg-white px-3 py-1 rounded-md border-2 border-zinc-950">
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
                class="dashboard-card p-5 flex flex-col justify-between space-y-4 cursor-pointer bg-white"
              >
                <div class="space-y-3">
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center space-x-2">
                      <span class="w-7 h-7 rounded-md font-mono text-xs font-extrabold flex items-center justify-center border-2 border-zinc-950 ${
                        isCompleted ? 'bg-[#4ADE80] text-zinc-950' : 'bg-[#FFE14D] text-zinc-950'
                      }">
                        ${mod.code}
                      </span>
                      <span class="text-[10px] font-bold px-2 py-0.5 rounded bg-[#F3EFE4] text-zinc-950 border border-zinc-950">
                        ${mod.badge}
                      </span>
                    </div>

                    ${isCompleted ? `
                      <span class="inline-flex items-center space-x-1 text-[10px] font-extrabold px-2 py-0.5 rounded bg-[#4ADE80] text-zinc-950 border border-zinc-950">
                        <i data-lucide="check-circle-2" class="w-3 h-3"></i>
                        <span>Selesai</span>
                      </span>
                    ` : `
                      <span class="text-[10px] font-bold px-2 py-0.5 rounded bg-[#DBEAFE] text-zinc-950 border border-zinc-950">
                        ${isReady ? 'Tersedia' : mod.phaseLabel}
                      </span>
                    `}
                  </div>

                  <div>
                    <h4 class="text-sm font-extrabold text-zinc-950">${mod.title}</h4>
                    <p class="text-[11px] text-zinc-600 font-medium">${mod.subtitle}</p>
                  </div>

                  <ul class="space-y-1 text-[11px] text-zinc-800 font-medium">
                    ${mod.topics.slice(0, 3).map(topic => `
                      <li class="flex items-start space-x-1.5">
                        <i data-lucide="chevron-right" class="w-3.5 h-3.5 text-zinc-950 shrink-0 mt-0.5"></i>
                        <span class="line-clamp-1">${topic}</span>
                      </li>
                    `).join('')}
                  </ul>
                </div>

                <div class="pt-3 border-t-2 border-zinc-950 flex items-center justify-between text-xs font-extrabold text-zinc-950">
                  <span>Pelajari Modul Ini</span>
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
          <div class="flex items-center justify-between pb-2.5 border-b-2 border-zinc-950">
            <span class="text-xs font-extrabold uppercase tracking-wider text-zinc-950">Daftar Modul (A–G)</span>
            <button data-learning-subview="dashboard" class="text-[11px] text-zinc-950 hover:underline flex items-center space-x-1 font-bold">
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
                  class="w-full text-left p-2.5 rounded-lg border-2 border-zinc-950 transition-all flex items-center justify-between gap-2 ${
                    isActive
                      ? 'bg-[#FFE14D] text-zinc-950 shadow-[2px_2px_0_#09090B]'
                      : 'bg-[#FAF7F0] text-zinc-900 hover:bg-white'
                  }"
                >
                  <div class="flex items-center space-x-2.5 min-w-0">
                    <span class="w-6 h-6 rounded font-mono text-[11px] font-extrabold border border-zinc-950 flex items-center justify-center shrink-0 ${
                      isActive ? 'bg-white text-zinc-950' : isCompleted ? 'bg-[#4ADE80] text-zinc-950' : 'bg-white text-zinc-950'
                    }">
                      ${mod.code}
                    </span>
                    <div class="min-w-0">
                      <p class="text-xs font-extrabold truncate">${mod.title}</p>
                      <p class="text-[10px] text-zinc-700 font-semibold">
                        ${mod.isImplemented ? 'Materi Lengkap' : mod.phaseLabel}
                      </p>
                    </div>
                  </div>
                  ${isCompleted ? `
                    <i data-lucide="check-circle-2" class="w-4 h-4 text-zinc-950 shrink-0"></i>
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
      <div class="dashboard-card p-6 space-y-4 bg-white">
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center gap-2">
              <span class="badge-pill bg-[#FFE14D] text-zinc-950 font-mono">
                Modul ${mod.code}
              </span>
              <span class="badge-pill bg-[#F3EFE4] text-zinc-950">
                ${mod.badge}
              </span>
              ${mod.estimatedMinutes ? `
                <span class="text-[11px] text-zinc-700 font-semibold flex items-center space-x-1">
                  <i data-lucide="clock" class="w-3 h-3"></i>
                  <span>Estimasi ${mod.estimatedMinutes} menit</span>
                </span>
              ` : ''}
            </div>
            <h1 class="text-xl md:text-2xl font-extrabold text-zinc-950">${mod.title}</h1>
            <p class="text-xs text-zinc-700 font-medium">${mod.subtitle}</p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button 
              data-toggle-complete="${mod.id}" 
              class="nb-btn px-3.5 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 ${
                isCompleted
                  ? 'bg-[#4ADE80] text-zinc-950'
                  : 'bg-white text-zinc-950 hover:bg-[#FAF7F0]'
              }"
            >
              <i data-lucide="${isCompleted ? 'check-circle-2' : 'circle'}" class="w-4 h-4"></i>
              <span>${isCompleted ? 'Materi Selesai' : 'Tandai Selesai'}</span>
            </button>

            <button 
              data-try-simulator="${mod.id}" 
              class="nb-btn px-4 py-2 rounded-lg bg-[#FFE14D] text-zinc-950 text-xs font-extrabold flex items-center space-x-1.5"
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
          <h3 class="text-sm font-extrabold text-zinc-950">1. Pengertian ${mod.title}</h3>
          <p class="text-xs md:text-sm text-zinc-800 font-medium leading-relaxed">${c.definition}</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t-2 border-zinc-950">
          ${c.characteristics.map(ch => `
            <div class="p-3 rounded-lg bg-[#FAF7F0] border-2 border-zinc-950">
              <span class="text-[10px] font-extrabold uppercase tracking-wider text-zinc-700 block">${ch.label}</span>
              <span class="text-xs font-bold text-zinc-950 mt-0.5 block">${ch.value}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- 2. Cara Kerja Algoritma -->
      <div class="dashboard-card p-6 space-y-3">
        <h3 class="text-sm font-extrabold text-zinc-950">2. Cara Kerja Algoritma</h3>
        <ol class="space-y-2.5 text-xs text-zinc-800 font-medium">
          ${c.howItWorks.map((item, idx) => `
            <li class="flex items-start space-x-3 p-2.5 rounded-lg bg-[#FAF7F0] border-2 border-zinc-950">
              <span class="w-5 h-5 rounded bg-[#FFE14D] text-zinc-950 border border-zinc-950 font-mono text-[11px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                ${idx + 1}
              </span>
              <span class="leading-relaxed">${item}</span>
            </li>
          `).join('')}
        </ol>
      </div>

      <!-- 3. Rumus Metrik Perhitungan -->
      <div class="dashboard-card p-6 space-y-4">
        <h3 class="text-sm font-extrabold text-zinc-950">3. Rumus Perhitungan Metrik</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          ${c.formulas.map(f => `
            <div class="p-3.5 rounded-lg bg-[#FAF7F0] border-2 border-zinc-950 space-y-1.5">
              <span class="text-xs font-extrabold text-zinc-950 block">${f.name}</span>
              <code class="block font-mono text-xs font-bold text-zinc-950 bg-[#FFE14D] px-2.5 py-1.5 rounded border border-zinc-950">${f.formula}</code>
              <p class="text-[11px] text-zinc-700 font-medium leading-relaxed">${f.note}</p>
            </div>
          `).join('')}
        </div>
      </div>

      ${ex ? `
      <!-- 4. Contoh Soal, Langkah Penyelesaian, Gantt Chart & Tabel Hasil -->
      <div class="dashboard-card p-6 space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-zinc-950">
          <div>
            <h3 class="text-sm font-extrabold text-zinc-950">4. Contoh Soal &amp; Penyelesaian Lengkap</h3>
            <p class="text-xs text-zinc-700 font-medium mt-1">${ex.description}</p>
          </div>
          <button 
            data-try-simulator="${mod.id}" 
            class="nb-btn px-3 py-1.5 rounded-lg bg-[#BFDBFE] text-zinc-950 text-xs font-extrabold flex items-center space-x-1.5"
          >
            <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
            <span>Coba di Simulator</span>
          </button>
        </div>

        <div class="space-y-2">
          <h4 class="text-xs font-extrabold uppercase tracking-wider text-zinc-950">A. Data Proses Contoh</h4>
          <div class="overflow-x-auto rounded-lg border-2 border-zinc-950 bg-white">
            <table class="w-full text-left text-xs font-mono">
              <thead>
                <tr class="bg-[#F3EFE4] text-zinc-950 font-extrabold border-b-2 border-zinc-950">
                  <th class="py-2.5 px-4">Process ID</th>
                  <th class="py-2.5 px-4">Arrival Time (AT)</th>
                  <th class="py-2.5 px-4">Burst Time (BT)</th>
                  ${ex.processes.some(p => p.priority !== undefined) ? '<th class="py-2.5 px-4">Priority</th>' : ''}
                </tr>
              </thead>
              <tbody class="divide-y-2 divide-zinc-200 text-zinc-950">
                ${ex.processes.map(p => `
                  <tr>
                    <td class="py-2 px-4 font-extrabold">${p.pid}</td>
                    <td class="py-2 px-4 font-semibold">${p.arrivalTime}</td>
                    <td class="py-2 px-4 font-semibold">${p.burstTime}</td>
                    ${ex.processes.some(pr => pr.priority !== undefined) ? `<td class="py-2 px-4 font-semibold">${p.priority ?? '-'}</td>` : ''}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="space-y-2.5">
          <h4 class="text-xs font-extrabold uppercase tracking-wider text-zinc-950">B. Langkah Penyelesaian</h4>
          <div class="space-y-2.5">
            ${ex.steps.map((s, idx) => `
              <div class="p-3.5 rounded-lg bg-[#FAF7F0] border-2 border-zinc-950 space-y-1.5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="text-xs font-extrabold text-zinc-950">${idx + 1}. ${s.title}</span>
                  <span class="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#DBEAFE] text-zinc-950 border border-zinc-950">
                    Ready Queue: ${s.readyQueue.join(' → ')}
                  </span>
                </div>
                <p class="text-xs text-zinc-800 font-medium leading-relaxed">${s.detail}</p>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="space-y-2.5">
          <h4 class="text-xs font-extrabold uppercase tracking-wider text-zinc-950">C. Gantt Chart Contoh</h4>
          ${GanttChartComponent.renderTimelineTrack(ex.ganttChart, ex.totalTime)}
        </div>

        <div class="space-y-3">
          <h4 class="text-xs font-extrabold uppercase tracking-wider text-zinc-950">D. Hasil Perhitungan CT, TAT, WT, dan RT</h4>
          <div class="overflow-x-auto rounded-lg border-2 border-zinc-950 bg-white">
            <table class="w-full text-left text-xs font-mono">
              <thead>
                <tr class="bg-[#F3EFE4] text-zinc-950 font-extrabold border-b-2 border-zinc-950 text-[11px]">
                  <th class="py-2.5 px-3">PID</th>
                  <th class="py-2.5 px-3">AT</th>
                  <th class="py-2.5 px-3">BT</th>
                  <th class="py-2.5 px-3">CT</th>
                  <th class="py-2.5 px-3">TAT (CT − AT)</th>
                  <th class="py-2.5 px-3">WT (TAT − BT)</th>
                  <th class="py-2.5 px-3">RT (Start − AT)</th>
                </tr>
              </thead>
              <tbody class="divide-y-2 divide-zinc-200 text-zinc-950 text-[11px]">
                ${ex.results.map(r => `
                  <tr>
                    <td class="py-2.5 px-3 font-extrabold">${r.pid}</td>
                    <td class="py-2.5 px-3 font-semibold">${r.at}</td>
                    <td class="py-2.5 px-3 font-semibold">${r.bt}</td>
                    <td class="py-2.5 px-3 font-extrabold">${r.ct}</td>
                    <td class="py-2.5 px-3 font-bold text-emerald-800">${r.tatCalc}</td>
                    <td class="py-2.5 px-3 font-bold text-amber-800">${r.wtCalc}</td>
                    <td class="py-2.5 px-3 font-bold text-purple-800">${r.rtCalc}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
            <div class="p-3 rounded-lg bg-[#FEF9C3] border-2 border-zinc-950">
              <span class="text-[10px] text-zinc-950 uppercase block font-sans font-extrabold">Average Waiting Time</span>
              <span class="text-sm font-extrabold text-zinc-950 block mt-0.5">${ex.averages.awt} unit</span>
              <span class="text-[10px] text-zinc-700">${ex.averages.awtFormula}</span>
            </div>
            <div class="p-3 rounded-lg bg-[#DCFCE7] border-2 border-zinc-950">
              <span class="text-[10px] text-zinc-950 uppercase block font-sans font-extrabold">Average Turnaround Time</span>
              <span class="text-sm font-extrabold text-zinc-950 block mt-0.5">${ex.averages.atat} unit</span>
              <span class="text-[10px] text-zinc-700">${ex.averages.atatFormula}</span>
            </div>
            <div class="p-3 rounded-lg bg-[#DBEAFE] border-2 border-zinc-950">
              <span class="text-[10px] text-zinc-950 uppercase block font-sans font-extrabold">Average Response Time</span>
              <span class="text-sm font-extrabold text-zinc-950 block mt-0.5">${ex.averages.art} unit</span>
              <span class="text-[10px] text-zinc-700">${ex.averages.artFormula}</span>
            </div>
          </div>
        </div>
      </div>
      ` : ''}

      <!-- 5. Kelebihan & Kekurangan -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="dashboard-card p-5 bg-[#DCFCE7] space-y-3">
          <h3 class="text-sm font-extrabold text-zinc-950 flex items-center space-x-2">
            <i data-lucide="thumbs-up" class="w-4 h-4"></i>
            <span>5. Kelebihan ${mod.title}</span>
          </h3>
          <ul class="space-y-2 text-xs text-zinc-900 font-medium">
            ${c.pros.map(p => `
              <li class="flex items-start space-x-2">
                <i data-lucide="check" class="w-3.5 h-3.5 shrink-0 mt-0.5"></i>
                <span class="leading-relaxed">${p}</span>
              </li>
            `).join('')}
          </ul>
        </div>

        <div class="dashboard-card p-5 bg-[#FFE4E6] space-y-3">
          <h3 class="text-sm font-extrabold text-zinc-950 flex items-center space-x-2">
            <i data-lucide="thumbs-down" class="w-4 h-4"></i>
            <span>6. Kekurangan ${mod.title}</span>
          </h3>
          <ul class="space-y-2 text-xs text-zinc-900 font-medium">
            ${c.cons.map(con => `
              <li class="flex items-start space-x-2">
                <i data-lucide="x" class="w-3.5 h-3.5 shrink-0 mt-0.5"></i>
                <span class="leading-relaxed">${con}</span>
              </li>
            `).join('')}
          </ul>
        </div>
      </div>

      <!-- 6. Kesalahan Umum -->
      <div class="dashboard-card p-5 bg-[#FEF9C3] space-y-3">
        <h3 class="text-sm font-extrabold text-zinc-950 flex items-center space-x-2">
          <i data-lucide="alert-triangle" class="w-4 h-4"></i>
          <span>7. Kesalahan Umum yang Harus Dihindari</span>
        </h3>
        <ul class="space-y-2 text-xs text-zinc-900 font-medium">
          ${c.commonMistakes.map(m => `
            <li class="flex items-start space-x-2 p-2.5 rounded-lg bg-white border-2 border-zinc-950">
              <i data-lucide="alert-circle" class="w-3.5 h-3.5 shrink-0 mt-0.5"></i>
              <span class="leading-relaxed">${m}</span>
            </li>
          `).join('')}
        </ul>
      </div>

      <!-- Footer Action Bar -->
      <div class="dashboard-card p-5 bg-white flex flex-col sm:flex-row items-center justify-between gap-4">
        <div class="text-xs text-zinc-700 font-medium">
          <strong class="text-zinc-950 font-extrabold block">Siap menguji pemahaman Anda secara langsung?</strong>
          <span>Muat contoh proses ini ke Simulation Workspace dan ubah parameternya sesuka Anda.</span>
        </div>
        <div class="flex flex-wrap items-center gap-2.5 shrink-0">
          <button 
            data-toggle-complete="${mod.id}" 
            class="nb-btn px-4 py-2 rounded-lg text-xs font-extrabold flex items-center space-x-1.5 ${
              isCompleted ? 'bg-[#4ADE80] text-zinc-950' : 'bg-[#F3EFE4] text-zinc-950'
            }"
          >
            <i data-lucide="${isCompleted ? 'check-circle-2' : 'check'}" class="w-4 h-4"></i>
            <span>${isCompleted ? 'Sudah Selesai' : 'Tandai Materi Selesai'}</span>
          </button>

          <button 
            data-try-simulator="${mod.id}" 
            class="nb-btn px-4 py-2 rounded-lg bg-[#FFE14D] text-zinc-950 text-xs font-extrabold flex items-center space-x-1.5"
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
      <div class="dashboard-card p-6 space-y-5 bg-white">
        <div class="flex flex-wrap items-start justify-between gap-4 pb-4 border-b-2 border-zinc-950">
          <div class="space-y-1">
            <div class="flex items-center space-x-2">
              <span class="badge-pill bg-[#F3EFE4] text-zinc-950 font-mono">
                Modul ${mod.code}
              </span>
              <span class="badge-pill bg-[#FEF9C3] text-zinc-950">
                ${mod.phaseLabel}
              </span>
            </div>
            <h2 class="text-xl font-extrabold text-zinc-950 mt-1">${mod.title}</h2>
            <p class="text-xs text-zinc-700 font-medium">${mod.subtitle}</p>
          </div>

          <button data-select-module="fcfs" class="nb-btn px-4 py-2 rounded-lg bg-[#FFE14D] text-zinc-950 text-xs font-extrabold flex items-center space-x-1.5">
            <i data-lucide="book-open" class="w-3.5 h-3.5"></i>
            <span>Buka Modul FCFS (FIFO)</span>
          </button>
        </div>

        <div class="space-y-3">
          <h3 class="text-xs font-extrabold uppercase tracking-wider text-zinc-950">Cakupan Topik Resmi Modul ${mod.code}</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            ${mod.topics.map((topic, idx) => `
              <div class="p-3 rounded-lg bg-[#FAF7F0] border-2 border-zinc-950 flex items-center space-x-2.5 text-xs font-semibold text-zinc-950">
                <span class="w-5 h-5 rounded bg-[#FFE14D] border border-zinc-950 text-zinc-950 font-mono text-[10px] font-extrabold flex items-center justify-center shrink-0">
                  ${idx + 1}
                </span>
                <span>${topic}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  },

  /**
   * 3. TIPS & TRIK UJIAN (Tahap 3)
   */
  renderTipsView() {
    const borderColors = {
      blue: 'border-t-blue-500 text-blue-400',
      emerald: 'border-t-emerald-500 text-emerald-400',
      amber: 'border-t-amber-500 text-amber-400',
      purple: 'border-t-purple-500 text-purple-400',
      indigo: 'border-t-indigo-500 text-indigo-400',
      rose: 'border-t-rose-500 text-rose-400'
    };

    return `
      <div class="dashboard-card p-6 space-y-4 bg-[#FEF9C3]">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-lg font-extrabold text-zinc-950 flex items-center space-x-2">
              <i data-lucide="lightbulb" class="w-5 h-5"></i>
              <span>Tips &amp; Trik Pengerjaan Soal CPU Scheduling</span>
            </h3>
            <p class="text-xs text-zinc-800 font-medium mt-1">Strategi cepat menyusun Gantt Chart, memverifikasi hitungan manual, dan menghindari jebakan soal ujian.</p>
          </div>
          <button data-learning-subview="quiz" class="nb-btn px-3.5 py-2 rounded-lg bg-[#4ADE80] text-zinc-950 text-xs font-extrabold flex items-center space-x-1.5">
            <i data-lucide="clipboard-check" class="w-3.5 h-3.5"></i>
            <span>Uji di Latihan Soal</span>
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${TIPS_CONTENT.map(tip => {
          return `
            <div class="dashboard-card p-5 space-y-3 bg-white">
              <div class="flex items-center justify-between">
                <span class="badge-pill bg-[#FFE14D] text-zinc-950 font-mono">${tip.badge}</span>
              </div>
              <h4 class="text-sm font-extrabold text-zinc-950">${tip.title}</h4>
              <p class="text-xs text-zinc-700 font-medium leading-relaxed">${tip.summary}</p>
              <ul class="space-y-1.5 pt-2 border-t-2 border-zinc-950 text-xs text-zinc-900 font-medium">
                ${tip.points.map(pt => `
                  <li class="flex items-start space-x-2">
                    <i data-lucide="check-circle-2" class="w-3.5 h-3.5 text-zinc-950 shrink-0 mt-0.5"></i>
                    <span class="leading-relaxed">${pt}</span>
                  </li>
                `).join('')}
              </ul>
            </div>
          `;
        }).join('')}
      </div>
    `;
  },

  /**
   * 4. LATIHAN SOAL / KUIS INTERAKTIF (Tahap 4)
   */
  getFilteredQuizQuestions() {
    return QUIZ_QUESTIONS.filter(q => {
      const catOk = this.internalState.quizFilter === 'Semua' || q.category === this.internalState.quizFilter;
      const diffOk = this.internalState.quizDifficulty === 'Semua' || q.difficulty === this.internalState.quizDifficulty;
      return catOk && diffOk;
    });
  },

  selectQuizAnswer(questionId, optionIndex) {
    if (!questionId) return;
    this.internalState.quizAnswers[questionId] = Number(optionIndex);
    if (this.internalState.quizSubmitted) {
      this.internalState.quizSubmitted = false;
    }
  },

  renderQuizView(progress) {
    const categories = ['Semua', ...Array.from(new Set(QUIZ_QUESTIONS.map(q => q.category)))];
    const difficulties = ['Semua', 'Dasar', 'Menengah', 'Lanjutan'];
    const filtered = this.getFilteredQuizQuestions();

    const answeredCount = filtered.filter(q => this.internalState.quizAnswers[q.id] !== undefined).length;
    const correctCount = this.internalState.quizSubmitted
      ? filtered.filter(q => this.internalState.quizAnswers[q.id] === q.correctIndex).length
      : 0;
    const scorePct = filtered.length > 0 ? Math.round((correctCount / filtered.length) * 100) : 0;

    return `
      <div class="dashboard-card p-6 space-y-4 bg-white">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 class="text-lg font-extrabold text-zinc-950 flex items-center space-x-2">
              <i data-lucide="clipboard-check" class="w-5 h-5"></i>
              <span>Latihan Soal &amp; Evaluasi Pemahaman</span>
            </h3>
            <p class="text-xs text-zinc-700 font-medium mt-1">
              Menampilkan <strong class="font-mono text-zinc-950">${filtered.length}</strong> dari <strong class="font-mono text-zinc-950">${QUIZ_QUESTIONS.length}</strong> soal tersedia. Pilih jawaban terbaik untuk melihat koreksi dan pembahasan lengkap.
            </p>
          </div>

          <div class="flex flex-col items-end gap-2">
            <div class="flex flex-wrap items-center gap-1.5">
              ${categories.map(cat => `
                <button data-quiz-filter="${cat}" class="px-2.5 py-1 rounded-md text-[11px] font-bold border-2 border-zinc-950 transition-all ${
                  this.internalState.quizFilter === cat
                    ? 'bg-[#FFE14D] text-zinc-950 shadow-[2px_2px_0_#09090B]'
                    : 'bg-[#FAF7F0] text-zinc-800 hover:bg-white'
                }">${cat}</button>
              `).join('')}
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-[10px] font-bold text-zinc-700 mr-1">Level:</span>
              ${difficulties.map(diff => `
                <button data-quiz-diff="${diff}" class="px-2 py-0.5 rounded text-[10px] font-bold border border-zinc-950 transition-all ${
                  this.internalState.quizDifficulty === diff
                    ? 'bg-[#60A5FA] text-zinc-950'
                    : 'bg-white text-zinc-800 hover:bg-[#F3EFE4]'
                }">${diff}</button>
              `).join('')}
            </div>
          </div>
        </div>

        ${this.internalState.quizSubmitted ? `
          <div class="p-4 rounded-lg ${scorePct >= 70 ? 'bg-[#DCFCE7]' : 'bg-[#FEF9C3]'} border-2 border-zinc-950 flex flex-wrap items-center justify-between gap-3">
            <div class="space-y-0.5">
              <div class="text-sm font-extrabold text-zinc-950">Hasil Evaluasi: ${correctCount} / ${filtered.length} Benar (${scorePct}%)</div>
              <div class="text-xs text-zinc-800 font-medium">Skor terbaik keseluruhan di browser: <strong>${progress.quizStats?.all?.bestScore ?? scorePct}%</strong></div>
            </div>
            <button id="btn-quiz-reset" class="nb-btn px-3.5 py-2 rounded-lg bg-white text-zinc-950 text-xs font-extrabold flex items-center space-x-1.5">
              <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
              <span>Ulangi Kuis</span>
            </button>
          </div>
        ` : ''}
      </div>

      ${filtered.length === 0 ? `
        <div class="dashboard-card p-8 text-center text-xs font-semibold text-zinc-700">
          Tidak ada soal untuk kombinasi filter <strong>${this.internalState.quizFilter}</strong> + <strong>${this.internalState.quizDifficulty}</strong>.
        </div>
      ` : `
      <div class="space-y-4">
        ${filtered.map((q, idx) => {
          const selected = this.internalState.quizAnswers[q.id];
          const isCorrect = selected === q.correctIndex;
          return `
            <div class="dashboard-card p-5 space-y-3 bg-white">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-xs font-mono font-extrabold px-2 py-0.5 rounded bg-[#FFE14D] border border-zinc-950 text-zinc-950">Soal #${idx + 1} • ${q.category}</span>
                <span class="text-[10px] font-bold px-2 py-0.5 rounded bg-[#F3EFE4] text-zinc-950 border border-zinc-950">${q.difficulty}</span>
              </div>
              <p class="text-xs md:text-sm font-bold text-zinc-950 leading-relaxed">${q.question}</p>
              <div class="grid grid-cols-1 gap-2">
                ${q.options.map((opt, optIdx) => {
                  const isChosen = selected === optIdx;
                  let cls = 'bg-[#FAF7F0] border-zinc-950 text-zinc-900 hover:bg-white';
                  if (this.internalState.quizSubmitted) {
                    if (optIdx === q.correctIndex) {
                      cls = 'bg-[#4ADE80] border-zinc-950 text-zinc-950 font-extrabold';
                    } else if (isChosen && optIdx !== q.correctIndex) {
                      cls = 'bg-[#FECDD3] border-zinc-950 text-zinc-950 font-bold';
                    }
                  } else if (isChosen) {
                    cls = 'bg-[#FFE14D] border-zinc-950 text-zinc-950 font-extrabold shadow-[2px_2px_0_#09090B]';
                  }
                  return `
                    <button data-quiz-answer="${q.id}:${optIdx}" ${this.internalState.quizSubmitted ? 'disabled' : ''} class="text-left p-3 rounded-lg border-2 text-xs font-medium transition-all flex items-center space-x-2.5 ${cls}">
                      <span class="w-5 h-5 rounded-full bg-white border border-zinc-950 text-zinc-950 font-extrabold flex items-center justify-center text-[10px] font-mono shrink-0">${String.fromCharCode(65 + optIdx)}</span>
                      <span>${opt}</span>
                    </button>
                  `;
                }).join('')}
              </div>

              ${this.internalState.quizSubmitted ? `
                <div class="p-3 rounded-lg ${isCorrect ? 'bg-[#DCFCE7]' : 'bg-[#FEF9C3]'} border-2 border-zinc-950 text-zinc-950 text-xs space-y-2">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="font-extrabold">${isCorrect ? '✔ Jawaban Anda Benar' : `✘ Kurang Tepat — Jawaban benar: ${String.fromCharCode(65 + q.correctIndex)}`}</span>
                    ${q.verifyPreset ? `
                      <button data-quiz-try="${q.id}" class="nb-btn px-2.5 py-1 rounded bg-[#BFDBFE] text-zinc-950 text-[10px] font-extrabold inline-flex items-center space-x-1">
                        <i data-lucide="play" class="w-3 h-3"></i>
                        <span>Uji Kasus di Simulator</span>
                      </button>
                    ` : ''}
                  </div>
                  <p class="text-[11px] leading-relaxed font-medium text-zinc-900">${q.explanation}</p>
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
      `}

      ${!this.internalState.quizSubmitted && filtered.length > 0 ? `
        <div class="flex items-center justify-between dashboard-card p-4 bg-white">
          <span class="text-xs text-zinc-800 font-semibold">Terjawab: <strong class="text-zinc-950 font-mono font-extrabold">${answeredCount} / ${filtered.length}</strong> soal</span>
          <button id="btn-quiz-submit" class="nb-btn px-5 py-2.5 rounded-lg bg-[#4ADE80] text-zinc-950 text-xs font-extrabold">
            Periksa Jawaban &amp; Lihat Pembahasan
          </button>
        </div>
      ` : ''}
    `;
  },

  /**
   * 5. STEP-BY-STEP INTERACTIVE LEARNING (Tahap 5)
   */
  renderStepLearningView(appState) {
    return `
      <div class="dashboard-card p-5 space-y-4 bg-white">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-lg font-extrabold text-zinc-950 flex items-center space-x-2">
              <i data-lucide="footprints" class="w-5 h-5"></i>
              <span>Step-by-Step Interactive Learning</span>
            </h3>
            <p class="text-xs text-zinc-700 font-medium">Amati pergerakan Ready Queue, sisa Burst Time, dan pembentukan Gantt Chart langkah demi langkah.</p>
          </div>

          <div class="flex flex-wrap items-center gap-2 text-xs">
            <select id="step-algo-select" aria-label="Pilih Algoritma Step-by-Step" class="bg-white border-2 border-zinc-950 rounded-lg px-3 py-1.5 text-xs font-bold text-zinc-950 focus:outline-none">
              ${ALGORITHMS_META.map(a => `<option value="${a.key}" ${this.internalState.stepAlgoKey === a.key ? 'selected' : ''}>${a.name}</option>`).join('')}
            </select>

            ${this.internalState.stepAlgoKey === 'round-robin' ? `
              <label class="flex items-center space-x-1 bg-[#FAF7F0] border-2 border-zinc-950 rounded-lg px-2 py-1 text-[11px] font-bold text-zinc-950">
                <span>q=</span>
                <input id="step-quantum-input" type="number" min="1" value="${this.internalState.stepQuantum}" class="w-10 bg-transparent text-zinc-950 font-mono font-extrabold text-center focus:outline-none">
              </label>
            ` : ''}

            <button id="btn-step-toggle-source" class="nb-btn px-3 py-1.5 rounded-lg text-xs font-extrabold ${
              this.internalState.stepUseAppData
                ? 'bg-[#FFE14D] text-zinc-950'
                : 'bg-[#F3EFE4] text-zinc-950'
            }">
              ${this.internalState.stepUseAppData ? 'Dataset: Simulator Saya' : 'Dataset: Contoh Kurikulum'}
            </button>
          </div>
        </div>
      </div>

      <div id="learning-step-player" class="dashboard-card p-5 space-y-4"></div>
    `;
  },

  mountStepPlayer(container, appState) {
    const playerEl = container.querySelector('#learning-step-player');
    if (!playerEl) return;

    const sampleProcesses = [
      { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 3 },
      { pid: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
      { pid: 'P3', arrivalTime: 2, burstTime: 4, priority: 2 },
      { pid: 'P4', arrivalTime: 4, burstTime: 2, priority: 4 }
    ];
    const processes = this.internalState.stepUseAppData && Array.isArray(appState?.processes) && appState.processes.length > 0
      ? appState.processes
      : sampleProcesses;

    const tq = Math.max(1, parseInt(this.internalState.stepQuantum, 10) || 2);
    const validation = InputValidation.validateProcesses(processes, this.internalState.stepAlgoKey, tq);
    if (!validation.isValid) {
      TimelinePlayerComponent.destroy('learning-step-player');
      playerEl.innerHTML = `
        <div class="p-4 rounded-lg bg-[#FECDD3] border-2 border-zinc-950 text-zinc-950 space-y-2 text-xs">
          <div class="font-extrabold flex items-center space-x-2">
            <i data-lucide="alert-circle" class="w-4 h-4"></i>
            <span>Dataset Simulator Tidak Valid</span>
          </div>
          <ul class="list-disc list-inside space-y-1 font-medium">
            ${validation.errors.map(err => `<li>${err}</li>`).join('')}
          </ul>
          <button data-view="simulation" class="nb-btn mt-2 px-3 py-1.5 rounded-lg bg-[#FFE14D] text-zinc-950 font-extrabold">
            Perbaiki Data di Simulation Workspace
          </button>
        </div>
      `;
      refreshIcons();
      return;
    }

    const result = runAlgorithmByKey(this.internalState.stepAlgoKey, processes, tq, {
      priorityOrder: appState?.priorityOrder || 'asc'
    });

    TimelinePlayerComponent.render(playerEl, processes, result, {
      initialStep: 'start',
      title: 'Simulasi Interaktif Langkah demi Langkah'
    });
  },

  /**
   * Pasang event listeners di dalam container Media Pembelajaran
   */
  attachEventListeners(container, appState, callbacks = {}) {
    const self = this;

    // 1. Sub-view tab navigation
    container.querySelectorAll('[data-learning-subview]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const targetSub = btn.getAttribute('data-learning-subview');
        if (targetSub) {
          TimelinePlayerComponent.destroy('learning-step-player');
          self.internalState.subView = targetSub;
          self.render(container, appState, callbacks);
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
          LearningProgress.setLastVisitedModule(modId);
          self.render(container, appState, callbacks);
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
          LearningProgress.setLastVisitedModule(modId);
          self.render(container, appState, callbacks);
        }
      });
    });

    // 4. Toggle Tandai Selesai pada modul
    container.querySelectorAll('[data-toggle-complete]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const modId = btn.getAttribute('data-toggle-complete');
        if (modId) {
          LearningProgress.toggleModuleCompleted(modId);
          self.render(container, appState, callbacks);
        }
      });
    });

    // 5. Tombol "Coba di Simulator" dari Modul Materi
    container.querySelectorAll('[data-try-simulator]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const modId = btn.getAttribute('data-try-simulator');
        const mod = LearningMaterials.getModuleById(modId);
        const preset = mod?.content?.simulatorPreset;

        if (preset && typeof callbacks.onTrySimulator === 'function') {
          callbacks.onTrySimulator(preset);
        }
      });
    });

    // 6. Tombol Reset Progress Belajar
    const btnResetProgress = container.querySelector('#btn-reset-learning-progress');
    if (btnResetProgress) {
      btnResetProgress.addEventListener('click', (e) => {
        e.preventDefault();
        LearningProgress.resetProgress();
        self.render(container, appState, callbacks);
      });
    }

    // 7. Quiz Controls
    container.querySelectorAll('[data-quiz-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        self.internalState.quizFilter = btn.getAttribute('data-quiz-filter') || 'Semua';
        self.internalState.quizSubmitted = false;
        self.render(container, appState, callbacks);
      });
    });

    container.querySelectorAll('[data-quiz-diff]').forEach(btn => {
      btn.addEventListener('click', () => {
        self.internalState.quizDifficulty = btn.getAttribute('data-quiz-diff') || 'Semua';
        self.internalState.quizSubmitted = false;
        self.render(container, appState, callbacks);
      });
    });

    container.querySelectorAll('[data-quiz-try]').forEach(btn => {
      btn.addEventListener('click', () => {
        const qId = btn.getAttribute('data-quiz-try');
        const q = QUIZ_QUESTIONS.find(item => item.id === qId);
        if (q?.verifyPreset && typeof callbacks.onTrySimulator === 'function') {
          callbacks.onTrySimulator({
            algorithm: q.verifyPreset.algorithm,
            timeQuantum: q.verifyPreset.timeQuantum || 2,
            priorityOrder: q.verifyPreset.priorityOrder || 'asc',
            processes: q.verifyPreset.processes
          });
        }
      });
    });

    container.querySelectorAll('[data-quiz-answer]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [qId, optIdx] = btn.getAttribute('data-quiz-answer').split(':');
        self.selectQuizAnswer(qId, optIdx);
        self.render(container, appState, callbacks);
      });
    });

    container.querySelector('#btn-quiz-submit')?.addEventListener('click', () => {
      const filtered = self.getFilteredQuizQuestions();
      const correctCount = filtered.filter(q => self.internalState.quizAnswers[q.id] === q.correctIndex).length;
      self.internalState.quizSubmitted = true;
      LearningProgress.recordQuizScore('all', correctCount, filtered.length);
      self.render(container, appState, callbacks);
    });

    container.querySelector('#btn-quiz-reset')?.addEventListener('click', () => {
      self.internalState.quizAnswers = {};
      self.internalState.quizSubmitted = false;
      self.render(container, appState, callbacks);
    });

    // 8. Step-by-Step Controls
    container.querySelector('#step-algo-select')?.addEventListener('change', (e) => {
      self.internalState.stepAlgoKey = e.target.value;
      self.mountStepPlayer(container, appState);
      if (self.internalState.stepAlgoKey === 'round-robin' || !container.querySelector('#step-quantum-input')) {
        self.render(container, appState, callbacks);
      }
    });

    container.querySelector('#step-quantum-input')?.addEventListener('change', (e) => {
      self.internalState.stepQuantum = Math.max(1, parseInt(e.target.value, 10) || 2);
      self.mountStepPlayer(container, appState);
    });

    container.querySelector('#btn-step-toggle-source')?.addEventListener('click', () => {
      self.internalState.stepUseAppData = !self.internalState.stepUseAppData;
      self.render(container, appState, callbacks);
    });
  }
};

export default LearningHubComponent;
