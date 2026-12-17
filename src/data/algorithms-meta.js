/**
 * Registry Metadata & Runner untuk seluruh 7 Algoritma CPU Scheduling
 * Single source of truth bagi Simulation Workspace, Comparison Engine, dan UI Selector.
 */

import { runFCFS } from '../algorithms/fcfs.js';
import { runSJF } from '../algorithms/sjf.js';
import { runSRTF } from '../algorithms/srtf.js';
import { runPriority } from '../algorithms/priority.js';
import { runPriorityPreemptive } from '../algorithms/priority-preemptive.js';
import { runRoundRobin } from '../algorithms/round-robin.js';
import { runHRN } from '../algorithms/hrn.js';

export const ALGORITHMS_META = [
  {
    key: 'fcfs',
    name: 'FCFS (FIFO)',
    shortName: 'FCFS',
    type: 'Non-Preemptive',
    special: 'Urutan Kedatangan',
    requiresPriority: false,
    requiresQuantum: false,
    run: (processes) => runFCFS(processes)
  },
  {
    key: 'sjf',
    name: 'SJF Non-Preemptive',
    shortName: 'SJF (NP)',
    type: 'Non-Preemptive',
    special: 'Burst Time Terkecil',
    requiresPriority: false,
    requiresQuantum: false,
    run: (processes) => runSJF(processes)
  },
  {
    key: 'srtf',
    name: 'SJF Preemptive (SRTF)',
    shortName: 'SRTF',
    type: 'Preemptive',
    special: 'Sisa Burst Time Terkecil',
    requiresPriority: false,
    requiresQuantum: false,
    run: (processes) => runSRTF(processes)
  },
  {
    key: 'priority',
    name: 'Priority Scheduling (NP)',
    shortName: 'Priority (NP)',
    type: 'Non-Preemptive',
    special: 'Prioritas Statis',
    requiresPriority: true,
    requiresQuantum: false,
    run: (processes, _tq, options) => runPriority(processes, options)
  },
  {
    key: 'priority-preemptive',
    name: 'Priority Scheduling (P)',
    shortName: 'Priority (P)',
    type: 'Preemptive',
    special: 'Preempt Saat Prioritas Lebih Tinggi',
    requiresPriority: true,
    requiresQuantum: false,
    run: (processes, _tq, options) => runPriorityPreemptive(processes, options)
  },
  {
    key: 'round-robin',
    name: 'Round Robin',
    shortName: 'RR',
    type: 'Preemptive',
    special: 'Time Quantum Sirkular',
    requiresPriority: false,
    requiresQuantum: true,
    run: (processes, timeQuantum = 2) => runRoundRobin(processes, timeQuantum)
  },
  {
    key: 'hrn',
    name: 'HRN (Highest Response Ratio)',
    shortName: 'HRN',
    type: 'Non-Preemptive',
    special: 'Dynamic Aging (Response Ratio)',
    requiresPriority: false,
    requiresQuantum: false,
    run: (processes) => runHRN(processes)
  }
];

export function getAlgorithmMeta(key) {
  return ALGORITHMS_META.find(a => a.key === key) || ALGORITHMS_META[0];
}

export function runAlgorithmByKey(key, processes, timeQuantum = 2, options = {}) {
  const meta = ALGORITHMS_META.find(a => a.key === key);
  if (!meta) throw new Error(`Algoritma tidak dikenal: ${key}`);
  return meta.run(processes, timeQuantum, options);
}

export default ALGORITHMS_META;
