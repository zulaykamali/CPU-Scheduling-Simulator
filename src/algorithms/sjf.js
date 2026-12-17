/**
 * SJF (Shortest Job First - Non-Preemptive) Scheduling Algorithm
 * Tanggung jawab: Menjalankan simulasi penjadwalan CPU dengan memilih proses yang memiliki Burst Time terkecil
 * di antara proses yang sudah tiba di Ready Queue. Sekali proses berjalan, dieksekusi hingga tuntas.
 * Menerapkan aturan tie-breaker: Arrival Time terkecil, kemudian urutan input.
 * Mendukung penanganan CPU IDLE, kalkulasi CT, TAT, WT, RT, dan rata-rata.
 */

function runSJF(processes) {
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

  // 1. Kloning proses, sertakan originalIndex dan status selesai
  const procs = processes.map((p, idx) => ({
    pid: String(p.pid).trim().toUpperCase(),
    arrivalTime: Number(p.arrivalTime),
    burstTime: Number(p.burstTime),
    priority: p.priority !== undefined && p.priority !== '' ? Number(p.priority) : null,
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
    // Cari semua proses yang sudah tiba (AT <= currentTime) dan belum selesai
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
    // 1. Burst Time terkecil (Shortest Job First)
    // 2. Tie-Breaker 1: Arrival Time terkecil
    // 3. Tie-Breaker 2: Urutan input awal (originalIndex)
    readyQueue.sort((a, b) => {
      if (a.burstTime !== b.burstTime) {
        return a.burstTime - b.burstTime;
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
    const queueListStr = readyQueue.map(p => `${p.pid}(BT=${p.burstTime}, AT=${p.arrivalTime})`).join(', ');
    let reasonText = `Dipilih proses ${selected.pid} karena memiliki Burst Time terkecil (${selected.burstTime}) di antara antrean siap [${queueListStr}].`;
    if (readyQueue.length > 1 && readyQueue[1].burstTime === selected.burstTime) {
      reasonText += ` Karena ada nilai BT yang sama, prioritas diberikan kepada Arrival Time terawal / urutan input.`;
    }

    steps.push({
      stepNumber: steps.length + 1,
      time: startTime,
      type: 'EXECUTE',
      pid: selected.pid,
      title: `Eksekusi Proses ${selected.pid}`,
      description: `Pada t=${startTime}, antrean siap: [${queueListStr}]. ${reasonText} Proses berjalan tanpa interupsi hingga t=${endTime}.`,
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
    algorithm: 'sjf',
    algorithmName: 'SJF Non-Preemptive',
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
  module.exports = runSJF;
}
if (typeof window !== 'undefined') {
  window.runSJF = runSJF;
}
