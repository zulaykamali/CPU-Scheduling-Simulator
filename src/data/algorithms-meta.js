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
    moduleId: 'fcfs',
    summary: 'Menjalankan proses sesuai urutan Arrival Time (AT) di antrean FIFO. Sekali berjalan, proses dieksekusi hingga selesai tanpa sela.',
    pros: ['Sederhana & bebas starvation', 'Overhead context switch minimal'],
    cons: ['Rentan Convoy Effect akibat proses panjang', 'Average Waiting Time sering tinggi'],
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
    moduleId: 'sjf',
    summary: 'Memilih proses siap dengan Burst Time (BT) terkecil saat CPU bebas dan mengeksekusinya hingga tuntas tanpa interupsi.',
    pros: ['AWT minimum di kelas Non-Preemptive', 'Proses pendek cepat selesai'],
    cons: ['Risiko starvation pada proses ber-BT besar', 'Membutuhkan estimasi BT di awal'],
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
    moduleId: 'sjf',
    summary: 'Mengevaluasi ulang antrean setiap ada kedatangan proses baru; proses berjalan disela jika pendatang memiliki sisa waktu strictly lebih kecil.',
    pros: ['Average Waiting Time paling optimal secara teoritis', 'Sangat responsif untuk pekerjaan singkat'],
    cons: ['Context switch lebih sering dibanding SJF NP', 'Proses panjang berisiko starvation'],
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
    moduleId: 'priority',
    summary: 'Memilih proses siap dengan prioritas tertinggi dan mengeksekusinya tanpa sela hingga tuntas.',
    pros: ['Tugas kritis dapat diprioritaskan', 'Aturan pemilihan jelas dan sederhana'],
    cons: ['Prioritas rendah berisiko starvation tanpa aging', 'Tugas panjang berprioritas tinggi menahan antrean'],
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
    moduleId: 'priority',
    summary: 'Proses berprioritas lebih tinggi yang baru tiba langsung mengambil alih CPU dari proses berjalan.',
    pros: ['Respons instan untuk proses mendesak/kritis', 'Cocok untuk beban kerja dengan SLA tegas'],
    cons: ['Preemption berulang menambah overhead', 'Starvation tanpa mekanisme aging'],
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
    moduleId: 'round-robin',
    summary: 'Setiap proses mendapat jatah CPU maksimal sebesar Time Quantum (q) secara bergilir dalam antrean FIFO sirkular.',
    pros: ['Adil untuk semua proses & bebas starvation', 'Response Time sangat baik untuk sistem interaktif'],
    cons: ['Quantum terlalu kecil memperbanyak context switch', 'Quantum terlalu besar berperilaku seperti FCFS'],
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
    moduleId: 'hrn',
    summary: 'Menghitung ulang Response Ratio RR = (WT + BT) / BT setiap dispatch, menyeimbangkan pekerjaan singkat dan proses yang menunggu lama.',
    pros: ['Mencegah starvation melalui dynamic aging', 'Kompromi seimbang antara FCFS dan SJF'],
    cons: ['Perlu hitung ulang RR di setiap pergantian proses', 'Tetap memerlukan estimasi Burst Time'],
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
