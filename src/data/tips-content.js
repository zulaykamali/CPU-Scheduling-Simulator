/**
 * Panduan Tips & Trik Pengerjaan Soal CPU Scheduling (Tahap 3)
 */

export const TIPS_CONTENT = [
  {
    id: 'tip-ready-queue',
    badge: 'Langkah #1',
    color: 'blue',
    title: 'Cek Arrival Time Sebelum Memilih Proses',
    summary: 'Kesalahan paling sering saat ujian adalah langsung memilih BT terkecil atau Priority tertinggi dari seluruh tabel tanpa mengecek apakah proses tersebut sudah tiba.',
    points: [
      'Selalu bandingkan Arrival Time (AT) dengan waktu CPU saat ini (currentTime).',
      'Hanya proses dengan AT ≤ currentTime yang boleh masuk Ready Queue.',
      'Jika belum ada yang tiba saat CPU bebas, wajib gambar blok CPU IDLE hingga AT terdekat berikutnya.'
    ]
  },
  {
    id: 'tip-gantt-check',
    badge: 'Verifikasi Cepat',
    color: 'emerald',
    title: 'Rumus Cek Cepat Integritas Gantt Chart',
    summary: 'Setelah selesai menggambar Gantt Chart di kertas ujian, lakukan pengecekan 5 detik berikut:',
    points: [
      'Jumlah seluruh durasi blok proses (tanpa IDLE) HARUS sama dengan Σ Burst Time pada tabel soal.',
      'Titik akhir Gantt Chart (Makespan) HARUS sama dengan Σ Burst Time + Σ Durasi IDLE.',
      'Completion Time (CT) proses adalah batas kanan blok TERAKHIR dari proses tersebut.'
    ]
  },
  {
    id: 'tip-rr-order',
    badge: 'Jebakan Round Robin',
    color: 'amber',
    title: 'Urutan Antrean Saat Quantum Habis vs Proses Baru Tiba',
    summary: 'Pada Round Robin, penentuan siapa yang masuk ekor Ready Queue lebih dulu sangat menentukan urutan slice berikutnya.',
    points: [
      'Jika proses baru tiba selama interval [sliceStart, sliceEnd] (termasuk tepat di t = sliceEnd), masukkan proses baru tersebut ke Ready Queue TERLEBIH DAHULU.',
      'Baru setelah itu, jika proses yang baru selesai slice masih memiliki sisa BT > 0, masukkan ke ekor Ready Queue.',
      'Catat sisa BT di sebelah PID pada antrean (misal P1(3)) agar tidak lupa mengurangi.'
    ]
  },
  {
    id: 'tip-preemptive-tie',
    badge: 'Preemptive (SRTF & Priority-P)',
    color: 'purple',
    title: 'Kapan Preemption Terjadi dan Kapan Tidak?',
    summary: 'Pada SRTF dan Priority Preemptive, jangan melakukan context switch yang tidak perlu jika nilainya sama.',
    points: [
      'Preemption HANYA terjadi bila pendatang baru memiliki sisa BT (atau Priority) STRICTLY lebih baik daripada proses yang sedang berjalan.',
      'Jika nilainya sama (seri), proses yang sedang memegang CPU tetap lanjut sampai selesai atau tersela oleh kandidat lain yang lebih unggul.',
      'Ingat: pada algoritma Preemptive, RT = First Start − AT tidak selalu sama dengan WT = TAT − BT.'
    ]
  },
  {
    id: 'tip-hrn-recalc',
    badge: 'Strategi HRN',
    color: 'indigo',
    title: 'Hitung Ulang Response Ratio Setiap Dispatch',
    summary: 'Nilai Response Ratio pada HRN berubah seiring bertambahnya waktu tunggu (currentTime − AT).',
    points: [
      'Gunakan bentuk cepat RR = 1 + (WT / BT) di mana WT = currentTime − AT saat itu.',
      'Jangan memakai hasil RR dari langkah sebelumnya; hitung ulang setiap kali CPU selesai mengeksekusi satu proses.',
      'Proses dengan BT kecil memiliki penyebut kecil sehingga naik cepat, namun proses lama juga terus naik agar terhindar dari starvation.'
    ]
  },
  {
    id: 'tip-wt-sanity',
    badge: 'Sanity Check',
    color: 'rose',
    title: 'Cek Logika Angka CT, TAT, WT, RT',
    summary: 'Gunakan batasan matematis berikut untuk mendeteksi salah hitung di tabel akhir:',
    points: [
      'CT harus selalu ≥ AT + BT (tidak mungkin selesai sebelum tiba + durasi kerjanya).',
      'TAT harus selalu ≥ BT, dan WT harus selalu ≥ 0 (tidak ada waktu tunggu negatif).',
      'Pada semua algoritma Non-Preemptive, nilai RT selalu persis sama dengan WT untuk setiap baris.'
    ]
  }
];

export default TIPS_CONTENT;
