/**
 * SJF Preemptive / Shortest Remaining Time First (SRTF) Scheduling Algorithm
 * Memilih proses dengan sisa Burst Time terkecil setiap kali proses baru tiba atau proses selesai.
 */

import { runPreemptiveScheduler } from './preemptive-engine.js';

export function runSRTF(processes) {
  return runPreemptiveScheduler(processes, {
    algorithm: 'srtf',
    algorithmName: 'SJF Preemptive (SRTF)',
    getScore: (proc) => proc.remainingTime,
    formatCandidate: (proc) => `${proc.pid}(Sisa BT=${proc.remainingTime})`,
    criterionLabel: 'Sisa Burst Time terkecil'
  });
}

export default runSRTF;
