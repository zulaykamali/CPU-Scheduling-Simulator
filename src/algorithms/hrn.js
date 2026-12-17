/**
 * Highest Response Ratio Next (HRN) Scheduling Algorithm
 * Tanggung jawab: Menjalankan simulasi penjadwalan CPU Non-Preemptive dengan memilih proses
 * yang memiliki Response Ratio (RR) tertinggi di antara seluruh proses yang telah tiba di Ready Queue.
 * Rumus Response Ratio: RR = (Waiting Time + Burst Time) / Burst Time = 1 + (Waiting Time / Burst Time)
 * Di mana Waiting Time dihitung dinamis pada saat keputusan: WT = currentTime - Arrival Time.
 * Aturan tie-breaker: Jika nilai RR sama, gunakan Arrival Time terkecil, kemudian urutan input.
 * Mendukung penanganan CPU IDLE, kalkulasi CT, TAT, WT, RT, dan rata-rata.
 */

function runHRN(processes) {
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

  // 1. Kloning proses, catat urutan input awal (originalIndex), dan status selesai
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
    // Ambil semua proses yang sudah tiba (AT <= currentTime) dan belum selesai
    const readyProcs = procs.filter(p => !p.isCompleted && p.arrivalTime <= currentTime);

    // A. Kasus CPU IDLE: Belum ada proses yang tiba di Ready Queue pada currentTime
    if (readyProcs.length === 0) {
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
        end: idleEnd,
        readyQueueRatios: []
      });

      currentTime = nextArrival;
      continue;
    }

    // B. Hitung ulang Response Ratio (RR) untuk setiap proses yang siap pada currentTime saat ini
    const candidateQueue = readyProcs.map(p => {
      const waitingTime = currentTime - p.arrivalTime;
      const responseRatio = (waitingTime + p.burstTime) / p.burstTime;
      return {
        ...p,
        currentWT: waitingTime,
        responseRatio: responseRatio
      };
    });

    // C. Urutkan berdasarkan:
    // 1. Response Ratio tertinggi (descending)
    // 2. Tie-Breaker 1: Arrival Time terkecil (ascending)
    // 3. Tie-Breaker 2: Urutan input awal (ascending)
    candidateQueue.sort((a, b) => {
      // Perbedaan floating point
      if (Math.abs(b.responseRatio - a.responseRatio) > 1e-9) {
        return b.responseRatio - a.responseRatio;
      }
      if (a.arrivalTime !== b.arrivalTime) {
        return a.arrivalTime - b.arrivalTime;
      }
      return a.originalIndex - b.originalIndex;
    });

    const selected = candidateQueue[0];
    const targetProcInOriginal = procs.find(p => p.originalIndex === selected.originalIndex);

    // D. Eksekusi proses terpilih hingga tuntas (Non-Preemptive)
    const startTime = currentTime;
    const endTime = startTime + selected.burstTime;
    const firstStartTime = startTime;
    const completionTime = endTime;
    const turnaroundTime = calc.calculateTAT(completionTime, selected.arrivalTime);
    const waitingTime = calc.calculateWT(turnaroundTime, selected.burstTime);
    const responseTime = calc.calculateRT(firstStartTime, selected.arrivalTime);

    currentTime = endTime;
    targetProcInOriginal.isCompleted = true;
    completedCount++;

    // Catat ke Gantt Chart
    ganttChart.push({
      pid: selected.pid,
      start: startTime,
      end: endTime,
      duration: selected.burstTime,
      isIdle: false
    });

    // Catat hasil metrik proses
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

    // Susun rincian Response Ratio seluruh kandidat untuk log langkah keputusan
    const ratioListDetails = candidateQueue.map(p => 
      `${p.pid}: (WT=${p.currentWT} + BT=${p.burstTime}) / ${p.burstTime} = RR ${p.responseRatio.toFixed(2)}`
    ).join(' | ');

    let reasonText = `Dipilih proses ${selected.pid} karena memiliki Response Ratio tertinggi (RR = ${selected.responseRatio.toFixed(2)}).`;
    if (candidateQueue.length > 1 && Math.abs(candidateQueue[1].responseRatio - selected.responseRatio) <= 1e-9) {
      reasonText += ` Karena ada nilai RR yang sama, tie-breaker menggunakan Arrival Time terawal / urutan input.`;
    }

    steps.push({
      stepNumber: steps.length + 1,
      time: startTime,
      type: 'EXECUTE',
      pid: selected.pid,
      title: `Eksekusi Proses ${selected.pid} (RR = ${selected.responseRatio.toFixed(2)})`,
      description: `Pada t=${startTime}, antrean siap memiliki nilai Response Ratio: [${ratioListDetails}]. ${reasonText} Proses dieksekusi tanpa interupsi hingga t=${endTime}.`,
      start: startTime,
      end: endTime,
      ct: completionTime,
      tat: turnaroundTime,
      wt: waitingTime,
      rt: responseTime,
      responseRatio: parseFloat(selected.responseRatio.toFixed(2))
    });
  }

  // 3. Kembalikan urutan hasil tabel sesuai urutan input asli
  processResults.sort((a, b) => a.originalIndex - b.originalIndex);

  // 4. Hitung nilai rata-rata
  const averageWaitingTime = calc.calculateAverage(processResults.map(p => p.waitingTime));
  const averageTurnaroundTime = calc.calculateAverage(processResults.map(p => p.turnaroundTime));
  const averageResponseTime = calc.calculateAverage(processResults.map(p => p.responseTime));

  return {
    algorithm: 'hrn',
    algorithmName: 'Highest Response Ratio Next (HRN)',
    ganttChart,
    processResults,
    averageWaitingTime,
    averageTurnaroundTime,
    averageResponseTime,
    steps,
    totalExecutionTime: currentTime
  };
}

// Ekspor untuk Node.js testing dan browser window
if (typeof module !== 'undefined' && module.exports) {
  module.exports = runHRN;
}
if (typeof window !== 'undefined') {
  window.runHRN = runHRN;
}
