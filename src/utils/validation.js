/**
 * CPU Scheduling Simulator - Input Validation Utility
 * Tanggung jawab: Memvalidasi integritas data proses, batasan nilai AT, BT, Priority, Time Quantum,
 * serta memastikan tidak ada PID kosong atau duplikat.
 */

const InputValidation = {
  /**
   * Memvalidasi seluruh kumpulan proses dan parameter algoritma
   * @param {Array} processes - Daftar objek proses [{ pid, arrivalTime, burstTime, priority }]
   * @param {string} algorithm - Algoritma aktif ('fcfs' | 'sjf' | 'priority' | 'round-robin' | 'hrn')
   * @param {number|string} timeQuantum - Nilai Time Quantum (khusus Round Robin)
   * @returns {{ isValid: boolean, errors: string[] }}
   */
  validateProcesses(processes, algorithm = 'fcfs', timeQuantum = 2) {
    const errors = [];

    // 1. Validasi Jumlah Proses
    if (!Array.isArray(processes) || processes.length === 0) {
      errors.push('Minimal harus ada 1 proses untuk menjalankan simulasi.');
      return { isValid: false, errors };
    }

    if (processes.length > 50) {
      errors.push('Jumlah proses maksimal yang direkomendasikan adalah 50 proses.');
    }

    // 2. Set untuk pengecekan duplikasi PID
    const pidSet = new Set();
    const duplicatePIDs = new Set();

    // 3. Validasi Setiap Baris Proses
    processes.forEach((proc, index) => {
      const rowNum = index + 1;
      const pid = String(proc.pid || '').trim();

      // Validasi PID
      if (!pid) {
        errors.push(`Baris #${rowNum}: Process ID (PID) tidak boleh kosong.`);
      } else {
        const lowerPID = pid.toLowerCase();
        if (pidSet.has(lowerPID)) {
          duplicatePIDs.add(pid);
        } else {
          pidSet.add(lowerPID);
        }
      }

      // Validasi Arrival Time (AT): bilangan bulat >= 0
      const at = Number(proc.arrivalTime);
      if (isNaN(at) || proc.arrivalTime === '' || proc.arrivalTime === null || proc.arrivalTime === undefined) {
        errors.push(`Baris #${rowNum} (${pid || 'Tanpa PID'}): Arrival Time harus diisi angka.`);
      } else if (!Number.isInteger(at)) {
        errors.push(`Baris #${rowNum} (${pid || 'Tanpa PID'}): Arrival Time harus berupa bilangan bulat.`);
      } else if (at < 0) {
        errors.push(`Baris #${rowNum} (${pid || 'Tanpa PID'}): Arrival Time tidak boleh bernilai negatif (>= 0).`);
      }

      // Validasi Burst Time (BT): bilangan bulat positif > 0
      const bt = Number(proc.burstTime);
      if (isNaN(bt) || proc.burstTime === '' || proc.burstTime === null || proc.burstTime === undefined) {
        errors.push(`Baris #${rowNum} (${pid || 'Tanpa PID'}): Burst Time harus diisi angka.`);
      } else if (!Number.isInteger(bt)) {
        errors.push(`Baris #${rowNum} (${pid || 'Tanpa PID'}): Burst Time harus berupa bilangan bulat.`);
      } else if (bt <= 0) {
        errors.push(`Baris #${rowNum} (${pid || 'Tanpa PID'}): Burst Time harus berupa bilangan positif (> 0).`);
      }

      // Validasi Priority (khusus Priority Scheduling)
      if (algorithm === 'priority') {
        const prio = Number(proc.priority);
        if (isNaN(prio) || proc.priority === '' || proc.priority === null || proc.priority === undefined) {
          errors.push(`Baris #${rowNum} (${pid || 'Tanpa PID'}): Priority harus diisi angka pada Priority Scheduling.`);
        } else if (!Number.isInteger(prio)) {
          errors.push(`Baris #${rowNum} (${pid || 'Tanpa PID'}): Priority harus berupa bilangan bulat.`);
        } else if (prio < 1) {
          errors.push(`Baris #${rowNum} (${pid || 'Tanpa PID'}): Priority minimal bernilai 1 (angka lebih kecil = prioritas lebih tinggi).`);
        }
      }
    });

    // Laporkan PID duplikat jika ada
    if (duplicatePIDs.size > 0) {
      const dupList = Array.from(duplicatePIDs).join(', ');
      errors.push(`Terdapat Process ID duplikat: ${dupList}. Setiap proses harus memiliki PID yang unik.`);
    }

    // 4. Validasi Time Quantum (khusus Round Robin)
    if (algorithm === 'round-robin') {
      const tq = Number(timeQuantum);
      if (isNaN(tq) || timeQuantum === '' || timeQuantum === null || timeQuantum === undefined) {
        errors.push('Time Quantum harus diisi angka untuk algoritma Round Robin.');
      } else if (!Number.isInteger(tq)) {
        errors.push('Time Quantum harus berupa bilangan bulat.');
      } else if (tq <= 0) {
        errors.push('Time Quantum harus berupa bilangan bulat positif (> 0).');
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
};

// Ekspor untuk environment Node.js (testing) dan browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = InputValidation;
}
if (typeof window !== 'undefined') {
  window.InputValidation = InputValidation;
}
