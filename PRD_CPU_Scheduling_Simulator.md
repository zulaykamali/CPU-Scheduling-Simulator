# PRD — CPU Scheduling Simulator

> Dokumen ini merupakan sumber kebenaran (*Single Source of Truth*) dalam pengembangan CPU Scheduling Simulator. Seluruh implementasi kode, desain antarmuka, dan fungsionalitas aplikasi harus mengikuti kebutuhan yang ditetapkan dalam dokumen ini. Jika terdapat perubahan kebutuhan, PRD harus diperbarui terlebih dahulu sebelum melakukan perubahan kode.

---

## 0. Ringkasan

- **Produk**: CPU Scheduling Simulator — aplikasi pembelajaran berbasis web untuk simulasi, perhitungan, dan visualisasi algoritma penjadwalan CPU.
- **Untuk siapa**: Mahasiswa, khususnya mahasiswa yang mempelajari mata kuliah Sistem Operasi, serta pengguna yang ingin memahami konsep CPU Scheduling.
- **Masalah yang diselesaikan**: Kesulitan memahami mekanisme dan proses perhitungan algoritma penjadwalan CPU secara manual, termasuk urutan eksekusi proses dan perhitungan waktu tunggu.
- **Stack utama**: HTML5, CSS3, JavaScript (Vanilla JavaScript), Tailwind CSS (opsional).
- **Status project**: Perencanaan.
- **Terakhir diperbarui**: 24 November 2026.

---

## 1. Overview

### 1.1 Latar Belakang

CPU Scheduling merupakan salah satu materi penting dalam mata kuliah Sistem Operasi yang membahas bagaimana sistem operasi mengatur dan menentukan urutan eksekusi proses oleh CPU.

Dalam mempelajari materi ini, mahasiswa perlu memahami berbagai algoritma penjadwalan, seperti First Come First Served (FCFS), Shortest Job First (SJF), Priority Scheduling, Round Robin, dan Highest Response Ratio Next (HRN).

Proses pembelajaran sering kali melibatkan perhitungan manual untuk menentukan urutan eksekusi, Completion Time, Turnaround Time, Waiting Time, serta Response Time. Perhitungan tersebut dapat menjadi sulit dipahami apabila hanya disajikan dalam bentuk rumus dan tabel.

Oleh karena itu, dibutuhkan sebuah aplikasi pembelajaran interaktif yang mampu melakukan simulasi perhitungan algoritma CPU Scheduling secara otomatis serta menampilkan proses eksekusi melalui visualisasi Gantt Chart.

CPU Scheduling Simulator dikembangkan untuk membantu mahasiswa memahami cara kerja setiap algoritma melalui input data proses, simulasi, hasil perhitungan, dan visualisasi yang mudah dipahami.

### 1.2 Tujuan

- **T-01**: Menyediakan aplikasi pembelajaran yang mampu melakukan simulasi lima algoritma CPU Scheduling yang berbeda.
- **T-02**: Menghasilkan perhitungan Completion Time, Turnaround Time, Waiting Time, dan Response Time secara otomatis.
- **T-03**: Menampilkan visualisasi Gantt Chart untuk memperlihatkan urutan dan durasi eksekusi setiap proses.
- **T-04**: Menyediakan penjelasan langkah-langkah perhitungan agar pengguna memahami mekanisme setiap algoritma.
- **T-05**: Memungkinkan pengguna membandingkan performa algoritma berdasarkan Average Waiting Time dan Average Turnaround Time.
- **T-06**: Menyediakan antarmuka yang sederhana, responsif, dan mudah digunakan untuk kegiatan pembelajaran.

### 1.3 Target User (Persona)

| Peran | Deskripsi | Kebutuhan utama | Kendala saat ini |
|---|---|---|---|
| Mahasiswa | Mahasiswa yang mempelajari Sistem Operasi | Memahami dan menghitung algoritma CPU Scheduling | Kesulitan melakukan perhitungan manual |
| Dosen | Pengajar mata kuliah Sistem Operasi | Media demonstrasi algoritma penjadwalan | Membutuhkan media visual untuk menjelaskan materi |
| Pengguna umum | Orang yang ingin mempelajari CPU Scheduling | Mempelajari konsep dan simulasi algoritma | Kurangnya media simulasi interaktif |

### 1.4 Success Metrics

| Metrik | Kondisi sekarang | Target |
|---|---|---|
| Algoritma tersedia | Belum ada aplikasi | 5 algoritma unik |
| Akurasi perhitungan | Manual | 100% sesuai kasus pengujian |
| Visualisasi Gantt Chart | Belum tersedia | Tersedia pada seluruh algoritma |
| Perhitungan metrik | Manual | Otomatis |
| Perbandingan algoritma | Belum tersedia | Tersedia untuk seluruh algoritma |
| Responsivitas | Belum tersedia | Desktop dan mobile |
| Validasi input | Belum tersedia | Seluruh input tidak valid ditangani |

---

## 2. Scope

### 2.1 In Scope (Fase 1 / MVP)

Fitur yang wajib tersedia dalam versi pertama aplikasi:

1. Dashboard utama sebagai halaman pembelajaran CPU Scheduling.
2. Input data proses secara dinamis.
3. Pengaturan jumlah proses.
4. Input Arrival Time (AT) dan Burst Time (BT).
5. Input Priority untuk algoritma Priority Scheduling.
6. Input Time Quantum untuk Round Robin.
7. Perhitungan algoritma FCFS (FIFO).
8. Perhitungan algoritma Shortest Job First (SJF) Non-Preemptive.
9. Perhitungan algoritma Priority Scheduling Non-Preemptive.
10. Perhitungan algoritma Round Robin.
11. Perhitungan algoritma Highest Response Ratio Next (HRN).
12. Visualisasi Gantt Chart untuk setiap algoritma.
13. Tabel hasil perhitungan setiap proses.
14. Perhitungan Average Waiting Time.
15. Perhitungan Average Turnaround Time.
16. Perhitungan Average Response Time.
17. Penjelasan langkah-langkah proses penjadwalan.
18. Validasi data input.
19. Tombol reset dan pengisian data contoh.
20. Halaman perbandingan hasil antaralgoritma.

**Catatan algoritma:**

FIFO (First In First Out) dan FCFS (First Come First Served) merupakan dua istilah untuk mekanisme penjadwalan yang sama. Oleh karena itu, keduanya menggunakan satu implementasi algoritma dengan nama menu **FCFS (FIFO)**.

Dengan demikian, terdapat lima algoritma unik yang diimplementasikan, tetapi seluruh materi yang diminta tetap tercakup.

### 2.2 Pengembangan Lanjutan (Fase 2 — Post-MVP)

Berdasarkan evaluasi desain dan referensi pembelajaran interaktif, fitur berikut ditambahkan ke ruang lingkup resmi Fase 2:

1. **Ekspansi Algoritma Preemptive**:
   - **SJF Preemptive (SRTF — Shortest Remaining Time First)**.
   - **Priority Scheduling Preemptive**.
   - Total menjadi **7 algoritma unik** yang tersedia di Dashboard, Simulation Workspace, Algorithm Comparison, dan Media Pembelajaran.
2. **Metrik Sistem Tambahan**:
   - **CPU Utilization (%)**, **Throughput** (proses/unit waktu), dan **Context Switches** (jumlah pergantian proses di CPU).
3. **Interactive Formula Inspector**:
   - Sorot sel sumber (`CT`, `AT`, `BT`, `First Start`) serta tampilkan substitusi rumus aktual saat mengarahkan kursor atau memfokuskan metrik (`TAT`, `WT`, `RT`, `Average`) pada tabel hasil.
4. **Peningkatan Input & Pertukaran Data**:
   - **Preset Skenario Edukatif** (Convoy Effect, CPU IDLE, SRTF Preemption, Starvation Priority, Round Robin Fair Share).
   - **Random Generator** dataset proses yang valid.
   - **Impor & Ekspor CSV** dengan validasi ketat (*all-or-nothing* per baris).
5. **Interactive Step-by-Step Playback & Live Ready Queue (Tahap 5)**:
   - Kontrol pemutaran kronologis (`Play/Pause`, `Previous`, `Next`, `Reset`, *Scrubber*, `Speed`, *Jump to Step*) dengan visualisasi **CPU Core**, **Live Ready Queue**, **Remaining Burst Time**, dan **Gantt Chart Progresif**.
6. **Penuntasan Media Pembelajaran (Tahap 2–4)**:
   - Modul Materi Dasar lengkap A–G, panduan **Tips & Trik**, serta **Latihan Soal (Kuis)** interaktif dengan penyimpanan skor di `localStorage`.

### 2.3 Out of Scope (Tetap Tidak Dikerjakan)

- Sistem login, registrasi, dan manajemen akun pengguna.
- Backend, REST API, dan database eksternal.
- Simulasi multitasking/kernel sistem operasi nyata atau penjadwalan real-time (RTOS).
- Multilevel Queue dan Multilevel Feedback Queue.
- Ekspor PDF/Excel dan kolaborasi real-time antarpengguna.
- Lokalisasi penuh multibahasa (i18n) dan *Light/Dark theme switcher* penuh (ditunda ke backlog).

### 2.3 Asumsi dan Batasan

- Aplikasi dikembangkan sebagai web frontend dan dijalankan melalui browser.
- Perhitungan dilakukan menggunakan JavaScript di sisi client.
- Tidak memerlukan database maupun server backend.
- Setiap proses memiliki Process ID, Arrival Time, dan Burst Time.
- Burst Time harus berupa bilangan positif.
- Arrival Time harus berupa bilangan bulat non-negatif.
- Priority menggunakan angka yang lebih kecil untuk menunjukkan prioritas yang lebih tinggi.
- Round Robin menggunakan Time Quantum berupa bilangan bulat positif.
- SJF dan Priority pada MVP menggunakan pendekatan Non-Preemptive.
- FCFS (FIFO) menggunakan urutan kedatangan proses.
- Jika terdapat nilai kedatangan atau prioritas yang sama, urutan input digunakan sebagai aturan tie-breaker.
- Jika CPU tidak memiliki proses yang siap dieksekusi, aplikasi harus menampilkan kondisi IDLE pada Gantt Chart.
- Seluruh waktu menggunakan satuan waktu abstrak (*time unit*).
- Simulasi menggunakan satu CPU dan satu core.

---

## 3. Requirement

### 3.1 Functional

| ID | Requirement (spesifik dan bisa diuji) | Peran |
|---|---|---|
| FR-01 | User dapat melihat dashboard dan daftar algoritma yang tersedia. | Semua |
| FR-02 | User dapat menambahkan dan menghapus data proses. | Semua |
| FR-03 | User dapat memasukkan Process ID, Arrival Time, dan Burst Time. | Semua |
| FR-04 | User dapat memasukkan Priority untuk Priority Scheduling. | Semua |
| FR-05 | User dapat memasukkan Time Quantum untuk Round Robin. | Semua |
| FR-06 | Sistem dapat menghitung FCFS (FIFO) berdasarkan urutan kedatangan. | Semua |
| FR-07 | Sistem dapat menghitung SJF Non-Preemptive. | Semua |
| FR-08 | Sistem dapat menghitung Priority Scheduling Non-Preemptive. | Semua |
| FR-09 | Sistem dapat menghitung Round Robin secara Preemptive. | Semua |
| FR-10 | Sistem dapat menghitung HRN berdasarkan Response Ratio tertinggi. | Semua |
| FR-11 | Sistem dapat menampilkan Gantt Chart dari hasil simulasi. | Semua |
| FR-12 | Sistem dapat menghitung CT, TAT, WT, dan RT setiap proses. | Semua |
| FR-13 | Sistem dapat menghitung nilai rata-rata WT, TAT, dan RT. | Semua |
| FR-14 | Sistem dapat menampilkan langkah-langkah pemilihan proses. | Semua |
| FR-15 | User dapat mengisi data contoh untuk mencoba simulasi. | Semua |
| FR-16 | User dapat menghapus seluruh data melalui tombol reset. | Semua |
| FR-17 | Sistem dapat membandingkan hasil dari lima algoritma unik. | Semua |
| FR-18 | Sistem dapat memberikan pesan kesalahan apabila input tidak valid. | Semua |
| FR-19 | User dapat memilih algoritma melalui navigasi aplikasi. | Semua |
| FR-20 | Sistem dapat memperbarui hasil simulasi ketika input berubah dan perhitungan dijalankan kembali. | Semua |

### 3.2 Non-Functional

| ID | Kategori | Requirement |
|---|---|---|
| NFR-01 | Performa | Perhitungan simulasi harus selesai dengan cepat untuk jumlah proses yang wajar, misalnya maksimal 100 proses. |
| NFR-02 | Kompatibilitas | Aplikasi dapat berjalan pada Google Chrome, Microsoft Edge, dan Firefox versi modern. |
| NFR-03 | Responsivitas | Tampilan dapat menyesuaikan ukuran desktop, tablet, dan smartphone. |
| NFR-04 | Usability | Navigasi dan input harus mudah dipahami oleh mahasiswa pemula. |
| NFR-05 | Akurasi | Seluruh hasil perhitungan harus sesuai dengan rumus dan aturan algoritma. |
| NFR-06 | Maintainability | Kode setiap algoritma harus dipisahkan dalam fungsi atau modul tersendiri. |
| NFR-07 | Reliability | Aplikasi harus dapat menangani input kosong, negatif, duplikat, dan tidak valid tanpa menyebabkan crash. |
| NFR-08 | Accessibility | Warna teks, ukuran font, dan elemen interaktif harus mudah dibaca dan digunakan. |
| NFR-09 | Availability | Aplikasi dapat digunakan secara lokal tanpa koneksi internet setelah seluruh aset tersedia. |
| NFR-10 | Security | Tidak meminta atau menyimpan data pribadi pengguna. |

---

## 4. Core Feature

### FT-01 — Dashboard

- **Deskripsi**: Halaman utama yang menampilkan informasi aplikasi, daftar algoritma, dan navigasi ke fitur simulasi.
- **Alasan dibutuhkan**: Memberikan gambaran umum mengenai aplikasi dan mempermudah navigasi pengguna.
- **Prioritas**: Must
- **Requirement terkait**: FR-01, FR-19.
- **Acceptance criteria**:
  - [ ] Dashboard dapat dibuka tanpa error.
  - [ ] Seluruh algoritma ditampilkan.
  - [ ] Navigasi dapat mengarahkan pengguna ke halaman simulasi.
  - [ ] Terdapat informasi singkat mengenai CPU Scheduling.
- **Status**: Belum.

### FT-02 — Input Process

- **Deskripsi**: Fitur untuk memasukkan data proses yang akan digunakan dalam simulasi.
- **Alasan dibutuhkan**: Data proses merupakan dasar seluruh perhitungan algoritma.
- **Prioritas**: Must
- **Requirement terkait**: FR-02, FR-03, FR-04, FR-05, FR-15, FR-16, FR-18.
- **Acceptance criteria**:
  - [ ] User dapat menambahkan proses.
  - [ ] User dapat menghapus proses.
  - [ ] User dapat mengubah data proses.
  - [ ] User dapat memasukkan Arrival Time dan Burst Time.
  - [ ] Priority hanya diperlukan untuk Priority Scheduling.
  - [ ] Time Quantum hanya diperlukan untuk Round Robin.
  - [ ] Sistem menolak data yang tidak valid.
  - [ ] Tersedia tombol reset dan contoh data.
- **Status**: Belum.

### FT-03 — FCFS (FIFO) Scheduling

- **Deskripsi**: Melakukan simulasi penjadwalan berdasarkan urutan kedatangan proses.
- **Alasan dibutuhkan**: Menjelaskan konsep dasar CPU Scheduling dengan algoritma yang sederhana.
- **Prioritas**: Must
- **Requirement terkait**: FR-06, FR-11, FR-12, FR-13, FR-14.
- **Acceptance criteria**:
  - [ ] Proses dieksekusi berdasarkan Arrival Time.
  - [ ] Proses dengan Arrival Time lebih kecil didahulukan.
  - [ ] Proses yang belum datang tidak dapat dieksekusi.
  - [ ] CPU menampilkan IDLE jika tidak ada proses yang siap.
  - [ ] Gantt Chart ditampilkan sesuai urutan eksekusi.
  - [ ] Seluruh metrik perhitungan ditampilkan.
- **Status**: Belum.

### FT-04 — Shortest Job First (SJF)

- **Deskripsi**: Melakukan penjadwalan dengan memilih proses yang memiliki Burst Time terkecil dari seluruh proses yang sudah tiba dan siap dieksekusi.
- **Alasan dibutuhkan**: Membantu memahami pengaruh durasi eksekusi terhadap waktu tunggu proses.
- **Prioritas**: Must
- **Requirement terkait**: FR-07, FR-11, FR-12, FR-13, FR-14.
- **Acceptance criteria**:
  - [ ] Sistem memilih Burst Time terkecil dari ready queue.
  - [ ] Proses yang sudah berjalan tidak dapat dihentikan sebelum selesai.
  - [ ] Proses yang belum tiba tidak ikut dipilih.
  - [ ] Jika terdapat Burst Time yang sama, sistem menggunakan aturan tie-breaker.
  - [ ] Gantt Chart dan tabel hasil ditampilkan.
- **Status**: Belum.

### FT-05 — Priority Scheduling

- **Deskripsi**: Melakukan penjadwalan berdasarkan tingkat prioritas masing-masing proses.
- **Alasan dibutuhkan**: Menjelaskan bagaimana prioritas dapat memengaruhi urutan eksekusi proses.
- **Prioritas**: Must
- **Requirement terkait**: FR-04, FR-08, FR-11, FR-12, FR-13, FR-14.
- **Acceptance criteria**:
  - [ ] Setiap proses memiliki nilai Priority.
  - [ ] Nilai Priority lebih kecil menunjukkan prioritas lebih tinggi.
  - [ ] Sistem hanya memilih proses yang telah tiba.
  - [ ] Proses yang sudah berjalan diselesaikan terlebih dahulu.
  - [ ] Jika prioritas sama, sistem menggunakan Arrival Time dan urutan input.
  - [ ] Gantt Chart dan tabel hasil ditampilkan.
- **Status**: Belum.

### FT-06 — Round Robin Scheduling

- **Deskripsi**: Melakukan penjadwalan secara bergantian menggunakan Time Quantum tertentu.
- **Alasan dibutuhkan**: Memperkenalkan konsep preemptive scheduling dan pembagian waktu CPU.
- **Prioritas**: Must
- **Requirement terkait**: FR-05, FR-09, FR-11, FR-12, FR-13, FR-14.
- **Acceptance criteria**:
  - [ ] User dapat menentukan Time Quantum.
  - [ ] Setiap proses mendapatkan jatah waktu sesuai Time Quantum atau sisa Burst Time.
  - [ ] Proses yang belum selesai dimasukkan kembali ke antrean.
  - [ ] Proses yang selesai tidak dimasukkan kembali ke antrean.
  - [ ] Proses baru yang datang selama eksekusi dapat masuk ke ready queue.
  - [ ] Gantt Chart menampilkan setiap potongan waktu eksekusi.
  - [ ] Seluruh metrik perhitungan ditampilkan.
- **Status**: Belum.

### FT-07 — Highest Response Ratio Next (HRN)

- **Deskripsi**: Melakukan penjadwalan dengan memilih proses yang memiliki Response Ratio tertinggi.
- **Alasan dibutuhkan**: Membantu memahami hubungan antara Waiting Time dan Burst Time dalam menentukan prioritas proses.
- **Prioritas**: Must
- **Requirement terkait**: FR-10, FR-11, FR-12, FR-13, FR-14.
- **Acceptance criteria**:
  - [ ] Sistem menghitung Response Ratio setiap proses yang siap dieksekusi.
  - [ ] Sistem memilih proses dengan Response Ratio tertinggi.
  - [ ] Response Ratio dihitung menggunakan rumus (Waiting Time + Burst Time) / Burst Time.
  - [ ] Perhitungan dilakukan kembali setelah proses selesai.
  - [ ] Jika terdapat nilai Response Ratio yang sama, sistem menggunakan Arrival Time dan urutan input.
  - [ ] Gantt Chart dan tabel hasil ditampilkan.
- **Status**: Belum.

### FT-08 — Gantt Chart Visualization

- **Deskripsi**: Menampilkan representasi visual urutan eksekusi proses berdasarkan waktu mulai dan waktu selesai.
- **Alasan dibutuhkan**: Mempermudah pengguna memahami bagaimana CPU menjalankan setiap proses.
- **Prioritas**: Must
- **Requirement terkait**: FR-11.
- **Acceptance criteria**:
  - [ ] Setiap proses memiliki blok visual tersendiri.
  - [ ] Setiap blok menampilkan Process ID.
  - [ ] Waktu mulai dan selesai ditampilkan.
  - [ ] Lebar blok sebanding dengan durasi eksekusi.
  - [ ] CPU IDLE ditampilkan apabila terjadi kekosongan proses.
  - [ ] Potongan eksekusi Round Robin ditampilkan secara terpisah.
  - [ ] Tampilan tetap terbaca pada layar kecil.
- **Status**: Belum.

### FT-09 — Calculation Results

- **Deskripsi**: Menampilkan tabel perhitungan dan nilai rata-rata dari hasil simulasi.
- **Alasan dibutuhkan**: Menyediakan informasi kuantitatif untuk mengevaluasi hasil algoritma.
- **Prioritas**: Must
- **Requirement terkait**: FR-12, FR-13.
- **Acceptance criteria**:
  - [ ] Tabel menampilkan AT, BT, CT, TAT, WT, dan RT.
  - [ ] Sistem menghitung nilai setiap proses secara otomatis.
  - [ ] Sistem menghitung Average Waiting Time.
  - [ ] Sistem menghitung Average Turnaround Time.
  - [ ] Sistem menghitung Average Response Time.
  - [ ] Hasil diperbarui ketika simulasi dijalankan kembali.
- **Status**: Belum.

### FT-10 — Step-by-Step Explanation

- **Deskripsi**: Menampilkan proses pengambilan keputusan algoritma secara bertahap.
- **Alasan dibutuhkan**: Membantu pengguna memahami alasan suatu proses dipilih untuk dieksekusi.
- **Prioritas**: Should
- **Requirement terkait**: FR-14.
- **Acceptance criteria**:
  - [ ] Menampilkan urutan pemilihan proses.
  - [ ] Menampilkan kondisi ready queue.
  - [ ] Menampilkan alasan proses dipilih.
  - [ ] Menampilkan perhitungan Response Ratio untuk HRN.
  - [ ] Menampilkan penggunaan Time Quantum untuk Round Robin.
- **Status**: Belum.

### FT-11 — Algorithm Comparison

- **Deskripsi**: Membandingkan hasil perhitungan lima algoritma unik berdasarkan input proses yang sama.
- **Alasan dibutuhkan**: Membantu pengguna mengetahui perbedaan performa dan karakteristik setiap algoritma.
- **Prioritas**: Should
- **Requirement terkait**: FR-17.
- **Acceptance criteria**:
  - [ ] Menampilkan hasil FCFS, SJF, Priority, Round Robin, dan HRN.
  - [ ] Menggunakan data proses yang sama untuk seluruh algoritma.
  - [ ] Menampilkan Average Waiting Time.
  - [ ] Menampilkan Average Turnaround Time.
  - [ ] Menampilkan Average Response Time.
  - [ ] Menyediakan grafik perbandingan hasil.
- **Status**: Belum.

---

## 5. User Flow

### 5.1 Alur Pengguna

1. User membuka aplikasi CPU Scheduling Simulator.
2. Sistem menampilkan Dashboard.
3. User memilih algoritma yang ingin dipelajari.
4. Sistem menampilkan halaman simulasi algoritma.
5. User memasukkan jumlah dan data proses.
6. User memasukkan parameter tambahan apabila diperlukan.
7. User menekan tombol **Calculate / Simulate**.
8. Sistem melakukan validasi input.
9. Jika input valid, sistem menjalankan algoritma penjadwalan.
10. Sistem menghasilkan urutan eksekusi proses.
11. Sistem menampilkan Gantt Chart.
12. Sistem menampilkan tabel hasil perhitungan.
13. Sistem menampilkan nilai rata-rata metrik.
14. User dapat melihat penjelasan langkah-langkah perhitungan.
15. User dapat mengubah data dan menjalankan simulasi kembali.
16. User dapat berpindah ke menu Comparison untuk membandingkan algoritma.

**Alur alternatif / error**:

- Jika data proses kosong, sistem menampilkan pesan bahwa data harus diisi.
- Jika Burst Time bernilai nol atau negatif, sistem menolak input.
- Jika Arrival Time negatif, sistem menolak input.
- Jika Time Quantum tidak diisi atau tidak valid, sistem meminta pengguna memperbaikinya.
- Jika Process ID duplikat, sistem memberikan peringatan.
- Jika jumlah proses belum mencukupi, sistem meminta pengguna menambahkan proses.
- Jika CPU tidak memiliki proses yang siap, sistem menampilkan blok IDLE pada Gantt Chart.

### 5.2 Diagram User Flow

```mermaid
flowchart TD
    A[Mulai] --> B[Dashboard]
    B --> C[Pilih Algoritma]
    C --> D[Input Data Proses]
    D --> E[Validasi Input]
    E -->|Tidak Valid| F[Tampilkan Error]
    F --> D
    E -->|Valid| G[Proses Perhitungan]
    G --> H[Generate Gantt Chart]
    H --> I[Tampilkan Tabel Hasil]
    I --> J[Tampilkan Metrik Rata-rata]
    J --> K[Penjelasan Perhitungan]
    K --> L{Simulasi Lagi?}
    L -->|Ya| D
    L -->|Tidak| M[Selesai]
```

---

## 6. Design

### 6.1 Konsep Desain

- **Design Style**: Modern Dark Dashboard.
- **Tema**: Teknologi, edukasi, dan sistem operasi.
- **Layout**: Sidebar navigation dan main content.
- **Pendekatan**: Minimalis, profesional, informatif, dan interaktif.

### 6.2 Palet Warna

| Elemen | Warna | Kode |
|---|---|---|
| Primary | Blue | `#2563EB` |
| Secondary | Slate | `#64748B` |
| Background | Dark Navy | `#0F172A` |
| Surface | Dark Slate | `#1E293B` |
| Success | Green | `#22C55E` |
| Warning | Amber | `#F59E0B` |
| Error | Red | `#EF4444` |
| Text Primary | White | `#F8FAFC` |
| Text Secondary | Gray | `#94A3B8` |

### 6.3 Tipografi

- **Font Heading**: Poppins.
- **Font Body**: Inter atau Poppins.
- **Ukuran heading**: 24–32 px.
- **Ukuran subheading**: 18–22 px.
- **Ukuran body**: 14–16 px.
- **Ukuran label**: 12–14 px.

### 6.4 Spacing dan Layout

- Sidebar berada di sebelah kiri pada desktop.
- Main content menggunakan area utama halaman.
- Jarak antarkomponen menggunakan sistem spacing 8 px.
- Card menggunakan border radius 10–14 px.
- Tabel menggunakan layout yang mudah dibaca.
- Gantt Chart menggunakan blok horizontal dengan lebar proporsional berdasarkan durasi proses.

### 6.5 Komponen UI Standar

1. Sidebar Navigation.
2. Dashboard Cards.
3. Algorithm Selection Cards.
4. Process Input Table.
5. Input Field.
6. Calculate Button.
7. Reset Button.
8. Gantt Chart Component.
9. Results Table.
10. Statistics Cards.
11. Comparison Chart.
12. Step-by-Step Explanation Panel.
13. Error Notification.

### 6.6 Halaman Aplikasi

**A. Dashboard**
- Informasi singkat CPU Scheduling.
- Ringkasan jumlah algoritma.
- Navigasi menuju simulasi.
- Informasi fitur aplikasi.

**B. Algorithm Simulation**
- Pemilihan algoritma.
- Form input proses.
- Parameter algoritma.
- Tombol Calculate.
- Gantt Chart.
- Tabel hasil perhitungan.
- Penjelasan langkah simulasi.

**C. Algorithm Comparison**
- Perbandingan lima algoritma.
- Average Waiting Time.
- Average Turnaround Time.
- Average Response Time.
- Grafik perbandingan performa.

### 6.7 Responsif

- Desktop: sidebar tetap terlihat.
- Tablet: sidebar dapat diperkecil atau disembunyikan.
- Mobile: navigasi menggunakan menu yang dapat dibuka dan ditutup.
- Tabel dan Gantt Chart mendukung horizontal scrolling apabila diperlukan.

### 6.8 Aksesibilitas

- Menggunakan kombinasi warna dengan kontras yang cukup.
- Setiap input memiliki label.
- Tombol memiliki teks yang jelas.
- Warna Gantt Chart tidak menjadi satu-satunya pembeda proses.
- Mendukung navigasi keyboard dasar.

---

## 7. Architecture

### 7.1 Komponen Sistem

Aplikasi menggunakan arsitektur frontend sederhana dengan pemisahan antara antarmuka, pengelolaan data, algoritma perhitungan, dan visualisasi.

**1. Presentation Layer**
- Dashboard.
- Form input proses.
- Navigasi algoritma.
- Results Table.
- Gantt Chart.
- Comparison View.

**2. Application Logic Layer**
- Input validation.
- Process management.
- Algorithm selection.
- Simulation controller.
- Result calculation.
- Comparison calculation.

**3. Algorithm Layer**
- FCFS Algorithm.
- SJF Algorithm.
- Priority Algorithm.
- Round Robin Algorithm.
- HRN Algorithm.

**4. Visualization Layer**
- Gantt Chart Renderer.
- Result Table Renderer.
- Statistics Renderer.
- Comparison Chart Renderer.

**Alur komunikasi komponen:**

User Input → Validation → Simulation Controller → Scheduling Algorithm → Calculation Results → Visualization → User.

Seluruh pemrosesan dilakukan di browser menggunakan JavaScript. Tidak terdapat backend atau database pada MVP.

### 7.2 Skema Database

Tidak menggunakan database pada versi MVP.

Data proses disimpan sementara dalam JavaScript selama aplikasi berjalan.

Contoh struktur data proses:

```javascript
const processes = [
  {
    pid: "P1",
    arrivalTime: 0,
    burstTime: 5,
    priority: 2
  },
  {
    pid: "P2",
    arrivalTime: 1,
    burstTime: 3,
    priority: 1
  }
];
```

Contoh struktur hasil simulasi:

```javascript
const result = {
  ganttChart: [
    {
      pid: "P1",
      start: 0,
      end: 5
    },
    {
      pid: "P2",
      start: 5,
      end: 8
    }
  ],
  processResults: [],
  averageWaitingTime: 0,
  averageTurnaroundTime: 0,
  averageResponseTime: 0
};
```

### 7.3 Daftar Endpoint API

Tidak menggunakan REST API karena seluruh proses dilakukan di frontend.

### 7.4 Struktur Folder

```text
CPU-Scheduling-Simulator/
│
├── index.html
│
├── style.css
│
├── script.js
│
└── src/
    ├── algorithms/
    │   ├── fcfs.js
    │   ├── sjf.js
    │   ├── priority.js
    │   ├── round-robin.js
    │   └── hrn.js
    │
    ├── components/
    │   ├── gantt-chart.js
    │   ├── process-table.js
    │   ├── result-table.js
    │   └── comparison-chart.js
    │
    └── utils/
        ├── validation.js
        ├── calculations.js
        └── helpers.js
```

Catatan: Struktur ini merupakan struktur target yang akan dibangun secara bertahap. File dapat disesuaikan selama pengembangan tanpa mengubah tanggung jawab setiap modul.

### 7.5 Konvensi Kode

- Penamaan file menggunakan kebab-case.
- Penamaan variabel menggunakan camelCase.
- Nama fungsi menggunakan camelCase.
- Konstanta menggunakan UPPER_SNAKE_CASE.
- Setiap algoritma ditempatkan dalam modul tersendiri.
- Fungsi perhitungan tidak dicampur dengan fungsi tampilan.
- Input harus divalidasi sebelum diproses.
- Hasil algoritma harus menggunakan format data yang konsisten.
- Setiap fungsi utama harus memiliki tanggung jawab yang jelas.

---

## 8. Tech Stack

| Kebutuhan | Teknologi + versi | Alasan | Alternatif yang ditolak |
|---|---|---|---|
| Frontend | HTML5 | Membuat struktur halaman | Framework frontend untuk MVP |
| Styling | CSS3 | Mengatur tampilan aplikasi | CSS framework wajib |
| UI Styling | Tailwind CSS 4.x (opsional) | Mempercepat pembuatan komponen UI | Styling manual sepenuhnya |
| Logic | JavaScript ES6+ | Mengimplementasikan algoritma penjadwalan | Bahasa pemrograman backend |
| Visualization | HTML/CSS/SVG | Membuat Gantt Chart yang proporsional | Visualisasi statis |
| Comparison Chart | Chart.js (opsional) | Membuat grafik perbandingan | Grafik manual |
| Database | Tidak digunakan | Tidak membutuhkan penyimpanan permanen | MySQL/PostgreSQL |
| Backend | Tidak digunakan | Semua perhitungan dilakukan di browser | Laravel/Node.js |
| Hosting | Localhost / Static Hosting | Mudah dijalankan dan didemonstrasikan | Server backend |
| Editor | Visual Studio Code | Pengembangan dan pengelolaan kode | Editor teks sederhana |
| Browser | Google Chrome | Pengujian aplikasi | - |

### Library yang boleh dipakai

- Tailwind CSS.
- Chart.js.
- Google Fonts.
- Lucide Icons.

### Library yang TIDAK boleh dipakai

- Library yang menggantikan seluruh logika algoritma CPU Scheduling.
- Library simulasi CPU Scheduling siap pakai yang membuat proses pembelajaran algoritma tidak terlihat.
- Framework backend dan database pada MVP.

Implementasi algoritma utama harus ditulis sendiri menggunakan JavaScript agar logika perhitungan dapat dipahami, diuji, dan dijelaskan saat presentasi.

---

## 9. Keputusan, Pertanyaan Terbuka, Timeline, dan Risiko

### 9.1 Decision Log

| Tanggal | Keputusan | Alasan |
|---|---|---|
| 24-11-2026 | Aplikasi dikembangkan berbasis web | Mudah digunakan dan didemonstrasikan |
| 24-11-2026 | Menggunakan HTML, CSS, dan JavaScript | Sederhana dan tidak memerlukan backend |
| 24-11-2026 | FIFO dan FCFS digabung menjadi satu implementasi | Keduanya memiliki mekanisme penjadwalan yang sama |
| 24-11-2026 | SJF menggunakan Non-Preemptive | Menjaga ruang lingkup MVP tetap terfokus |
| 24-11-2026 | Priority menggunakan Non-Preemptive | Menjaga konsistensi implementasi awal |
| 24-11-2026 | Round Robin menggunakan Preemptive | Sesuai karakteristik algoritmanya |
| 24-11-2026 | HRN menggunakan Response Ratio tertinggi | Sesuai prinsip Highest Response Ratio Next |
| 24-11-2026 | Menggunakan Gantt Chart sebagai visualisasi utama | Memudahkan pemahaman urutan eksekusi |
| 24-11-2026 | Tidak menggunakan database | Simulasi bersifat sementara |

### 9.2 Open Questions

- [x] Apakah perlu menambahkan mode SJF Preemptive (SRTF) pada pengembangan lanjutan? *(Ya, masuk Fase 2)*
- [x] Apakah Priority Scheduling Preemptive akan dimasukkan pada fase berikutnya? *(Ya, masuk Fase 2)*
- [x] Apakah perlu menyediakan fitur ekspor hasil simulasi? *(Ya, ekspor & impor CSV masuk Fase 2)*
- [x] Apakah perlu menyediakan mode animasi eksekusi proses secara real-time? *(Ya, Step-by-Step Playback & Live Ready Queue masuk Fase 2)*
- [x] Apakah perlu menambahkan materi teori dan latihan soal untuk setiap algoritma? *(Ya, penuntasan Modul A–G, Tips & Trik, dan Latihan Soal masuk Fase 2)*

### 9.3 Timeline

| Fase | Isi | Target selesai | Penanggung jawab |
|---|---|---|---|
| 1 | Persiapan folder dan struktur proyek | 24 November 2026 | Developer |
| 2 | Pembuatan desain UI dan Dashboard | 25 November 2026 | Developer |
| 3 | Implementasi FCFS (FIFO) dan SJF | 26 November 2026 | Developer |
| 4 | Implementasi Priority Scheduling | 27 November 2026 | Developer |
| 5 | Implementasi Round Robin | 28 November 2026 | Developer |
| 6 | Implementasi HRN | 29 November 2026 | Developer |
| 7 | Gantt Chart dan perbandingan algoritma | 30 November 2026 | Developer |
| 8 | Pengujian, debugging, dan penyempurnaan | 1 Desember 2026 | Developer |

*Timeline merupakan target awal dan dapat disesuaikan dengan tenggat tugas perkuliahan.*

### 9.4 Risiko

| Risiko | Dampak | Kemungkinan | Mitigasi |
|---|---|---|---|
| Kesalahan logika algoritma | Hasil simulasi tidak akurat | Tinggi | Menggunakan test case dan perhitungan manual |
| Kesalahan perhitungan waktu | Metrik CT, TAT, WT, RT salah | Tinggi | Membuat fungsi kalkulasi terpisah |
| Gantt Chart tidak sesuai | Visualisasi menyesatkan | Sedang | Menggunakan data hasil simulasi sebagai sumber visualisasi |
| Proses dengan Arrival Time berbeda | Urutan eksekusi tidak tepat | Sedang | Menguji kondisi ready queue |
| Kesalahan implementasi Round Robin | Antrean proses tidak sesuai | Tinggi | Menguji Time Quantum dan proses yang datang saat CPU bekerja |
| Tampilan tidak responsif | Sulit digunakan pada smartphone | Sedang | Menggunakan responsive layout |
| Data input tidak valid | Simulasi gagal dijalankan | Sedang | Membuat validasi sebelum perhitungan |
| Kode sulit dikembangkan | Pengembangan lanjutan terhambat | Sedang | Memisahkan algoritma dan komponen UI |

---

## 10. Glossary

| Istilah | Arti |
|---|---|
| CPU | Central Processing Unit, komponen yang mengeksekusi instruksi |
| Scheduling | Mekanisme pengaturan urutan eksekusi proses |
| Process | Program yang sedang dieksekusi |
| AT | Arrival Time, waktu kedatangan proses |
| BT | Burst Time, waktu yang dibutuhkan proses untuk dieksekusi CPU |
| CT | Completion Time, waktu proses selesai |
| TAT | Turnaround Time, total waktu dari kedatangan hingga selesai |
| WT | Waiting Time, total waktu proses menunggu |
| RT | Response Time, waktu dari kedatangan hingga pertama kali dieksekusi |
| Gantt Chart | Diagram yang menunjukkan urutan dan durasi eksekusi proses |
| Preemptive | Penjadwalan yang memungkinkan proses dihentikan sementara |
| Non-Preemptive | Penjadwalan yang menjalankan proses hingga selesai sebelum CPU dialihkan |
| Time Quantum | Batas waktu eksekusi setiap proses dalam Round Robin |
| Ready Queue | Antrean proses yang siap menggunakan CPU |
| FIFO | First In First Out |
| FCFS | First Come First Served |
| SJF | Shortest Job First |
| Priority Scheduling | Penjadwalan berdasarkan tingkat prioritas |
| Round Robin | Penjadwalan dengan pembagian waktu secara bergantian |
| HRN | Highest Response Ratio Next |
| Response Ratio | Perbandingan antara total waktu menunggu ditambah Burst Time dengan Burst Time |

### Rumus Perhitungan Utama

**1. Completion Time (CT)**

Waktu ketika proses selesai dieksekusi.

**2. Turnaround Time (TAT)**

TAT = CT - AT

**3. Waiting Time (WT)**

WT = TAT - BT

**4. Response Time (RT)**

RT = First Start Time - AT

**5. Average Waiting Time**

Average WT = Total WT / Jumlah Proses

**6. Average Turnaround Time**

Average TAT = Total TAT / Jumlah Proses

**7. Average Response Time**

Average RT = Total RT / Jumlah Proses

**8. HRN Response Ratio**

Response Ratio = (Waiting Time + Burst Time) / Burst Time

---

## Catatan Perubahan

| Tanggal | Perubahan | Bagian |
|---|---|---|
| 24-11-2026 | Pembuatan dokumen PRD awal | Seluruh bagian |
| 24-11-2026 | Penggabungan FIFO dan FCFS menjadi satu implementasi | Scope, Requirement, Core Feature, Architecture |
| 24-11-2026 | Penetapan lima algoritma unik | Seluruh bagian |
| 24-11-2026 | Penetapan visualisasi Gantt Chart dan metrik perhitungan | Requirement, Core Feature, Design |
| 17-12-2026 | Penetapan Fase 2: SRTF, Priority Preemptive, Metrik Sistem, Formula Inspector, CSV, Step-by-Step Playback, dan Penuntasan Media Pembelajaran | Scope, Open Questions |
