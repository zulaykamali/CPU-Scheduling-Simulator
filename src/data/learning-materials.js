/**
 * CPU Scheduling Simulator - Learning Materials Data Store
 * Menyimpan silabus lengkap 7 Modul Materi Dasar (A - G) dengan konten terstruktur:
 * definisi, karakteristik, cara kerja, rumus, contoh kasus terverifikasi, kelebihan/kekurangan,
 * kesalahan umum, dan preset untuk "Coba di Simulator".
 */

import { runAlgorithmByKey } from './algorithms-meta.js';
import { GanttChartComponent } from '../components/gantt-chart.js';

function buildVerifiedExample(algoKey, processes, description, steps, timeQuantum = 2) {
  const sim = runAlgorithmByKey(algoKey, processes, timeQuantum);
  return {
    description,
    processes,
    timeQuantum,
    steps,
    ganttChart: sim.ganttChart.map(g => ({
      ...g,
      color: GanttChartComponent.getColor(g.pid)
    })),
    totalTime: sim.totalExecutionTime,
    results: sim.processResults.map(r => ({
      pid: r.pid,
      at: r.arrivalTime,
      bt: r.burstTime,
      priority: r.priority,
      firstStart: r.firstStartTime,
      ct: r.completionTime,
      tat: r.turnaroundTime,
      tatCalc: `${r.completionTime} − ${r.arrivalTime} = ${r.turnaroundTime}`,
      wt: r.waitingTime,
      wtCalc: `${r.turnaroundTime} − ${r.burstTime} = ${r.waitingTime}`,
      rt: r.responseTime,
      rtCalc: `${r.firstStartTime} − ${r.arrivalTime} = ${r.responseTime}`
    })),
    averages: {
      awt: sim.averageWaitingTime,
      awtFormula: `(${sim.processResults.map(r => r.waitingTime).join(' + ')}) / ${sim.processResults.length} = ${sim.averageWaitingTime}`,
      atat: sim.averageTurnaroundTime,
      atatFormula: `(${sim.processResults.map(r => r.turnaroundTime).join(' + ')}) / ${sim.processResults.length} = ${sim.averageTurnaroundTime}`,
      art: sim.averageResponseTime,
      artFormula: `(${sim.processResults.map(r => r.responseTime).join(' + ')}) / ${sim.processResults.length} = ${sim.averageResponseTime}`
    }
  };
}

export const LearningMaterials = {
  modules: [
    {
      id: 'basics',
      code: 'A',
      title: 'Dasar CPU Scheduling',
      subtitle: 'Konsep fundamental penjadwalan prosesor',
      badge: 'Konsep Dasar',
      accentColor: 'blue',
      isImplemented: true,
      phaseLabel: 'Tersedia',
      algorithmKey: 'fcfs',
      estimatedMinutes: 8,
      topics: [
        'Pengertian CPU Scheduling',
        'Tujuan & Fungsi CPU Scheduling',
        'Process, CPU Burst, dan I/O Burst',
        'Ready Queue & Dispatcher',
        'Perbedaan Preemptive & Non-Preemptive'
      ],
      content: {
        definition:
          'CPU Scheduling adalah mekanisme sistem operasi untuk menentukan proses mana di dalam Ready Queue yang berhak menggunakan CPU saat CPU tersedia. Tujuannya memaksimalkan utilisasi prosesor, menjaga keadilan antarproses, dan meminimalkan waktu tunggu maupun waktu respons.',
        howItWorks: [
          'Setiap proses yang siap dieksekusi namun belum memperoleh CPU berada di antrean Ready Queue.',
          'Eksekusi program umumnya terdiri dari siklus bergantian antara CPU Burst (komputasi di CPU) dan I/O Burst (menunggu perangkat I/O).',
          'Short-term Scheduler (CPU Scheduler) memilih satu proses dari Ready Queue berdasarkan kebijakan algoritma tertentu.',
          'Dispatcher menyerahkan kendali CPU kepada proses terpilih dengan melakukan context switch, mengubah mode ke user mode, dan melompat ke instruksi program.',
          'Pada penjadwalan Non-Preemptive, proses memegang CPU hingga selesai atau memblokir diri; pada Preemptive, proses dapat disela oleh scheduler di tengah eksekusi.'
        ],
        characteristics: [
          { label: 'Tujuan Utama', value: 'CPU Utilization tinggi, Throughput maksimal, WT/TAT/RT minimal' },
          { label: 'Komponen Kunci', value: 'Ready Queue, Scheduler, dan Dispatcher (Context Switch)' },
          { label: 'Non-Preemptive', value: 'Proses berjalan sampai tuntas/menunggu I/O tanpa interupsi paksa' },
          { label: 'Preemptive', value: 'CPU dapat diambil alih jika proses lebih penting/singkat tiba atau quantum habis' }
        ],
        formulas: [
          {
            name: 'CPU Utilization',
            formula: 'CPU Util = (Total Busy Time / Total Execution Time) × 100%',
            note: 'Mengukur persentase waktu CPU benar-benar bekerja dibanding waktu total (termasuk IDLE).'
          },
          {
            name: 'Throughput',
            formula: 'Throughput = Jumlah Proses Selesai / Total Execution Time',
            note: 'Jumlah rata-rata proses yang berhasil diselesaikan per satuan waktu.'
          }
        ],
        exampleCase: null,
        pros: [
          'Pemahaman konsep Preemptive vs Non-Preemptive mencegah kesalahan interpretasi di semua algoritma.',
          'Menyadari biaya context switch membantu memilih Time Quantum yang seimbang pada sistem nyata.'
        ],
        cons: [
          'Terlalu sering melakukan preemption meningkatkan overhead context switch sehingga waktu efektif CPU berkurang.'
        ],
        commonMistakes: [
          'Mengira proses yang belum tiba (AT > currentTime) sudah boleh dimasukkan ke Ready Queue.',
          'Melupakan kondisi CPU IDLE ketika seluruh proses sebelumnya sudah selesai tetapi proses berikutnya belum tiba.'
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
      id: 'metrics',
      code: 'B',
      title: 'Parameter dan Metrik',
      subtitle: 'Variabel waktu dan rumus evaluasi performa',
      badge: 'Rumus & Metrik',
      accentColor: 'emerald',
      isImplemented: true,
      phaseLabel: 'Tersedia',
      algorithmKey: 'round-robin',
      estimatedMinutes: 8,
      topics: [
        'Arrival Time (AT) & Burst Time (BT)',
        'Completion Time (CT)',
        'Turnaround Time (TAT = CT - AT)',
        'Waiting Time (WT = TAT - BT)',
        'Response Time (RT = First Start - AT)'
      ],
      content: {
        definition:
          'Untuk mengevaluasi dan membandingkan kualitas algoritma CPU Scheduling secara objektif, sistem operasi menggunakan empat metrik waktu utama per proses (CT, TAT, WT, RT) beserta nilai rata-ratanya serta metrik sistem seperti CPU Utilization dan Context Switches.',
        howItWorks: [
          'Arrival Time (AT) adalah waktu saat proses pertama kali masuk ke Ready Queue.',
          'Burst Time (BT) adalah total durasi CPU yang dibutuhkan proses hingga tuntas.',
          'Completion Time (CT) dibaca dari batas kanan blok terakhir proses tersebut pada Gantt Chart.',
          'Turnaround Time (TAT = CT − AT) menghitung total waktu proses sejak datang hingga selesai (menunggu + eksekusi).',
          'Waiting Time (WT = TAT − BT) adalah akumulasi waktu proses mengantre tanpa dieksekusi CPU.',
          'Response Time (RT = First Start − AT) mengukur jeda dari kedatangan hingga pertama kali disentuh CPU — krusial pada algoritma preemptive seperti Round Robin dan SRTF.'
        ],
        characteristics: [
          { label: 'Non-Preemptive', value: 'Nilai RT selalu sama dengan WT karena proses tidak pernah dijeda' },
          { label: 'Preemptive', value: 'RT bisa jauh lebih kecil dari WT (contoh pada Round Robin & SRTF)' },
          { label: 'Verifikasi Cepat', value: 'Total Burst Time + Total IDLE selalu sama dengan Makespan (CT akhir)' },
          { label: 'Standar Evaluasi', value: 'Semakin kecil Avg WT, Avg TAT, dan Avg RT, semakin responsif/efisien' }
        ],
        formulas: [
          { name: 'Turnaround Time (TAT)', formula: 'TAT = CT − AT', note: 'Selisih waktu selesai terhadap waktu tiba.' },
          { name: 'Waiting Time (WT)', formula: 'WT = TAT − BT', note: 'Selalu bernilai >= 0.' },
          { name: 'Response Time (RT)', formula: 'RT = First Start − AT', note: 'Jangan gunakan (CT − BT) − AT pada algoritma preemptive!' },
          { name: 'Rata-rata Metrik', formula: 'Avg = (Σ Nilai Proses) / N', note: 'Dibulatkan hingga 2 angka di belakang koma.' }
        ],
        exampleCase: buildVerifiedExample(
          'round-robin',
          [
            { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 2 },
            { pid: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
            { pid: 'P3', arrivalTime: 2, burstTime: 4, priority: 3 }
          ],
          'Perhatikan pada contoh Round Robin (q=2) berikut bahwa nilai Waiting Time dan Response Time berbeda karena proses mengalami preemption:',
          [
            { time: 0, title: 't = 0: P1 Mulai (First Start P1 = 0)', readyQueue: ['P1'], detail: 'P1 mendapat CPU pertama kali di t=0, sehingga RT(P1) = 0 − 0 = 0.' },
            { time: 2, title: 't = 2: P2 Mulai (First Start P2 = 2)', readyQueue: ['P2', 'P3', 'P1'], detail: 'P2 pertama kali berjalan di t=2 (RT=1), meski nanti sempat dijeda dan baru selesai di t=9 (WT=5).' },
            { time: 4, title: 't = 4: P3 Mulai (First Start P3 = 4)', readyQueue: ['P3', 'P1', 'P2'], detail: 'P3 pertama kali berjalan di t=4 (RT=2) dan selesai tuntas di t=11 (WT=5).' }
          ],
          2
        ),
        pros: [
          'Memahami perbedaan WT dan RT mencegah kekeliruan fatal saat menghitung soal Round Robin dan SRTF.'
        ],
        cons: [
          'Mengoptimalkan satu metrik (misal Avg WT dengan SJF) bisa mengorbankan keadilan atau Response Time proses panjang.'
        ],
        commonMistakes: [
          'Menghitung Response Time dengan rumus (CT − BT) − AT pada soal Preemptive — rumus itu hanya valid untuk Non-Preemptive.',
          'Lupa mengurangi Arrival Time saat menghitung TAT.'
        ],
        simulatorPreset: {
          algorithm: 'round-robin',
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
          'First-Come, First-Served (FCFS), atau First-In, First-Out (FIFO), mengalokasikan CPU berdasarkan urutan waktu kedatangan di Ready Queue. Proses yang tiba lebih awal dieksekusi lebih dahulu hingga selesai tanpa interupsi.',
        howItWorks: [
          'Urutkan proses berdasarkan Arrival Time (AT) dari terkecil ke terbesar. Jika AT sama, gunakan urutan input awal sebagai tie-breaker.',
          'Jika waktu saat ini lebih kecil dari AT proses berikutnya saat Ready Queue kosong, CPU masuk kondisi IDLE hingga proses tersebut tiba.',
          'Proses terpilih dieksekusi secara Non-Preemptive selama penuh Burst Time-nya hingga tuntas.'
        ],
        characteristics: [
          { label: 'Sifat Eksekusi', value: 'Non-Preemptive (berjalan hingga selesai tanpa interupsi)' },
          { label: 'Struktur Antrean', value: 'FIFO Queue (First-In, First-Out)' },
          { label: 'Kriteria Pemilihan', value: 'Arrival Time (AT) terkecil' },
          { label: 'Risiko Starvation', value: 'Tidak ada (setiap proses pasti mendapat giliran)' }
        ],
        formulas: [
          { name: 'Completion Time (CT)', formula: 'CT = Waktu Mulai + BT', note: 'Titik selesai proses di Gantt Chart.' },
          { name: 'Turnaround Time (TAT)', formula: 'TAT = CT − AT', note: 'Total waktu di dalam sistem.' },
          { name: 'Waiting Time (WT)', formula: 'WT = TAT − BT', note: 'Pada FCFS sama dengan Waktu Mulai − AT.' },
          { name: 'Response Time (RT)', formula: 'RT = First Start − AT', note: 'Pada FCFS selalu identik dengan WT.' }
        ],
        exampleCase: buildVerifiedExample(
          'fcfs',
          [
            { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 2 },
            { pid: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
            { pid: 'P3', arrivalTime: 2, burstTime: 4, priority: 3 }
          ],
          'Diketahui 3 proses berikut dengan penjadwalan FCFS (FIFO):',
          [
            { time: 0, title: 't = 0: Memilih P1', readyQueue: ['P1'], detail: 'Hanya P1 yang sudah tiba pada t=0, berjalan penuh selama 5u hingga t=5.' },
            { time: 5, title: 't = 5: Memilih P2', readyQueue: ['P2', 'P3'], detail: 'P2 (AT=1) tiba lebih dulu dibanding P3 (AT=2), sehingga dieksekusi t=5..8.' },
            { time: 8, title: 't = 8: Memilih P3', readyQueue: ['P3'], detail: 'P3 dijalankan terakhir dari t=8 hingga selesai pada t=12.' }
          ]
        ),
        pros: [
          'Sangat mudah diimplementasikan menggunakan struktur antrean FIFO.',
          'Overhead rendah karena tidak ada context switch di tengah eksekusi.',
          'Bebas dari starvation.'
        ],
        cons: [
          'Rentan Convoy Effect: proses pendek tertahan lama di belakang proses berdurasi besar.',
          'Average Waiting Time sering tidak optimal.'
        ],
        commonMistakes: [
          'Lupa mengurutkan proses berdasarkan AT terlebih dahulu saat AT tidak berurutan di tabel soal.',
          'Memulai dari t=0 padahal proses pertama baru tiba pada AT > 0 (melewatkan blok IDLE).'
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
      title: 'SJF & SRTF Scheduling',
      subtitle: 'Shortest Job First (Non-Preemptive & Preemptive/SRTF)',
      badge: 'NP & Preemptive',
      accentColor: 'emerald',
      isImplemented: true,
      phaseLabel: 'Tersedia',
      algorithmKey: 'srtf',
      estimatedMinutes: 12,
      topics: [
        'Prinsip Shortest Job First (Non-Preemptive)',
        'Shortest Remaining Time First (SRTF / Preemptive)',
        'Aturan Tie-Breaker Saat Burst Sama',
        'Perbandingan Hasil SJF vs SRTF',
        'Risiko Starvation pada Proses Panjang'
      ],
      content: {
        definition:
          'Shortest Job First (SJF) memilih proses dengan kebutuhan CPU tersingkat di antara proses yang sudah tiba di Ready Queue. Varian Non-Preemptive menjalankan proses hingga tuntas, sedangkan varian Preemptive (SRTF) mengevaluasi ulang setiap ada kedatangan proses baru dan menyela jika sisa waktu pendatang lebih kecil.',
        howItWorks: [
          'Kumpulkan seluruh proses yang sudah tiba (AT <= currentTime) ke Ready Queue.',
          'SJF Non-Preemptive memilih proses dengan Burst Time (BT) terkecil saat CPU bebas dan mengeksekusinya sampai selesai.',
          'SJF Preemptive (SRTF) membandingkan sisa waktu proses berjalan dengan BT proses yang baru tiba; preemption terjadi hanya jika sisa waktu pendatang STRICTLY lebih kecil.',
          'Jika terjadi nilai BT/sisa sama, tie-breaker menggunakan Arrival Time terkecil lalu urutan input.'
        ],
        characteristics: [
          { label: 'Optimasi', value: 'Menghasilkan Average Waiting Time minimum secara teoritis' },
          { label: 'SJF (NP)', value: 'Tidak menyela proses yang sedang berjalan' },
          { label: 'SRTF (P)', value: 'Dapat mempreempt proses berjalan saat proses lebih pendek tiba' },
          { label: 'Risiko', value: 'Starvation pada proses ber-BT besar jika proses pendek terus datang' }
        ],
        formulas: [
          { name: 'Kriteria SJF (NP)', formula: 'min(Burst Time) untuk AT <= t', note: 'Dievaluasi setiap CPU selesai mengeksekusi proses.' },
          { name: 'Kriteria SRTF (P)', formula: 'min(Remaining Time) pada setiap event', note: 'Preempt jika Remaining(baru) < Remaining(aktif).' }
        ],
        exampleCase: buildVerifiedExample(
          'srtf',
          [
            { pid: 'P1', arrivalTime: 0, burstTime: 8, priority: 3 },
            { pid: 'P2', arrivalTime: 1, burstTime: 4, priority: 2 },
            { pid: 'P3', arrivalTime: 2, burstTime: 9, priority: 4 },
            { pid: 'P4', arrivalTime: 3, burstTime: 5, priority: 1 }
          ],
          'Contoh klasik SRTF (Preemptive) — perhatikan bagaimana P2 menyela P1 pada t=1:',
          [
            { time: 0, title: 't = 0: P1 Mulai', readyQueue: ['P1'], detail: 'Hanya P1 tersedia (BT=8). P1 berjalan dari t=0 sampai t=1 saat P2 tiba.' },
            { time: 1, title: 't = 1: P2 Menyela P1', readyQueue: ['P2(4)', 'P1(7)'], detail: 'Sisa BT P1 = 7, sedangkan P2 baru tiba dengan BT = 4 (< 7). CPU beralih ke P2 hingga selesai di t=5.' },
            { time: 5, title: 't = 5: P4 Dipilih', readyQueue: ['P4(5)', 'P1(7)', 'P3(9)'], detail: 'P4 memiliki sisa terkecil (5), berjalan t=5..10. Lalu P1 (7) di t=10..17, dan P3 (9) di t=17..26.' }
          ]
        ),
        pros: [
          'Average Waiting Time dan Average Turnaround Time paling rendah dibanding FCFS maupun RR.',
          'SRTF merespons proses pendek dengan sangat cepat.'
        ],
        cons: [
          'Burst Time di sistem nyata sulit diketahui secara pasti sebelum proses selesai.',
          'Proses berdurasi panjang berisiko mengalami starvation.'
        ],
        commonMistakes: [
          'Memilih proses dengan BT terpendek padahal proses tersebut belum tiba pada waktu t saat keputusan diambil.',
          'Melakukan preemption di SRTF padahal sisa BT pendatang sama besar (seharusnya hanya jika strictly lebih kecil).'
        ],
        simulatorPreset: {
          algorithm: 'srtf',
          timeQuantum: 2,
          processes: [
            { pid: 'P1', arrivalTime: 0, burstTime: 8, priority: 3 },
            { pid: 'P2', arrivalTime: 1, burstTime: 4, priority: 2 },
            { pid: 'P3', arrivalTime: 2, burstTime: 9, priority: 4 },
            { pid: 'P4', arrivalTime: 3, burstTime: 5, priority: 1 }
          ]
        }
      }
    },
    {
      id: 'priority',
      code: 'E',
      title: 'Priority Scheduling',
      subtitle: 'Penjadwalan Prioritas (Non-Preemptive & Preemptive)',
      badge: 'NP & Preemptive',
      accentColor: 'amber',
      isImplemented: true,
      phaseLabel: 'Tersedia',
      algorithmKey: 'priority-preemptive',
      estimatedMinutes: 10,
      topics: [
        'Pengertian & Konvensi Nilai Priority',
        'Non-Preemptive vs Preemptive Priority',
        'Contoh Perhitungan Lengkap',
        'Masalah Starvation & Solusi Aging',
        'Kelebihan & Kekurangan'
      ],
      content: {
        definition:
          'Priority Scheduling mengalokasikan CPU kepada proses yang memiliki tingkat kepentingan tertinggi. Dalam konvensi standar aplikasi ini (dan banyak buku teks OS), angka prioritas yang lebih kecil menunjukkan prioritas yang lebih tinggi (misalnya Priority 1 > Priority 3).',
        howItWorks: [
          'Setiap proses diberi nilai bilangan bulat Priority (>= 1).',
          'Pada Priority Non-Preemptive, proses berprioritas tertinggi di Ready Queue berjalan hingga tuntas.',
          'Pada Priority Preemptive, setiap kedatangan proses baru berprioritas lebih tinggi langsung menyela proses berjalan.',
          'Solusi klasik terhadap starvation pada prioritas rendah adalah Aging (menaikkan prioritas proses secara bertahap seiring waktu menunggu).'
        ],
        characteristics: [
          { label: 'Konvensi Skala', value: 'Angka lebih kecil = Prioritas lebih tinggi (1 paling tinggi)' },
          { label: 'Varian', value: 'Non-Preemptive & Preemptive' },
          { label: 'Tie-Breaker', value: 'Arrival Time terkecil, lalu urutan input' },
          { label: 'Risiko Utama', value: 'Starvation pada prioritas rendah (diatasi dengan Aging)' }
        ],
        formulas: [
          { name: 'Kriteria Pemilihan', formula: 'min(Priority) untuk AT <= t', note: 'Berlaku untuk konvensi angka kecil = prioritas tinggi.' }
        ],
        exampleCase: buildVerifiedExample(
          'priority-preemptive',
          [
            { pid: 'P1', arrivalTime: 0, burstTime: 6, priority: 4 },
            { pid: 'P2', arrivalTime: 2, burstTime: 3, priority: 1 },
            { pid: 'P3', arrivalTime: 4, burstTime: 4, priority: 2 },
            { pid: 'P4', arrivalTime: 5, burstTime: 2, priority: 3 }
          ],
          'Contoh Priority Scheduling Preemptive (angka lebih kecil = prioritas lebih tinggi):',
          [
            { time: 0, title: 't = 0: P1 Mulai (Priority 4)', readyQueue: ['P1'], detail: 'Hanya P1 tersedia pada t=0, berjalan sampai t=2.' },
            { time: 2, title: 't = 2: P2 (Priority 1) Menyela P1', readyQueue: ['P2(P1)', 'P1(P4, sisa 4)'], detail: 'P2 tiba dengan Priority 1 yang lebih tinggi dari P1 (Priority 4). P2 berjalan t=2..5.' },
            { time: 5, title: 't = 5: P3 (Priority 2) Dipilih', readyQueue: ['P3(P2)', 'P4(P3)', 'P1(P4)'], detail: 'P3 menang melawan P4 dan P1, berjalan t=5..9, disusul P4 (t=9..11) dan sisa P1 (t=11..15).' }
          ]
        ),
        pros: [
          'Tugas kritis/mendesak langsung mendapat CPU lebih dulu (terutama mode Preemptive).'
        ],
        cons: [
          'Proses berprioritas rendah bisa mengalami starvation bila tugas berprioritas tinggi terus berdatangan.'
        ],
        commonMistakes: [
          'Tertukar konvensi prioritas (menganggap angka besar = prioritas tinggi padahal soal memakai angka kecil = tinggi).'
        ],
        simulatorPreset: {
          algorithm: 'priority-preemptive',
          timeQuantum: 2,
          processes: [
            { pid: 'P1', arrivalTime: 0, burstTime: 6, priority: 4 },
            { pid: 'P2', arrivalTime: 2, burstTime: 3, priority: 1 },
            { pid: 'P3', arrivalTime: 4, burstTime: 4, priority: 2 },
            { pid: 'P4', arrivalTime: 5, burstTime: 2, priority: 3 }
          ]
        }
      }
    },
    {
      id: 'round-robin',
      code: 'F',
      title: 'Round Robin Scheduling',
      subtitle: 'Time-Sharing Preemptive dengan Time Quantum',
      badge: 'Preemptive',
      accentColor: 'blue',
      isImplemented: true,
      phaseLabel: 'Tersedia',
      algorithmKey: 'round-robin',
      estimatedMinutes: 12,
      topics: [
        'Konsep Preemptive & Time Quantum',
        'Mekanisme Ready Queue Sirkular',
        'Pelacakan Remaining Burst Time',
        'Aturan Kedatangan Proses Baru vs Preemption',
        'Contoh Perhitungan & Perbedaan WT dengan RT'
      ],
      content: {
        definition:
          'Round Robin (RR) adalah algoritma penjadwalan preemptive yang dirancang khusus untuk sistem time-sharing. Setiap proses di Ready Queue FIFO diberi jatah waktu maksimal sebesar Time Quantum (q); jika belum selesai, proses dikembalikan ke ekor antrean.',
        howItWorks: [
          'Ambil proses terdepan dari Ready Queue FIFO dan eksekusi selama min(q, remainingTime).',
          'Proses baru yang tiba selama rentang time slice (termasuk tepat saat slice berakhir) dimasukkan ke ekor Ready Queue TERLEBIH DAHULU.',
          'Jika proses yang baru saja berjalan masih memiliki sisa Burst Time > 0, baru kemudian proses tersebut dikembalikan ke ekor Ready Queue.',
          'Ulangi hingga seluruh proses memiliki sisa Burst Time = 0.'
        ],
        characteristics: [
          { label: 'Sifat Eksekusi', value: 'Preemptive berbasis Time Quantum (q)' },
          { label: 'Struktur Antrean', value: 'FIFO Queue Sirkular' },
          { label: 'Kelebihan Utama', value: 'Adil, bebas starvation, Response Time sangat baik' },
          { label: 'Trade-off Quantum', value: 'q terlalu kecil → banyak context switch; q sangat besar → seperti FCFS' }
        ],
        formulas: [
          { name: 'Durasi Slice', formula: 'Slice = min(Time Quantum, Remaining BT)', note: 'Bila sisa BT < q, CPU langsung lanjut tanpa menunggu sisa q.' },
          { name: 'Response Time', formula: 'RT = First Start − AT', note: 'Umumnya sangat rendah pada Round Robin.' }
        ],
        exampleCase: buildVerifiedExample(
          'round-robin',
          [
            { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 2 },
            { pid: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
            { pid: 'P3', arrivalTime: 2, burstTime: 4, priority: 3 }
          ],
          'Simulasi Round Robin dengan Time Quantum q = 2:',
          [
            { time: 0, title: 't = 0–2: Slice P1 (q=2)', readyQueue: ['P2', 'P1(sisa 3)'], detail: 'P1 jalan 2u (sisa 3). P2 tiba di t=1 dan P3 tiba di t=2 sebelum P1 dikembalikan ke ekor antrean.' },
            { time: 2, title: 't = 2–4: Slice P2 (q=2)', readyQueue: ['P3', 'P1(sisa 3)', 'P2(sisa 1)'], detail: 'P2 jalan 2u (sisa 1), kembali ke ekor antrean di belakang P1.' },
            { time: 4, title: 't = 4–12: Giliran Berlanjut Hingga Tuntas', readyQueue: ['P1', 'P2', 'P3'], detail: 'P3 (4–6), P1 (6–8), P2 selesai (8–9), P3 selesai (9–11), dan P1 selesai (11–12).' }
          ],
          2
        ),
        pros: [
          'Setiap proses mendapat porsi CPU yang adil tanpa ada yang mengalami starvation.',
          'Response Time rendah sehingga ideal untuk sistem interaktif.'
        ],
        cons: [
          'Average Waiting Time umumnya lebih tinggi daripada SJF/SRTF.',
          'Pemilihan Time Quantum terlalu kecil menghasilkan terlalu banyak context switch.'
        ],
        commonMistakes: [
          'Mengembalikan proses ter-preempt ke antrean SEBELUM proses baru yang tiba pada detik sliceEnd.',
          'Tetap membiarkan CPU menganggur sepanjang sisa quantum padahal proses sudah selesai lebih cepat (Remaining BT < q).'
        ],
        simulatorPreset: {
          algorithm: 'round-robin',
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
      id: 'hrn',
      code: 'G',
      title: 'HRN Scheduling',
      subtitle: 'Highest Response Ratio Next',
      badge: 'Non-Preemptive',
      accentColor: 'indigo',
      isImplemented: true,
      phaseLabel: 'Tersedia',
      algorithmKey: 'hrn',
      estimatedMinutes: 10,
      topics: [
        'Pengertian & Motivasi HRN (Dynamic Aging)',
        'Rumus Response Ratio RR = (WT + BT) / BT',
        'Perhitungan Ulang RR Setiap Keputusan CPU',
        'Contoh Soal Lengkap & Gantt Chart',
        'Kelebihan, Kekurangan & Pencegahan Starvation'
      ],
      content: {
        definition:
          'Highest Response Ratio Next (HRN) adalah algoritma Non-Preemptive yang menggabungkan keunggulan FCFS dan SJF. Setiap kali CPU bebas, HRN menghitung nilai Response Ratio untuk seluruh proses di Ready Queue dan memilih nilai tertinggi, sehingga proses pendek tetap diprioritaskan namun proses panjang yang menunggu lama otomatis naik prioritasnya (dynamic aging).',
        howItWorks: [
          'Saat CPU bebas pada waktu currentTime, ambil semua proses yang sudah tiba (AT <= currentTime).',
          'Hitung Waiting Time sementara: WT = currentTime − Arrival Time.',
          'Hitung Response Ratio: RR = (WT + BT) / BT = 1 + (WT / BT).',
          'Pilih proses dengan RR tertinggi dan jalankan sampai tuntas (Non-Preemptive).'
        ],
        characteristics: [
          { label: 'Sifat Eksekusi', value: 'Non-Preemptive dengan prioritas dinamis' },
          { label: 'Mekanisme Anti-Starvation', value: 'Dynamic Aging otomatis lewat kenaikan WT' },
          { label: 'Kriteria Pemilihan', value: 'Response Ratio (RR) tertinggi' },
          { label: 'Keseimbangan', value: 'Kompromi antara keadilan FCFS dan efisiensi SJF' }
        ],
        formulas: [
          { name: 'Response Ratio (RR)', formula: 'RR = (WT + BT) / BT = 1 + (WT / BT)', note: 'WT dihitung dari currentTime − AT pada saat keputusan CPU.' }
        ],
        exampleCase: buildVerifiedExample(
          'hrn',
          [
            { pid: 'P1', arrivalTime: 0, burstTime: 8, priority: 1 },
            { pid: 'P2', arrivalTime: 1, burstTime: 4, priority: 2 },
            { pid: 'P3', arrivalTime: 2, burstTime: 2, priority: 3 },
            { pid: 'P4', arrivalTime: 3, burstTime: 1, priority: 4 }
          ],
          'Contoh perhitungan dinamis Response Ratio pada HRN:',
          [
            { time: 0, title: 't = 0: P1 Mulai (BT=8)', readyQueue: ['P1'], detail: 'Hanya P1 tiba di t=0, dieksekusi non-preemptive hingga t=8.' },
            { time: 8, title: 't = 8: Hitung RR P2, P3, P4', readyQueue: ['P4 (RR=6.00)', 'P3 (RR=4.00)', 'P2 (RR=2.75)'], detail: 'Pada t=8: P2 RR=(7+4)/4=2.75; P3 RR=(6+2)/2=4.00; P4 RR=(5+1)/1=6.00. P4 dipilih (t=8..9).' },
            { time: 9, title: 't = 9: Hitung Ulang RR P2 & P3', readyQueue: ['P3 (RR=4.50)', 'P2 (RR=3.00)'], detail: 'Pada t=9: P3 RR=(7+2)/2=4.50, P2 RR=(8+4)/4=3.00. P3 dijalankan (t=9..11), lalu P2 (t=11..15).' }
          ]
        ),
        pros: [
          'Mencegah starvation secara alami melalui dynamic aging.',
          'Tetap memberi keuntungan bagi proses singkat seperti SJF.'
        ],
        cons: [
          'Membutuhkan perhitungan rasio berulang pada setiap keputusan dispatch.',
          'Tetap memerlukan informasi/estimasi Burst Time di awal.'
        ],
        commonMistakes: [
          'Menghitung Response Ratio hanya sekali di t=0 dan lupa menghitung ulang saat currentTime berpindah.',
          'Memilih RR terkecil padahal seharusnya RR TERBESAR (Highest Response Ratio).'
        ],
        simulatorPreset: {
          algorithm: 'hrn',
          timeQuantum: 2,
          processes: [
            { pid: 'P1', arrivalTime: 0, burstTime: 8, priority: 1 },
            { pid: 'P2', arrivalTime: 1, burstTime: 4, priority: 2 },
            { pid: 'P3', arrivalTime: 2, burstTime: 2, priority: 3 },
            { pid: 'P4', arrivalTime: 3, burstTime: 1, priority: 4 }
          ]
        }
      }
    }
  ],

  getAllModules() {
    return this.modules;
  },

  getModuleById(id) {
    return this.modules.find(m => m.id === id) || null;
  }
};

export default LearningMaterials;
