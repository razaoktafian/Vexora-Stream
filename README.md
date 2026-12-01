# 🚀 Vexora Stream

**Unified Multi-Platform Live Streaming & Indonesian Donation Suite** untuk **TikTok LIVE**, **YouTube Live**, dan **Twitch** — dirancang ringan untuk OBS Studio dengan kontrol audio privat streamer, antrean animasi GIF/Video, dan integrasi web donasi Indonesia.

Lihat riwayat pembaruan lengkap di **[CHANGELOG.md](./CHANGELOG.md)** dan cetak biru arsitektur di **[implementasi.md](./implementasi.md)**.

---

## ✨ Fitur Unggulan

1. **Multi-Platform Live Chat & Pilihan Mandiri ON/OFF (`TikTok`, `YouTube`, `Twitch`)**
   - Hubungkan **TikTok LIVE** (`@username`), **YouTube Live** (URL / `@handle`), dan **Twitch** (`#channel`) secara bersamaan — atau matikan (**OFF**) platform yang tidak Anda gunakan baik secara global maupun di tiap pengaturan (*Widget Overlay*, *Viewer Counter*, *Suara Notifikasi*, *Animasi Alert*, *TTS*, *Gift Rules*, hingga *Commands*).
   - **4 Sumber Follower & Subscriber Terpisah:** Pilih mandiri mana yang ingin diaktifkan antara **TikTok Follower Gratis**, **TikTok Subscribe/Super Fan**, **YouTube Membership**, dan **Twitch Subscribe**.
2. **Integrasi Lengkap Semua Web Donasi Indonesia**
   - **Saweria Direct StreamSocket (Tanpa Ngrok/Tunnel):** Cukup tempel URL Overlay Alert Saweria atau `streamKey` untuk menerima donasi secara *real-time*.
   - **Webhook Siap Pakai:** Mendukung **Sociabuzz**, **Trakteer**, **BagiBagi**, **Tako**, **KaryaKarsa**, dan **Saweria HTTP** (`/api/webhooks/:provider`).
   - **3 Leaderboard & Target Goal Mandiri (Pilih Top 3 / Top 5 / Top 10):** Klasemen dipisahkan murni antara **Sultan Gift (`🪙 Coins`)**, **Donatur Saweran (`Rp` Rupiah asli)**, dan **Tap-Tap Likes (`❤️`)** baik di Studio maupun sebagai 3 widget OBS terpisah, lengkap dengan pembaca suara **TTS Bahasa Indonesia**.
3. **Kontrol Suara Manual & Audio Privat Streamer (`Hanya Streamer` vs `Live OBS`)**
   - Setel **ON / OFF**, **Cooldown**, **Volume**, serta pilihan **8 Sound Bawaan** atau **Upload MP3/WAV Sendiri** untuk tiap aktivitas (*Join*, *Share*, *Chat*, *Follow*, *Gift/Donasi*).
   - Mode **🎧 Hanya Streamer (Privat)** mengarahkan bunyi notifikasi (misal penonton *Join* atau *Bantu Share*) langsung ke Headset/Earphone streamer via `setSinkId` dan **100% hening di Browser Source OBS** sehingga tidak bocor ke siaran live.
4. **Antrean Ketat (`Sesuai Antrian`) + GIF / Video (`.webm` / `.mp4` / `.gif`)**
   - Alert **Follower Baru** dan **Gift / Donasi** diputar satu per satu sesuai urutan antrean tanpa saling menimpa.
   - Mendukung URL maupun upload file lokal `.gif`, `.webm` transparan, dan `.mp4`.
5. **Full Customizer Chat Overlay, Auto-Hilang (`Auto-Fade`), & Mode Polos Stream Besar**
   - Tersedia preset **Polos Transparan (`0%` kotak, format `Nama: Pesan` sejajar + *Outline* Hitam tajam anti-silau)**, **Polos Putih Monokrom**, dan **Soft Pill Minimalis**, di samping tema kartu berwarna.
   - **Durasi Chat Menghilang Otomatis:** Atur berapa detik chat tampil di layar OBS sebelum menghilang mulus (`5s`, `10s`, `15s`, `20s`, `30s`, *custom* detik bebas, atau `♾️ Permanen`), lengkap dengan kustomisasi *font*, ukuran, warna nama penonton, opasitas kotak & *border*, serta filter pesan.
6. **Pembeda Warna Chatbox & Kartu Gift Megah**
   - **Bantu Share:** Hijau Zamrud (`🔄 BANTU SHARE`) + pengingat untuk berterima kasih.
   - **Follower Baru:** Ungu Elektrik (`➕ FOLLOWER BARU`).
   - **Join / Mampir:** Biru Langit (`👋 MAMPIR`).
   - **Gift & Donasi:** Kartu **Royal Gold Megah** dengan badge jumlah gift mencolok (`x15`, `5x Cendol`, atau nominal `Rp`) — atau dapat diubah menjadi teks polos mengikuti tema chat.
7. **Chat Box Melayang 1-Monitor ala TikTok LIVE Studio (`Always-on-Top` + `Tembus Klik`)**
   - Dirancang khusus untuk streamer dengan **1 Monitor** agar tetap bisa membaca chat gabungan (`TikTok`, `YouTube`, `Twitch`, & `Saweran Rp`) langsung di atas layar game (*Borderless Windowed*).
   - Dilengkapi bar statistik ala TikTok Studio (`🔴 LIVE | 👁️ | ❤️ | 🪙`), strip gift/saweran terbaru, pengaturan opasitas latar transparan (`0%–92%`), **Mode Main Game (`🔒 Tembus Klik` 100% mouse *click-through*)**, serta **Sudut Kanan-Atas Pintar** untuk membuka kunci tanpa perlu `Alt+Tab` (atau lewat klik kanan ikon **System Tray**).
8. **Ultra-Ringan untuk Gaming (`Eco GPU` & `System Tray Mode`)**
   - *500ms Zero-Data-Loss Batching* (maksimal 2x *redraw*/detik untuk ribuan *tap-like* tanpa kehilangan 1 pun data).
   - Mode **Eco GPU** untuk mematikan efek *blur* berat di OBS & **System Tray Mode** yang membebaskan ~200+ MB RAM saat jendela Studio ditutup.

---

## 🛠️ Cara Menjalankan (Development)

Pastikan **Node.js (v18+)** sudah terpasang:

```bash
# 1. Install dependensi
npm install

# 2. Build antarmuka React Studio (jika mengubah kode di frontend/)
npm run build:ui

# 3. Jalankan sebagai Aplikasi Desktop (Electron + System Tray)
npm run app

# ATAU jalankan sebagai Local Web Server di http://localhost:3333
npm start
```

---

## 📦 Cara Build Installer Mandiri Native Rust (`.exe`)

Membangun installer mandiri **100% Native Rust (Tauri v2)** (`Vexora-Stream-Setup-1.1.5.exe` di folder `release/`) yang bisa diinstal oleh siapa saja tanpa perlu Node.js di PC tujuan, berjalan di `localhost:3333` masing-masing PC, serta dilengkapi *Native Rust System Tray Mode*:

```bash
npm run dist:installer
```

> **Catatan Kontributor Git:** Folder `release/` diabaikan di `.gitignore` agar ukuran repositori tetap ringan dan tidak melebihi batas 100 MB per file di GitHub. Unggah file `Vexora-Stream-Setup-*.exe` melalui fitur **GitHub Releases**.

---

## 🎥 Pemasangan Cepat di OBS Studio

1. **OBS Custom Chat Dock:**
   - Buka OBS Studio &rarr; **Docks** &rarr; **Custom Browser Docks...**
   - Dock Name: `Vexora Chat` | URL: `http://localhost:3333/dock`
2. **OBS Modular / All-in-One Overlay:**
   - Tambahkan Source **Browser** (`1920 x 1080`) di OBS.
   - Gunakan URL `http://localhost:3333/overlay/all-in-one` atau salin URL per widget langsung dari tab **Overlay Hub** di Vexora Studio.
