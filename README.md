# Undangan Digital Khitanan

Satu halaman undangan digital (HTML + CSS + vanilla JS, tanpa build step) untuk acara
khitanan. Mobile-first, ringan, dan bisa dibagikan lewat WhatsApp. Semua isi undangan
diatur dari **satu file**: `data/config.js`.

## Struktur File

```
.
├── index.html              # kerangka halaman (diisi oleh js/app.js)
├── css/style.css           # semua tampilan
├── js/app.js               # render, countdown, slideshow galeri, latar section, musik, RSVP, share, animasi, navigasi, gulir internal & paralaks
├── data/config.js          # SATU-SATUNYA file yang perlu diedit user
├── assets/
│   ├── img/                # bg-cover.jpg, bgend.jpg, hero.png, maskot.png, pattern.svg,
│   │                       # bunga-flourish.svg, motif-islami.svg, masjid-night.webp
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
| Detail alamat | `event.addressDetail` | Opsional; baris ke-2 alamat di kartu lokasi. Kosongkan untuk menyembunyikan |
| Dress code | `event.dressCode` | Opsional; baris berikon ✧ di susunan acara. Kosongkan untuk menyembunyikan |
| Agenda | `event.agenda[]` | Array `{ time, title }`; kosongkan untuk menyembunyikan kartu |
| Doa | `quote` | Teks Arab + latin + arti; pisahkan setiap blok dengan baris kosong. Blok yang berisi teks Arab otomatis tampil RTL dengan gaya kaligrafi, blok berawalan "Artinya" mendapat gaya arti |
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
5. Foto yang gagal dimuat otomatis disembunyikan (thumbnailnya ikut hilang). Alt text dibuat otomatis dari panggilan anak.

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
melakukan crossfade ±1 detik (ditambah zoom kecil). Latar Salam diburamkan 26px dengan
tint kertas semi-transparan; latar Detail Acara diburamkan ringan (3px) dan
diredupkan tipis (`brightness(.9) saturate(.92)`, diposisikan `50% 30%` agar
bordir baju mengisi zona teks) lalu ditutup tirai hitam ringan berlapis —
gradasi `.52→.7` ditambah bayangan radial `.4` di pusat layar tempat
judul/alamat/agenda — sehingga `foto1.jpeg` terlihat jelas sebagai foto
sementara teks krem `rgba(253,251,246,.94)` dan aksen emas terang tetap terbaca
(kontras latar teks terukur ±8,9:1, aman AA).
Latar otomatis memudar sebelum Countdown, tidak menangkap klik (`pointer-events: none`),
dan tidak aktif selama cover terkunci. Bila `backgrounds` dihapus, dua foto galeri pertama
dipakai; bila fotonya kurang dari dua, foto yang sama dipakai untuk kedua section.
`backgrounds: { photos: [] }` mematikan efek ini. Tanpa JavaScript, section memakai latar
bawaan seperti sebelumnya, dan dengan `prefers-reduced-motion: reduce` crossfade dimatikan.

### Latar Section Berselang-Seling (motif islami)

Section bergantian memakai latar motif geometris islami (`assets/img/motif-islami.svg` —
bintang delapan/khatam dengan titik emas) dan latar kertas polos:

**Salam & Doa** (motif) → **Detail Acara** (polos) → **Countdown** (foto masjid malam) →
**Galeri Foto** (polos) → **Amplop Digital** (motif) → **Penutup** (foto masjid + tirai hitam).

Penutup memakai foto `assets/img/bgend.jpg` (menara masjid, diposisikan `center bottom`
agar menara berdiri di dasar layar) yang ditutup tirai hitam **ringan** — gradasi vertikal
maks 62% ditambah bayangan radial 42% di pusat — sehingga menara dan langit tetap terbaca
sebagai foto, sementara judul, nama keluarga, tombol, dan kredit tetap jelas. Tidak ada
`filter: blur()` pada foto Penutup; satu-satunya blur adalah glow judul (`text-shadow` 8px).
Teks Penutup karena itu berwarna krem di atas gelap (`.section--closing.section--bgphoto`).
Di dasar Penutup ada baris kredit pembuat (`.site-credit`): **© Muhamad Habib - HNET Solution 2026**.

Kelas `section--motif` / `section--polos` terpasang langsung di `index.html`. Saat
`backgrounds.photos` aktif, motif tetap tampil sebagai tekstur di atas tint foto pada
Salam & Detail Acara.

### Detail Acara satu panel & paralaks gulir

Section **Detail Acara** (`#acara`) kini **satu panel utuh**, bukan tiga babak
ter-pin: ornamen berlian emas → judul undangan → lokasi & waktu → susunan acara,
tersusun sebagai satu kolom. Seluruhnya memakai **desain teks penuh tanpa kartu**:
tidak ada bingkai, latar motif, bracket, maupun pembatas — hanya satu garis emas
tipis sebagai penyambung lokasi → susunan acara. Satu ritme ukuran font dengan
**waktu sebagai satu-satunya elemen besar**: waktu `clamp(1.9rem, 8vw, 2.4rem)`,
chip tanggal `.84rem` ber-tracking `.14em`, alamat `1.05rem`, baris agenda dan
judulnya `1.05rem`, catatan penutup `.95rem` (lebar maks 26rem), dan lead
pembuka `clamp(.86rem, 3.6vw, .95rem)`. Tanggal hanya tampil sekali (chip emas
`event.dayLabel`).

Section setinggi satu layar dengan **scroll internal**, sama seperti `#salam` dan
`#galeri`: roda mouse menggulir isinya lebih dulu, dan setelah sampai di batas
atas/bawah gestur berikutnya berpindah section. Isi dipusatkan lewat
`margin-block: auto` pada `.wrap`, jadi judul, lokasi, dan susunan acara tetap
tertata rapi di layar tinggi dan tidak terpotong di layar pendek; panah
`.scroll-down-link` ikut arus isi dan menempel di dasar section. Dasar section
menyisakan zona aman setinggi tombol musik melayang
(`max(3.6rem, 3.2rem + env(safe-area-inset-bottom))`, dirapatkan di tier
`max-height: 680px` dan layar sangat pendek) sehingga baris catatan terakhir dan
tombol tidak pernah tertutup. Sengaja **tanpa lapisan fade** di dasar `#acara`:
elemen sticky/absolut di dalam wadah gulir ikut bergeser bersama isi dan justru
meredupkan baris catatan — isyarat lanjutan cukup dari panah.

Tombol **Lihat Lokasi/Simpan ke Kalender** memakai grid
`repeat(auto-fit, minmax(8.6rem, 1fr))` — dua kolom mulai ±360px, bertumpuk di
320px — dengan tinggi sentuh minimal 46px. Di `max-width: 429px` jarak kolom
susunan acara dirapatkan (`.6rem`) dan jam agenda dikecilkan ke `.9rem`; judul
baris "Maulid & Tasyakuran" satu baris mulai 360px (di 320px wajar menjadi dua
baris). QA CDP pada 8 viewport (320×480 s.d. 1440×900): tanpa overflow-x,
judul section dan "Susunan Acara" satu baris, tidak ada elemen tertutup tombol
musik, dan gulir internal hanya muncul di 320×568 (124px, by design).

Isi panel: ornamen + judul, lalu blok lokasi — chip tanggal, waktu display, baris
`event.addressDetail` opsional, serta dua tombol **Lihat Lokasi** dan **Simpan ke
Kalender** (mengunduh berkas `.ics` yang dibangun dari `event.dateISO`, durasi
default 4 jam) — lalu susunan acara: garis waktu bertitik emas dengan kolom jam
ber-`subgrid` (jam panjang seperti “08.00 – Selesai” tidak pecah dan judul semua
baris rata), baris `event.dressCode` opsional, dan catatan penutup.

Efek **paralaks** halus mengiringi guliran (satu handler `scroll` ber-`requestAnimationFrame`,
memakai properti CSS `translate` individual agar tidak menabrak `transform` animasi lain):

| Target | Geser vertikal |
|---|---|
| Lapisan foto latar Salam | hingga 6% tinggi layar |
| Lapisan foto latar Detail Acara | hingga 12% tinggi layar |
| Latar foto masjid Countdown | hingga 8% tinggi layar |

Paralaks tidak berjalan selama cover masih terkunci (`html.cover-lock`). Dengan
`prefers-reduced-motion: reduce` paralaks dimatikan dan semua geseran direset ke nol.

### Maskot pin: Amplop Digital → Penutup

Ilustrasi anak (`assets/img/maskot.png`, 360×380) tampil mulai dari section **Amplop
Digital** lalu menetap di posisi layar yang sama sampai **Penutup** selesai — satu ikon
untuk dua section, bukan dua ikon terpisah. Caranya: `index.html` membungkus `#amplop` +
`#penutup` dalam `<div class="maskot-pin">` yang berisi `.maskot-pin__stage` (sticky,
tinggi `0`, `z-index: 3`, `pointer-events: none`) dengan satu `<img class="maskot">`.

- `position: sticky` tidak bisa keluar dari induknya, karena itu pembungkus dua section
  terakhir wajib ada; stage hanya lengket selama dua section itu terlihat.
- Kedua section memesan band atas yang sama — `#amplop, #penutup { padding-block-start:
  var(--pin-maskot-space) }` — dan isinya diratakan ke atas (`justify-content: flex-start`,
  `margin-block-start` judul direset `0`). Judul mulai tepat di ujung band dan ikon berhenti
  `--pin-maskot-gap` di atasnya, jadi **jarak ikon → judul = 2 baris teks body = 3.3rem
  (±52,8px pada `line-height: 1.65`)**, sama persis di Amplop dan Penutup.
- Semua turun dari satu angka: `--pin-maskot-space: clamp(9rem, 40vh, 27rem)` adalah y judul
  (±40% layar, dekat posisi center konten), lalu `--pin-maskot-top: band − tinggi ikon −
  jarak` (lantai `.4rem`). Tinggi ikon `min(24vh, 7.5rem)`, lebar mengikuti rasio 360:380.
- Layar pendek menyusut berjenjang: ≤700px band `27vh` + ikon `min(18vh, 4.5rem)`; ≤600px
  band `19vh` + ikon `min(16vh, 3rem)`; ≤480px band `16vh` + ikon `min(12vh, 2.5rem)` +
  jarak `2rem` (ikon nyaris di tepi atas, judul tetap ±2 baris di bawahnya). Di ≤480px
  `#penutup` padding bawah `2rem` — panah kembali-ke-atas sudah ikut arus isi, bukan absolut.
- Paralaks `translate` lama pada maskot sudah dihapus (ikon dulu bergeser ±11px di
  Penutup); stage sticky yang mengurus posisinya. Animasi reveal tetap berjalan, dengan
  root `.maskot-pin` di `REVEAL_GROUPS` supaya ikon muncul saat Amplop Digital masuk layar.
- Bila `features.amplop: false`, `#amplop` hilang dari alur dan ikon otomatis baru tampil
  di Penutup dengan band atas yang sama.
- Untuk mematikan ikon: hapus `.maskot-pin` beserta aturan `#amplop, #penutup
  { padding-block-start }` di `css/style.css` agar tidak ada band kosong.

### Mengganti Musik

Ganti `assets/audio/gending.mp3` dengan file mp3 pilihan Anda (loop otomatis).
Musik **tidak** berbunyi otomatis saat halaman dibuka; ia mulai setelah pengunjung
menekan **Buka Undangan** atau tombol ♪ (kebijakan autoplay browser). Preferensi musik
terakhir disimpan di `sessionStorage` (`undangan:music`); cover tetap tampil lagi saat
halaman dimuat ulang.

### Mengganti Aset Dekorasi

`assets/img/bg-cover.jpg`, `hero.png`, `maskot.png`, `pattern.svg`, dan
`bunga-flourish.svg` saat ini adalah placeholder ringan buatan sendiri. Ganti dengan aset
Anda sendiri memakai nama file yang sama (rasio: cover 3:4, hero 4:5 transparan, maskot 360×380
transparan, bunga 1:1 transparan). `assets/img/masjid-night.webp` (latar countdown, rasio 3:2,
1600×1067) berasal dari foto CC0 — lihat **Kredit Aset**.

## Cover, Navigasi Snap, dan Animasi

### Cover selalu tampil & terkunci sampai dibuka

Setiap halaman dimuat, cover tampil sebagai overlay `position: fixed` dan halaman tidak dapat
digulir: roda mouse, sentuhan, PageUp/PageDown/Home/End, dan scroll programatik ditahan.
Tidak ada status "sudah dibuka" yang disimpan, jadi refresh sengaja menampilkan cover lagi
(berguna untuk menguji animasi). `sessionStorage` hanya dipakai untuk preferensi musik.

Dua daun amplop memakai foto yang sama dipotong dua (`background-size: 200%`, posisi
kiri/kanan) agar sambungan tengahnya mulus. Tepi luar, atas, dan bawah tiap daun diberi
bingkai emas 1px tipis; **di garis sambungan tidak ada garis** — hanya bayangan lipatan
(`inset` gelap) dan medali segi empat ber-✦ sebagai penanda, jadi kedua daun menyatu tanpa
garis vertikal.

Menekan **Buka Undangan** (klik, Enter, atau Spasi) memutar koreografi buka:

1. Tombol dinonaktifkan dan klik ganda diabaikan.
2. Teks cover (bismillah, judul, nama, tanggal, tombol) memudar sambil membesar (`scale`)
   dan bergerak naik; ornamen bunga kiri/kanan terbang keluar; ornamen bawah memudar;
   kelopak ambient menghilang.
3. Latar cover memudar (mulai 350ms), lalu dua **daun amplop** — yang menutup layar dan
   bertemu di tengah pada medali segi empat ber-✦ — bergeser terbuka ke
   **kiri dan kanan** (jeda 500ms, durasi 1.150ms) sehingga bagian **Salam & Doa**
   terlihat berangsur; teks section mulai muncul (reveal dimulai 500ms).
4. Sekitar 1.750ms cover diberi `hidden` + `aria-hidden="true"`, kunci dilepas, fokus pindah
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

Tujuh titik snap berurutan: **Salam & Doa (termasuk Kepada) → Detail Acara →
Countdown → Galeri → Amplop → Penutup**. Cover berupa overlay
sehingga tidak ikut daftar snap; bila `features.coverLock: false`, cover ikut menjadi
titik snap pertama (delapan titik). Footer
bukan section terpisah; tombol RSVP/Bagikan menyatu di dalam Penutup
agar penutup tetap satu layar penuh.

Bagian **Salam & Doa** (`#salam`), **Detail Acara** (`#acara`), dan **Galeri Foto**
(`#galeri`) setinggi satu layar dengan scroll internal. Roda mouse di dalamnya
menggulir isinya terlebih dahulu; setelah mencapai batas atas/bawah, gestur berikutnya
berpindah ke bagian luar berikutnya/sebelumnya. Browser tanpa dukungan scroll snap
tetap bisa menggulir halaman secara normal.

### Navigasi titik & progress bar

Setelah cover dibuka, dua penunjuk posisi muncul:

- **Progress bar** tipis (3px) di tepi atas, dihitung dari `scrollY / (scrollHeight - innerHeight)`
  dan diperbarui lewat `requestAnimationFrame`.
- **Navigasi titik** di sisi kanan, enam titik untuk enam section (cover tidak dihitung).
  Titik aktif memakai `aria-current="true"`; klik/Enter melompat ke awal section. Label nama
  bagian muncul sebagai tooltip pada layar ≥1024px (di layar kecil hanya titik agar tidak menutupi kartu).

Keduanya punya `aria-hidden`/label yang sesuai dan disembunyikan selama cover masih terkunci.

### Panah gulir antar-bagian

Tiap section punya satu tautan `<a class="scroll-down-link scroll-down-arrow">` di
`index.html`. Markup mengikuti gaya Divi, tetapi font `ETmodules` tidak dimuat — chevron
digambar dari border `::before`, jadi tanpa dependensi font/ikon. Atribut `href` hanya
cadangan; klik ditangani `setupScrollDownLinks()` yang memakai urutan `snapTargets()`,
sehingga panah:

- melompat ke section berikutnya yang **benar-benar tampil** (section `hidden` karena
  fitur mati otomatis dilewati);
- di dalam `#salam`/`#acara`/`#galeri` berada di ujung gulir internal, jadi tidak pernah
  menimpa isi;
- di **Penutup** berbalik arah (chevron ke atas) dan kembali ke cover.

Posisi: `absolute` di dasar `#countdown`, `#amplop`, `#penutup`; ikut arus isi di
`#salam`/`#acara`/`#galeri` — `#salam`/`#galeri` didorong `margin-top: auto`, `#acara`
menempel di dasar section karena isinya dipusatkan `margin-block: auto`. Bila isi
section lebih tinggi dari layar, panah muncul di ujung gulir internalnya (pada `#salam`
tepi bawahnya diberi `.salam__fade` sticky sebagai isyarat lanjutan di layar ≤720px
tinggi). Target sentuh 2,75rem (44px), `aria-label` per bagian, ring fokus emas, dan
denyut panah mati saat reduced motion.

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

Section **Salam & Doa** memuat salam, judul, nama tamu dari `?to=`, dan doa dalam satu panel
bergaya surat. Di ponsel urutannya: salam pendek, judul, ribbon hijau tipis **Kepada Yth.**
berisi nama tamu (menempel di puncak kartu, sudut atas membulat), garis emas + rosette sebagai
pembuka doa, teks Arab, arti, lalu caption emas. Di layar ≥768px panel menjadi dua kolom
(tamu di kiri, doa di kanan).

Kartu memakai satu bingkai emas dengan garis dalam tipis (bukan dua bingkai bertumpuk), dan
section menyisakan zona aman di bawah agar baris terakhir tidak menempel tepi layar. Ritme
tipografi dirapatkan bertingkat lewat `@media (max-height: 780px)` dan `(max-height: 680px)`
supaya doa beserta caption tamat dalam satu layar 360×640 sampai 390×844. Pada layar yang
lebih pendek isi `#salam` tetap dapat digulir sendiri, dan `.salam__fade` (sticky, hanya di
`max-height: 720px`) memudarkan tepi bawah sebagai isyarat masih ada lanjutan.

Tidak ada lagi section `#kepada` terpisah; `#guestName` tetap dapat diisi dari parameter URL.

### Ornamen bunga arabesque di semua bagian

Cover dan seluruh section aktif memakai rosette abstrak `assets/img/bunga-flourish.svg`
(16 kelopak, bintang delapan sudut, emas `#c9a24b`, latar transparan).

- **Cover** memakai dua elemen `.cover__flourish--left/--right` di sudut atas yang mengayun
  pelan, ditambah `.cover__petals` berisi enam kelopak yang jatuh perlahan (15–22 detik) saat
  menunggu. Saat dibuka, kedua flourish terbang keluar dan kelopak memudar.
- **Section** memakai ornamen **akar/sulur di empat pojok** (kiri-atas, kanan-atas, kiri-bawah,
  kanan-bawah; pojok bawah dan kanan hasil pencerminan satu SVG yang sama). SVG disuntik
  JavaScript, opasitas ±`.55`, dan `pointer-events: none`, sehingga judul, tombol, serta
  kartu tetap dapat diklik.
- **Perbatasan antar-section** diberi **simpul pengikat**: dua benang emas menarik dari kiri
  dan kanan menuju simpul belah ketupat dengan silang kecil di bawahnya, diposisikan
  menunggangi jahitan dua section.

Saat section berstatus `is-inview`, akar "tumbuh" keluar dari pojok (teknik menggambar garis
`stroke-dashoffset`, ±0,9 detik, stagger per pojok) lalu daun dan kuncup muncul berurutan;
di perbatasan, dua benang menggambar menuju tengah lalu simpul "mengunci". Animasi berhenti
saat section keluar dan diputar ulang saat masuk kembali. Dengan
`prefers-reduced-motion: reduce` (atau browser tanpa IntersectionObserver), ornamen tampil
statis sudah tergambar penuh dan kelopak cover disembunyikan. Bagian yang disembunyikan lewat
`features.*` tidak menampilkan ornamen karena section-nya `hidden`.

Tanpa JavaScript tidak ada kelas `.reveal`, sehingga seluruh konten langsung terlihat.
Dengan `prefers-reduced-motion: reduce`, animasi/reveal dimatikan, cover langsung terbuka,
konten langsung tampil, dan scroll snap tetap aktif.

## Membuat Link Undangan Personal

Tambahkan parameter `?to=` berisi nama tamu (URL-encoded). Nama otomatis tampil di
**halaman amplop (cover)** — blok "Kepada Yth. Bapak/Ibu/Saudara/i" di atas tombol
Buka Undangan — di header tamu bagian **Salam & Doa**, dan dipakai di pesan RSVP
serta pesan bagikan.

```
https://domain-anda.com/?to=Bapak%20Hasan%20dan%20Keluarga
```

Nama dibatasi 60 karakter, spasi dirapikan, dan selalu dimasukkan sebagai teks
(bukan HTML), jadi tidak bisa dipakai untuk menyisipkan tag/script. Tanpa `?to=`,
blok tamu di amplop disembunyikan dan bagian Salam & Doa menampilkan `— Sahabat —`.

## Generator Link & Broadcast WA

Untuk membagikan ke banyak tamu sekaligus, buka **`generate.html`** (halaman toolkit
khusus host, tidak terindeks mesin pencari):

1. **Data Tamu** — tulis satu tamu per baris, atau tempel langsung dari Excel:
   `Bapak Hasan, 6281234567890` (nama + nomor WA) atau cukup `Bu Aminah dan Keluarga`.
   Bisa juga impor CSV (kolom 1 nama, kolom 2 nomor opsional). Nomor `08…` otomatis
   menjadi `62…`.
2. **Pesan WhatsApp** — pilih preset copywriting (Formal/Santai) lalu sesuaikan.
   Placeholder `{nama}`, `{anak}`, `{tanggal}`, `{waktu}`, `{lokasi}`, `{host}`,
   `{link}` terisi otomatis dari `data/config.js`. Base URL default mengarah ke
   `https://invitation.hnetdev.web.id/` (bisa diganti manual di kolomnya).
   Template dan base URL tersimpan otomatis di browser.
3. **Buat Link Undangan** — tiap tamu mendapat kartu berisi link personal
   (`?to=…`), tombol **Kirim WhatsApp** (`wa.me/<nomor>?text=…`, tanpa nomor
   membuka pemilih kontak), **Salin Link**, **Salin Pesan**, dan **Preview**, plus
   aksi massal **Salin Semua Link/Pesan** untuk broadcast cepat.

Halaman ini murni statis (client-side); tidak ada data yang dikirim ke server.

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
| Koreografi buka cover | ✅ | Teks scale+fade, flourish terbang, daun amplop terbelah kiri–kanan 1,15s, 1.750ms lalu `hidden`; klik ganda diabaikan |
| Latar section berselang-seling (motif islami) | ✅ | `section--motif`/`section--polos` di HTML; motif tetap tampil di atas tint foto Salam & Detail Acara |
| Fokus & keyboard setelah buka | ✅ | Fokus pindah ke `#salamTitle`; Enter/Spasi di tombol buka diuji lewat CDP |
| Navigasi titik + progress bar | ✅ | 6 titik `aria-current`, klik/Enter melompat, progress rAF; muncul setelah cover |
| Gulir otomatis opsional | ✅ | `features.autoScroll` default `false`; interval 7 detik, berhenti saat interaksi |
| Satu gestur = satu bagian | ✅ | 7 titik snap (satu per section) dengan `scroll-snap-stop: always`; PageDown/PageUp/Arrow/Home/End |
| `#salam`, `#acara` & `#galeri` scroll internal | ✅ | Tinggi `100svh`, `overflow-y: auto`; roda mouse menggulir isi dulu, gestur di batas pindah section luar |
| `#acara` satu panel (ornamen → judul → lokasi → agenda) | ✅ | Satu section `100svh` dengan scroll internal; isi dipusatkan `margin-block: auto` pada `.wrap` — **desain teks penuh tanpa kartu**: lokasi = chip tanggal emas + waktu besar + alamat miring + tombol, lalu pembatas emas tipis + susunan acara teks (timeline subgrid, dress code, catatan); panah `.scroll-down-link` ikut arus isi menempel di dasar section; dasar menyisakan zona aman tombol musik `max(3.6rem, 3.2rem+env(safe-area-inset-bottom))` (dirapatkan di tier ≤680px tinggi & layar sangat pendek) |
| Panah gulir antar-bagian | ✅ | Satu `.scroll-down-link`/section (markup gaya Divi, chevron border `::before` tanpa font ETmodules); klik lewat `snapTargets()` → section tampil berikutnya, kembali ke cover dari `#penutup`; `href` cadangan; `absolute` di `#countdown`/`#amplop`/`#penutup`, arus isi di `#salam`/`#acara`/`#galeri` tanpa tumpang tindih; target 44px + `aria-label`; lolos QA 4 lebar × 4 tinggi, klik nyata, section tersembunyi & reduced motion |
| Detail Acara teks penuh & mengisi layar | ✅ | Ritme rapat untuk ponsel: waktu `clamp(1.9rem, 8vw, 2.4rem)`, chip `.84rem`, alamat `1.05rem`, baris agenda & judulnya `1.05rem`, catatan `.95rem` maks 26rem, lead `clamp(.86rem, 3.6vw, .95rem)`; tombol Lihat Lokasi/Simpan ke Kalender grid `minmax(8.6rem, 1fr)` — 2 kolom ≥360px, bertumpuk di 320px, tinggi sentuh ≥46px; tier `max-height: 680px` + layar sangat pendek + `max-width: 429px` (jam agenda `.9rem`, gap `.6rem`); QA CDP 8 viewport (320–1440px × 480–1024px): tanpa overflow-x, judul 1 baris, tak ada teks tertutup FAB, gulir internal hanya di 320×568 (124px), console bersih |
| Paralaks gulir (latar salam/acara, masjid countdown) | ✅ | 1 handler scroll ber-rAF, properti `translate` individual; nonaktif saat cover-lock/reduced motion; ikon maskot tidak lagi diparalaks (pindah ke panggung pin) |
| Maskot pin Amplop → Penutup | ✅ | Satu `<img class="maskot">` di `.maskot-pin__stage` sticky (`height: 0`, `z-index: 3`) yang membungkus `#amplop` + `#penutup`; kedua section memesan band atas `var(--pin-maskot-space)` (360/338/173/108/77px pada 1440×900 / 390×844 / 360×640 / 320×568 / 320×480) dan judul mulai tepat di ujung band, jadi jarak ikon→judul = **2 baris body 52,8px** (30,4px di 320×480 karena lantai `top: .4rem`); ikon 187–307px (1440) / 165–285px (390×844) / 48–120px (640) / 7–55px (568) / 6–46px (480); lolos QA CDP **100/100** di 5 viewport + reduced motion + `amplop:false`: posisi ikon identik Amplop & Penutup (Δ≤0,4px), tidak menimpa judul, belum tampak di Galeri, tanpa overflow-x, tanpa scroll internal, console bersih |
| Reveal teks dua arah + stagger + reduced motion | ✅ | IO 25%, 680ms, naik 20px + scale .94 + blur, jeda 45–65ms; mulai saat cover terbuka |
| Panel Salam, Doa & Kepada menyatu | ✅ | Satu kartu bergaya surat: ribbon tamu tipis di puncak, ornamen garis emas + rosette, teks Arab, arti rata kiri, caption emas; satu bingkai luar + garis dalam tipis; dua kolom ≥768px (tamu 12–14rem); `#guestName` dari `?to=`; lolos QA CDP 320×568 / 360×640 / 390×700 / 390×844 / 768×1024 / 1440×900: `#salam` tanpa overflow di 360×640 dan ke atas (caption tamat di dalam layar), 320×568 menyisakan gulir internal 104px dengan fade, tanpa overflow-x, console bersih |
| Ornamen akar pojok tumbuh + simpul pengikat antar-section | ✅ | 4 akar/section (SVG inline, line-draw ±.9s, stagger per pojok, replay `is-inview`) + simpul benang di tiap perbatasan section; statis saat reduced motion; cover tetap bunga + kelopak |
| Transisi pendukung | ✅ | Detik countdown flip, lightbox fade+zoom/Esc, cincin musik aktif, latar masjid countdown |
| Galeri foto utama + strip thumbnail | ✅ | Panggung foto utama berbingkai emas dengan strip thumbnail sinkron di bawahnya; thumb aktif di-highlight emas & otomatis di-center; klik thumb ganti foto, klik foto buka lightbox; autoplay 6 detik saat terlihat, jeda saat interaksi/hover/fokus/tab/lightbox, tombol putar, keyboard, swipe, counter |
| Latar foto Salam → Detail Acara | ✅ | `backgrounds.photos`; dua layer fixed dengan crossfade 1 detik (Salam: blur 26px + tint terang; Detail Acara: blur 3px + brightness .9/saturate .92 posisi `50% 30%` + tirai hitam ringan — gradasi `.52→.7` + radial `.4`, teks krem `.94` & emas terang kontras terukur ±8,9:1), pudar sebelum countdown, pointer-events none, nonaktif saat cover lock/reduced motion |
| Penutup menyatukan aksi + footer | ✅ | Tombol RSVP/Bagikan + kredit pembuat (`.site-credit`: © Muhamad Habib - HNET Solution 2026) di dalam `#penutup` berlatar foto `bgend.jpg` + tirai hitam; satu layar penuh 360×640 |
| Latar foto Penutup | ✅ | `assets/img/bgend.jpg` (`center bottom / cover`) ditutup tirai hitam ringan (radial `rgba(0,0,0,.42)` + gradasi vertikal `.58/.44/.62`, tanpa `filter: blur`) agar menara & langit tetap terlihat; kontras teks diukur lewat sampling piksel hasil render (piksel latar p98): judul ≥6.5, body ≥5.7, emas host ≥5.9, kredit ≥5.3 di 1440×900, 390×844, 320×480 — semua lolos AA |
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
  `bunga-flourish.svg`, `motif-islami.svg`, dan foto galeri placeholder) adalah placeholder
  ringan buatan sendiri. Ganti dengan aset milik Anda sebelum dibagikan.

## Catatan Placeholder

- Foto galeri, maskot, hero, cover, dan musik saat ini adalah placeholder ringan.
  Ganti dengan aset asli sebelum dibagikan.
- Foto latar section memakai `foto3.jpeg` (Salam) dan `foto1.jpeg` (Detail Acara) —
  lihat `backgrounds.photos`; ganti dengan foto pilihan Anda.
- Foto latar countdown `masjid-night.webp` adalah foto asli berlisensi CC0 (bukan placeholder).
- Setelah domain final diketahui, perbarui `og:image` (lihat bagian Deploy).

# khitan-invitation
