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
  },
  {
    id: 'q19-concept-starvation',
    category: 'Konsep Dasar',
    difficulty: 'Menengah',
    question: 'Mengapa algoritma berbasis prioritas statis dan SJF/SRTF rentan menyebabkan starvation, dan teknik apa yang lazim dipakai OS untuk mengatasinya?',
    options: [
      'Karena proses dengan Burst Time kecil terus tertahan di belakang proses besar; diatasi dengan memperkecil Time Quantum.',
      'Karena proses berdurasi panjang atau prioritas rendah dapat terus-menerus tersisih oleh proses baru yang lebih pendek/prioritas tinggi; diatasi dengan mekanisme aging (seperti pada HRN).',
      'Karena CPU selalu berada pada kondisi IDLE; diatasi dengan mengurutkan PID secara alfabetis.',
      'Karena scheduler tidak memiliki Ready Queue; diatasi dengan menghapus proses baru.'
    ],
    correctIndex: 1,
    explanation:
      'Starvation (indefinite blocking) terjadi saat proses siap eksekusi tidak pernah mendapat CPU karena kalah prioritas/durasi dari aliran proses baru. Aging menaikkan prioritas proses secara bertahap seiring bertambahnya Waiting Time, konsep yang juga diterapkan pada HRN.'
  },
  {
    id: 'q20-concept-quantum-tradeoff',
    category: 'Konsep Dasar',
    difficulty: 'Lanjutan',
    question: 'Dalam perancangan Round Robin di sistem operasi nyata, apa dampak utama jika Time Quantum (q) ditetapkan TERLALU KECIL (mendekati durasi 1 kali context switch)?',
    options: [
      'Round Robin berubah menjadi identik dengan FCFS (FIFO).',
      'Terjadi Convoy Effect yang membuat proses panjang selalu mendominasi CPU.',
      'Frekuensi context switch melonjak tajam sehingga porsi overhead switching memakan waktu CPU efektif dan menurunkan efisiensi sistem.',
      'Response Time semua proses berubah menjadi 0 secara otomatis.'
    ],
    correctIndex: 2,
    explanation:
      'Time Quantum yang terlalu kecil memang mempercepat respons awal, tetapi memicu context switch berlebihan. Jika q mendekati waktu switching register/PCB, CPU menghabiskan banyak siklus untuk berpindah proses daripada mengeksekusi instruksi berguna.'
  },
  {
    id: 'q21-metrics-throughput',
    category: 'Metrik',
    difficulty: 'Menengah',
    question: 'Pada penjadwalan FCFS: P1(AT=0, BT=4), P2(AT=1, BT=3), dan P3(AT=2, BT=3). Berapakah Throughput sistem tersebut (proses selesai per satuan waktu)?',
    options: [
      '0.20 proses/unit',
      '0.30 proses/unit',
      '2.67 proses/unit',
      '3.33 proses/unit'
    ],
    correctIndex: 1,
    verifyPreset: {
      algorithm: 'fcfs',
      processes: [
        { pid: 'P1', arrivalTime: 0, burstTime: 4 },
        { pid: 'P2', arrivalTime: 1, burstTime: 3 },
        { pid: 'P3', arrivalTime: 2, burstTime: 3 }
      ],
      expectedSystemMetric: 'throughput',
      expectedValue: 0.3
    },
    explanation:
      'Ketiga proses tuntas pada total waktu eksekusi 10 unit (P1:0–4, P2:4–7, P3:7–10). Throughput = Jumlah Proses / Total Waktu = 3 / 10 = 0.30 proses/unit.'
  },
  {
    id: 'q22-metrics-tat-wt-link',
    category: 'Metrik',
    difficulty: 'Lanjutan',
    question: 'Menggunakan Priority Preemptive (angka kecil = prioritas tinggi): P1(AT=0, BT=6, Prio=3), P2(AT=1, BT=2, Prio=1), P3(AT=3, BT=4, Prio=2). Meskipun RT(P1)=0, berapakah Waiting Time P1 sebenarnya?',
    options: ['0', '2', '6', '12'],
    correctIndex: 2,
    verifyPreset: {
      algorithm: 'priority-preemptive',
      processes: [
        { pid: 'P1', arrivalTime: 0, burstTime: 6, priority: 3 },
        { pid: 'P2', arrivalTime: 1, burstTime: 2, priority: 1 },
        { pid: 'P3', arrivalTime: 3, burstTime: 4, priority: 2 }
      ],
      expectedProcessPid: 'P1',
      expectedProcessField: 'waitingTime',
      expectedValue: 6
    },
    explanation:
      'P1 langsung mendapat CPU di t=0 (RT=0), tetapi di t=1 disela P2 (1–3) lalu P3 (3–7) sebelum melanjutkan sisa 5u pada t=7..12. Jadi CT(P1)=12, TAT(P1)=12−0=12, dan WT(P1)=12−6=6 (seluruh jeda preemption t=1..7).'
  },
  {
    id: 'q23-fcfs-convoy',
    category: 'FCFS',
    difficulty: 'Lanjutan',
    question: 'Skenario klasik Convoy Effect di FCFS: P1(AT=0, BT=10), P2(AT=1, BT=1), P3(AT=2, BT=1). Berapakah Average Waiting Time (AWT) ketiga proses?',
    options: ['2', '4', '6', '10'],
    correctIndex: 2,
    verifyPreset: {
      algorithm: 'fcfs',
      processes: [
        { pid: 'P1', arrivalTime: 0, burstTime: 10 },
        { pid: 'P2', arrivalTime: 1, burstTime: 1 },
        { pid: 'P3', arrivalTime: 2, burstTime: 1 }
      ],
      expectedField: 'averageWaitingTime',
      expectedValue: 6
    },
    explanation:
      'P1 berjalan penuh t=0..10 (WT=0). Dua proses sangat singkat tertahan di belakangnya: P2 berjalan t=10..11 (WT=10−1=9) dan P3 t=11..12 (WT=11−2=9). AWT = (0 + 9 + 9) / 3 = 6.'
  },
  {
    id: 'q24-sjf-idle',
    category: 'SJF',
    difficulty: 'Dasar',
    question: 'Pada SJF Non-Preemptive dengan CPU IDLE di awal: P1(AT=3, BT=5), P2(AT=3, BT=2), P3(AT=4, BT=1). Urutan eksekusi proses yang benar adalah...',
    options: [
      'P1 → P2 → P3',
      'P2 → P3 → P1',
      'P3 → P2 → P1',
      'P2 → P1 → P3'
    ],
    correctIndex: 1,
    verifyPreset: {
      algorithm: 'sjf',
      processes: [
        { pid: 'P1', arrivalTime: 3, burstTime: 5 },
        { pid: 'P2', arrivalTime: 3, burstTime: 2 },
        { pid: 'P3', arrivalTime: 4, burstTime: 1 }
      ],
      expectedOrder: ['P2', 'P3', 'P1']
    },
    explanation:
      'CPU IDLE pada t=0..3. Di t=3, P1 dan P2 sama-sama tiba sehingga SJF memilih BT terkecil yaitu P2 (t=3..5). Pada t=5, P3 sudah tiba (BT=1) dan lebih pendek dari P1 (BT=5), maka urutan menjadi P2 → P3 → P1.'
  },
  {
    id: 'q25-sjf-starvation-case',
    category: 'SJF',
    difficulty: 'Lanjutan',
    question: 'SJF Non-Preemptive: P1(AT=0, BT=6), P2(AT=1, BT=3), P3(AT=3, BT=2), P4(AT=8, BT=2). Berapakah Average Turnaround Time (ATAT) keempat proses?',
    options: ['3', '5.5', '6.25', '7.5'],
    correctIndex: 2,
    verifyPreset: {
      algorithm: 'sjf',
      processes: [
        { pid: 'P1', arrivalTime: 0, burstTime: 6 },
        { pid: 'P2', arrivalTime: 1, burstTime: 3 },
        { pid: 'P3', arrivalTime: 3, burstTime: 2 },
        { pid: 'P4', arrivalTime: 8, burstTime: 2 }
      ],
      expectedField: 'averageTurnaroundTime',
      expectedValue: 6.25
    },
    explanation:
      'P1 jalan t=0..6 (TAT=6). Di t=6, P3(BT=2) lebih pendek dari P2(BT=3) sehingga P3 jalan t=6..8 (TAT=8−3=5). Di t=8, P4(BT=2) baru tiba namun langsung mengalahkan P2(BT=3) sehingga P4 jalan t=8..10 (TAT=2), baru P2 t=10..13 (TAT=12). ATAT = (6+5+2+12)/4 = 6.25.'
  },
  {
    id: 'q26-srtf-cascade',
    category: 'SRTF',
    difficulty: 'Menengah',
    question: 'Pada SRTF dengan preemption bertingkat: P1(AT=0, BT=8), P2(AT=2, BT=4), P3(AT=4, BT=1). Berapakah total Context Switch yang terjadi?',
    options: ['2', '3', '4', '5'],
    correctIndex: 2,
    verifyPreset: {
      algorithm: 'srtf',
      processes: [
        { pid: 'P1', arrivalTime: 0, burstTime: 8 },
        { pid: 'P2', arrivalTime: 2, burstTime: 4 },
        { pid: 'P3', arrivalTime: 4, burstTime: 1 }
      ],
      expectedSystemMetric: 'contextSwitches',
      expectedValue: 4
    },
    explanation:
      'Terjadi 2 kali preemption: (1) P1 jalan t=0..2 (sisa 6), disela P2 (BT=4) di t=2; (2) P2 jalan t=2..4 (sisa 2), disela P3 (BT=1) di t=4..5; lalu P2 lanjut t=5..7 dan P1 t=7..13. Total 5 segmen = 4 kali context switch.'
  },
  {
    id: 'q27-priority-cascade',
    category: 'Priority',
    difficulty: 'Lanjutan',
    question: 'Priority Preemptive (angka kecil = prioritas tinggi): P1(AT=0, BT=5, Prio=3), P2(AT=1, BT=4, Prio=2), P3(AT=2, BT=2, Prio=1). Berapakah Waiting Time P1?',
    options: ['0', '2', '6', '11'],
    correctIndex: 2,
    verifyPreset: {
      algorithm: 'priority-preemptive',
      processes: [
        { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 3 },
        { pid: 'P2', arrivalTime: 1, burstTime: 4, priority: 2 },
        { pid: 'P3', arrivalTime: 2, burstTime: 2, priority: 1 }
      ],
      expectedProcessPid: 'P1',
      expectedProcessField: 'waitingTime',
      expectedValue: 6
    },
    explanation:
      'Terjadi penyelaan berantai: P1(0–1, sisa 4) → disela P2(1–2, sisa 3) → disela P3(2–4, tuntas) → P2 lanjut t=4..7 (tuntas) → P1 baru melanjutkan sisa 4u pada t=7..11. Jadi WT(P1) = 11 − 0 − 5 = 6.'
  },
  {
    id: 'q28-rr-arrival-tie',
    category: 'Round Robin',
    difficulty: 'Menengah',
    question: 'Round Robin (q=2): P1(AT=0, BT=4), P2(AT=2, BT=3), P3(AT=3, BT=1). Saat t=2 quantum P1 habis bersamaan dengan datangnya P2. Sesuai aturan teori OS (proses baru masuk Ready Queue sebelum proses preempted di-requeue), bagaimana urutan segmen Gantt Chart-nya?',
    options: [
      'P1 → P1 → P2 → P3 → P2',
      'P1 → P2 → P1 → P3 → P2',
      'P1 → P2 → P3 → P1 → P2',
      'P1 → P3 → P2 → P1'
    ],
    correctIndex: 1,
    verifyPreset: {
      algorithm: 'round-robin',
      timeQuantum: 2,
      processes: [
        { pid: 'P1', arrivalTime: 0, burstTime: 4 },
        { pid: 'P2', arrivalTime: 2, burstTime: 3 },
        { pid: 'P3', arrivalTime: 3, burstTime: 1 }
      ],
      expectedOrder: ['P1', 'P2', 'P1', 'P3', 'P2']
    },
    explanation:
      'P1 jalan t=0..2 (sisa 2). Pada t=2, P2 yang baru tiba masuk antrean sebelum P1 dimasukkan kembali, sehingga P2 jalan t=2..4 (di t=3 P3 masuk belakang P1). Selanjutnya P1 tuntas t=4..6, lalu P3 t=6..7, dan sisa P2 t=7..8.'
  },
  {
    id: 'q29-hrn-aging',
    category: 'HRN',
    difficulty: 'Dasar',
    question: 'Pada rumus Highest Response Ratio Next (HRN), yaitu RR = (WT + BT) / BT = 1 + (WT / BT), apa alasan utama proses ber-Burst Time besar tetap berpeluang menang melawan proses baru?',
    options: [
      'Karena nilai Burst Time proses panjang otomatis dibagi dua setiap detik.',
      'Karena semakin lama proses menunggu, nilai WT terus bertambah sehingga rasio WT/BT naik melampaui proses yang baru tiba.',
      'Karena HRN selalu menghentikan proses berjalan setiap 1 unit waktu.',
      'Karena HRN menggunakan angka prioritas statis yang diinput user.'
    ],
    correctIndex: 1,
    explanation:
      'Berbeda dengan SJF murni yang hanya memandang BT, faktor WT di pembilang membuat rasio RR tumbuh seiring lama menunggu (mekanisme aging otomatis), sehingga proses ber-BT besar tidak mengalami starvation.'
  },
  {
    id: 'q30-hrn-5proc',
    category: 'HRN',
    difficulty: 'Lanjutan',
    question: 'Pada HRN (Non-Preemptive) dengan 5 proses: P1(AT=0, BT=3), P2(AT=2, BT=6), P3(AT=4, BT=4), P4(AT=6, BT=5), P5(AT=8, BT=2). Berapakah Average Waiting Time kelima proses?',
    options: ['3.2', '4', '4.8', '5.5'],
    correctIndex: 1,
    verifyPreset: {
      algorithm: 'hrn',
      processes: [
        { pid: 'P1', arrivalTime: 0, burstTime: 3 },
        { pid: 'P2', arrivalTime: 2, burstTime: 6 },
        { pid: 'P3', arrivalTime: 4, burstTime: 4 },
        { pid: 'P4', arrivalTime: 6, burstTime: 5 },
        { pid: 'P5', arrivalTime: 8, burstTime: 2 }
      ],
      expectedField: 'averageWaitingTime',
      expectedValue: 4
    },
    explanation:
      'P1(0–3, WT=0) → di t=3 hanya P2 siap: P2(3–9, WT=1) → di t=9 hitung RR(P3)=(5+4)/4=2.25, RR(P4)=(3+5)/5=1.60, RR(P5)=(1+2)/2=1.50, dipilih P3(9–13, WT=5) → di t=13: RR(P4)=(7+5)/5=2.40 vs RR(P5)=(5+2)/2=3.50, dipilih P5(13–15, WT=5) → P4(15–20, WT=9). AWT = (0+1+5+5+9)/5 = 4.'
  }
];

export default QUIZ_QUESTIONS;
