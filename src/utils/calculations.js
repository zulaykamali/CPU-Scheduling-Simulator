/**
 * Utilitas formula perhitungan metrik CPU Scheduling
 * Tanggung jawab: Menyediakan fungsi perhitungan standar CT, TAT, WT, RT, dan rata-rata.
 */

export const MetricCalculations = {
  // TAT = CT - AT
  calculateTAT: (ct, at) => Number(ct) - Number(at),

  // WT = TAT - BT
  calculateWT: (tat, bt) => Number(tat) - Number(bt),

  // RT = FirstStartTime - AT
  calculateRT: (firstStartTime, at) => Number(firstStartTime) - Number(at),

  // Average calculation
  calculateAverage: (values) => {
    if (!values || values.length === 0) return 0;
    const sum = values.reduce((acc, curr) => acc + Number(curr), 0);
    return parseFloat((sum / values.length).toFixed(2));
  },

  /**
   * Menghitung metrik performa sistem secara seragam untuk seluruh algoritma:
   * - cpuUtilization (%): persentase waktu sibuk CPU terhadap total durasi
   * - throughput: jumlah proses selesai per unit waktu
   * - contextSwitches: jumlah pergantian proses di CPU antar segmen eksekusi
   * - totalBusyTime & totalIdleTime
   */
  calculateSystemMetrics: (ganttChart = [], processCount = 0, totalExecutionTime = 0) => {
    const totalTime = Number(totalExecutionTime) || 0;
    let totalBusyTime = 0;
    let totalIdleTime = 0;
    let contextSwitches = 0;
    let lastActivePid = null;
    let hadIdleSinceLastActive = false;

    for (const seg of ganttChart) {
      const dur = Number(seg.duration ?? (seg.end - seg.start)) || 0;
      if (seg.isIdle || seg.pid === 'IDLE') {
        totalIdleTime += dur;
        if (lastActivePid !== null) {
          hadIdleSinceLastActive = true;
        }
        continue;
      }

      totalBusyTime += dur;
      if (lastActivePid !== null && (seg.pid !== lastActivePid || hadIdleSinceLastActive)) {
        contextSwitches++;
      }
      lastActivePid = seg.pid;
      hadIdleSinceLastActive = false;
    }

    const cpuUtilization = totalTime > 0
      ? parseFloat(((totalBusyTime / totalTime) * 100).toFixed(2))
      : 0;
    const throughput = totalTime > 0
      ? parseFloat((processCount / totalTime).toFixed(4))
      : 0;

    return {
      totalBusyTime,
      totalIdleTime,
      cpuUtilization,
      throughput,
      contextSwitches
    };
  },

  /**
   * Merangkum segmen eksekusi CPU per proses dari ganttChart
   * @param {Array} ganttChart
   * @returns {Object<string, { segments: Array, segmentCount: number, preemptions: number, firstStart: number, completion: number, intervalsText: string }>}
   */
  summarizeProcessExecutions: (ganttChart = []) => {
    const map = {};
    for (const seg of ganttChart) {
      if (!seg || seg.isIdle || seg.pid === 'IDLE') continue;
      const key = String(seg.pid).trim().toUpperCase();
      if (!map[key]) {
        map[key] = {
          segments: [],
          segmentCount: 0,
          preemptions: 0,
          firstStart: Number(seg.start),
          completion: Number(seg.end),
          intervalsText: ''
        };
      }
      const start = Number(seg.start);
      const end = Number(seg.end);
      const duration = Number(seg.duration ?? (end - start));
      map[key].segments.push({ start, end, duration });
      map[key].firstStart = Math.min(map[key].firstStart, start);
      map[key].completion = Math.max(map[key].completion, end);
    }

    Object.values(map).forEach(entry => {
      entry.segmentCount = entry.segments.length;
      entry.preemptions = Math.max(0, entry.segmentCount - 1);
      entry.intervalsText = entry.segments.map(s => `${s.start}–${s.end}`).join(', ');
    });

    return map;
  },

  /**
   * Membangun catatan diagnostik deterministik dari hasil simulasi
   * @param {Object} result
   * @returns {Array<{ tone: string, label: string, detail: string }>}
   */
  analyzeSimulationDiagnostics: (result) => {
    if (!result || !Array.isArray(result.processResults) || result.processResults.length === 0) {
      return [];
    }

    const insights = [];
    const rows = result.processResults;
    const totalTime = Number(result.totalExecutionTime) || 0;
    const sys = result.systemMetrics || MetricCalculations.calculateSystemMetrics(
      result.ganttChart || [],
      rows.length,
      totalTime
    );

    // 1. CPU Utilization vs Idle
    if (sys.totalIdleTime > 0 && totalTime > 0) {
      const idlePct = parseFloat((100 - sys.cpuUtilization).toFixed(2));
      insights.push({
        tone: 'amber',
        label: 'CPU IDLE',
        detail: `CPU menganggur ${sys.totalIdleTime}u (${idlePct}% dari ${totalTime}u) menunggu kedatangan proses.`
      });
    } else if (totalTime > 0) {
      insights.push({
        tone: 'emerald',
        label: 'Utilisasi Penuh',
        detail: `CPU aktif 100% tanpa jeda IDLE sepanjang ${totalTime}u eksekusi.`
      });
    }

    // 2. Preemption & Context Switch
    const execSummary = MetricCalculations.summarizeProcessExecutions(result.ganttChart || []);
    const totalPreemptions = Object.values(execSummary).reduce((acc, e) => acc + e.preemptions, 0);
    if (totalPreemptions > 0) {
      insights.push({
        tone: 'blue',
        label: 'Preemption',
        detail: `Terjadi ${totalPreemptions}x interupsi proses (${sys.contextSwitches}x total context switch).`
      });
    } else {
      insights.push({
        tone: 'blue',
        label: 'Tanpa Preemption',
        detail: `Semua proses berjalan tuntas sekali masuk CPU (${sys.contextSwitches}x context switch).`
      });
    }

    // 3. Sebaran Waiting Time / Risiko Antrean Panjang
    if (rows.length >= 2) {
      const maxRow = rows.reduce((a, b) => (Number(b.waitingTime) > Number(a.waitingTime) ? b : a), rows[0]);
      const minRow = rows.reduce((a, b) => (Number(b.waitingTime) < Number(a.waitingTime) ? b : a), rows[0]);
      if (Number(maxRow.waitingTime) === 0) {
        insights.push({
          tone: 'emerald',
          label: 'Tanpa Antrean',
          detail: 'Seluruh proses langsung diproses saat tiba (WT = 0 untuk semua proses).'
        });
      } else {
        const highSkew = Number(maxRow.waitingTime) >= Math.max(8, (Number(result.averageWaitingTime) || 0) * 1.8);
        insights.push({
          tone: highSkew ? 'rose' : 'amber',
          label: highSkew ? 'Antrean Timpang' : 'Rentang Antrean',
          detail: `WT tertinggi pada ${maxRow.pid} (${maxRow.waitingTime}u) vs terendah ${minRow.pid} (${minRow.waitingTime}u).`
        });
      }
    }

    return insights;
  }
};

export default MetricCalculations;
