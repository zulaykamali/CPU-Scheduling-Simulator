/**
 * CPU Scheduling Simulator - Learning Progress Manager
 * Tanggung jawab: Menyimpan dan membaca progress belajar mahasiswa menggunakan LocalStorage
 * (modul yang telah diselesaikan, skor latihan terakhir, skor terbaik, dan persentase penyelesaian).
 */

const LearningProgress = {
  STORAGE_KEY: 'cpu_scheduling_learning_progress_v1',

  /**
   * Mengembalikan struktur data progress default
   */
  getDefaultState() {
    return {
      completedModules: [],
      quizStats: {},
      lastVisitedModule: null,
      updatedAt: null
    };
  },

  /**
   * Membaca progress belajar dari LocalStorage secara aman
   */
  getProgress() {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return this.getDefaultState();
      }
      const raw = window.localStorage.getItem(this.STORAGE_KEY);
      if (!raw) return this.getDefaultState();
      const parsed = JSON.parse(raw);
      return {
        completedModules: Array.isArray(parsed.completedModules) ? parsed.completedModules : [],
        quizStats: parsed.quizStats && typeof parsed.quizStats === 'object' ? parsed.quizStats : {},
        lastVisitedModule: parsed.lastVisitedModule || null,
        updatedAt: parsed.updatedAt || null
      };
    } catch (err) {
      console.warn('Gagal membaca progress belajar dari LocalStorage:', err);
      return this.getDefaultState();
    }
  },

  /**
   * Menyimpan objek progress ke LocalStorage
   */
  saveProgress(data) {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return false;
      const payload = {
        ...data,
        updatedAt: new Date().toISOString()
      };
      window.localStorage.setItem(this.STORAGE_KEY, JSON.stringify(payload));
      return true;
    } catch (err) {
      console.warn('Gagal menyimpan progress belajar ke LocalStorage:', err);
      return false;
    }
  },

  /**
   * Memeriksa apakah suatu modul sudah ditandai selesai
   * @param {string} moduleId
   * @returns {boolean}
   */
  isModuleCompleted(moduleId) {
    const progress = this.getProgress();
    return progress.completedModules.includes(moduleId);
  },

  /**
   * Menandai modul sebagai selesai (idempotent)
   * @param {string} moduleId
   */
  markModuleCompleted(moduleId) {
    if (!moduleId) return this.getProgress();
    const progress = this.getProgress();
    if (!progress.completedModules.includes(moduleId)) {
      progress.completedModules.push(moduleId);
    }
    progress.lastVisitedModule = moduleId;
    this.saveProgress(progress);
    return progress;
  },

  /**
   * Toggle status selesai untuk sebuah modul
   * @param {string} moduleId
   */
  toggleModuleCompleted(moduleId) {
    if (!moduleId) return this.getProgress();
    const progress = this.getProgress();
    const idx = progress.completedModules.indexOf(moduleId);
    if (idx === -1) {
      progress.completedModules.push(moduleId);
    } else {
      progress.completedModules.splice(idx, 1);
    }
    progress.lastVisitedModule = moduleId;
    this.saveProgress(progress);
    return progress;
  },

  /**
   * Mencatat modul terakhir yang dikunjungi
   * @param {string} moduleId
   */
  setLastVisitedModule(moduleId) {
    const progress = this.getProgress();
    progress.lastVisitedModule = moduleId;
    this.saveProgress(progress);
    return progress;
  },

  /**
   * Menyimpan skor hasil latihan soal per kategori
   * @param {string} category
   * @param {number} score - Skor dalam skala 0-100
   * @param {number} correctCount
   * @param {number} totalQuestions
   */
  saveQuizScore(category, score, correctCount, totalQuestions) {
    if (!category) return this.getProgress();
    const progress = this.getProgress();
    const prev = progress.quizStats[category] || { bestScore: 0, attempts: 0 };
    const cleanScore = Math.max(0, Math.min(100, Math.round(score)));

    progress.quizStats[category] = {
      lastScore: cleanScore,
      bestScore: Math.max(prev.bestScore || 0, cleanScore),
      correctCount,
      totalQuestions,
      attempts: (prev.attempts || 0) + 1,
      lastAttemptAt: new Date().toISOString()
    };

    this.saveProgress(progress);
    return progress;
  },

  /**
   * Menghitung ringkasan statistik progress belajar keseluruhan
   * @param {number} totalModules - Total seluruh modul materi (default 7)
   */
  getOverallStats(totalModules = 7) {
    const progress = this.getProgress();
    const completedCount = progress.completedModules.length;
    const percentage = totalModules > 0 ? Math.round((completedCount / totalModules) * 100) : 0;

    const quizEntries = Object.values(progress.quizStats || {});
    const quizzesCompleted = quizEntries.length;
    const bestQuizScore = quizEntries.length > 0
      ? Math.max(...quizEntries.map(q => q.bestScore || 0))
      : 0;
    const lastQuizScore = quizEntries.length > 0
      ? quizEntries[quizEntries.length - 1].lastScore
      : null;

    return {
      completedCount,
      totalModules,
      percentage,
      quizzesCompleted,
      bestQuizScore,
      lastQuizScore,
      lastVisitedModule: progress.lastVisitedModule
    };
  },

  /**
   * Menghapus seluruh riwayat progress belajar
   */
  resetProgress() {
    const empty = this.getDefaultState();
    this.saveProgress(empty);
    return empty;
  }
};

// Ekspor untuk Node.js testing dan browser window
if (typeof module !== 'undefined' && module.exports) {
  module.exports = LearningProgress;
}
if (typeof window !== 'undefined') {
  window.LearningProgress = LearningProgress;
}
