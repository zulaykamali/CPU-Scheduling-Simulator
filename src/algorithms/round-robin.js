/**
 * Round Robin (Preemptive) Scheduling Algorithm
 * Tanggung jawab: Menjalankan simulasi penjadwalan CPU menggunakan jatah kuantum waktu (Time Quantum).
 * Setiap proses dieksekusi maksimal selama Time Quantum. Jika belum selesai, proses kembali ke ekor Ready Queue.
 * Proses baru yang tiba selama eksekusi (termasuk pada akhir time slice) dimasukkan ke Ready Queue
 * SEBELUM proses yang ter-preempt dikembalikan ke antrean.
 * Setiap time slice ditampilkan secara terpisah dalam Gantt Chart.
 * Menghitung CT, TAT, WT, RT (First Start Time - AT), dan rata-rata.
 */

function runRoundRobin(processes, timeQuantum = 2) {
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

  const tq = Math.max(1, parseInt(timeQuantum, 10) || 2);

  // 1. Kloning data proses dan inisialisasi state pelacakan
  const procs = processes.map((p, idx) => ({
    pid: String(p.pid).trim().toUpperCase(),
    arrivalTime: Number(p.arrivalTime),
    burstTime: Number(p.burstTime),
    remainingTime: Number(p.burstTime),
    priority: p.priority !== undefined && p.priority !== '' ? Number(p.priority) : null,
    originalIndex: idx,
    firstStartTime: null,
    completionTime: null,
    inQueue: false,
    isCompleted: false
  }));

  const n = procs.length;
  let completedCount = 0;
  let currentTime = 0;
  const readyQueue = [];
  const ganttChart = [];
  const steps = [];

  // 2. Cek apakah ada proses yang tiba pada waktu awal t=0
  const initialArrivals = procs.filter(p => p.arrivalTime <= currentTime && !p.inQueue && !p.isCompleted);
  initialArrivals.sort((a, b) => a.arrivalTime - b.arrivalTime || a.originalIndex - b.originalIndex);
  initialArrivals.forEach(p => {
    readyQueue.push(p);
    p.inQueue = true;
  });

  // 3. Loop simulasi Round Robin
  while (completedCount < n) {
    // A. Kasus CPU IDLE: Ready Queue kosong tetapi masih ada proses yang belum selesai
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
        description: `CPU menganggur dari t=${idleStart} hingga t=${idleEnd} karena antrean siap kosong. Proses berikutnya baru tiba pada t=${nextArrival}.`,
        start: idleStart,
        end: idleEnd,
        readyQueueState: 'Kosong'
      });

      currentTime = nextArrival;

      // Masukkan semua proses yang tiba pada waktu nextArrival
      const newArrivals = procs.filter(p => p.arrivalTime <= currentTime && !p.inQueue && !p.isCompleted);
      newArrivals.sort((a, b) => a.arrivalTime - b.arrivalTime || a.originalIndex - b.originalIndex);
      newArrivals.forEach(p => {
        readyQueue.push(p);
        p.inQueue = true;
      });

      continue;
    }

    // B. Ambil proses dari depan antrean (FIFO Queue)
    const currentProc = readyQueue.shift();

    // Catat waktu pertama kali proses dieksekusi (untuk Response Time)
    if (currentProc.firstStartTime === null) {
      currentProc.firstStartTime = currentTime;
    }

    // Hitung jatah waktu eksekusi: minimal antara Time Quantum dan sisa Burst Time
    const executeTime = Math.min(tq, currentProc.remainingTime);
    const sliceStart = currentTime;
    const sliceEnd = sliceStart + executeTime;

    // Catat potongan waktu (time slice) terpisah ke Gantt Chart
    ganttChart.push({
      pid: currentProc.pid,
      start: sliceStart,
      end: sliceEnd,
      duration: executeTime,
      isIdle: false
    });

    // Perbarui sisa burst time dan waktu simulasi
    currentProc.remainingTime -= executeTime;
    currentTime = sliceEnd;

    // C. ATURAN KRUSIAL (Rule 4 & 5):
    // Masukkan proses baru yang datang selama rentang waktu eksekusi (sampai tepat pada sliceEnd)
    // ke dalam Ready Queue SEBELUM proses yang ter-preempt dimasukkan kembali!
    const arrivalsDuringSlice = procs.filter(p => p.arrivalTime <= currentTime && !p.inQueue && !p.isCompleted && p !== currentProc);
    arrivalsDuringSlice.sort((a, b) => a.arrivalTime - b.arrivalTime || a.originalIndex - b.originalIndex);
    arrivalsDuringSlice.forEach(p => {
      readyQueue.push(p);
      p.inQueue = true;
    });

    // D. Evaluasi status proses saat ini
    let actionDesc = '';
    if (currentProc.remainingTime === 0) {
      // Proses Selesai
      currentProc.isCompleted = true;
      currentProc.completionTime = currentTime;
      currentProc.inQueue = false;
      completedCount++;
      actionDesc = `Proses ${currentProc.pid} selesai tuntas pada t=${sliceEnd}.`;
    } else {
      // Proses Ter-preempt: Kembalikan ke ekor Ready Queue
      readyQueue.push(currentProc);
      actionDesc = `Proses ${currentProc.pid} memiliki sisa BT=${currentProc.remainingTime}, dikembalikan ke ekor Ready Queue.`;
    }

    // Susun status Ready Queue untuk log langkah
    const queueStr = readyQueue.length > 0 
      ? readyQueue.map(p => `${p.pid}(sisa ${p.remainingTime})`).join(' -> ') 
      : 'Kosong';

    steps.push({
      stepNumber: steps.length + 1,
      time: sliceStart,
      type: 'EXECUTE',
      pid: currentProc.pid,
      title: `Time Slice: Proses ${currentProc.pid} (t=${sliceStart} - ${sliceEnd})`,
      description: `Proses ${currentProc.pid} dieksekusi selama ${executeTime} unit waktu (Time Quantum q=${tq}). ${actionDesc} Antrean siap berikutnya: [${queueStr}].`,
      start: sliceStart,
      end: sliceEnd,
      readyQueueState: queueStr
    });
  }

  // 4. Hitung metrik final setiap proses
  const processResults = procs.map(p => {
    const completionTime = p.completionTime;
    const turnaroundTime = calc.calculateTAT(completionTime, p.arrivalTime);
    const waitingTime = calc.calculateWT(turnaroundTime, p.burstTime);
    const responseTime = calc.calculateRT(p.firstStartTime, p.arrivalTime);

    return {
      pid: p.pid,
      arrivalTime: p.arrivalTime,
      burstTime: p.burstTime,
      priority: p.priority,
      firstStartTime: p.firstStartTime,
      completionTime,
      turnaroundTime,
      waitingTime,
      responseTime,
      originalIndex: p.originalIndex
    };
  });

  // Kembalikan urutan hasil tabel sesuai urutan input asli
  processResults.sort((a, b) => a.originalIndex - b.originalIndex);

  // 5. Hitung metrik rata-rata
  const averageWaitingTime = calc.calculateAverage(processResults.map(p => p.waitingTime));
  const averageTurnaroundTime = calc.calculateAverage(processResults.map(p => p.turnaroundTime));
  const averageResponseTime = calc.calculateAverage(processResults.map(p => p.responseTime));

  return {
    algorithm: 'round-robin',
    algorithmName: `Round Robin (Time Quantum = ${tq})`,
    timeQuantum: tq,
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
  module.exports = runRoundRobin;
}
if (typeof window !== 'undefined') {
  window.runRoundRobin = runRoundRobin;
}
