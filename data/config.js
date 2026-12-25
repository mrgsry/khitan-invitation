/* ==========================================================================
   KONFIGURASI UNDANGAN KHITANAN  —  SATU-SATUNYA FILE YANG PERLU DIEDIT
   --------------------------------------------------------------------------
   Ubah nilai di bawah ini, simpan, lalu refresh halaman. HTML/CSS/JS tidak
   perlu disentuh. Setiap nilai yang masih berisi contoh ditandai "TODO".
   ========================================================================== */

window.INVITATION = {
  // Nama anak yang dikhitan (tampil besar di halaman pembuka).
  child:   { name: "Addar Quthni Poldi", nickname: "Addar" }, // TODO: ganti nama lengkap & panggilan

  // Nama orang tua (tampil di halaman penutup).
  parents: { father: "Alm. Nurhadi", mother: "Nina Gustiana" }, // TODO: ganti nama orang tua

  event:   {
    type: "khitanan",                       // khitanan | sunatan
    dateISO: "2027-01-02T08:00:00+07:00",   // TODO: hari-H, format ISO + zona waktu (contoh di atas = WIB)
    dayLabel: "Sabtu, 02 Januari 2027",     // TODO: samakan dengan dateISO
    timeLabel: "08.00 – Selesai",
    address: "di kediaman Ibu Nursinah ", // TODO: alamat lengkap
    mapsUrl: "https://maps.app.goo.gl/K1fCsVuHx1nuasoU6", // TODO: ganti dengan link Google Maps lokasi acara
    agenda: [
      { time: "07.00", title: "Prosesi Khitan" },
      
      { time: "08.00 - Selesai", title: "Maulid & Tasyakuran" },
      // { time: "s/d Selesai",},
      // { time: "09.00 s/d Selesai", title: "Tasyakuran Khitan" },
      // { time: "10.45", title: "Ramah-tamah" }
    ] // TODO: sesuaikan susunan acara
  },

  // Doa untuk anak. Baris baru (Enter) akan tetap tampil di halaman.
  quote:   "\nاللَّهُمَّ بَارِكْ لَنَا فِي أَوْلَادِنَا\n\nAllahumma barik lana fi auladina.\n\n\"Ya Allah, berkahilah kami pada anak-anak kami.\"",

  // Fitur. false = sembunyikan section; coverLock: false hanya buka kunci cover.
  // autoScroll: true = tampilkan tombol gulir otomatis (pause saat pengguna berinteraksi).
  features: { countdown: true, music: true, amplop: true, rsvp: true, gallery: true, coverLock: true, autoScroll: false },

  // Rekening untuk amplop digital (kosongkan account untuk menyembunyikan kartu).
  amplop:  { bank: "Bank Central Asia (BCA)", account: "8420708964", holder: "Nina Gustiana" }, // TODO: ganti rekening asli

  // Foto galeri. Letakkan file di assets/img/gallery/ dan tulis namanya di sini.
  gallery: { folder: "assets/img/gallery/", photos: ["addar.jpeg","addar2.jpeg","addar3.jpeg","addar4.jpeg","addar5.jpeg","addar6.jpeg"], lazy: true }, // TODO: ganti dengan foto asli

  // Foto latar section Salam (1) → Detail Acara (2). Folder mengikuti gallery.folder.
  // Isi photos dengan dua nama file; hapus baris backgrounds untuk memakai dua foto galeri pertama.
  // backgrounds: { photos: [] } mematikan latar foto section.
  backgrounds: { photos: ["addar.jpeg", "2.jpg"] }, // TODO: ganti dengan foto latar pilihan

  // Musik latar. Ganti file assets/audio/gending.mp3 dengan musik pilihan Anda.
  music:   { src: "assets/audio/wadimor.mp3", autoplayBlockedNote: "Ikon start saat dibuka" }, // TODO: ganti musik

  // Nomor WhatsApp untuk konfirmasi kehadiran (format 62..., tanpa + dan spasi).
  rsvp:    { waNumber: "6282213943355", message: "Assalamualaikum, saya hadir insya Allah…" }, // TODO: ganti nomor RSVP

  // Nama keluarga pengirim + tombol Bagikan.
  sender:  { host: "Keluarga Alm. Nurhadi & Nina Gustiana", whatsappShare: true }, // TODO: ganti nama keluarga
};
