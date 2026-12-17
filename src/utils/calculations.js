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
  }
};

export default MetricCalculations;
