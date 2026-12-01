# Changelog

Seluruh perubahan penting pada proyek **Vexora Stream** didokumentasikan di file ini.
Format mengacu pada [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/) dan [Semantic Versioning](https://semver.org/lang/id/).

---

## [1.1.5] - 2026-12-01

### Added (Fitur Baru 1-Monitor Streamer)
- **Chat Box Melayang 1-Monitor ala TikTok LIVE Studio (`client/floating.html`, `src-tauri/src/lib.rs`, `main.js`):**
  - Jendela *frameless* **Always-on-Top** transparan (`0%–92%` opasitas latar + teks *outline* hitam anti-silau) yang menampilkan gabungan **TikTok LIVE**, **YouTube Live**, **Twitch**, dan **Saweran Indonesia** (Saweria, Sociabuzz, Trakteer, BagiBagi, Tako, KaryaKarsa) langsung di atas layar game untuk streamer pengguna **1 Monitor**.
  - **Bar Atas ala TikTok Studio:** Indikator `🔴 LIVE`, total penonton lintas platform (`👁️`), *likes* (`❤️`), dan koin (`🪙`), disertai **Strip Highlight Gift/Saweran Terbaru**, tab filter instan (`Semua | Chat | Gift & Rp | Follow/Sub`), serta kolom balas cepat moderator saat tidak dikunci.
  - **Mode Main Game 100% Tembus Klik (`🔒 Kunci / Click-Through`) + Sudut Buka Pintar Tanpa `Alt+Tab`:**
    - Mengaktifkan `set_ignore_cursor_events(true)` secara native di Rust (Tauri v2) & Electron agar seluruh bidikan/klik mouse tembus langsung ke dalam game.
    - **Smart Top-Right Unlock Corner:** Arahkan kursor selama ~0,2 detik ke pojok kanan atas panel chat melayang untuk langsung menekan tombol **`🔓 Buka`** tanpa perlu keluar dari game (`Alt+Tab`).
  - **Kontrol Penuh dari Studio UI & System Tray:**
    - Tombol cepat **`Chat 1-Monitor`** di Header Bar, banner khusus di **Overlay Hub**, kartu kontrol lengkap di tab **Live Chat & Dock** (4 preset sudut layar `↖ ↗ ↙ ↘`, slider opasitas & ukuran font, toggle platform `TT/YT/TW/ID`), serta menu klik kanan **System Tray**.

---

## [1.1.4] - 2026-11-30

### Added & Merged (Penyatuan Penuh v1.1.3 + GitHub Main)
- **Installer Mandiri 100% Native Rust (`src-tauri/src/lib.rs`, `scripts/prepare-tauri-runtime.js`):**
  - Aplikasi yang diinstal lewat `Vexora-Stream-Setup-1.1.4.exe` (~29,9 MB) kini berjalan **100% di atas Native Rust (Tauri v2)** lengkap dengan *Native Rust System Tray Low-RAM Mode* dan *embedded local runtime* tanpa perlu menginstal Node.js di komputer tujuan.
- **Perbaikan Koneksi YouTube Live Direct InnerTube & Deteksi Twitch Follow/Subscribe:**
  - Engine `youtubeConnector.js` menggunakan *Direct InnerTube Live Chat Continuation* sehingga tetap stabil terhubung saat channel sedang live tanpa terhalang HTML scraper lawas.
  - Deteksi penuh **Twitch Subscriber / Resub / Gift Sub / Follower** (`twitchConnector.js`) yang disatukan dengan **4 Sumber Kontrol ON/OFF Mandiri** (`TikTok Follow`, `TikTok Subscribe`, `YouTube Subscribe/Member`, `Twitch Subscribe`).
- **Tema & Animasi Eksklusif Berbeda di Tiap Widget + OBS Dock Rapi:**
  - Setiap dari 11 widget memiliki palet tema & gerakan animasi masuk yang unik (tidak ada yang kembar antar widget), dipadukan dengan tata letak Studio Split-Modal 2 kolom yang rapi, OBS Dock bersih tanpa elemen pengganggu, serta **Toggle ON/OFF per-Platform** (`TT`, `YT`, `TW`, `ID`).

---

## [1.1.0] - 2026-11-29

### Added (Fitur Baru)
- **Integrasi Penuh Web Donasi Indonesia (`Donasi Indonesia`):**
  - **Saweria Real-Time StreamSocket (`server/connectors/donationConnector.js`):** Koneksi langsung via `streamKey` atau URL Overlay Saweria tanpa memerlukan Ngrok / Cloudflare Tunnel, lengkap dengan *auto-reconnect* & *keepalive*.
  - **Universal & Provider-Specific Webhooks (`/api/webhooks/:provider`):** Dukungan penuh untuk **Sociabuzz**, **Trakteer**, **BagiBagi**, **Tako**, **KaryaKarsa**, dan **Saweria HTTP Webhook** dengan proteksi opsional `webhookToken`.
  - **Pemisahan Murni 3 Leaderboard & Pilihan Top 3 / 5 / 10:** Klasemen kini dipisahkan murni sesuai mata uang/jenisnya menjadi **Top Sultan Gift (`🪙 Coins` TikTok)**, **Top Donatur Saweran (`Rp` Rupiah asli — Saweria/Sociabuzz/Trakteer/SuperChat)**, dan **Top Tap-Tap Likes (`❤️`)**, lengkap dengan 3 widget OBS mandiri (`/overlay/leaderboard`, `/overlay/donations-rank`, `/overlay/likes-rank`), pemilih jumlah baris **Top 3 / Top 5 / Top 10**, serta tombol **Reset** per kategori.
  - **Simulator Donasi 1-Klik:** Tombol uji coba instan untuk setiap platform donasi lokal langsung dari Studio.
- **Kontrol Notifikasi Suara Manual & Audio Privat Streamer (`Suara & Media Alert`):**
  - Pengaturan manual **ON / OFF**, **Volume**, **Cooldown** (untuk *Join*, *Share*, *Chat*), dan **8 Preset Suara Synthesizer** bawaan.
  - **Pemisahan Target Audio (`Hanya Streamer` vs `Live OBS` vs `Keduanya`):** Suara bertarget *Hanya Streamer (Privat)* hanya diputar di Vexora Studio (lengkap dengan pemilih perangkat output fisik Headset/Earphone via `setSinkId`) dan **100% hening di Browser Source OBS** agar tidak bocor ke siaran live.
  - **Upload Sound Lokal (`/api/upload/sound`):** Dukungan upload file audio sendiri (`.mp3`, `.wav`, `.ogg`, `.m4a`) yang disimpan aman di `%APPDATA%\VexoraStream\uploads`.
- **Antrean Ketat (`Sesuai Antrian`) + Dukungan GIF & Video (`.webm` / `.mp4` / `.gif`):**
  - Alert **Follower Baru** dan **Gift / Donasi** dieksekusi berurutan satu per satu lewat sistem antrean (`alertQueue` di OBS & `streamerAudioQueue` di Studio) tanpa saling menimpa.
  - Dukungan upload file lokal maupun URL `.gif`, `.webm` transparan, dan `.mp4` untuk **Follower Baru**, **Default Gift/Donasi**, dan **Multi Gift Rules**.
- **Kontrol Mandiri ON/OFF per Platform (`TikTok`, `YouTube`, `Twitch`, `Saweran ID`):**
  - Setiap streamer dapat memilih platform mana saja yang digunakan baik secara **Global** di *Dual Engine* (menyembunyikan indikator & angka penonton `0` dari platform yang tidak dipakai di Studio maupun *Viewer Counter* OBS) maupun **per pengaturan individual** (di tiap Widget Overlay, tiap baris Suara Notifikasi, tiap kartu GIF/Video Alert, pembaca *Voice Over TTS*, *Multi Gift Rules*, dan *Custom Commands*).
  - **Pemisahan 4 Sumber Follower & Subscriber/Member:** Kontrol **ON / OFF** mandiri dan media animasi terpisah antara **🎵 TikTok Follower Baru (Gratis)** vs **⭐ TikTok Subscribe / Super Fan**, **▶️ YouTube Membership Baru**, dan **💜 Twitch Subscribe / Gift Sub**.
- **Full Customizer Chat Box Overlay, Auto-Hilang Detik (`Auto-Fade`), & Gaya Polos Stream Besar (`ChatOverlayCustomizer.jsx`, `overlay.js`, `overlay.css`):**
  - Menambahkan 3 preset bersih ala *streamer* besar: **Polos Transparan (Stream Besar)** (`0%` kotak latar, format sejajar `Nama: Pesan`, *outline* hitam tegas anti-silau), **Polos Putih Monokrom**, dan **Soft Pill Minimalis**.
  - **Kontrol Durasi Chat Menghilang Otomatis (`Auto-Fade`):** Pilihan cepat (`5s`, `10s`, `15s`, `20s`, `30s`, *slider* bebas `2–180` detik, atau `♾️ Permanen`) dengan animasi *fade-out* mulus di OBS yang berlaku baik untuk tema Polos maupun tema Kartu Klasik.
  - Menambahkan panel **Full Customizer** lengkap: pengaturan *layout* (*inline* vs *stacked*), opasitas & warna kotak latar (`0%–100%`), *border* & lengkungan sudut, jenis/ukuran/ketebalan *font*, 4 mode *text outline/shadow* (termasuk *Pro Stream Black Stroke* + tombol pratinjau `☀️ Siang Terang`), warna nama unik ala Twitch/custom, *toggle* avatar & badge platform, mode event polos vs berwarna, serta batas jumlah baris (`3–25`).
- **Pembeda Warna Chatbox & Kartu Gift Megah:**
  - Warna khusus per tipe event di Studio, OBS Overlay, dan OBS Custom Dock: **Hijau Zamrud** untuk *Bantu Share* (`🔄 BANTU SHARE` + toast notifikasi streamer tanpa pop-up tengah layar), **Ungu Elektrik** untuk *Follower Baru*, **Biru Langit** untuk *Join/Mampir*, dan **Emas Megah (Royal Gold)** untuk *Gift & Donasi* lengkap dengan *badge* jumlah gift mencolok (`x15`, `5x Cendol`, nominal `Rp`).
- **Mode Hemat GPU (`Eco GPU`) & System Tray Low-RAM Mode:**
  - Tombol **Eco GPU** di Studio & parameter `?eco=1` di OBS untuk mematikan `backdrop-filter: blur()` berat dan membatasi partikel saat bermain game kompetitif.
  - Menutup jendela aplikasi desktop kini masuk ke **System Tray Mode** (menghancurkan *Chromium Renderer* untuk membebaskan ~200+ MB RAM sementara server OBS port `3333` tetap berjalan).
  - Klasemen *Leaderboard* kini tersimpan ke disk (`sessionLeaderboard.json`) lengkap dengan tombol **Reset Klasemen**.

### Changed & Optimized (Peningkatan Performa & Installer)
- **Zero-Data-Loss 500ms Event Batching (`server/index.js`):** Menggabungkan pancaran *tap-like*, *goals*, *leaderboard*, dan *stats* menjadi maksimal **2x per detik** tanpa kehilangan 1 pun data like/koin (menghemat hingga ~90% beban CPU/IPC saat *chat/tap* ramai), sementara *Chat*, *Gift*, *Donasi*, *Follow*, dan *Share* tetap dikirim instan (`0ms` delay).
- **Optimisasi Memori & Render Frontend (`MemoizedUI.jsx`, `App.jsx`):** Isolasi komponen dengan `React.memo`, *bounded FIFO Set* (maks. 500 ID untuk mencegah *memory leak* saat live berjam-jam), *100ms chat UI batching*, *WebSocket volatile ping*, serta *auto-hibernation* animasi saat jendela di-*minimize*.
- **Non-Blocking Disk I/O & Precompiled Profanity Regex (`rulesManager.js`):** Penyimpanan konfigurasi & klasemen menggunakan *debounced async write* dengan *sync exit flush*, serta kompilasi satu *RegExp* gabungan untuk sensor kata kasar.
- **Standalone NSIS Installer & Seamless Upgrade (`package.json`, `main.js`):** Konfigurasi `electron-builder` v1.1.0 mandiri (tidak memerlukan Node.js di PC pengguna), mendukung *in-place auto-upgrade* dari v1.0.0 tanpa menghapus data `%APPDATA%`, serta memisahkan *frontend build dependencies* ke `devDependencies` agar ukuran `.exe` lebih ramping.

---

## [1.0.0] - 2026-11-17

### Added
- Konektor **Twitch Live Chat** tanpa login OAuth (`twitchConnector.js`) mendampingi TikTok LIVE & YouTube Live.
- Tema baru **Dynamic Pop-Up (1-per-1 Anti-Timpa)** dan **Total View & Mampir** (`tiktokTotalVisits`).
- Pengujian widget OBS terisolasi (`targetWidget`) serta konfigurasi awal installer desktop.

---

## [0.2.0] - 2026-11-16

### Added
- **Vexora Studio UI v5.2 (React + Tailwind CSS + Vite):** Dashboard modern dengan **Overlay Hub** (9 widget modular), modal *Real-time Theme Customizer* (60 FPS live preview), *Multi Gift & Video Rules*, *Goals & Leaderboard*, serta *Custom Commands & Moderasi*.
- Sinkronisasi penuh *state* backend Express + Socket.IO dengan seluruh widget OBS Browser Source.

---

## [0.1.0] - 2026-11-15

### Added
- Rilis fondasi awal **Vexora Stream**: Unified TikTok LIVE & YouTube Live backend (`server/`), OBS Custom Browser Dock (`/dock`), OBS Overlay transparan (`/overlay`), *Spotlight Pin Comment*, *Voice Over TTS*, dan konfigurasi Tauri v2 (`src-tauri/`).
