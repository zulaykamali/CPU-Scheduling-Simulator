/**
 * Timeline Snapshot Builder (Theory-Accurate Tick-by-Tick Engine)
 * Mengubah hasil simulasi menjadi deretan snapshot kronologis unit-per-unit (t = 0, 1, ..., T)
 * yang melacak secara akurat:
 * - Pergeseran 4-State Lifecycle (New/Belum Tiba -> Ready Queue -> Running CPU -> Terminated/Selesai)
 * - Akumulasi Waiting Time (WT berjalan) tiap proses di Ready Queue
 * - Pergerakan antrean FIFO pada Round Robin (proses baru masuk sebelum proses preempted kembali)
 * - Re-evaluasi Response Ratio (RR) dinamis pada HRN dan preemption check pada SRTF / Priority (P)
 * - Gantt Chart progresif yang tumbuh proporsional terhadap waktu berjalan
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

  const algo = result.algorithm || 'fcfs';
  const totalTime = Number(result.totalExecutionTime) || result.ganttChart.reduce((acc, g) => acc + (Number(g.duration) || (g.end - g.start)), 0);
  const tq = Number(result.timeQuantum) || 2;
  const priorityOrder = result.priorityOrder === 'desc' ? 'desc' : 'asc';

  const getProcInfo = (pid) => procs.find(p => p.pid === pid);

  // Petakan slot CPU untuk setiap unit waktu t ∈ [0, totalTime - 1]
  const cpuAtTick = new Array(totalTime).fill('IDLE');
  const segIndexAtTick = new Array(totalTime).fill(-1);
  result.ganttChart.forEach((seg, segIdx) => {
    const start = Math.max(0, Number(seg.start));
    const end = Math.min(totalTime, Number(seg.end));
    const label = seg.isIdle || seg.pid === 'IDLE' ? 'IDLE' : String(seg.pid).trim().toUpperCase();
    for (let u = start; u < end; u++) {
      cpuAtTick[u] = label;
      segIndexAtTick[u] = segIdx;
    }
  });

  // Potong ganttChart agar hanya menampilkan blok sampai tepat waktu `uptoT`
  const sliceGanttUpto = (uptoT) => {
    if (uptoT <= 0) return [];
    const sliced = [];
    for (const seg of result.ganttChart) {
      if (seg.start >= uptoT) break;
      const clippedEnd = Math.min(seg.end, uptoT);
      if (clippedEnd > seg.start) {
        sliced.push({
          ...seg,
          end: clippedEnd,
          duration: clippedEnd - seg.start
        });
      }
    }
    return sliced;
  };

  const remaining = new Map(procs.map(p => [p.pid, p.burstTime]));
  const waitingAccum = new Map(procs.map(p => [p.pid, 0]));
  const firstStart = new Map();
  const completed = new Set();
  const rrQueue = [];
  let quantumUsed = 0;

  const makeRemainingObj = () => {
    const obj = {};
    procs.forEach(p => {
      obj[p.pid] = remaining.get(p.pid) ?? 0;
    });
    return obj;
  };

  const makeWaitingObj = () => {
    const obj = {};
    procs.forEach(p => {
      obj[p.pid] = waitingAccum.get(p.pid) ?? 0;
    });
    return obj;
  };

  const calcResponseRatio = (proc, atTime) => {
    const wt = Math.max(0, atTime - proc.arrivalTime);
    return parseFloat(((wt + proc.burstTime) / proc.burstTime).toFixed(2));
  };

  const sortReadyList = (list, atTime) => {
    return [...list].sort((a, b) => {
      if (algo === 'sjf') {
        if (a.burstTime !== b.burstTime) return a.burstTime - b.burstTime;
      } else if (algo === 'srtf') {
        const ra = remaining.get(a.pid) ?? a.burstTime;
        const rb = remaining.get(b.pid) ?? b.burstTime;
        if (ra !== rb) return ra - rb;
      } else if (algo === 'priority' || algo === 'priority-preemptive') {
        const pa = a.priority ?? 1;
        const pb = b.priority ?? 1;
        if (pa !== pb) return priorityOrder === 'desc' ? pb - pa : pa - pb;
      } else if (algo === 'hrn') {
        const rra = ((atTime - a.arrivalTime) + a.burstTime) / a.burstTime;
        const rrb = ((atTime - b.arrivalTime) + b.burstTime) / b.burstTime;
        if (Math.abs(rrb - rra) > 1e-9) return rrb - rra;
      }
      if (a.arrivalTime !== b.arrivalTime) return a.arrivalTime - b.arrivalTime;
      return a.originalIndex - b.originalIndex;
    });
  };

  const buildReadyQueueEntries = (atTime, excludePid) => {
    let orderedProcs;
    if (algo === 'round-robin') {
      orderedProcs = rrQueue
        .filter(pid => pid !== excludePid && !completed.has(pid))
        .map(pid => getProcInfo(pid))
        .filter(Boolean);
    } else {
      const ready = procs.filter(p => !completed.has(p.pid) && p.pid !== excludePid && p.arrivalTime <= atTime);
      orderedProcs = sortReadyList(ready, atTime);
    }

    return orderedProcs.map(p => ({
      pid: p.pid,
      arrivalTime: p.arrivalTime,
      burstTime: p.burstTime,
      remainingTime: remaining.get(p.pid) ?? p.burstTime,
      priority: p.priority,
      waitingSoFar: waitingAccum.get(p.pid) ?? 0,
      isPreempted: firstStart.has(p.pid) && !completed.has(p.pid),
      responseRatio: algo === 'hrn' ? calcResponseRatio(p, atTime) : null
    }));
  };

  const buildProcessStates = (atTime, activePidNow) => {
    return procs.map(p => {
      const rem = remaining.get(p.pid) ?? p.burstTime;
      const wt = waitingAccum.get(p.pid) ?? 0;
      if (completed.has(p.pid)) {
        return {
          pid: p.pid,
          state: 'completed',
          label: 'Selesai',
          remainingTime: 0,
          burstTime: p.burstTime,
          arrivalTime: p.arrivalTime,
          waitingSoFar: wt
        };
      }
      if (p.pid === activePidNow) {
        return {
          pid: p.pid,
          state: 'running',
          label: 'Running (CPU)',
          remainingTime: rem,
          burstTime: p.burstTime,
          arrivalTime: p.arrivalTime,
          waitingSoFar: wt
        };
      }
      if (p.arrivalTime > atTime) {
        return {
          pid: p.pid,
          state: 'upcoming',
          label: `Belum Tiba (@t=${p.arrivalTime})`,
          remainingTime: rem,
          burstTime: p.burstTime,
          arrivalTime: p.arrivalTime,
          waitingSoFar: wt
        };
      }
      if (firstStart.has(p.pid)) {
        return {
          pid: p.pid,
          state: 'preempted',
          label: `Belum Selesai • Tertunda (${rem}u)`,
          remainingTime: rem,
          burstTime: p.burstTime,
          arrivalTime: p.arrivalTime,
          waitingSoFar: wt
        };
      }
      return {
        pid: p.pid,
        state: 'waiting',
        label: `Sudah Tiba • Antre (${wt}u)`,
        remainingTime: rem,
        burstTime: p.burstTime,
        arrivalTime: p.arrivalTime,
        waitingSoFar: wt
      };
    });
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

  const describeDispatchCriterion = (pid, atTime, readyCount) => {
    const p = getProcInfo(pid);
    if (!p) return '';
    if (algo === 'fcfs') return `FCFS memilih ${pid} karena tiba paling awal (AT=${p.arrivalTime})`;
    if (algo === 'sjf') return `SJF memilih ${pid} karena Burst Time terkecil (${p.burstTime}u)`;
    if (algo === 'srtf') return `SRTF memilih ${pid} karena sisa Burst Time terkecil (${remaining.get(pid)}u)`;
    if (algo === 'priority' || algo === 'priority-preemptive') {
      return `Priority memilih ${pid} karena prioritas tertinggi (P=${p.priority})`;
    }
    if (algo === 'hrn') {
      const wt = atTime - p.arrivalTime;
      const rr = calcResponseRatio(p, atTime);
      return `HRN memilih ${pid} dengan Response Ratio tertinggi: (${wt}+${p.burstTime})/${p.burstTime} = ${rr}`;
    }
    if (algo === 'round-robin') {
      return readyCount > 0
        ? `Round Robin mengambil ${pid} dari depan antrean FIFO (jatah q=${tq}u)`
        : `Round Robin menjalankan ${pid} (jatah q=${tq}u)`;
    }
    return `${pid} masuk CPU`;
  };

  const removeFromRrQueue = (pid) => {
    const idx = rrQueue.indexOf(pid);
    if (idx !== -1) rrQueue.splice(idx, 1);
  };

  const snapshots = [];

  // Pre-seed tick t = 0
  const arrivalsAt0 = procs
    .filter(p => p.arrivalTime === 0)
    .sort((a, b) => a.originalIndex - b.originalIndex);
  if (algo === 'round-robin') {
    arrivalsAt0.forEach(p => rrQueue.push(p.pid));
  }

  const slot0 = totalTime > 0 ? cpuAtTick[0] : 'IDLE';
  const activeAt0 = slot0 !== 'IDLE' ? slot0 : null;
  const eventsAt0 = [];
  if (arrivalsAt0.length > 0) {
    eventsAt0.push({
      kind: 'arrive',
      badge: 'NEW → READY',
      text: `${arrivalsAt0.map(p => p.pid).join(', ')} tiba pada t=0`
    });
  }
  if (activeAt0) {
    if (algo === 'round-robin') removeFromRrQueue(activeAt0);
    firstStart.set(activeAt0, 0);
    quantumUsed = 0;
    eventsAt0.push({
      kind: 'dispatch',
      badge: 'READY → RUNNING',
      text: describeDispatchCriterion(activeAt0, 0, Math.max(0, arrivalsAt0.length - 1))
    });
  } else {
    eventsAt0.push({
      kind: 'idle',
      badge: 'CPU IDLE',
      text: 'Belum ada proses di Ready Queue pada t=0'
    });
  }

  const readyAt0 = buildReadyQueueEntries(0, activeAt0);
  const seg0 = activeAt0 ? result.ganttChart[segIndexAtTick[0]] : result.ganttChart[0];
  snapshots.push({
    index: 0,
    time: 0,
    endTime: 1,
    status: activeAt0 ? 'running' : 'idle',
    activePid: activeAt0,
    activeDuration: 1,
    activeSegmentDuration: seg0?.duration ?? 0,
    activeRemainingBefore: activeAt0 ? remaining.get(activeAt0) : 0,
    activeRemainingAfter: activeAt0 ? remaining.get(activeAt0) : 0,
    quantumUsed: algo === 'round-robin' && activeAt0 ? 0 : null,
    quantumLimit: algo === 'round-robin' ? tq : null,
    segmentIndex: activeAt0 ? segIndexAtTick[0] : (segIndexAtTick[0] ?? -1),
    upcomingProcesses: makeUpcoming(0, activeAt0),
    readyQueue: readyAt0,
    processStates: buildProcessStates(0, activeAt0),
    remainingTimes: makeRemainingObj(),
    waitingTimes: makeWaitingObj(),
    completedPids: [],
    ganttSegments: [],
    events: eventsAt0,
    isKeyEvent: true,
    title: activeAt0 ? `Awal t=0: Dispatch ${activeAt0}` : 'Awal t=0: CPU IDLE',
    description: eventsAt0.map(e => e.text).join('. ') + '.'
  });

  // Simulasikan kemajuan waktu unit-per-unit dari t = 1 s.d. totalTime
  // (Untuk durasi sangat ekstrem > 180u, tetap gunakan tick-by-tick internal agar state akurat,
  // lalu simpan hanya tick yang memiliki event agar UI tetap ringan)
  const sampleOnlyKeyEvents = totalTime > 180;

  for (let t = 1; t <= totalTime; t++) {
    const prevSlot = cpuAtTick[t - 1];
    const events = [];

    // 1. Akumulasi waiting time untuk proses yang menunggu selama [t-1, t]
    procs.forEach(p => {
      if (p.arrivalTime <= t - 1 && !completed.has(p.pid) && p.pid !== prevSlot) {
        waitingAccum.set(p.pid, (waitingAccum.get(p.pid) ?? 0) + 1);
      }
    });

    // 2. Kurangi sisa burst time proses yang berjalan selama [t-1, t]
    let finishedPrev = false;
    let remAfterPrev = 0;
    if (prevSlot !== 'IDLE') {
      const remBefore = remaining.get(prevSlot) ?? 0;
      remAfterPrev = Math.max(0, remBefore - 1);
      remaining.set(prevSlot, remAfterPrev);
      quantumUsed += 1;

      if (remAfterPrev === 0) {
        completed.add(prevSlot);
        finishedPrev = true;
        const pInfo = getProcInfo(prevSlot);
        const tat = t - pInfo.arrivalTime;
        const wt = tat - pInfo.burstTime;
        events.push({
          kind: 'complete',
          badge: 'RUNNING → SELESAI',
          text: `${prevSlot} selesai pada t=${t} (CT=${t}, TAT=${tat}, WT=${wt})`
        });
      }
    }

    // 3. ATURAN KRUSIAL: Proses baru yang tiba tepat pada t masuk ke Ready Queue
    const arrivalsAtT = procs
      .filter(p => p.arrivalTime === t)
      .sort((a, b) => a.originalIndex - b.originalIndex);

    if (arrivalsAtT.length > 0) {
      if (algo === 'round-robin') {
        arrivalsAtT.forEach(p => {
          if (!rrQueue.includes(p.pid)) rrQueue.push(p.pid);
        });
      }
      events.push({
        kind: 'arrive',
        badge: 'NEW → READY',
        text: `${arrivalsAtT.map(p => `${p.pid}(BT=${p.burstTime}${p.priority != null ? `,P=${p.priority}` : ''})`).join(', ')} tiba pada t=${t}`
      });
    }

    // 4. Evaluasi transisi CPU pada waktu t (jika belum selesai total)
    let activeAtT = null;
    if (t < totalTime) {
      const nextSlot = cpuAtTick[t];
      const wasRunningUnfinished = prevSlot !== 'IDLE' && !finishedPrev;

      if (wasRunningUnfinished && nextSlot !== prevSlot) {
        // Preemption atau Quantum Habis! Kembalikan ke Ready Queue SETELAH kedatangan baru pada t
        if (algo === 'round-robin') {
          rrQueue.push(prevSlot);
        }
        const preemptReason = algo === 'round-robin'
          ? `Time Quantum q=${tq} habis${arrivalsAtT.length > 0 ? ' (pendatang baru masuk antrean lebih dulu)' : ''}`
          : `${nextSlot} lebih unggul dibanding ${prevSlot}`;
        events.push({
          kind: 'preempt',
          badge: 'RUNNING → READY',
          text: `${prevSlot} kembali ke Ready Queue (sisa ${remAfterPrev}u) — ${preemptReason}`
        });
      }

      if (nextSlot !== 'IDLE') {
        activeAtT = nextSlot;
        const switchedIn = prevSlot === 'IDLE' || finishedPrev || nextSlot !== prevSlot;
        if (switchedIn) {
          if (algo === 'round-robin') removeFromRrQueue(nextSlot);
          if (!firstStart.has(nextSlot)) firstStart.set(nextSlot, t);
          quantumUsed = 0;
          const queueSnapshotLen = procs.filter(p => !completed.has(p.pid) && p.pid !== nextSlot && p.arrivalTime <= t).length;
          events.push({
            kind: 'dispatch',
            badge: 'READY → RUNNING',
            text: describeDispatchCriterion(nextSlot, t, queueSnapshotLen)
          });
        } else if (arrivalsAtT.length > 0) {
          // Kedatangan baru terjadi saat activeAtT tetap lanjut — beri penjelasan teori!
          const note = (algo === 'srtf' || algo === 'priority-preemptive')
            ? `${activeAtT} tetap unggul dari antrean baru (tidak terjadi preemption)`
            : algo === 'round-robin'
              ? `Jatah quantum ${activeAtT} (${quantumUsed}/${tq}) masih tersisa → lanjut`
              : `Mode Non-Preemptive: ${activeAtT} terus berjalan hingga selesai`;
          events.push({
            kind: 'continue',
            badge: 'LANJUT RUNNING',
            text: note
          });
        }
      } else {
        events.push({
          kind: 'idle',
          badge: 'CPU IDLE',
          text: `Ready Queue kosong pada t=${t}, CPU menunggu proses berikutnya`
        });
      }
    }

    const isKeyEvent = t === totalTime || events.length > 0;
    if (sampleOnlyKeyEvents && !isKeyEvent) {
      continue;
    }

    const readyAtT = buildReadyQueueEntries(t, activeAtT);
    const activeRem = activeAtT ? (remaining.get(activeAtT) ?? 0) : 0;
    const ganttSegments = sliceGanttUpto(t);
    const activeSegIdx = t < totalTime ? segIndexAtTick[t] : -1;

    let status = 'completed';
    if (t < totalTime) {
      status = activeAtT ? 'running' : 'idle';
    }

    let title = '';
    let description = '';
    if (t === totalTime) {
      title = `Simulasi Selesai (t = ${totalTime})`;
      description = `Seluruh ${procs.length} proses tuntas. Avg WT = ${result.averageWaitingTime}u, Avg TAT = ${result.averageTurnaroundTime}u, Avg RT = ${result.averageResponseTime}u.`;
    } else if (events.length > 0) {
      title = `t=${t}: ${events[events.length - 1].badge} (${activeAtT || 'IDLE'})`;
      description = events.map(e => e.text).join(' • ') + '.';
    } else if (activeAtT) {
      const qProgress = algo === 'round-robin' ? ` • Quantum ${quantumUsed}/${tq}` : '';
      title = `t=${t}: ${activeAtT} Berjalan (sisa ${activeRem}u)`;
      description = `${activeAtT} melanjutkan eksekusi pada [t=${t}, ${t + 1}] (sisa burst ${activeRem}u${qProgress}).${readyAtT.length > 0 ? ` ${readyAtT.length} proses menunggu di Ready Queue.` : ''}`;
    } else {
      title = `t=${t}: CPU IDLE`;
      description = `Tidak ada proses di Ready Queue pada t=${t}.`;
    }

    snapshots.push({
      index: snapshots.length,
      time: t,
      endTime: t < totalTime ? t + 1 : t,
      status,
      activePid: activeAtT,
      activeDuration: t < totalTime ? 1 : 0,
      activeRemainingBefore: activeRem,
      activeRemainingAfter: activeAtT ? Math.max(0, activeRem - 1) : 0,
      quantumUsed: algo === 'round-robin' && activeAtT ? quantumUsed : null,
      quantumLimit: algo === 'round-robin' ? tq : null,
      segmentIndex: activeSegIdx,
      upcomingProcesses: t < totalTime ? makeUpcoming(t, activeAtT) : [],
      readyQueue: t < totalTime ? readyAtT : [],
      processStates: buildProcessStates(t, activeAtT),
      remainingTimes: makeRemainingObj(),
      waitingTimes: makeWaitingObj(),
      completedPids: procs.filter(p => completed.has(p.pid)).map(p => p.pid),
      ganttSegments,
      events,
      isKeyEvent,
      title,
      description
    });
  }

  return snapshots;
}

/**
 * Membangun data swimlane siklus hidup tiap proses (Running, Sudah Tiba/Antre, Tertunda/Belum Selesai, Selesai)
 * sepanjang sumbu waktu [0, totalTime] untuk ditampilkan tepat di bawah CPU Gantt Chart.
 */
export function buildProcessSwimlanes(processes = [], result = null, uptoTime = null) {
  if (!result || !Array.isArray(result.ganttChart) || result.ganttChart.length === 0) {
    return [];
  }

  const totalTime = Number(result.totalExecutionTime) || result.ganttChart.reduce((acc, g) => acc + (Number(g.duration) || (g.end - g.start)), 0);
  if (totalTime <= 0) return [];

  const limit = uptoTime === null || uptoTime === undefined
    ? totalTime
    : Math.min(totalTime, Math.max(0, Number(uptoTime)));

  const cpuAtTick = new Array(totalTime).fill('IDLE');
  const firstStartMap = new Map();
  const completionMap = new Map();

  for (const seg of result.ganttChart) {
    if (!seg || seg.isIdle || seg.pid === 'IDLE') continue;
    const pid = String(seg.pid).trim().toUpperCase();
    const start = Math.max(0, Number(seg.start));
    const end = Math.min(totalTime, Number(seg.end));
    for (let u = start; u < end; u++) {
      cpuAtTick[u] = pid;
    }
    if (!firstStartMap.has(pid)) firstStartMap.set(pid, start);
    completionMap.set(pid, Math.max(completionMap.get(pid) ?? 0, end));
  }

  return processes.map((proc) => {
    const pid = String(proc.pid).trim().toUpperCase();
    const at = Number(proc.arrivalTime) || 0;
    const firstStart = firstStartMap.get(pid) ?? totalTime;
    const ct = completionMap.get(pid) ?? totalTime;

    const segments = [];
    for (let u = 0; u < limit; u++) {
      let state;
      if (cpuAtTick[u] === pid) {
        state = 'running';
      } else if (u < at) {
        state = 'not_arrived';
      } else if (u >= ct) {
        state = 'completed';
      } else if (u >= firstStart) {
        state = 'preempted_wait';
      } else {
        state = 'waiting_initial';
      }

      const prev = segments[segments.length - 1];
      if (prev && prev.state === state) {
        prev.end = u + 1;
        prev.duration += 1;
      } else {
        segments.push({ state, start: u, end: u + 1, duration: 1 });
      }
    }

    return {
      pid,
      arrivalTime: at,
      firstStartTime: firstStart,
      completionTime: ct,
      segments
    };
  });
}

export default buildTimelineSnapshots;
