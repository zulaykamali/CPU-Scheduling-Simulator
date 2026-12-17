/**
 * Priority Scheduling Preemptive Algorithm
 * Memilih proses dengan nilai Priority terkecil (angka lebih kecil = prioritas lebih tinggi)
 * dan langsung menyela proses berjalan jika ada proses baru berprioritas lebih tinggi tiba.
 */

import { runPreemptiveScheduler } from './preemptive-engine.js';

export function runPriorityPreemptive(processes) {
  return runPreemptiveScheduler(processes, {
    algorithm: 'priority-preemptive',
    algorithmName: 'Priority Scheduling Preemptive',
    getScore: (proc) => proc.priority,
    formatCandidate: (proc) => `${proc.pid}(Priority=${proc.priority}, Sisa=${proc.remainingTime})`,
    criterionLabel: 'Prioritas tertinggi (angka terkecil)'
  });
}

export default runPriorityPreemptive;
