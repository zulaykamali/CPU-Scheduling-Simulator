/**
 * Shared Preemptive Event-Driven Scheduling Engine
 * Digunakan bersama oleh SJF Preemptive (SRTF) dan Priority Scheduling Preemptive
 * untuk menghindari duplikasi logika event-loop, preemption, dan kalkulasi metrik.
 */

import { MetricCalculations as calc } from '../utils/calculations.js';

/**
 * Menjalankan simulasi penjadwalan CPU Preemptive berbasis event kedatangan & penyelesaian.
 * @param {Array} processes - Daftar proses input
 * @param {Object} config
 * @param {string} config.algorithm - Key algoritma ('srtf' | 'priority-preemptive')
 * @param {string} config.algorithmName - Nama tampilan algoritma
 * @param {Function} config.getScore - Fungsi skor (semakin kecil semakin diprioritaskan)
 * @param {Function} config.formatCandidate - Formatter deskripsi kandidat di Ready Queue
 * @param {string} config.criterionLabel - Nama kriteria yang ditampilkan pada alasan pemilihan
 * @returns {Object} Hasil simulasi terstandar
 */
export function runPreemptiveScheduler(processes, config) {
  const {
    algorithm,
    algorithmName,
    getScore,
    formatCandidate,
    criterionLabel
  } = config;

  const procs = processes.map((p, idx) => ({
    pid: String(p.pid).trim().toUpperCase(),
    arrivalTime: Number(p.arrivalTime),
    burstTime: Number(p.burstTime),
    remainingTime: Number(p.burstTime),
    priority: p.priority !== undefined && p.priority !== '' ? Number(p.priority) : 1,
    originalIndex: idx,
    firstStartTime: null,
    completionTime: null,
    isCompleted: false
  }));

  const sortCandidates = (list) => {
    return [...list].sort((a, b) => {
      const scoreDiff = getScore(a) - getScore(b);
      if (scoreDiff !== 0) return scoreDiff;
      if (a.arrivalTime !== b.arrivalTime) return a.arrivalTime - b.arrivalTime;
      return a.originalIndex - b.originalIndex;
    });
  };

  const n = procs.length;
  let completedCount = 0;
  let currentTime = 0;
  let currentProc = null;
  let segmentStart = 0;

  const ganttChart = [];
  const steps = [];

  const flushSegment = (proc, start, end, extra = {}) => {
    if (!proc || end <= start) return;
    const duration = end - start;
    const prev = ganttChart[ganttChart.length - 1];
    if (prev && !prev.isIdle && prev.pid === proc.pid && prev.end === start) {
      prev.end = end;
      prev.duration += duration;
    } else {
      ganttChart.push({
        pid: proc.pid,
        start,
        end,
        duration,
        isIdle: false
      });
    }

    const readyAfter = sortCandidates(
      procs.filter(p => !p.isCompleted && p !== proc && p.arrivalTime <= end)
    );

    steps.push({
      stepNumber: steps.length + 1,
      time: start,
      type: extra.isPreempted ? 'PREEMPT' : 'EXECUTE',
      pid: proc.pid,
      title: extra.title,
      description: extra.description,
      start,
      end,
      readyQueuePids: readyAfter.map(p => p.pid),
      ...(extra.metrics || {})
    });
  };

  while (completedCount < n) {
    // 1. Jika tidak ada proses aktif di CPU, pilih dari Ready Queue atau lompat IDLE
    if (!currentProc) {
      const ready = procs.filter(p => !p.isCompleted && p.arrivalTime <= currentTime);

      if (ready.length === 0) {
        const uncompleted = procs.filter(p => !p.isCompleted);
        const nextArrival = Math.min(...uncompleted.map(p => p.arrivalTime));
        const idleStart = currentTime;
        const idleEnd = nextArrival;

        ganttChart.push({
          pid: 'IDLE',
          start: idleStart,
          end: idleEnd,
          duration: idleEnd - idleStart,
          isIdle: true
        });

        steps.push({
          stepNumber: steps.length + 1,
          time: idleStart,
          type: 'IDLE',
          pid: 'IDLE',
          title: 'CPU IDLE (Menganggur)',
          description: `CPU menganggur dari t=${idleStart} hingga t=${idleEnd} karena Ready Queue kosong. Proses berikutnya baru tiba pada t=${nextArrival}.`,
          start: idleStart,
          end: idleEnd,
          readyQueuePids: []
        });

        currentTime = nextArrival;
        continue;
      }

      const sorted = sortCandidates(ready);
      currentProc = sorted[0];
      segmentStart = currentTime;
      if (currentProc.firstStartTime === null) {
        currentProc.firstStartTime = currentTime;
      }
    }

    // 2. Tentukan event berikutnya: kedatangan proses baru berikutnya atau selesainya currentProc
    const futureArrivals = procs
      .filter(p => !p.isCompleted && p.arrivalTime > currentTime)
      .map(p => p.arrivalTime);
    const nextArrivalTime = futureArrivals.length > 0 ? Math.min(...futureArrivals) : Infinity;
    const finishTime = currentTime + currentProc.remainingTime;
    const nextEventTime = Math.min(finishTime, nextArrivalTime);

    const delta = nextEventTime - currentTime;
    currentProc.remainingTime -= delta;
    currentTime = nextEventTime;

    // 3. Kasus A: Proses saat ini selesai tuntas
    if (currentProc.remainingTime === 0) {
      currentProc.isCompleted = true;
      currentProc.completionTime = currentTime;
      completedCount++;

      const turnaroundTime = calc.calculateTAT(currentProc.completionTime, currentProc.arrivalTime);
      const waitingTime = calc.calculateWT(turnaroundTime, currentProc.burstTime);
      const responseTime = calc.calculateRT(currentProc.firstStartTime, currentProc.arrivalTime);

      flushSegment(currentProc, segmentStart, currentTime, {
        isPreempted: false,
        title: `Eksekusi ${currentProc.pid} Selesai (t=${segmentStart}–${currentTime})`,
        description: `Proses ${currentProc.pid} berjalan pada t=${segmentStart} hingga t=${currentTime} dan selesai tuntas (${criterionLabel}).`,
        metrics: {
          ct: currentProc.completionTime,
          tat: turnaroundTime,
          wt: waitingTime,
          rt: responseTime
        }
      });

      currentProc = null;
      continue;
    }

    // 4. Kasus B: Ada kedatangan proses baru pada currentTime — cek apakah terjadi preemption
    const readyNow = sortCandidates(
      procs.filter(p => !p.isCompleted && p !== currentProc && p.arrivalTime <= currentTime)
    );

    if (readyNow.length > 0) {
      const bestChallenger = readyNow[0];
      // Preempt hanya jika penantang memiliki skor STRICTLY lebih kecil
      if (getScore(bestChallenger) < getScore(currentProc)) {
        const queueSummary = [currentProc, ...readyNow].map(formatCandidate).join(', ');
        flushSegment(currentProc, segmentStart, currentTime, {
          isPreempted: true,
          title: `Preemption: ${bestChallenger.pid} menyela ${currentProc.pid} (t=${currentTime})`,
          description: `Pada t=${currentTime}, ${bestChallenger.pid} (${formatCandidate(bestChallenger)}) memiliki ${criterionLabel} lebih unggul daripada ${currentProc.pid} (${formatCandidate(currentProc)}). Antrean siap: [${queueSummary}]. ${currentProc.pid} dijeda dengan sisa BT=${currentProc.remainingTime}.`
        });

        currentProc = bestChallenger;
        segmentStart = currentTime;
        if (currentProc.firstStartTime === null) {
          currentProc.firstStartTime = currentTime;
        }
      }
    }
  }

  // 5. Susun hasil akhir per proses sesuai urutan input asli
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

  processResults.sort((a, b) => a.originalIndex - b.originalIndex);

  const averageWaitingTime = calc.calculateAverage(processResults.map(p => p.waitingTime));
  const averageTurnaroundTime = calc.calculateAverage(processResults.map(p => p.turnaroundTime));
  const averageResponseTime = calc.calculateAverage(processResults.map(p => p.responseTime));
  const systemMetrics = calc.calculateSystemMetrics(ganttChart, processResults.length, currentTime);

  return {
    algorithm,
    algorithmName,
    ganttChart,
    processResults,
    averageWaitingTime,
    averageTurnaroundTime,
    averageResponseTime,
    systemMetrics,
    steps,
    totalExecutionTime: currentTime
  };
}

export default runPreemptiveScheduler;
