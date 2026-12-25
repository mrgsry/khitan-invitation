# AGENTS.md — Undangan Digital Khitanan (Responsive Web)

> Dokumen ini untuk AI coding agent di VS Code (Copilot/Claude Code/Cline/dll).
> Instruksikan agent: **"Ikuti spesifikasi di file ini dari Milestone 0 sampai selesai."**

## 1. Ringkasan Proyek

Undangan digital **khitanan** berbentuk **satu halaman web statis** (SPA ringan, tanpa backend), mobile-first, elegan, bisa dibagikan lewat WhatsApp. Semua data acara diambil dari satu file konfigurasi agar mudah diedit siapa pun tanpa menyentuh kode.

**Stack wajib:** HTML5 + CSS3 + vanilla JS (ES6). Tidak ada framework, tidak ada build step, tidak ada dependency npm. boleh CDN: Google Fonts. Semua aset lokal.

## 2. Struktur File yang Harus Dibuat

```
undangan-khitanan/
├── index.html
├── css/style.css
├── js/app.js
├── data/config.js        ← SATU-SATUNYA file yang diedit user utk ganti konten
├── assets/img/            (hero.png, maskot.png, pattern.svg, bg-cover.jpg)
└── README.md
```

## 3. data/config.js (skema wajib — buat dengan contoh nilai)

```js
window.INVITATION = {
  child:   { name: "Ananda Rafasya Ardhika", nickname: "Rafa" },
  parents: { father: "Bpk. Ahmad Habib", mother: "Ibu Siti Rahma" },
  event:   {
    type: "khitanan",                       // khitanan | sunatan
    dateISO: "2027-01-16T08:00:00+07:00",   // hari-H
    dayLabel: "Jumat, 16 Januari 2027",
    timeLabel: "08.00 – 11.00 WIB",
    address: "Gedung Serbaguna RT 05/RW 12, Jl. Melati No. 17, Bekasi",
    mapsUrl: "https://maps.google.com/?q=...",
    agenda: [
      { time: "08.00", title: "Arak-arakan & Pelepasan" },
      { time: "09.00", title: "Prosesi Khitan" },
      { time: "10.00", title: "Doa & Hiburan Anak" },
      { time: "10.45", title: "Ramah-tamah" }
    ]
  },
  quote:   "…(doa untuk anak yang dikhitan, teks Arab + latin + arti)…",
  features: { countdown: true, music: true, amplop: true, rsvp: true, gallery: true },
  amplop:  { bank: "Mandiri", account: "1234567890", holder: "Siti Rahma" },
  gallery: { folder: "assets/img/gallery/", photos: ["1.jpg","2.jpg","3.jpg","4.jpg","5.jpg","6.jpg"], lazy: true },
  music:   { src: "assets/audio/gending.mp3", autoplayBlockedNote: "ikon start saat dibuka" },
  rsvp:    { waNumber: "6289506450514", message: "Assalamualaikum, saya hadir insya Allah…" },
  sender:  { host: "Keluarga Bpk. Ahmad Habib", whatsappShare: true }
}
```

## 4. Sections Halaman (urutan & spesifikasi)

| # | Section | Konten | Perilaku |
|---|---|---|---|
| 1 | **Cover** | bismillah kecil, "Undangan Khitanan", nama anak besar, ornamen, tombol `Buka Undangan 💌` | full-viewport (100svh), tombol scroll-smooth ke §2; animasi fade-up |
| 2 | **Salam & Quote** | Assalamualaikum + quote dari `config.quote` | — |
| 3 | **Kepada** | "Kepada Yth. Bapak/Ibu/Saudara/i" + `— Nama Tamu —` | diganti dari `?to=` (URL param), fallback `— Sahabat —` |
| 4 | **Detail Acara** | `dayLabel`, `timeLabel`, `address`, kartu agenda vertikal | tombol **Lihat Lokasi** → `mapsUrl` (target=_blank) |
| 5 | **Countdown** | 4 kotak hari/jam/menit/detik menuju `dateISO` | live tick; hide otomatis (<1px) jika `features.countdown=false`; setelah hari-H ganti pesan "Hari ini hari bahagia kami 🎉" |
| 5b | **Galeri Foto** | grid foto dari `gallery.photos` (folder `gallery/`) | lazy-load, klik → lightbox fullscreen (native dialog/gestur swipe), tanpa library |
| 5c | **Amplop Digital** | kartu bank `amplop.*` + tombol **Salin nomor** | toast "tersalin ✔"; tampil karena flag ON |
| 5d | **Musik** | tombol putar melayang kanan-bawah, ikon ♪/✕ | audio loop; mulai hanya setelah interaksi (autoplay policy); state tersimpan sessionStorage |
| 6 | **Penutup** | terima kasih + keluarga (parents) | — |
| 7 | **Footer aksi** | tombol **Konfirmasi Kehadiran (RSVP)** (jika on) & **Bagikan** | RSVP → `wa.me/<nomor>?text=ucapan+nama`; Share → `navigator.share` fallback copy link |

## 5. Desain Visual

- **Tema default: Islami hijau-tua + emas.** Token CSS (custom properties di `:root`):
  ```css
  --primary:#0f5132; --primary-soft:#e8f3ec; --accent:#c9a24b;
  --ink:#1c2b24; --paper:#fdfbf6; --radius:18px;
  --font-display:"Marcellus",serif; --font-body:"Plus Jakarta Sans",sans-serif;
  ```
- Ornamen: gunakan **SVG inline** pola islami/geometris sederhana (buat `pattern.svg` sendiri, jangan hotlink).
- Kartu melengkung (radius 18px), bayangan lembut, spacing longgar di mobile.
- Dark mode: **tidak perlu**.
- Tipografi: display untuk nama, body untuk isi; min 16px; `clamp()` untuk skala.

## 6. Responsiveness & Kualitas (acceptance criteria)

- [ ] Layout utuh & tanpa horizontal-scroll di lebar **320px–1440px**; uji viewport 360×640 (HP standar) wajib lolos
- [ ] `100svh` cover dengan fallback `100vh`
- [ ] Font < 2 keluarga, subset, `font-display: swap`
- [ ] Semua gambar `loading="lazy"` + alt
- [ ] Kontras teks ≥ 4.5:1
- [ ] Countdown akurat (baca ulang `Date()` tiap 1s, tidak drift)
- [ ] `?to=` menyalin ke greeting dengan sanitasi (escape HTML)
- [ ] Tidak ada error di console; tanpa dependensi eksternal selain Google Fonts
- [ ] Total berat HTML+CSS+JS < 60 KB (belum termasuk gambar); placeholder gambar dibuat ringan dulu
- [ ] `README.md` berisi cara ganti `config.js` + cara deploy (Netlify drop / GitHub Pages)

## 7. Instruksi Kerja untuk Agent (milestone)

0. Buat struktur direktori + file kosong sesuai §2
1. `config.js` sesuai skema §3 (nilai contoh)
2. `index.html` render section §4 — **render dari `window.INVITATION` via JS, bukan hardcode di HTML**
3. `style.css` implementasi §5 + §6 (mobile-first, media query min-width 768px untuk grid agenda 2 kolom)
4. `app.js`: countdown, param `?to=`, tombol share/RSVP/copy-rekening, toggle musik/fitur per flag `features.*`
5. README + langkah verifikasi checklist §6
6. Jangan menambah dependency, library, analytics, cookie banner, atau fitur di luar spesifikasi

## 8. Placeholder yang Masih Menunggu Data User

Nama anak lengkap & panggilan · nama orang tua · tanggal & jam · alamat + link maps · agenda acara · teks quote (pakai template dulu, tandai `TODO:`) · nomor RSVP

> Ganti nilai di `data/config.js` — halaman langsung berubah tanpa sentuh HTML/CSS/JS.
