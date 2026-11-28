# SNBT GO 2027 PRO

SNBT GO 2027 PRO adalah aplikasi belajar mandiri persiapan UTBK-SNBT 2027 berbasis Android (APK) dan web yang berjalan 100% di sisi perangkat (localStorage), tanpa login, tanpa akun, dan tanpa biaya langganan. Seluruh progres belajar, nilai latihan, jadwal, dan riwayat tersimpan lokal di perangkat pengguna.

## Fitur Utama
- Bank 1.000 Soal SNBT Modular: dibagi rata ke 7 subtes resmi (PU, PPU, PBM, PK, Literasi Bahasa Indonesia, Literasi Bahasa Inggris, dan Penalaran Matematika).
- Mode Belajar Terstruktur (30 Bab Pemula): disusun bertahap (Tahap 1 Pondasi Logika & Bahasa, Tahap 2 Hitungan, Tahap 3 Literasi & Aplikasi) lengkap dengan konsep inti, rumus cepat, contoh soal, dan latihan soal per bab dengan koreksi instan.
- Mode Drilling 10 Soal Tanpa Timer: latihan fokus ketelitian tanpa tekanan waktu, memprioritaskan soal yang belum dikuasai, dilengkapi Kartu Rapor interaktif.
- Flashcard 3D SNBT: kartu hafalan 3D berputar 180 derajat dengan target harian, filter sub-materi, 4 mode belajar (Mulai Belajar, Kuis 10 Soal, Ulang yang Salah, Mode Campuran), dan analisis kemampuan lokal.
- AI Mentor 3 Mode & Floating AI Bubble: asisten belajar kontekstual dengan 3 kepribadian (Selaw, Keras, Lantam) yang otomatis membaca materi atau soal yang sedang dibuka.
- Fitur Suara Dua Arah (GOSpeak & ElevenLabs): pembacaan materi/soal/pembahasan otomatis serta input suara lewat mikrofon.
- Pemutar Musik Fokus & Mini-Games Arena: pemutar audio (cari lagu online, MP3 lokal HP, dan suara fokus offline seperti Brown Noise/Hujan), Smart Pomodoro 25/5, Jadwal Auto-Shift, Carousel Rumus, Error Log, serta Mini-Games (Math Meteor dan Duel Sinonim KBBI).

## Kebutuhan Perangkat
- Sistem operasi: Android 5.1 (Lollipop) atau lebih baru.
- Ruang penyimpanan kosong: minimal 20 MB (ukuran file APK sekitar 4-5 MB).
- Koneksi internet:
  - Tidak wajib untuk membaca materi, mengerjakan 1.000 soal, Flashcard 3D, Pomodoro, Error Log, Mini-Games, dan suara fokus offline.
  - Wajib hanya jika menggunakan AI Mentor online (Gemini/9Router), suara ElevenLabs, atau pencarian lagu online.

## Cara Memasang (Install) APK di Android
1. Unduh file `SNBT-GO-2027-PRO.apk` dari halaman **Releases** di repository ini.
2. Buka file APK yang sudah diunduh melalui File Manager atau notifikasi unduhan di HP.
3. Jika Android menampilkan peringatan keamanan, pilih **Setelan / Settings**, lalu aktifkan **Izinkan dari sumber ini (Install from unknown sources)**.
4. Kembali ke halaman pemasangan dan ketuk **Install / Pasang**.
5. Setelah selesai, buka aplikasi, isi nama panggilan, pilih 1 dari 8 avatar maskot, serta tentukan target kampus dan jurusan impian.

## Cara Mengaktifkan dan Menggunakan AI Mentor
Aplikasi ini menggunakan sistem **3-Tier Fallback** (Gemini -> 9Router -> Cadangan Offline) dengan konsep BYOK (Bring Your Own Key) sehingga aman dan gratis:

1. **Menggunakan Google Gemini (Tier 1 - Disarankan):**
   - Buka https://aistudio.google.com/apikey melalui browser dan login dengan akun Google.
   - Klik **Create API Key**, lalu salin kunci yang diawali `AIzaSy...`.
   - Di dalam aplikasi, buka tab **AI Mentor** lalu tekan tombol **API Key** (atau buka tab **Profil** bagian Pengaturan AI).
   - Tempel API Key pada kolom **Tier 1 - Gemini API Key**, pilih model (misal `Gemini 3.8 Flash`), lalu tekan **Simpan Pengaturan AI**.
2. **Menggunakan 9Router (Tier 2 - Opsional):**
   - Jika menggunakan server cadangan 9Router, isi **9Router API Key**, **Base URL**, dan **Model / Combo ID** pada bagian Tier 2.
3. **Mode Offline (Tier 3 - Otomatis):**
   - Jika belum memasukkan API Key atau sedang tidak ada koneksi internet, AI tetap dapat digunakan dalam Mode Cadangan Offline untuk petunjuk dasar.
4. **Menggunakan AI Bubble Kontekstual:**
   - Saat membuka materi, latihan soal, drilling, atau flashcard, ketuk tombol melayang **Tanya AI** di sudut kanan bawah untuk menanyakan rumus, petunjuk langkah pertama, atau bedah opsi tanpa meninggalkan halaman belajar.

## Cara Menggunakan Fitur Suara (TTS & ElevenLabs)
1. **Suara Bawaan Perangkat (Gratis & Offline):**
   - Langsung aktif tanpa pengaturan tambahan. Pastikan volume media HP aktif dan layanan Google Text-to-Speech (Bahasa Indonesia) terpasang di setelan Android.
   - Ketuk tombol **Bacakan Soal**, **Dengarkan Materi**, atau **Dengar** pada balasan AI. Kecepatan baca dapat diatur antara `1.0x` dan `1.25x`.
   - Untuk mematikan/menyalakan pembacaan otomatis di chat AI, ketuk tombol **Auto-Suara: ON/OFF**.
2. **Input Suara (Bicara ke AI Mentor):**
   - Di tab **AI Mentor**, ketuk ikon mikrofon di sebelah kiri kolom ketik, izinkan akses mikrofon, lalu ucapkan pertanyaan secara langsung.
3. **Menggunakan Suara ElevenLabs (Opsional - Lebih Natural):**
   - Daftar di https://elevenlabs.io dan salin API Key (diawali `sk_...`).
   - Buka pengaturan AI di tab **AI Mentor** atau **Profil**, gulir ke bagian **Pengaturan Suara ElevenLabs**.
   - Tempel API Key, pilih model (`eleven_flash_v2_5` untuk respons cepat), lalu pilih preset Voice ID atau masukkan Voice ID pilihan sendiri.
   - Tekan **Tes Suara Avatar** untuk memeriksa hasil suara, lalu klik **Simpan**. Jika kuota ElevenLabs habis atau offline, aplikasi otomatis kembali ke suara bawaan perangkat.

## Backup dan Pindah Perangkat
Karena seluruh data disimpan secara lokal, pengguna dapat mencadangkan progres belajar kapan saja melalui tab **Profil -> Cadangkan Data Lokal (JSON)** menggunakan tombol **Export File (.json)** atau **Salin Teks Backup**, lalu memulihkannya di perangkat lain lewat tombol **Import File** atau **Pulihkan dari Teks JSON**. API Key tidak ikut diekspor demi keamanan.
