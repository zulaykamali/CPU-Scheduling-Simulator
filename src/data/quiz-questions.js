/**
 * Bank Soal Latihan CPU Scheduling (Terverifikasi dengan Engine Algoritma)
 */

export const QUIZ_QUESTIONS = [
  {
    id: 'q1-concept',
    category: 'Konsep Dasar',
    difficulty: 'Dasar',
    question: 'Manakah pernyataan yang TEPAT mengenai perbedaan penjadwalan Preemptive dan Non-Preemptive?',
    options: [
      'Non-Preemptive selalu memiliki Response Time lebih kecil dibanding Preemptive.',
      'Preemptive dapat menghentikan sementara proses yang sedang berjalan ketika ada kondisi interupsi (seperti quantum habis atau proses lebih prioritas tiba).',
      'Non-Preemptive mengizinkan proses disela kapan saja oleh proses baru di Ready Queue.',
      'Preemptive tidak pernah membutuhkan context switch.'
    ],
    correctIndex: 1,
    explanation:
      'Pada penjadwalan Preemptive (seperti Round Robin, SRTF, dan Priority Preemptive), scheduler dapat mengambil alih CPU dari proses yang sedang berjalan. Sebaliknya, Non-Preemptive membiarkan proses berjalan hingga tuntas.'
  },
  {
    id: 'q2-metrics-rt',
    category: 'Metrik',
    difficulty: 'Dasar',
    question: 'Sebuah proses tiba pada AT = 2, mulai mendapat CPU pertama kali pada t = 5, sempat dijeda, dan baru selesai total pada CT = 14 (BT = 6). Berapakah Response Time (RT) proses tersebut?',
    options: ['3', '6', '9', '12'],
    correctIndex: 0,
    explanation:
      'Response Time selalu dihitung dengan rumus RT = First Start − AT = 5 − 2 = 3. Jangan keliru memakai (CT − BT) − AT = 6 karena proses mengalami preemption (RT ≠ WT).'
  },
  {
    id: 'q3-fcfs-idle',
    category: 'FCFS',
    difficulty: 'Dasar',
    question: 'Dengan algoritma FCFS (FIFO): P1 (AT=2, BT=3) dan P2 (AT=4, BT=2). Berapakah Average Waiting Time kedua proses?',
    options: ['0.5', '1.0', '1.5', '2.5'],
    correctIndex: 0,
    verifyPreset: {
      algorithm: 'fcfs',
      processes: [
        { pid: 'P1', arrivalTime: 2, burstTime: 3 },
        { pid: 'P2', arrivalTime: 4, burstTime: 2 }
      ],
      expectedField: 'averageWaitingTime',
      expectedValue: 0.5
    },
    explanation:
      'CPU IDLE pada t=0..2. P1 berjalan t=2..5 (WT=0). P2 tiba pada t=4 dan menunggu sampai t=5, berjalan t=5..7 (WT=5−4=1). Average WT = (0 + 1) / 2 = 0.5.'
  },
  {
    id: 'q4-sjf-np',
    category: 'SJF',
    difficulty: 'Menengah',
    question: 'Pada SJF Non-Preemptive: P1(AT=0, BT=7), P2(AT=2, BT=4), P3(AT=4, BT=1), P4(AT=5, BT=4). Urutan eksekusi yang benar pada Gantt Chart adalah...',
    options: [
      'P1 → P2 → P3 → P4',
      'P1 → P3 → P2 → P4',
      'P3 → P2 → P4 → P1',
      'P1 → P3 → P4 → P2'
    ],
    correctIndex: 1,
    verifyPreset: {
      algorithm: 'sjf',
      processes: [
        { pid: 'P1', arrivalTime: 0, burstTime: 7 },
        { pid: 'P2', arrivalTime: 2, burstTime: 4 },
        { pid: 'P3', arrivalTime: 4, burstTime: 1 },
        { pid: 'P4', arrivalTime: 5, burstTime: 4 }
      ],
      expectedOrder: ['P1', 'P3', 'P2', 'P4']
    },
    explanation:
      'Pada t=0 hanya P1 yang tiba, jadi P1 berjalan tuntas (0..7). Pada t=7, P2, P3, P4 sudah tiba; BT terkecil adalah P3 (1), diikuti tie-breaker P2 (AT=2) lalu P4 (AT=5).'
  },
  {
    id: 'q5-srtf',
    category: 'SRTF',
    difficulty: 'Lanjutan',
    question: 'Menggunakan SJF Preemptive (SRTF) pada P1(AT=0, BT=8), P2(AT=1, BT=4), P3(AT=2, BT=9), P4(AT=3, BT=5). Berapakah Waiting Time proses P1?',
    options: ['0', '5', '9', '17'],
    correctIndex: 2,
    verifyPreset: {
      algorithm: 'srtf',
      processes: [
        { pid: 'P1', arrivalTime: 0, burstTime: 8 },
        { pid: 'P2', arrivalTime: 1, burstTime: 4 },
        { pid: 'P3', arrivalTime: 2, burstTime: 9 },
        { pid: 'P4', arrivalTime: 3, burstTime: 5 }
      ],
      expectedProcessPid: 'P1',
      expectedProcessField: 'waitingTime',
      expectedValue: 9
    },
    explanation:
      'P1 jalan t=0..1 (sisa 7), disela P2(1..5), lalu P4(5..10), lalu P1 lanjut t=10..17 (CT=17). Maka TAT(P1)=17−0=17 dan WT(P1)=17−8=9.'
  },
  {
    id: 'q6-priority-np',
    category: 'Priority',
    difficulty: 'Menengah',
    question: 'Priority Non-Preemptive (angka kecil = prioritas tinggi): P1(AT=0, BT=5, Prio=3), P2(AT=1, BT=3, Prio=1), P3(AT=2, BT=4, Prio=2). Berapakah Waiting Time P3?',
    options: ['0', '4', '6', '10'],
    correctIndex: 2,
    verifyPreset: {
      algorithm: 'priority',
      processes: [
        { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 3 },
        { pid: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
        { pid: 'P3', arrivalTime: 2, burstTime: 4, priority: 2 }
      ],
      expectedProcessPid: 'P3',
      expectedProcessField: 'waitingTime',
      expectedValue: 6
    },
    explanation:
      'P1 berjalan penuh t=0..5 karena sudah mulai sebelum P2/P3 tiba. Di t=5, P2 (Prio=1) dipilih (5..8), lalu P3 (Prio=2) berjalan t=8..12. WT(P3) = 8 − 2 = 6.'
  },
  {
    id: 'q7-priority-p',
    category: 'Priority',
    difficulty: 'Lanjutan',
    question: 'Priority Preemptive (angka kecil = prioritas tinggi): P1(AT=0, BT=6, Prio=3) dan P2(AT=2, BT=3, Prio=1). Kapan P1 selesai dieksekusi (CT)?',
    options: ['6', '8', '9', '11'],
    correctIndex: 2,
    verifyPreset: {
      algorithm: 'priority-preemptive',
      processes: [
        { pid: 'P1', arrivalTime: 0, burstTime: 6, priority: 3 },
        { pid: 'P2', arrivalTime: 2, burstTime: 3, priority: 1 }
      ],
      expectedProcessPid: 'P1',
      expectedProcessField: 'completionTime',
      expectedValue: 9
    },
    explanation:
      'P1 berjalan t=0..2 (sisa 4), disela oleh P2 (Prio 1 < Prio 3) selama t=2..5, kemudian P1 melanjutkan sisa 4 unit pada t=5..9. Jadi CT(P1) = 9.'
  },
  {
    id: 'q8-rr-rt',
    category: 'Round Robin',
    difficulty: 'Menengah',
    question: 'Round Robin (q=2) pada P1(AT=0, BT=5), P2(AT=1, BT=3), P3(AT=2, BT=4). Berapakah Average Response Time (ART)?',
    options: ['1', '2.5', '5.67', '9.67'],
    correctIndex: 0,
    verifyPreset: {
      algorithm: 'round-robin',
      timeQuantum: 2,
      processes: [
        { pid: 'P1', arrivalTime: 0, burstTime: 5 },
        { pid: 'P2', arrivalTime: 1, burstTime: 3 },
        { pid: 'P3', arrivalTime: 2, burstTime: 4 }
      ],
      expectedField: 'averageResponseTime',
      expectedValue: 1
    },
    explanation:
      'Gantt dimulai P1(0..2), P2(2..4), P3(4..6). Maka First Start: P1=0 (RT=0), P2=2 (RT=2−1=1), P3=4 (RT=4−2=2). Average RT = (0 + 1 + 2) / 3 = 1.'
  },
  {
    id: 'q9-hrn',
    category: 'HRN',
    difficulty: 'Menengah',
    question: 'Pada algoritma HRN: P1(AT=0, BT=8), P2(AT=1, BT=4), P3(AT=2, BT=2), P4(AT=3, BT=1). Setelah P1 selesai di t=8, proses manakah yang dipilih berikutnya?',
    options: ['P2', 'P3', 'P4', 'Semua memiliki RR sama'],
    correctIndex: 2,
    verifyPreset: {
      algorithm: 'hrn',
      processes: [
        { pid: 'P1', arrivalTime: 0, burstTime: 8 },
        { pid: 'P2', arrivalTime: 1, burstTime: 4 },
        { pid: 'P3', arrivalTime: 2, burstTime: 2 },
        { pid: 'P4', arrivalTime: 3, burstTime: 1 }
      ],
      expectedOrder: ['P1', 'P4', 'P3', 'P2']
    },
    explanation:
      'Pada t=8: RR(P2)=(7+4)/4=2.75, RR(P3)=(6+2)/2=4.00, RR(P4)=(5+1)/1=6.00. Karena P4 memiliki Response Ratio tertinggi (6.00), P4 dipilih terlebih dahulu.'
  },
  {
    id: 'q10-phenomena',
    category: 'Konsep Dasar',
    difficulty: 'Dasar',
    question: 'Fenomena di mana banyak proses pendek tertahan lama di belakang satu proses berdurasi Burst Time sangat panjang pada FCFS disebut...',
    options: ['Starvation', 'Priority Inversion', 'Convoy Effect', 'Thrashing'],
    correctIndex: 2,
    explanation:
      'Convoy Effect adalah kelemahan klasik FCFS ketika proses ber-BT besar menguasai CPU lebih awal sehingga proses-proses kecil di belakangnya harus menunggu sangat lama.'
  },
  {
    id: 'q11-cpu-util',
    category: 'Metrik',
    difficulty: 'Dasar',
    question: 'Dengan FCFS: P1(AT=2, BT=3) dan P2(AT=7, BT=5). Berapakah persentase CPU Utilization dari t=0 hingga selesai?',
    options: ['50%', '66.67%', '75%', '100%'],
    correctIndex: 1,
    verifyPreset: {
      algorithm: 'fcfs',
      processes: [
        { pid: 'P1', arrivalTime: 2, burstTime: 3 },
        { pid: 'P2', arrivalTime: 7, burstTime: 5 }
      ],
      expectedSystemMetric: 'cpuUtilization',
      expectedValue: 66.67
    },
    explanation:
      'CPU IDLE pada t=0..2 (2u) dan t=5..7 (2u), sedangkan busy time = 3 + 5 = 8u dari total 12u. CPU Utilization = (8 / 12) × 100% = 66.67%.'
  },
  {
    id: 'q12-fcfs-tie',
    category: 'FCFS',
    difficulty: 'Menengah',
    question: 'Pada FCFS dengan urutan input: P1(AT=1, BT=6), P2(AT=1, BT=2), P3(AT=0, BT=3). Berapakah Average Waiting Time?',
    options: ['1.67', '2.33', '3.33', '4.00'],
    correctIndex: 2,
    verifyPreset: {
      algorithm: 'fcfs',
      processes: [
        { pid: 'P1', arrivalTime: 1, burstTime: 6 },
        { pid: 'P2', arrivalTime: 1, burstTime: 2 },
        { pid: 'P3', arrivalTime: 0, burstTime: 3 }
      ],
      expectedField: 'averageWaitingTime',
      expectedValue: 3.33
    },
    explanation:
      'P3 tiba lebih awal (t=0) sehingga berjalan t=0..3 (WT=0). P1 dan P2 sama-sama tiba di t=1; sesuai urutan input, P1 berjalan t=3..9 (WT=2) lalu P2 t=9..11 (WT=8). Rata-rata = (0+2+8)/3 = 3.33.'
  },
  {
    id: 'q13-sjf-arrival',
    category: 'SJF',
    difficulty: 'Menengah',
    question: 'SJF Non-Preemptive: P1(AT=0, BT=6), P2(AT=2, BT=2), P3(AT=5, BT=1). Berapakah Waiting Time P2?',
    options: ['0', '2', '4', '5'],
    correctIndex: 3,
    verifyPreset: {
      algorithm: 'sjf',
      processes: [
        { pid: 'P1', arrivalTime: 0, burstTime: 6 },
        { pid: 'P2', arrivalTime: 2, burstTime: 2 },
        { pid: 'P3', arrivalTime: 5, burstTime: 1 }
      ],
      expectedProcessPid: 'P2',
      expectedProcessField: 'waitingTime',
      expectedValue: 5
    },
    explanation:
      'P1 jalan penuh t=0..6. Di t=6, P2(BT=2) dan P3(BT=1) sudah tiba sehingga P3 dipilih lebih dulu (t=6..7), baru P2 (t=7..9). WT(P2) = 7 − 2 = 5.'
  },
  {
    id: 'q14-srtf-tie',
    category: 'SRTF',
    difficulty: 'Lanjutan',
    question: 'Pada SRTF: P1(AT=0, BT=4) dan P2(AT=2, BT=2). Saat P2 tiba di t=2, sisa BT P1 adalah 2. Berapakah total Context Switch yang terjadi?',
    options: ['0', '1', '2', '3'],
    correctIndex: 1,
    verifyPreset: {
      algorithm: 'srtf',
      processes: [
        { pid: 'P1', arrivalTime: 0, burstTime: 4 },
        { pid: 'P2', arrivalTime: 2, burstTime: 2 }
      ],
      expectedSystemMetric: 'contextSwitches',
      expectedValue: 1
    },
    explanation:
      'Karena sisa BT P1 (2) sama dengan BT P2 (2), tidak terjadi preemption. P1 tuntas di t=0..4, lalu hanya 1 kali context switch ke P2 (t=4..6).'
  },
  {
    id: 'q15-priority-desc',
    category: 'Priority',
    difficulty: 'Menengah',
    question: 'Priority Non-Preemptive dengan konvensi ANGKA BESAR = PRIORITAS TINGGI: P1(AT=0, BT=4, Prio=1), P2(AT=1, BT=3, Prio=5), P3(AT=1, BT=2, Prio=3). Berapakah Waiting Time P3?',
    options: ['0', '3', '4', '6'],
    correctIndex: 3,
    verifyPreset: {
      algorithm: 'priority',
      priorityOrder: 'desc',
      processes: [
        { pid: 'P1', arrivalTime: 0, burstTime: 4, priority: 1 },
        { pid: 'P2', arrivalTime: 1, burstTime: 3, priority: 5 },
        { pid: 'P3', arrivalTime: 1, burstTime: 2, priority: 3 }
      ],
      expectedProcessPid: 'P3',
      expectedProcessField: 'waitingTime',
      expectedValue: 6
    },
    explanation:
      'P1 jalan t=0..4. Di t=4, karena angka besar = prioritas tinggi, P2 (Prio=5) dipilih lebih dulu (t=4..7), kemudian P3 (t=7..9). WT(P3) = 7 − 1 = 6.'
  },
  {
    id: 'q16-rr-cs',
    category: 'Round Robin',
    difficulty: 'Lanjutan',
    question: 'Round Robin (q=2) pada P1(AT=0, BT=5), P2(AT=1, BT=3), P3(AT=2, BT=4). Berapakah jumlah Context Switch antarproses?',
    options: ['2', '4', '6', '7'],
    correctIndex: 2,
    verifyPreset: {
      algorithm: 'round-robin',
      timeQuantum: 2,
      processes: [
        { pid: 'P1', arrivalTime: 0, burstTime: 5 },
        { pid: 'P2', arrivalTime: 1, burstTime: 3 },
        { pid: 'P3', arrivalTime: 2, burstTime: 4 }
      ],
      expectedSystemMetric: 'contextSwitches',
      expectedValue: 6
    },
    explanation:
      'Gantt terdiri dari 7 segmen: P1(0–2), P2(2–4), P3(4–6), P1(6–8), P2(8–9), P3(9–11), P1(11–12), sehingga terjadi 6 kali pergantian proses di CPU.'
  },
  {
    id: 'q17-rr-large-q',
    category: 'Round Robin',
    difficulty: 'Dasar',
    question: 'Jika nilai Time Quantum (q) pada Round Robin sangat besar (melebihi seluruh Burst Time proses), maka perilaku penjadwalannya menyerupai algoritma...',
    options: ['SJF', 'Priority Scheduling', 'FCFS (FIFO)', 'HRN'],
    correctIndex: 2,
    explanation:
      'Jika Time Quantum >= Burst Time setiap proses, setiap proses selalu selesai dalam satu kali jatah slice tanpa preemption, sehingga perilakunya identik dengan FCFS (FIFO).'
  },
  {
    id: 'q18-hrn-tat',
    category: 'HRN',
    difficulty: 'Menengah',
    question: 'Pada algoritma HRN: P1(AT=0, BT=5), P2(AT=1, BT=2), P3(AT=1, BT=6). Berapakah Turnaround Time (TAT) proses P3?',
    options: ['6', '10', '12', '13'],
    correctIndex: 2,
    verifyPreset: {
      algorithm: 'hrn',
      processes: [
        { pid: 'P1', arrivalTime: 0, burstTime: 5 },
        { pid: 'P2', arrivalTime: 1, burstTime: 2 },
        { pid: 'P3', arrivalTime: 1, burstTime: 6 }
      ],
      expectedProcessPid: 'P3',
      expectedProcessField: 'turnaroundTime',
      expectedValue: 12
    },
    explanation:
      'P1 jalan t=0..5. Pada t=5: RR(P2)=(4+2)/2=3.00 sedangkan RR(P3)=(4+6)/6=1.67, maka P2 jalan t=5..7 lalu P3 t=7..13. TAT(P3) = CT − AT = 13 − 1 = 12.'
  }
];

export default QUIZ_QUESTIONS;
