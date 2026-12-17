/**
 * Timeline Snapshot Builder
 * Mengubah hasil simulasi algoritma menjadi deretan snapshot kronologis deterministik
 * untuk kebutuhan Step-by-Step Playback dan Live Ready Queue visualization.
 */

export function buildTimelineSnapshots(processes = [], result = null) {
  if (!result || !Array.isArray(result.ganttChart) || result.ganttChart.length === 0) {
    return [];
  }

  const procs = processes.map((p, idx) => ({
    pid: String(p.pid).trim().toUpperCase(),
    arrivalTime: Number(p.arrivalTime),
    burstTime: Number(p.burstTime),
    priority: p.priority !== undefined && p.priority !== '' ? Number(p.priority) : null,
    originalIndex: idx
  }));

  const remaining = new Map(procs.map(p => [p.pid, p.burstTime]));
  const completed = new Set();
  const snapshots = [];

  const getProcInfo = (pid) => procs.find(p => p.pid === pid);

  const makeRemainingObj = () => {
    const obj = {};
    procs.forEach(p => {
      obj[p.pid] = remaining.get(p.pid) ?? 0;
    });
    return obj;
  };

  const sortReadyList = (list, atTime) => {
    const algo = result.algorithm;
    return [...list].sort((a, b) => {
      if (algo === 'sjf' || algo === 'srtf') {
        const ra = remaining.get(a.pid) ?? a.burstTime;
        const rb = remaining.get(b.pid) ?? b.burstTime;
        if (ra !== rb) return ra - rb;
      } else if (algo === 'priority' || algo === 'priority-preemptive') {
        const pa = a.priority ?? 1;
        const pb = b.priority ?? 1;
        if (pa !== pb) return result.priorityOrder === 'desc' ? pb - pa : pa - pb;
      } else if (algo === 'hrn') {
        const rra = ((atTime - a.arrivalTime) + a.burstTime) / a.burstTime;
        const rrb = ((atTime - b.arrivalTime) + b.burstTime) / b.burstTime;
        if (Math.abs(rrb - rra) > 1e-9) return rrb - rra;
      }
      if (a.arrivalTime !== b.arrivalTime) return a.arrivalTime - b.arrivalTime;
      return a.originalIndex - b.originalIndex;
    });
  };

  const buildQueueSnapshot = (atTime, excludePid, stepHint) => {
    if (stepHint && Array.isArray(stepHint.readyQueuePids)) {
      return stepHint.readyQueuePids
        .map(pid => getProcInfo(pid))
        .filter(Boolean)
        .map(p => ({
          pid: p.pid,
          arrivalTime: p.arrivalTime,
          burstTime: p.burstTime,
          remainingTime: remaining.get(p.pid) ?? p.burstTime,
          priority: p.priority
        }));
    }

    const ready = procs.filter(p => !completed.has(p.pid) && p.pid !== excludePid && p.arrivalTime <= atTime);
    return sortReadyList(ready, atTime).map(p => ({
      pid: p.pid,
      arrivalTime: p.arrivalTime,
      burstTime: p.burstTime,
      remainingTime: remaining.get(p.pid) ?? p.burstTime,
      priority: p.priority
    }));
  };

  const makeUpcoming = (atTime, excludePid = null) => {
    return procs
      .filter(p => !completed.has(p.pid) && p.pid !== excludePid && p.arrivalTime > atTime)
      .sort((a, b) => a.arrivalTime - b.arrivalTime || a.originalIndex - b.originalIndex)
      .map(p => ({
        pid: p.pid,
        arrivalTime: p.arrivalTime,
        burstTime: p.burstTime,
        priority: p.priority
      }));
  };

  // Snapshot 0: Kondisi Awal
  const initialReady = sortReadyList(
    procs.filter(p => p.arrivalTime <= 0),
    0
  ).map(p => ({
    pid: p.pid,
    arrivalTime: p.arrivalTime,
    burstTime: p.burstTime,
    remainingTime: p.burstTime,
    priority: p.priority
  }));

  snapshots.push({
    index: 0,
    time: 0,
    status: 'initial',
    activePid: null,
    activeDuration: 0,
    segmentIndex: -1,
    upcomingProcesses: makeUpcoming(0),
    readyQueue: initialReady,
    remainingTimes: makeRemainingObj(),
    completedPids: [],
    ganttSegments: [],
    title: 'Kondisi Awal (t = 0)',
    description: initialReady.length > 0
      ? `Pada t=0, proses yang sudah tiba di Ready Queue: ${initialReady.map(p => p.pid).join(', ')}. Tekan Play atau Langkah Berikutnya untuk memulai.`
      : 'Pada t=0, belum ada proses yang tiba di Ready Queue. Tekan Play atau Langkah Berikutnya untuk melihat transisi waktu.'
  });

  // Snapshot per segmen Gantt Chart
  const steps = Array.isArray(result.steps) ? result.steps : [];
  const ganttSoFar = [];

  result.ganttChart.forEach((seg, segIdx) => {
    const matchedStep =
      steps.find(s => s.start === seg.start && s.end === seg.end && s.pid === seg.pid) ||
      steps.filter(s => s.pid === seg.pid && s.start >= seg.start && s.end <= seg.end).pop() ||
      null;

    ganttSoFar.push({ ...seg });

    if (seg.isIdle || seg.pid === 'IDLE') {
      snapshots.push({
        index: snapshots.length,
        time: seg.start,
        endTime: seg.end,
        status: 'idle',
        activePid: null,
        activeDuration: seg.duration,
        segmentIndex: segIdx,
        upcomingProcesses: makeUpcoming(seg.start),
        readyQueue: [],
        remainingTimes: makeRemainingObj(),
        completedPids: Array.from(completed),
        ganttSegments: ganttSoFar.map(g => ({ ...g })),
        title: matchedStep?.title || `CPU IDLE (t=${seg.start}–${seg.end})`,
        description: matchedStep?.description || `CPU menganggur dari t=${seg.start} hingga t=${seg.end} karena belum ada proses yang siap.`
      });
      return;
    }

    const readyQueue = buildQueueSnapshot(seg.start, seg.pid, matchedStep);
    const remBefore = remaining.get(seg.pid) ?? seg.duration;

    snapshots.push({
      index: snapshots.length,
      time: seg.start,
      endTime: seg.end,
      status: 'running',
      activePid: seg.pid,
      activeDuration: seg.duration,
      activeRemainingBefore: remBefore,
      activeRemainingAfter: Math.max(0, remBefore - seg.duration),
      segmentIndex: segIdx,
      upcomingProcesses: makeUpcoming(seg.start, seg.pid),
      readyQueue,
      remainingTimes: makeRemainingObj(),
      completedPids: Array.from(completed),
      ganttSegments: ganttSoFar.map(g => ({ ...g })),
      title: matchedStep?.title || `Eksekusi ${seg.pid} (t=${seg.start}–${seg.end})`,
      description: matchedStep?.description || `Proses ${seg.pid} dieksekusi selama ${seg.duration} unit waktu dari t=${seg.start} hingga t=${seg.end}.`
    });

    // Terapkan pengurangan burst setelah segmen dieksekusi
    const nextRem = Math.max(0, remBefore - seg.duration);
    remaining.set(seg.pid, nextRem);
    if (nextRem === 0) {
      completed.add(seg.pid);
    }
  });

  // Snapshot akhir: Simulasi Selesai
  snapshots.push({
    index: snapshots.length,
    time: result.totalExecutionTime,
    endTime: result.totalExecutionTime,
    status: 'completed',
    activePid: null,
    activeDuration: 0,
    segmentIndex: -1,
    upcomingProcesses: [],
    readyQueue: [],
    remainingTimes: makeRemainingObj(),
    completedPids: procs.map(p => p.pid),
    ganttSegments: result.ganttChart.map(g => ({ ...g })),
    title: `Simulasi Selesai (t = ${result.totalExecutionTime})`,
    description: `Seluruh ${procs.length} proses selesai dieksekusi. Avg WT = ${result.averageWaitingTime}u, Avg TAT = ${result.averageTurnaroundTime}u, Avg RT = ${result.averageResponseTime}u.`
  });

  return snapshots;
}

export default buildTimelineSnapshots;
