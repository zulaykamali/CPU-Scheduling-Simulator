/**
 * Priority Scheduling Preemptive Algorithm
 * Memilih proses dengan nilai Priority terkecil (angka lebih kecil = prioritas lebih tinggi)
 * dan langsung menyela proses berjalan jika ada proses baru berprioritas lebih tinggi tiba.
 */

import { runPreemptiveScheduler } from './preemptive-engine.js';

export function runPriorityPreemptive(processes, options = {}) {
  const priorityOrder = options.priorityOrder === 'desc' ? 'desc' : 'asc';
  const result = runPreemptiveScheduler(processes, {
    algorithm: 'priority-preemptive',
    algorithmName: priorityOrder === 'desc' ? 'Priority Scheduling Preemptive (Besar=Tinggi)' : 'Priority Scheduling Preemptive',
    getScore: (proc) => (priorityOrder === 'desc' ? -proc.priority : proc.priority),
    formatCandidate: (proc) => `${proc.pid}(Priority=${proc.priority}, Sisa=${proc.remainingTime})`,
    criterionLabel: priorityOrder === 'desc' ? 'Prioritas tertinggi (angka terbesar)' : 'Prioritas tertinggi (angka terkecil)'
  });
  result.priorityOrder = priorityOrder;
  return result;
}

export default runPriorityPreemptive;
