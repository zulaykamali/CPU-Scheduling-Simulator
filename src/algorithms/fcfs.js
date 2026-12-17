/**
 * FCFS (First Come First Served / FIFO) Scheduling Algorithm
 * Tanggung jawab: Menjalankan simulasi penjadwalan CPU berdasarkan urutan kedatangan (Arrival Time).
 * Non-preemptive, mendukung penanganan CPU IDLE, tie-breaker input order, serta metrik CT, TAT, WT, RT.
 */

function runFCFS(processes) {
  // Dapatkan modul kalkulasi metrik
  let calc = null;
  if (typeof window !== 'undefined' && window.MetricCalculations) {
    calc = window.MetricCalculations;
  } else if (typeof require !== 'undefined') {
    calc = require('../utils/calculations.js');
  } else {
    calc = {
      calculateTAT: (ct, at) => ct - at,
      calculateWT: (tat, bt) => tat - bt,
      calculateRT: (st, at) => st - at,
      calculateAverage: (vals) => vals.length ? parseFloat((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2)) : 0
    };
  }

  // 1. Clone data proses dan catat urutan input awal (originalIndex) untuk aturan tie-breaker
  const procs = processes.map((p, idx) => ({
    pid: String(p.pid).trim().toUpperCase(),
    arrivalTime: Number(p.arrivalTime),
    burstTime: Number(p.burstTime),
    priority: p.priority !== undefined && p.priority !== '' ? Number(p.priority) : null,
    originalIndex: idx
  }));

  // 2. Urutkan berdasarkan Arrival Time menaik.
  // Jika Arrival Time sama, gunakan urutan input awal sebagai tie-breaker (PRD 2.3)
  procs.sort((a, b) => {
    if (a.arrivalTime !== b.arrivalTime) {
      return a.arrivalTime - b.arrivalTime;
    }
    return a.originalIndex - b.originalIndex;
  });

  let currentTime = 0;
  const ganttChart = [];
  const processResults = [];
  const steps = [];

  // 3. Eksekusi Proses secara FCFS Non-Preemptive
  procs.forEach((p) => {
    // A. Kondisi CPU IDLE: jika waktu sekarang lebih kecil dari waktu kedatangan proses
    if (currentTime < p.arrivalTime) {
      const idleStart = currentTime;
      const idleEnd = p.arrivalTime;
      const idleDuration = idleEnd - idleStart;

      ganttChart.push({
        pid: 'IDLE',
        start: idleStart,
        end: idleEnd,
        duration: idleDuration,
        isIdle: true
      });

      steps.push({
        stepNumber: steps.length + 1,
        time: idleStart,
        type: 'IDLE',
        pid: 'IDLE',
        title: 'CPU IDLE (Menganggur)',
        description: `CPU menganggur dari t=${idleStart} hingga t=${idleEnd} karena belum ada proses yang tiba di Ready Queue. Proses ${p.pid} baru tiba pada t=${p.arrivalTime}.`,
        start: idleStart,
        end: idleEnd
      });

      currentTime = idleEnd;
    }

    // B. Alokasi CPU ke Proses
    const startTime = currentTime;
    const endTime = startTime + p.burstTime;
    const firstStartTime = startTime;
    const completionTime = endTime;
    const turnaroundTime = calc.calculateTAT(completionTime, p.arrivalTime);
    const waitingTime = calc.calculateWT(turnaroundTime, p.burstTime);
    const responseTime = calc.calculateRT(firstStartTime, p.arrivalTime);

    currentTime = endTime;

    // Catat ke Gantt Chart
    ganttChart.push({
      pid: p.pid,
      start: startTime,
      end: endTime,
      duration: p.burstTime,
      isIdle: false
    });

    // Catat hasil metrik proses
    processResults.push({
      pid: p.pid,
      arrivalTime: p.arrivalTime,
      burstTime: p.burstTime,
      priority: p.priority,
      firstStartTime,
      completionTime,
      turnaroundTime,
      waitingTime,
      responseTime,
      originalIndex: p.originalIndex
    });

    // Catat langkah pengambilan keputusan
    steps.push({
      stepNumber: steps.length + 1,
      time: startTime,
      type: 'EXECUTE',
      pid: p.pid,
      title: `Eksekusi Proses ${p.pid}`,
      description: `Proses ${p.pid} (AT=${p.arrivalTime}, BT=${p.burstTime}) mulai dieksekusi pada t=${startTime} dan selesai pada t=${endTime}.`,
      start: startTime,
      end: endTime,
      ct: completionTime,
      tat: turnaroundTime,
      wt: waitingTime,
      rt: responseTime
    });
  });

  // 4. Kembalikan urutan hasil tabel sesuai urutan input asli agar konsisten dibaca pengguna
  processResults.sort((a, b) => a.originalIndex - b.originalIndex);

  // 5. Hitung metrik rata-rata
  const averageWaitingTime = calc.calculateAverage(processResults.map(p => p.waitingTime));
  const averageTurnaroundTime = calc.calculateAverage(processResults.map(p => p.turnaroundTime));
  const averageResponseTime = calc.calculateAverage(processResults.map(p => p.responseTime));

  return {
    algorithm: 'fcfs',
    algorithmName: 'FCFS (FIFO)',
    ganttChart,
    processResults,
    averageWaitingTime,
    averageTurnaroundTime,
    averageResponseTime,
    steps,
    totalExecutionTime: currentTime
  };
}

// Ekspor untuk environment Node.js (testing) dan browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = runFCFS;
}
if (typeof window !== 'undefined') {
  window.runFCFS = runFCFS;
}
