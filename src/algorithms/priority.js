/**
 * Priority Scheduling (Non-Preemptive) Algorithm
 * Tanggung jawab: Menjalankan simulasi penjadwalan CPU berdasarkan tingkat prioritas proses.
 * Angka prioritas lebih kecil mengindikasikan tingkat kepentingan yang lebih tinggi (misal: 1 > 2 > 3).
 * Hanya proses yang sudah tiba di Ready Queue yang dapat dipilih.
 * Proses dieksekusi secara Non-Preemptive hingga selesai.
 * Aturan tie-breaker: Arrival Time terkecil, kemudian urutan input awal.
 * Mendukung penanganan CPU IDLE, kalkulasi CT, TAT, WT, RT, dan rata-rata.
 */

function runPriority(processes) {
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

  // 1. Kloning proses, catat urutan input awal (originalIndex), dan inisialisasi status selesai
  const procs = processes.map((p, idx) => ({
    pid: String(p.pid).trim().toUpperCase(),
    arrivalTime: Number(p.arrivalTime),
    burstTime: Number(p.burstTime),
    // Default priority = 1 jika tidak diisi
    priority: p.priority !== undefined && p.priority !== '' ? Number(p.priority) : 1,
    originalIndex: idx,
    isCompleted: false
  }));

  const n = procs.length;
  let completedCount = 0;
  let currentTime = 0;
  const ganttChart = [];
  const processResults = [];
  const steps = [];

  // 2. Loop simulasi hingga seluruh proses selesai dieksekusi
  while (completedCount < n) {
    // Cari proses yang sudah tiba (AT <= currentTime) dan belum selesai
    const readyQueue = procs.filter(p => !p.isCompleted && p.arrivalTime <= currentTime);

    // A. Kasus CPU IDLE: Belum ada proses yang tiba di Ready Queue pada currentTime
    if (readyQueue.length === 0) {
      const uncompleted = procs.filter(p => !p.isCompleted);
      const nextArrival = Math.min(...uncompleted.map(p => p.arrivalTime));
      const idleStart = currentTime;
      const idleEnd = nextArrival;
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
        description: `CPU menganggur dari t=${idleStart} hingga t=${idleEnd} karena antrean siap (Ready Queue) kosong. Proses berikutnya baru tiba pada t=${nextArrival}.`,
        start: idleStart,
        end: idleEnd
      });

      currentTime = nextArrival;
      continue;
    }

    // B. Urutkan Ready Queue berdasarkan:
    // 1. Priority terkecil (nilai angka lebih kecil = prioritas lebih tinggi)
    // 2. Tie-Breaker 1: Arrival Time terkecil
    // 3. Tie-Breaker 2: Urutan input awal (originalIndex)
    readyQueue.sort((a, b) => {
      if (a.priority !== b.priority) {
        return a.priority - b.priority;
      }
      if (a.arrivalTime !== b.arrivalTime) {
        return a.arrivalTime - b.arrivalTime;
      }
      return a.originalIndex - b.originalIndex;
    });

    const selected = readyQueue[0];

    // C. Eksekusi proses terpilih hingga selesai (Non-Preemptive)
    const startTime = currentTime;
    const endTime = startTime + selected.burstTime;
    const firstStartTime = startTime;
    const completionTime = endTime;
    const turnaroundTime = calc.calculateTAT(completionTime, selected.arrivalTime);
    const waitingTime = calc.calculateWT(turnaroundTime, selected.burstTime);
    const responseTime = calc.calculateRT(firstStartTime, selected.arrivalTime);

    currentTime = endTime;
    selected.isCompleted = true;
    completedCount++;

    // Catat ke Gantt Chart
    ganttChart.push({
      pid: selected.pid,
      start: startTime,
      end: endTime,
      duration: selected.burstTime,
      isIdle: false
    });

    // Catat hasil perhitungan metrik proses
    processResults.push({
      pid: selected.pid,
      arrivalTime: selected.arrivalTime,
      burstTime: selected.burstTime,
      priority: selected.priority,
      firstStartTime,
      completionTime,
      turnaroundTime,
      waitingTime,
      responseTime,
      originalIndex: selected.originalIndex
    });

    // Susun deskripsi log langkah-langkah
    const queueListStr = readyQueue.map(p => `${p.pid}(Priority=${p.priority}, AT=${p.arrivalTime})`).join(', ');
    let reasonText = `Dipilih proses ${selected.pid} karena memiliki tingkat prioritas tertinggi (Priority=${selected.priority}) di antara antrean siap [${queueListStr}].`;
    if (readyQueue.length > 1 && readyQueue[1].priority === selected.priority) {
      reasonText += ` Karena ada nilai Priority yang sama, prioritas diberikan kepada Arrival Time terawal / urutan input.`;
    }

    steps.push({
      stepNumber: steps.length + 1,
      time: startTime,
      type: 'EXECUTE',
      pid: selected.pid,
      title: `Eksekusi Proses ${selected.pid} (Priority ${selected.priority})`,
      description: `Pada t=${startTime}, antrean siap: [${queueListStr}]. ${reasonText} Proses dieksekusi tanpa interupsi hingga t=${endTime}.`,
      start: startTime,
      end: endTime,
      ct: completionTime,
      tat: turnaroundTime,
      wt: waitingTime,
      rt: responseTime
    });
  }

  // 3. Kembalikan urutan hasil tabel sesuai urutan input asli
  processResults.sort((a, b) => a.originalIndex - b.originalIndex);

  // 4. Hitung nilai rata-rata
  const averageWaitingTime = calc.calculateAverage(processResults.map(p => p.waitingTime));
  const averageTurnaroundTime = calc.calculateAverage(processResults.map(p => p.turnaroundTime));
  const averageResponseTime = calc.calculateAverage(processResults.map(p => p.responseTime));

  return {
    algorithm: 'priority',
    algorithmName: 'Priority Scheduling Non-Preemptive',
    ganttChart,
    processResults,
    averageWaitingTime,
    averageTurnaroundTime,
    averageResponseTime,
    steps,
    totalExecutionTime: currentTime
  };
}

// Ekspor untuk Node.js testing dan browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = runPriority;
}
if (typeof window !== 'undefined') {
  window.runPriority = runPriority;
}
