/**
 * Preset Skenario Edukatif & Generator Dataset Acak
 * Dirancang untuk mendemonstrasikan fenomena klasik CPU Scheduling secara instan.
 */

export const SCENARIO_PRESETS = [
  {
    id: 'default-prd',
    label: 'Contoh Dasar (3 Proses)',
    recommendedAlgo: 'fcfs',
    timeQuantum: 2,
    processes: [
      { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 2 },
      { pid: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
      { pid: 'P3', arrivalTime: 2, burstTime: 4, priority: 3 }
    ]
  },
  {
    id: 'convoy-effect',
    label: 'Convoy Effect (FCFS vs SJF)',
    recommendedAlgo: 'fcfs',
    timeQuantum: 2,
    processes: [
      { pid: 'P1', arrivalTime: 0, burstTime: 12, priority: 3 },
      { pid: 'P2', arrivalTime: 1, burstTime: 2, priority: 2 },
      { pid: 'P3', arrivalTime: 2, burstTime: 1, priority: 1 },
      { pid: 'P4', arrivalTime: 3, burstTime: 2, priority: 4 }
    ]
  },
  {
    id: 'cpu-idle-gap',
    label: 'Celah CPU IDLE (AT Terpisah)',
    recommendedAlgo: 'fcfs',
    timeQuantum: 2,
    processes: [
      { pid: 'P1', arrivalTime: 2, burstTime: 3, priority: 2 },
      { pid: 'P2', arrivalTime: 7, burstTime: 4, priority: 1 },
      { pid: 'P3', arrivalTime: 8, burstTime: 2, priority: 3 }
    ]
  },
  {
    id: 'srtf-preemption',
    label: 'Preemption SRTF Klasik',
    recommendedAlgo: 'srtf',
    timeQuantum: 2,
    processes: [
      { pid: 'P1', arrivalTime: 0, burstTime: 8, priority: 3 },
      { pid: 'P2', arrivalTime: 1, burstTime: 4, priority: 2 },
      { pid: 'P3', arrivalTime: 2, burstTime: 9, priority: 4 },
      { pid: 'P4', arrivalTime: 3, burstTime: 5, priority: 1 }
    ]
  },
  {
    id: 'priority-preempt',
    label: 'Interupsi Priority Tinggi',
    recommendedAlgo: 'priority-preemptive',
    timeQuantum: 2,
    processes: [
      { pid: 'P1', arrivalTime: 0, burstTime: 6, priority: 4 },
      { pid: 'P2', arrivalTime: 2, burstTime: 3, priority: 1 },
      { pid: 'P3', arrivalTime: 4, burstTime: 4, priority: 2 },
      { pid: 'P4', arrivalTime: 5, burstTime: 2, priority: 3 }
    ]
  },
  {
    id: 'round-robin-fair',
    label: 'Round Robin (q=2)',
    recommendedAlgo: 'round-robin',
    timeQuantum: 2,
    processes: [
      { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 2 },
      { pid: 'P2', arrivalTime: 1, burstTime: 4, priority: 1 },
      { pid: 'P3', arrivalTime: 2, burstTime: 6, priority: 3 },
      { pid: 'P4', arrivalTime: 4, burstTime: 2, priority: 2 }
    ]
  }
];

/**
 * Menghasilkan dataset acak yang valid dan variatif
 */
export function generateRandomProcesses(count = 4) {
  const safeCount = Math.min(Math.max(Number(count) || 4, 2), 8);
  const result = [];
  let currentAT = 0;

  for (let i = 0; i < safeCount; i++) {
    if (i > 0) {
      currentAT += Math.floor(Math.random() * 3); // jarak kedatangan 0..2
    }
    result.push({
      pid: `P${i + 1}`,
      arrivalTime: currentAT,
      burstTime: 1 + Math.floor(Math.random() * 8), // 1..8
      priority: 1 + Math.floor(Math.random() * 5)   // 1..5
    });
  }
  return result;
}

export default SCENARIO_PRESETS;
