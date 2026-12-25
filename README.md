# Undangan Digital Khitanan

Satu halaman undangan digital (HTML + CSS + vanilla JS, tanpa build step) untuk acara
khitanan. Mobile-first, ringan, dan bisa dibagikan lewat WhatsApp. Semua isi undangan
diatur dari **satu file**: `data/config.js`.

## Struktur File

```
.
├── index.html              # kerangka halaman (diisi oleh js/app.js)
├── css/style.css           # semua tampilan
├── js/app.js               # render, countdown, slideshow galeri, latar section, musik, RSVP, share, animasi & navigasi
├── data/config.js          # SATU-SATUNYA file yang perlu diedit user
├── assets/
│   ├── img/                # bg-cover.jpg, hero.png, maskot.png, pattern.svg,
│   │                       # bunga-flourish.svg, masjid-night.webp
│   │   └── gallery/        # foto galeri 1.jpg … 6.jpg (placeholder)
│   └── audio/gending.mp3   # musik latar (placeholder)
├── agent/                  # dokumen spesifikasi (tidak dipakai halaman)
└── README.md
```

## Menjalankan Secara Lokal

Disarankan lewat server lokal agar semua fitur (clipboard, `?to=`) berjalan normal:

```bash
cd invitation-addar
python3 -m http.server 8080
# buka http://localhost:8080
```

Membuka `index.html` langsung lewat `file://` juga bisa, tetapi tombol **Salin nomor**
memakai fallback `execCommand` karena bukan secure context.

## Cara Mengganti Konten

Cukup edit `data/config.js`, simpan, lalu refresh halaman. Semua nilai bertanda
`// TODO:` adalah contoh yang perlu diganti.

| Bagian | Field | Keterangan |
|---|---|---|
| Nama anak | `child.name`, `child.nickname` | Nama lengkap tampil di cover; panggilan dipakai di doa & galeri |
| Orang tua | `parents.father`, `parents.mother` | Tampil di bagian penutup |
| Jenis acara | `event.type` | `khitanan` atau `sunatan` (mengubah judul) |
| Tanggal | `event.dateISO` | **Wajib format ISO + zona waktu**, mis. `2027-01-16T08:00:00+07:00` (WIB). Dipakai countdown |
| Label tanggal | `event.dayLabel` | Teks tanggal yang tampil, mis. `Jumat, 16 Januari 2027` |
| Jam | `event.timeLabel` | Mis. `08.00 – 11.00 WIB` |
| Lokasi | `event.address`, `event.mapsUrl` | `mapsUrl` sebaiknya link Google Maps (`https://…`) |
| Agenda | `event.agenda[]` | Array `{ time, title }`; kosongkan untuk menyembunyikan kartu |
| Doa | `quote` | Teks Arab + latin + arti; baris baru (Enter) tetap tampil |
| Fitur | `features.*` | `false` menyembunyikan section/tombol terkait (kecuali `coverLock`) |
| Cover terkunci | `features.coverLock` | Default `true`; `false` membuat cover langsung bisa digulir |
| Gulir otomatis | `features.autoScroll` | Default `false`; `true` menampilkan tombol ▶ yang berpindah section tiap 7 detik |
| Rekening | `amplop.bank`, `account`, `holder` | Kosongkan `account` untuk menyembunyikan amplop |
| Galeri | `gallery.folder`, `gallery.photos[]` | Nama file foto; minimal 1 foto untuk menampilkan section. Urutan array = urutan slideshow |
| Latar section | `backgrounds.photos[]` | Dua foto latar untuk Salam lalu Detail Acara; folder mengikuti `gallery.folder`. Hapus baris ini untuk memakai dua foto galeri pertama, atau isi `[]` untuk mematikan |
| Musik | `music.src` | Path file mp3; kosongkan untuk menyembunyikan tombol musik |
| RSVP | `rsvp.waNumber` | Format `62…` tanpa `+`, spasi, atau tanda hubung |
| Pengirim | `sender.host`, `sender.whatsappShare` | Nama keluarga di penutup; `false` menyembunyikan tombol Bagikan |

### Mengganti Foto Galeri

1. Siapkan foto persegi (disarankan 800×800 px, JPG, < 200 KB per foto).
2. Simpan di `assets/img/gallery/` dengan nama bebas, mis. `rafa-1.jpg`.
3. Daftarkan namanya di `gallery.photos`, mis. `["rafa-1.jpg", "rafa-2.jpg"]`.
4. Urutan array menentukan urutan slide dan judul “Foto N dari M”; foto pertama tampil lebih dulu.
5. Foto yang gagal dimuat otomatis disembunyikan (titik navigasinya ikut hilang). Alt text dibuat otomatis dari panggilan anak.

### Slideshow Galeri

Galeri berupa carousel satu foto per layar dengan tinggi adaptif
(`clamp(18rem, 56svh, 30rem)`), bingkai emas, dan foto `object-fit: cover`.

- **Autoplay** berpindah tiap ±6 detik, tetapi hanya berjalan saat section galeri
  minimal 25% terlihat. Autoplay berhenti saat pengunjung menggeser/menekan kontrol,
  mengarahkan kursor ke galeri, memfokuskan kontrol galeri, membuka lightbox,
  berpindah tab, atau selama cover masih terkunci. Tombol ❚❚/▶ (dengan
  `aria-pressed`) bisa menjeda dan melanjutkan.
- **Swipe** memakai scroll-snap horizontal native; mendukung trackpad, sentuhan,
  tombol panah ‹ ›, titik navigasi, dan tombol **ArrowLeft/ArrowRight** saat fokus
  berada di dalam galeri. Hanya slide aktif yang masuk urutan Tab.
- **Sinkron lightbox**: membuka foto dari slide N membuka lightbox pada N; berpindah
  foto di lightbox lalu menutupnya mengembalikan slideshow ke foto terakhir tersebut.
- **Reduced motion** mematikan autoplay, menyembunyikan tombol putar, dan membuat
  perpindahan slide langsung. Tombol panah/titik/swipe tetap berfungsi.

### Latar Foto Salam → Detail Acara

`backgrounds.photos` menerima dua nama file dari `gallery.folder`:

```js
backgrounds: { photos: ["rafa-1.jpg", "rafa-2.jpg"] }
```

Foto pertama menjadi latar section **Salam & Doa**, foto kedua **Detail Acara**.
Saat pengunjung berpindah dari Salam ke Detail Acara, dua lapisan foto `position: fixed`
melakukan crossfade ±1 detik (ditambah zoom kecil). Foto diburamkan 26px dan kedua section
memakai tint kertas semi-transparan agar latar tetap dekoratif, sementara judul, lead, dan
kartu tetap terbaca; kartu tetap solid.
Latar otomatis memudar sebelum Countdown, tidak menangkap klik (`pointer-events: none`),
dan tidak aktif selama cover terkunci. Bila `backgrounds` dihapus, dua foto galeri pertama
dipakai; bila fotonya kurang dari dua, foto yang sama dipakai untuk kedua section.
`backgrounds: { photos: [] }` mematikan efek ini. Tanpa JavaScript, section memakai latar
bawaan seperti sebelumnya, dan dengan `prefers-reduced-motion: reduce` crossfade dimatikan.

### Mengganti Musik

Ganti `assets/audio/gending.mp3` dengan file mp3 pilihan Anda (loop otomatis).
Musik **tidak** berbunyi otomatis saat halaman dibuka; ia mulai setelah pengunjung
menekan **Buka Undangan** atau tombol ♪ (kebijakan autoplay browser). Preferensi musik
terakhir disimpan di `sessionStorage` (`undangan:music`); cover tetap tampil lagi saat
halaman dimuat ulang.

### Mengganti Aset Dekorasi

`assets/img/bg-cover.jpg`, `hero.png`, `maskot.png`, `pattern.svg`, dan
`bunga-flourish.svg` saat ini adalah placeholder ringan buatan sendiri. Ganti dengan aset
Anda sendiri memakai nama file yang sama (rasio: cover 3:4, hero 4:5 transparan, maskot 1:1
transparan, bunga 1:1 transparan). `assets/img/masjid-night.webp` (latar countdown, rasio 3:2,
1600×1067) berasal dari foto CC0 — lihat **Kredit Aset**.

## Cover, Navigasi Snap, dan Animasi

### Cover selalu tampil & terkunci sampai dibuka

Setiap halaman dimuat, cover tampil sebagai overlay `position: fixed` dan halaman tidak dapat
digulir: roda mouse, sentuhan, PageUp/PageDown/Home/End, dan scroll programatik ditahan.
Tidak ada status "sudah dibuka" yang disimpan, jadi refresh sengaja menampilkan cover lagi
(berguna untuk menguji animasi). `sessionStorage` hanya dipakai untuk preferensi musik.

Menekan **Buka Undangan** (klik, Enter, atau Spasi) memutar koreografi buka:

1. Tombol dinonaktifkan dan klik ganda diabaikan.
2. Teks cover (bismillah, judul, nama, tanggal, tombol) memudar sambil membesar (`scale`)
   dan bergerak naik; ornamen bunga kiri/kanan terbang keluar; ornamen bawah memudar;
   kelopak ambient menghilang.
3. Veil/background memudar (±520ms, mulai 300ms) sehingga bagian **Salam & Doa** terlihat
   berangsur, sementara teks section mulai muncul (reveal dimulai 220ms).
4. Sekitar 950ms cover diberi `hidden` + `aria-hidden="true"`, kunci dilepas, fokus pindah
   ke judul **Salam & Doa**, lalu navigasi titik dan progress bar muncul.

Dengan `prefers-reduced-motion: reduce`, cover langsung ditutup tanpa animasi dan seluruh
konten langsung tampil. Nonaktifkan kunci cover lewat `data/config.js`:

```js
features: { countdown: true, music: true, amplop: true, rsvp: true, gallery: true, coverLock: false, autoScroll: false }
```

Kunci hanya aktif bila JavaScript berjalan dan `coverLock` bernilai `true`. Tanpa JavaScript,
HTML tetap tampil normal dan cover tidak terkunci. Bila `coverLock: false`, tombol buka hanya
mengantar ke bagian salam tanpa menyembunyikan cover.

### Satu gestur = satu bagian

Di browser yang mendukung CSS scroll snap, tiap bagian (enam section; cover adalah overlay
layar penuh) menempati satu layar dan berhenti di awal bagian. Satu gestur roda
mouse/trackpad memindahkan tepat satu bagian; gestur besar dan momentum tidak melompati
bagian lain. Keyboard juga mendukung **PageDown/ArrowDown**, **PageUp/ArrowUp**, **Home**,
dan **End** ke bagian terdekat. Navigasi keyboard diabaikan saat cover terkunci, lightbox
terbuka, atau fokus berada di input/textarea/select.

Enam titik snap berurutan: **Salam & Doa (termasuk Kepada) → Detail Acara → Countdown →
Galeri → Amplop → Penutup**. Cover berupa overlay sehingga tidak ikut daftar snap; bila
`features.coverLock: false`, cover ikut menjadi titik snap pertama (tujuh titik). Footer
bukan section terpisah; tombol RSVP/Bagikan dan catatan pengirim menyatu di dalam Penutup
agar penutup tetap satu layar penuh.

Bagian **Salam & Doa** (`#salam`), **Detail Acara** (`#acara`), dan **Galeri Foto**
(`#galeri`) setinggi satu layar dengan scroll internal. Roda mouse di dalamnya menggulir
isinya terlebih dahulu; setelah mencapai batas atas/bawah, gestur berikutnya berpindah ke
bagian luar berikutnya/sebelumnya. Browser tanpa dukungan scroll snap tetap bisa menggulir
halaman secara normal.

### Navigasi titik & progress bar

Setelah cover dibuka, dua penunjuk posisi muncul:

- **Progress bar** tipis (3px) di tepi atas, dihitung dari `scrollY / (scrollHeight - innerHeight)`
  dan diperbarui lewat `requestAnimationFrame`.
- **Navigasi titik** di sisi kanan, enam titik untuk enam section (cover tidak dihitung).
  Titik aktif memakai `aria-current="true"`; klik/Enter melompat ke awal section. Label nama
  bagian muncul sebagai tooltip pada layar ≥1024px (di layar kecil hanya titik agar tidak menutupi kartu).

Keduanya punya `aria-hidden`/label yang sesuai dan disembunyikan selama cover masih terkunci.

### Gulir otomatis (opsional)

Default `features.autoScroll: false` (tombol tidak tampil). Bila diubah menjadi `true`, tombol
▶ muncul di kiri bawah setelah cover dibuka; menekannya berpindah satu section setiap 7 detik
sampai bagian terakhir. Gulir otomatis langsung berhenti saat pengguna menggulir (wheel/touch),
menekan tombol navigasi/keyboard, atau menekan tombol ❚❚. Fitur ini tidak dijalankan saat
`prefers-reduced-motion: reduce`.

### Animasi pendukung

- Angka detik countdown melakukan "flip" halus setiap berganti nilai (`count-box__num.is-tick`).
- Lightbox galeri membuka dengan fade + zoom (220–340ms), mendukung Esc yang juga dianimasikan,
  klik area gelap, geser horizontal untuk pindah foto, dan geser ke bawah untuk menutup.
- Tombol musik memancarkan cincin emas berdenyut saat musik aktif.
- **Latar countdown**: foto malam Masjid Biru (Sultan Ahmet) di
  `assets/img/masjid-night.webp` (1600×1067, ±108 KB) dengan veil hijau gelap, kartu
  kaca, angka krem, dan aksen emas. Latar aktif saat section masuk viewport (≥25%),
  memakai `background-size: cover`, dan tetap tampil statis dengan reduced motion.
  Ganti dengan foto pilihan Anda memakai nama file yang sama.

### Animasi teks masuk dua arah

Teks penting di setiap section diberi kelas `.reveal` oleh JavaScript dan dianimasikan saat
section masuk viewport (IntersectionObserver, minimal 25% terlihat). Teks muncul dengan
fade + naik 20px + scale `.94` + blur halus selama 680ms, lalu jeda bertingkat 45–65ms per
elemen mengikuti urutan baca. Arah berubah sesuai posisi masuk — dari atas memakai
`translateY(-20px)`, dari bawah `+20px`. Saat section keluar viewport kelasnya direset,
sehingga seluruh teks beranimasi lagi ketika pengguna kembali ke bagian tersebut.

Kelas `.reveal` sudah dipasang sejak halaman dimuat (konten tersembunyi di balik cover),
tetapi observer menahan animasi selama `html.cover-lock`. Animasi baru berjalan ketika cover
mulai terbuka (220ms), sehingga tidak ada teks yang "sudah selesai" sebelum terlihat. Garis
bawah judul section juga digambar ulang (`scaleX` 0→1) setiap kali section masuk.

### Panel menyatu Salam, Doa & Kepada

Section **Salam & Doa** kini memuat salam, judul, nama tamu dari `?to=`, dan doa dalam satu
panel. Di ponsel panel bertumpuk: header hijau berisi **Kepada Yth.** + nama tamu, lalu kartu
doa krem. Di layar ≥768px panel menjadi dua kolom (tamu di kiri, doa di kanan). Panel memakai
bingkai emas ganda, pola arabesque halus, tanda kutip dekoratif, dan pembatas caption emas.
Tidak ada lagi section `#kepada` terpisah; `#guestName` tetap dapat diisi dari parameter URL.

### Ornamen bunga arabesque di semua bagian

Cover dan seluruh section aktif memakai rosette abstrak `assets/img/bunga-flourish.svg`
(16 kelopak, bintang delapan sudut, emas `#c9a24b`, latar transparan).

- **Cover** memakai dua elemen `.cover__flourish--left/--right` di sudut atas yang mengayun
  pelan, ditambah `.cover__petals` berisi enam kelopak yang jatuh perlahan (15–22 detik) saat
  menunggu. Saat dibuka, kedua flourish terbang keluar dan kelopak memudar.
- **Section** memakai dua pseudo-element di sudut kiri-atas dan kanan-atas. Ukuran mengikuti
  layar (32–56px), opasitas `.34`, dan `pointer-events: none`, sehingga judul, tombol, serta
  kartu tetap dapat diklik.

Saat section berstatus `is-inview`, bunga mekar 900ms (memudar, membesar, dan sedikit
berputar) lalu mengayun halus 7 detik. Animasi berhenti saat section keluar dan diputar lagi
saat masuk kembali. Dengan `prefers-reduced-motion: reduce`, bunga tetap tampil pada posisi
akhir tanpa animasi dan kelopak cover disembunyikan. Bagian yang disembunyikan lewat
`features.*` otomatis tidak menampilkan ornamen karena section-nya `hidden`.

Tanpa JavaScript tidak ada kelas `.reveal`, sehingga seluruh konten langsung terlihat.
Dengan `prefers-reduced-motion: reduce`, animasi/reveal dimatikan, cover langsung terbuka,
konten langsung tampil, dan scroll snap tetap aktif.

## Membuat Link Undangan Personal

Tambahkan parameter `?to=` berisi nama tamu (URL-encoded). Nama otomatis tampil di
header tamu pada bagian **Salam & Doa** dan dipakai di pesan RSVP serta pesan bagikan.

```
https://domain-anda.com/?to=Bapak%20Hasan%20dan%20Keluarga
```

Nama dibatasi 60 karakter, spasi dirapikan, dan selalu dimasukkan sebagai teks
(bukan HTML), jadi tidak bisa dipakai untuk menyisipkan tag/script. Tanpa `?to=`,
halaman menampilkan `— Sahabat —`.

## Deploy

### Netlify Drop (paling cepat)

1. Buka <https://app.netlify.com/drop>.
2. Seret seluruh folder `invitation-addar` (bukan hanya `index.html`).
3. Netlify memberi URL acak; ganti nama situs di **Site settings → Change site name**.
4. Setelah punya domain final, perbarui `og:image` di `index.html` menjadi URL absolut
   (mis. `https://nama-situs.netlify.app/assets/img/bg-cover.jpg`) agar preview
   WhatsApp menampilkan gambar, lalu deploy ulang.

### GitHub Pages

```bash
git init
git add .
git commit -m "Undangan khitanan"
git branch -M main
git remote add origin https://github.com/USERNAME/NAMA-REPO.git
git push -u origin main
```

Lalu di GitHub: **Settings → Pages → Build and deployment → Deploy from a branch →
Branch: `main` / root → Save**. Situs tersedia di
`https://USERNAME.github.io/NAMA-REPO/`.

## Checklist Kualitas (spesifikasi §6)

| Kriteria | Status | Cara verifikasi |
|---|---|---|
| Layout utuh tanpa horizontal-scroll 320–1440px | ✅ | Diuji di lebar 320, 360, 414, 768, 1440 (`scrollWidth === clientWidth`) |
| Viewport 360×640 lolos | ✅ | Screenshot headless 360×640 |
| Cover `100svh` + fallback `100vh` | ✅ | `min-height:100vh; min-height:100svh` di `.cover`; overlay `fixed` saat terkunci |
| < 2 keluarga font + `display=swap` | ✅ | Marcellus + Plus Jakarta Sans, parameter `display=swap` |
| Semua `<img>` punya `alt`; `loading="lazy"` kecuali slide galeri pertama | ✅ | Hero, maskot, galeri, lightbox; slide pertama `eager` agar tidak menunda tampilan awal |
| Kontras teks ≥ 4.5:1 | ✅ | Token `--accent-ink` untuk teks emas di latar terang |
| Countdown akurat (baca ulang `Date()` tiap 1 detik) | ✅ | `target.getTime() - Date.now()` tiap tick; berhenti di 0 dan menampilkan pesan hari-H |
| `?to=` disanitasi | ✅ | Dimasukkan via `textContent`; dibatasi 60 karakter |
| Cover terkunci sampai CTA | ✅ | `cover-lock`; wheel/touch/keyboard/scroll programatik ditahan; cover `fixed` overlay |
| Cover selalu tampil saat refresh | ✅ | Tidak ada status buka di `sessionStorage`; hanya preferensi musik yang disimpan |
| Koreografi buka cover | ✅ | Teks scale+fade, flourish terbang, veil memudar, 950ms lalu `hidden`; klik ganda diabaikan |
| Fokus & keyboard setelah buka | ✅ | Fokus pindah ke `#salamTitle`; Enter/Spasi di tombol buka diuji lewat CDP |
| Navigasi titik + progress bar | ✅ | 6 titik `aria-current`, klik/Enter melompat, progress rAF; muncul setelah cover |
| Gulir otomatis opsional | ✅ | `features.autoScroll` default `false`; interval 7 detik, berhenti saat interaksi |
| Satu gestur = satu bagian | ✅ | 6 titik snap section dengan `scroll-snap-stop: always`; PageDown/PageUp/Arrow/Home/End |
| `#salam`, `#acara` & `#galeri` scroll internal | ✅ | Tinggi `100svh`, `overflow-y: auto`; gestur di batas pindah section luar |
| Reveal teks dua arah + stagger + reduced motion | ✅ | IO 25%, 680ms, naik 20px + scale .94 + blur, jeda 45–65ms; mulai saat cover terbuka |
| Panel Salam, Doa & Kepada menyatu | ✅ | Header tamu + kartu doa satu panel; bertumpuk di ponsel, dua kolom ≥768px; `#guestName` dari `?to=` |
| Ornamen bunga + kelopak ambient | ✅ | Dua pseudo-element per section; cover: 2 `.cover__flourish` + 6 `.cover__petals`; replay saat `is-inview` |
| Transisi pendukung | ✅ | Detik countdown flip, lightbox fade+zoom/Esc, cincin musik aktif, latar masjid countdown |
| Slideshow galeri | ✅ | Satu foto per layar, autoplay 6 detik saat terlihat, jeda saat interaksi/hover/fokus/tab/lightbox, tombol putar, dots, panah, keyboard, swipe, counter, sinkron lightbox |
| Latar foto Salam → Detail Acara | ✅ | `backgrounds.photos`; dua layer fixed dengan crossfade 1 detik + blur 26px, tint semi-transparan, pudar sebelum countdown, pointer-events none, nonaktif saat cover lock/reduced motion |
| Penutup menyatukan aksi + footer | ✅ | Tombol RSVP/Bagikan + catatan pengirim di dalam `#penutup`; satu layar penuh 360×640 |
| Tanpa error console | ✅ | Diuji lewat Chrome DevTools Protocol (console & page errors kosong) |
| HTML+CSS+JS+config < 60 KiB | ⚠️ | 99.372 B total (HTML+CSS+JS 95.895 B; config 3.477 B) — melebihi target 60 KiB, didokumentasikan |
| README berisi cara ganti config & deploy | ✅ | Dokumen ini |

Fitur mengikuti flag `features.*`; mematikan fitur akan menyembunyikan section/tombol
terkait tanpa mengubah HTML. Khusus `features.coverLock: false`, hanya kunci cover yang
dimatikan — tidak ada section yang disembunyikan.

## Kredit Aset

- **Latar countdown**: “Blue Mosque Night View” oleh **Hamdigumus**, Wikimedia Commons,
  lisensi **CC0 1.0**. Sumber:
  <https://commons.wikimedia.org/wiki/File:Sultan_Ahmet_Cami_Gece_G%C3%B6r%C3%BCn%C3%BCm%C3%BC.jpg>.
  Dioptimalkan menjadi `assets/img/masjid-night.webp` (1600×1067, WebP, metadata dihapus).
- Aset dekorasi lain (`bg-cover.jpg`, `hero.png`, `maskot.png`, `pattern.svg`,
  `bunga-flourish.svg`, dan foto galeri placeholder) adalah placeholder ringan buatan
  sendiri. Ganti dengan aset milik Anda sebelum dibagikan.

## Catatan Placeholder

- Foto galeri, maskot, hero, cover, dan musik saat ini adalah placeholder ringan.
  Ganti dengan aset asli sebelum dibagikan.
- Foto latar section memakai placeholder `1.jpg` dan `2.jpg` (lihat `backgrounds.photos`) —
  ganti dengan foto asli agar crossfade Salam → Detail Acara terasa personal.
- Foto latar countdown `masjid-night.webp` adalah foto asli berlisensi CC0 (bukan placeholder).
- Teks doa masih bertanda `TODO` di `config.js` — ganti dengan doa pilihan keluarga.
- Setelah domain final diketahui, perbarui `og:image` (lihat bagian Deploy).

# khitan-invitation
