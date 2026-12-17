/**
 * CPU Scheduling Simulator - Learning Materials Data Store
 * Tanggung jawab: Menyimpan data silabus terstruktur (Modul A - G) dan konten materi pembelajaran
 * yang terpisah dari logika tampilan UI dan mesin algoritma.
 *
 * Tahap 1:
 * - Struktur lengkap 7 modul Materi Dasar (A s.d. G).
 * - Implementasi penuh Modul C: FCFS (FIFO) beserta contoh soal, Gantt Chart, tabel hasil,
 *   kelebihan & kekurangan, kesalahan umum, dan preset untuk tombol "Coba di Simulator".
 */

const LearningMaterials = {
  /**
   * Daftar seluruh modul Materi Dasar (A - G) sesuai silabus
   */
  modules: [
    {
      id: 'basics',
      code: 'A',
      title: 'Dasar CPU Scheduling',
      subtitle: 'Konsep fundamental penjadwalan prosesor',
      badge: 'Konsep Dasar',
      accentColor: 'blue',
      isImplemented: false,
      phaseLabel: 'Tahap 2',
      algorithmKey: null,
      topics: [
        'Pengertian CPU Scheduling',
        'Tujuan & Fungsi CPU Scheduling',
        'Process, CPU Burst, dan I/O Burst',
        'Ready Queue & Dispatcher',
        'Perbedaan Preemptive & Non-Preemptive'
      ]
    },
    {
      id: 'metrics',
      code: 'B',
      title: 'Parameter dan Metrik',
      subtitle: 'Variabel waktu dan rumus evaluasi performa',
      badge: 'Rumus & Metrik',
      accentColor: 'emerald',
      isImplemented: false,
      phaseLabel: 'Tahap 2',
      algorithmKey: null,
      topics: [
        'Arrival Time (AT) & Burst Time (BT)',
        'Completion Time (CT)',
        'Turnaround Time (TAT = CT - AT)',
        'Waiting Time (WT = TAT - BT)',
        'Response Time (RT = First Start - AT)'
      ]
    },
    {
      id: 'fcfs',
      code: 'C',
      title: 'FCFS / FIFO Scheduling',
      subtitle: 'First-Come, First-Served (First-In, First-Out)',
      badge: 'Non-Preemptive',
      accentColor: 'blue',
      isImplemented: true,
      phaseLabel: 'Tersedia',
      algorithmKey: 'fcfs',
      estimatedMinutes: 10,
      topics: [
        'Pengertian & Prinsip Antrean FIFO',
        'Aturan Tie-Breaker & Penanganan CPU IDLE',
        'Rumus CT, TAT, WT, RT',
        'Contoh Soal Lengkap & Gantt Chart',
        'Convoy Effect, Kelebihan, Kekurangan & Kesalahan Umum'
      ],
      content: {
        definition:
          'First-Come, First-Served (FCFS), atau dikenal juga sebagai First-In, First-Out (FIFO), adalah algoritma penjadwalan CPU paling sederhana yang mengalokasikan prosesor kepada proses berdasarkan urutan waktu kedatangannya di Ready Queue. Proses yang tiba lebih dahulu akan dilayani dan dieksekusi lebih dahulu sampai selesai.',
        howItWorks: [
          'Setiap proses yang masuk ke sistem dan siap dieksekusi ditempatkan di ekor antrean FIFO (Ready Queue).',
          'Proses diurutkan berdasarkan Arrival Time (AT) dari nilai terkecil ke terbesar. Jika dua atau lebih proses tiba pada waktu yang sama (AT identik), aturan tie-breaker menggunakan urutan kedatangan/input lebih awal.',
          'Ketika CPU bebas (idle), proses paling depan di Ready Queue diambil untuk dieksekusi.',
          'Karena bersifat Non-Preemptive, proses yang sedang memegang CPU tidak dapat dihentikan atau disela oleh proses baru hingga seluruh Burst Time (BT) proses tersebut tuntas.',
          'Apabila pada waktu tertentu belum ada proses yang tiba di Ready Queue sementara masih ada proses yang dijadwalkan datang, CPU berada dalam status IDLE hingga waktu kedatangan proses berikutnya.'
        ],
        characteristics: [
          { label: 'Sifat Eksekusi', value: 'Non-Preemptive (berjalan hingga selesai tanpa interupsi)' },
          { label: 'Struktur Antrean', value: 'FIFO Queue (First-In, First-Out)' },
          { label: 'Kriteria Pemilihan', value: 'Arrival Time (AT) terkecil' },
          { label: 'Risiko Starvation', value: 'Tidak ada (setiap proses pasti mendapat giliran)' }
        ],
        formulas: [
          {
            name: 'Completion Time (CT)',
            formula: 'CT = Waktu Mulai Eksekusi + Burst Time (BT)',
            note: 'Titik waktu saat proses selesai dieksekusi seluruhnya oleh CPU.'
          },
          {
            name: 'Turnaround Time (TAT)',
            formula: 'TAT = CT − AT',
            note: 'Total durasi proses berada di dalam sistem sejak tiba hingga selesai.'
          },
          {
            name: 'Waiting Time (WT)',
            formula: 'WT = TAT − BT',
            note: 'Total waktu proses menunggu di Ready Queue (pada FCFS Non-Preemptive juga sama dengan Waktu Mulai − AT).'
          },
          {
            name: 'Response Time (RT)',
            formula: 'RT = First Start Time − AT',
            note: 'Selisih waktu pertama kali proses mendapat CPU dengan waktu kedatangannya. Pada algoritma Non-Preemptive seperti FCFS, nilai RT selalu sama dengan WT.'
          }
        ],
        exampleCase: {
          description:
            'Diketahui 3 buah proses dengan data waktu kedatangan (Arrival Time) dan lama eksekusi (Burst Time) sebagai berikut:',
          processes: [
            { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 2 },
            { pid: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
            { pid: 'P3', arrivalTime: 2, burstTime: 4, priority: 3 }
          ],
          steps: [
            {
              time: 0,
              title: 't = 0: Memilih Proses Pertama (P1)',
              readyQueue: ['P1 (AT=0, BT=5)'],
              detail:
                'Pada t=0, hanya proses P1 yang sudah tiba di Ready Queue. CPU mengalokasikan eksekusi kepada P1 selama Burst Time-nya (5 satuan waktu). P1 berjalan non-preemptive dari t=0 hingga t=5.'
            },
            {
              time: 5,
              title: 't = 5: P1 Selesai, Memilih P2',
              readyQueue: ['P2 (AT=1, BT=3)', 'P3 (AT=2, BT=4)'],
              detail:
                'Saat P1 selesai pada t=5, proses P2 (tiba di t=1) dan P3 (tiba di t=2) sudah mengantre di Ready Queue. Berdasarkan prinsip FCFS, P2 dipilih karena tiba lebih awal daripada P3 (AT 1 < AT 2). P2 dieksekusi dari t=5 hingga t=8.'
            },
            {
              time: 8,
              title: 't = 8: P2 Selesai, Memilih P3',
              readyQueue: ['P3 (AT=2, BT=4)'],
              detail:
                'Setelah P2 selesai pada t=8, tersisa proses P3 di Ready Queue. P3 mulai dieksekusi pada t=8 selama 4 satuan waktu hingga selesai pada t=12.'
            }
          ],
          ganttChart: [
            { pid: 'P1', start: 0, end: 5, duration: 5, color: '#3B82F6' },
            { pid: 'P2', start: 5, end: 8, duration: 3, color: '#10B981' },
            { pid: 'P3', start: 8, end: 12, duration: 4, color: '#F59E0B' }
          ],
          totalTime: 12,
          results: [
            {
              pid: 'P1',
              at: 0,
              bt: 5,
              firstStart: 0,
              ct: 5,
              tat: 5,
              tatCalc: '5 − 0 = 5',
              wt: 0,
              wtCalc: '5 − 5 = 0',
              rt: 0,
              rtCalc: '0 − 0 = 0'
            },
            {
              pid: 'P2',
              at: 1,
              bt: 3,
              firstStart: 5,
              ct: 8,
              tat: 7,
              tatCalc: '8 − 1 = 7',
              wt: 4,
              wtCalc: '7 − 3 = 4',
              rt: 4,
              rtCalc: '5 − 1 = 4'
            },
            {
              pid: 'P3',
              at: 2,
              bt: 4,
              firstStart: 8,
              ct: 12,
              tat: 10,
              tatCalc: '12 − 2 = 10',
              wt: 6,
              wtCalc: '10 − 4 = 6',
              rt: 6,
              rtCalc: '8 − 2 = 6'
            }
          ],
          averages: {
            awt: 3.33,
            awtFormula: '(0 + 4 + 6) / 3 = 10 / 3 = 3.33',
            atat: 7.33,
            atatFormula: '(5 + 7 + 10) / 3 = 22 / 3 = 7.33',
            art: 3.33,
            artFormula: '(0 + 4 + 6) / 3 = 10 / 3 = 3.33'
          }
        },
        pros: [
          'Sangat mudah dipahami dan diimplementasikan menggunakan struktur data antrean (queue) sederhana.',
          'Overhead penjadwalan minimal karena tidak memerlukan perhitungan ulang prioritas atau pemindahan konteks (context switch) di tengah eksekusi.',
          'Bebas dari masalah starvation karena setiap proses yang masuk antrean pasti akan mendapatkan CPU pada gilirannya.'
        ],
        cons: [
          'Rentan terhadap Convoy Effect: proses dengan Burst Time kecil harus menunggu sangat lama apabila berada di belakang proses berdurasi Burst Time besar.',
          'Average Waiting Time (AWT) umumnya tidak optimal dibandingkan algoritma SJF.',
          'Kurang cocok untuk sistem interaktif atau time-sharing yang membutuhkan Response Time cepat bagi banyak pengguna sekaligus.'
        ],
        commonMistakes: [
          'Lupa mengurutkan tabel soal berdasarkan Arrival Time terlebih dahulu (langsung mengeksekusi sesuai urutan baris tabel padahal Arrival Time acak).',
          'Menganggap waktu mulai selalu t=0 meskipun proses paling awal tiba pada AT > 0 (seharusnya ada blok CPU IDLE terlebih dahulu).',
          'Keliru menghitung Turnaround Time dengan langsung menggunakan nilai CT tanpa dikurangi Arrival Time (TAT = CT − AT, bukan TAT = CT).',
          'Tertukar antara Waiting Time (WT) dan Completion Time (CT), atau lupa mengurangkan Burst Time dari TAT (WT = TAT − BT).'
        ],
        simulatorPreset: {
          algorithm: 'fcfs',
          timeQuantum: 2,
          processes: [
            { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 2 },
            { pid: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
            { pid: 'P3', arrivalTime: 2, burstTime: 4, priority: 3 }
          ]
        }
      }
    },
    {
      id: 'sjf',
      code: 'D',
      title: 'SJF Non-Preemptive',
      subtitle: 'Shortest Job First Scheduling',
      badge: 'Non-Preemptive',
      accentColor: 'emerald',
      isImplemented: false,
      phaseLabel: 'Tahap 2',
      algorithmKey: 'sjf',
      topics: [
        'Pengertian Shortest Job First',
        'Cara Memilih Burst Time Terkecil dari Ready Queue',
        'Sifat Non-Preemptive & Tie-Breaker',
        'Contoh Perhitungan & Gantt Chart',
        'Kelebihan, Kekurangan & Starvation'
      ]
    },
    {
      id: 'priority',
      code: 'E',
      title: 'Priority Scheduling',
      subtitle: 'Penjadwalan Berbasis Prioritas Non-Preemptive',
      badge: 'Non-Preemptive',
      accentColor: 'amber',
      isImplemented: false,
      phaseLabel: 'Tahap 2',
      algorithmKey: 'priority',
      topics: [
        'Pengertian & Konvensi Nilai Priority',
        'Aturan Pemilihan Proses yang Sudah Tiba',
        'Contoh Perhitungan Lengkap',
        'Masalah Starvation & Solusi Aging',
        'Kelebihan & Kekurangan'
      ]
    },
    {
      id: 'round-robin',
      code: 'F',
      title: 'Round Robin Scheduling',
      subtitle: 'Time-Sharing Preemptive dengan Time Quantum',
      badge: 'Preemptive',
      accentColor: 'blue',
      isImplemented: false,
      phaseLabel: 'Tahap 2',
      algorithmKey: 'round-robin',
      topics: [
        'Konsep Preemptive & Time Quantum',
        'Mekanisme Ready Queue Sirkular',
        'Pelacakan Remaining Burst Time',
        'Aturan Kedatangan Proses Baru vs Preemption',
        'Contoh Perhitungan & Perbedaan WT dengan RT'
      ]
    },
    {
      id: 'hrn',
      code: 'G',
      title: 'HRN Scheduling',
      subtitle: 'Highest Response Ratio Next',
      badge: 'Non-Preemptive',
      accentColor: 'indigo',
      isImplemented: false,
      phaseLabel: 'Tahap 2',
      algorithmKey: 'hrn',
      topics: [
        'Pengertian & Motivasi HRN (Dynamic Aging)',
        'Rumus Response Ratio RR = (WT + BT) / BT',
        'Perhitungan Ulang RR Setiap Keputusan CPU',
        'Contoh Soal Lengkap & Gantt Chart',
        'Kelebihan, Kekurangan & Pencegahan Starvation'
      ]
    }
  ],

  /**
   * Mengambil seluruh daftar modul
   */
  getAllModules() {
    return this.modules;
  },

  /**
   * Mengambil modul spesifik berdasarkan ID
   * @param {string} id
   */
  getModuleById(id) {
    return this.modules.find(m => m.id === id) || null;
  }
};

// Ekspor untuk Node.js testing dan browser window
if (typeof module !== 'undefined' && module.exports) {
  module.exports = LearningMaterials;
}
if (typeof window !== 'undefined') {
  window.LearningMaterials = LearningMaterials;
}
