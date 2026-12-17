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
  }
};

export default MetricCalculations;
