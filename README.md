# CPU Scheduling Simulator — Sistem Operasi

Aplikasi simulasi dan media pembelajaran interaktif algoritma **Penjadwalan CPU (CPU Scheduling)** berbasis web dengan desain **Neubrutalism**, animasi *tick-by-tick* sesuai teori Sistem Operasi, pelacakan *per-process swimlane*, serta bank soal terverifikasi engine.

Live Demo (GitHub Pages): [cpuschedule.amali.loc.cc](https://cpuschedule.amali.loc.cc)  
Repository: [github.com/zulaykamali/CPU-Scheduling-Simulator](https://github.com/zulaykamali/CPU-Scheduling-Simulator)

---

## Tim Penyusun — Kelompok 3

| No | Nama Lengkap | NIM |
| :-: | :--- | :--- |
| 1 | **Fatih Taqiyyuddin** | `4253250057` |
| 2 | **Siti Zulayka Maulida Amali** | `4253250001` |
| 3 | **Ayu Aulia Sariyanti** | `4251250014` |
| 4 | **Keegan Gibran Jehian** | `4253250029` |

---

## Fitur Utama

### 1. 7 Algoritma Penjadwalan CPU
- **FCFS (FIFO)** — *Non-Preemptive*, mendukung celah `CPU IDLE` & tie-breaker urutan kedatangan.
- **SJF** — *Shortest Job First (Non-Preemptive)*.
- **SRTF** — *Shortest Remaining Time First (Preemptive SJF)*.
- **Priority (Non-Preemptive)** — mendukung konvensi skala prioritas *angka kecil = tinggi* (`asc`) maupun *angka besar = tinggi* (`desc`).
- **Priority Preemptive** — interupsi langsung oleh proses berprioritas lebih tinggi.
- **Round Robin (RR)** — berbasis *Time Quantum* ($q$) yang dapat dikonfigurasi.
- **HRN** — *Highest Response Ratio Next* ($\text{RR} = \frac{\text{WT} + \text{BT}}{\text{BT}}$) dengan mekanisme *aging* otomatis.

### 2. Visualisasi & Animasi Sesuai Teori OS
- **Gantt Chart Progresif & Timeline Player (*Tick-by-Tick*)**: Pemutaran unit per unit waktu (`0.5x`–`4x`), tombol lompat ke momen penting (`Event →`), slider scrubber, klik blok Gantt, dan kontrol keyboard (`←` `→` `Space`).
- **Per-Process Swimlane**: Menampilkan status paralel setiap proses tepat di bawah bar CPU — terlihat jelas ketika proses lain (`P2`, `P3`, ...) **sudah tiba & mengantre** saat `P1` berjalan, serta status **`Belum Selesai (Tertunda)`** ketika proses yang sudah pernah dieksekusi di-*preempt* sebelum tuntas.
- **Live Ready Queue & 4-State Lifecycle**: Memantau proses *Belum Tiba*, *Ready Queue* (beserta `Sisa BT`, `WT` berjalan, `RR` dinamis HRN, badge `Tertunda`), *Running (CPU)*, dan *Selesai*.

### 3. Analisis Metrik, Uji Manual, & Benchmark 7-in-1
- **Metrik Lengkap**: `CT`, `TAT`, `WT`, `RT`, rata-rata sistem (`AWT`, `ATAT`, `ART`), `CPU Utilization`, `Throughput`, dan `Context Switches`.
- **Interactive Formula Inspector**: Klik/sorot sel `TAT`, `WT`, `RT`, atau baris rata-rata untuk melihat substitusi angka aktualnya.
- **Mode Uji Hitung Manual**: Sembunyikan kunci jawaban untuk menguji perhitungan CT/TAT/WT/RT mahasiswa lalu koreksi otomatis.
- **Algorithm Comparison (7-in-1)**: Tabel peringkat yang dapat diurutkan per kolom, Gantt Chart komparatif 7 algoritma sekaligus, grafik bar `Chart.js`, dan **Quantum Sensitivity Analyzer** ($q = 1 \dots N$).
- **Ekspor & Kolaborasi**: Ekspor Gantt Chart ke `SVG`/`PNG`, ekspor hasil & dataset ke `CSV` (beserta impor CSV & preset skenario studi kasus), cetak/simpan `PDF`, serta URL berbagi skenario (`#sim=...`) dengan persistensi `localStorage`.

### 4. Media Pembelajaran & Bank Kuis
- **7 Modul Terstruktur (A–G)** dilengkapi tombol *Coba di Simulator* & pelacakan progres belajar.
- **Tips & Trik Ujian** untuk menyusun Gantt Chart manual dan menghindari jebakan perhitungan.
- **30 Soal Kuis Interaktif** lintas 8 kategori dan 3 tingkat kesulitan (`Dasar`, `Menengah`, `Lanjutan`) — 23 soal perhitungan di antaranya terverifikasi otomatis oleh engine algoritma dan dapat diuji langsung ke Simulator.
- **Step-by-Step Interactive Learning** terintegrasi di dalam tab pembelajaran.

---

## Teknologi yang Digunakan
- **Vite 6** + **Vanilla JavaScript (ES Modules)**
- **Tailwind CSS 3** + **PostCSS / Autoprefixer** (kompilasi lokal tanpa CDN)
- **Chart.js 4** & **Lucide Icons**
- **Responsive UI** (Neubrutalism design system, lengkap dengan menu hamburger mobile)

---

## Struktur Proyek

```text
CPU-Scheduling-Simulator/
├── .github/
│   └── workflows/
│       └── deploy-pages.yml    # Pipeline CI/CD build, test, & deploy GitHub Pages
├── public/
│   └── CNAME                   # Custom domain GitHub Pages (cpuschedule.amali.loc.cc)
├── index.html                  # Entry point HTML (Landing, Simulator, Comparison, Learning, Footer)
├── package.json                # Konfigurasi npm, metadata repository, & dependencies
├── README.md                   # Dokumentasi proyek & panduan lokal
├── tailwind.config.js          # Konfigurasi tema Tailwind
├── vite.config.js              # Konfigurasi bundler Vite
├── tests/
│   └── run-all.js              # 28 regression test suite (algoritma, metrik, kuis, UI)
└── src/
    ├── main.js                 # Orkestrasi SPA, state global, navigasi & hamburger drawer
    ├── style.css               # Token Neubrutalism, komponen kartu, & print stylesheet
    ├── algorithms/             # Implementasi FCFS, SJF, SRTF, Priority, RR, HRN, & Preemptive Engine
    ├── components/             # ProcessTable, GanttChart (+Swimlane), TimelinePlayer, ResultTable, Comparison, LearningHub
    ├── data/                   # Metadata algoritma, materi belajar, 30 soal kuis, preset, & tips
    └── utils/                  # Kalkulasi metrik, timeline snapshots, validasi, CSV, SVG/PNG export, storage
```

---

## Menjalankan Secara Lokal

### Prasyarat
- **Node.js** versi 18 atau lebih baru + **npm**

### Instalasi & Pengembangan
```bash
# 1. Masuk ke direktori proyek
cd CPU-Scheduling-Simulator

# 2. Pasang seluruh dependensi
npm install

# 3. Jalankan server pengembangan (HMR)
npm run dev
```

### Pengujian & Build Produksi
```bash
# Jalankan 28 regression test suite (termasuk verifikasi matematis algoritma & bank kuis)
npm test

# Build bundle produksi ke folder dist/
npm run build

# Pratinjau hasil build produksi secara lokal
npm run preview
```

---

## Deployment (GitHub Pages)

Aplikasi dideploy otomatis ke **https://cpuschedule.amali.loc.cc** melalui GitHub Actions ([deploy-pages.yml](.github/workflows/deploy-pages.yml)):
1. Setiap *push* ke branch `master` menjalankan `npm ci`, `npm test` (28 test), dan `npm run build`.
2. Berkas `public/CNAME` otomatis disalin ke root `dist/CNAME`, lalu folder `./dist` dipublikasikan ke **GitHub Pages** dengan HTTPS aktif.
