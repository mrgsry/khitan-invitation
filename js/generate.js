/* ==========================================================================
   GENERATOR LINK UNDANGAN & BROADCAST WHATSAPP
   Halaman toolkit untuk host: buat link personal (?to=) per tamu secara
   massal + pesan WA siap kirim. Statis, tanpa dependency, data acara diambil
   dari data/config.js (window.INVITATION) — satu sumber dengan index.html.
   ========================================================================== */
(function () {
  'use strict';

  var cfg = window.INVITATION || {};
  var child = cfg.child || {};
  var eventData = cfg.event || {};
  var sender = cfg.sender || {};

  var STORE_BASE = 'undangan:gen:baseUrl';
  var STORE_TEMPLATE = 'undangan:gen:template';

  // Domain produksi tempat index.html berada — dipakai sebagai default base URL
  // link undangan, terlepas dari lokasi file generator saat dibuka.
  var DEFAULT_BASE_URL = 'https://invitation.hnetdev.web.id/';

  /* ------------------------------------------------------------- Copywriter */
  var PRESETS = {
    formal: [
      "Assalamu'alaikum Warahmatullahi Wabarakatuh",
      '',
      'Kepada Yth.',
      '{nama}',
      '',
      'Dengan memohon rahmat dan ridha Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri tasyakuran khitanan ananda {anak}:',
      '',
      '📅 Hari/Tanggal: {tanggal}',
      '🕗 Waktu: {waktu}',
      '📍 Tempat: {lokasi}',
      '',
      'Undangan lengkap silakan dibuka di:',
      '{link}',
      '',
      'Merupakan kehormatan dan kebahagiaan bagi kami sekeluarga apabila Bapak/Ibu/Saudara/i berkenan hadir memberikan doa restu.',
      '',
      "Wassalamu'alaikum Warahmatullahi Wabarakatuh",
      '',
      '— {host}'
    ].join('\n'),
    santai: [
      "Assalamu'alaikum 😊",
      '',
      'Halo, {nama}!',
      '',
      'Insya Allah ananda {anak} akan kami tasyakurkan khitanannya:',
      '',
      '📅 {tanggal}',
      '🕗 {waktu}',
      '📍 {lokasi}',
      '',
      'Detail undangannya ada di sini ya:',
      '{link}',
      '',
      'Doa restu Bapak/Ibu sangat berarti buat kami 🤲',
      '',
      'Sampai jumpa!',
      '— {host}'
    ].join('\n')
  };

  var state = { guests: [], base: '', template: '' };

  /* ----------------------------------------------------------------- Helper */
  function byId(id) { return document.getElementById(id); }

  function setText(id, value) {
    var el = byId(id);
    if (el) el.textContent = value == null ? '' : String(value);
  }

  function onlyDigits(value) {
    return String(value == null ? '' : value).replace(/[^\d]/g, '');
  }

  // Normalisasi nomor WA: 08… → 62…, 8… → 62…, validasi panjang 9–15 digit.
  function normalizeWa(value) {
    var d = onlyDigits(value);
    if (!d) return '';
    if (d.charAt(0) === '0') d = '62' + d.slice(1);
    else if (d.charAt(0) === '8') d = '62' + d;
    return (d.length >= 9 && d.length <= 15) ? d : '';
  }

  function safeHttpUrl(value) {
    try {
      var url = new URL(String(value), window.location.href);
      return (url.protocol === 'https:' || url.protocol === 'http:') ? url.href : '';
    } catch (err) {
      return '';
    }
  }

  // Base URL default: domain produksi undangan (lihat DEFAULT_BASE_URL).
  function defaultBaseUrl() {
    return DEFAULT_BASE_URL;
  }

  var TOAST_TIMER = null;
  function toast(message) {
    var el = byId('toast');
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    if (TOAST_TIMER) window.clearTimeout(TOAST_TIMER);
    TOAST_TIMER = window.setTimeout(function () { el.hidden = true; }, 2400);
  }

  function copyText(value) {
    var textValue = String(value == null ? '' : value);
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(textValue).then(function () {
        return true;
      }).catch(function () { return legacyCopy(textValue); });
    }
    return Promise.resolve(legacyCopy(textValue));
  }

  function legacyCopy(textValue) {
    try {
      var area = document.createElement('textarea');
      area.value = textValue;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-1000px';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      area.setSelectionRange(0, area.value.length);
      var ok = document.execCommand('copy');
      area.remove();
      return ok;
    } catch (err) {
      return false;
    }
  }

  function store(key, value) {
    try { window.localStorage.setItem(key, value); } catch (err) { /* mode privat */ }
  }

  function loadStore(key) {
    try { return window.localStorage.getItem(key); } catch (err) { return null; }
  }

  /* ------------------------------------------------------- Parsing daftar tamu */
  // Satu baris = satu tamu: "Nama" atau "Nama<sep>Nomor" (koma/titik koma/tab).
  function parseGuestLines(text) {
    var guests = [];
    String(text || '').split(/\r?\n/).forEach(function (line) {
      var raw = line.trim();
      if (!raw) return;
      var parts = raw.split(/[,;\t]/);
      var name = parts[0] || '';
      var phone = parts.length > 1 ? parts.slice(1).join('') : '';
      name = name.replace(/\s+/g, ' ').trim().slice(0, 60);
      if (!name) return;
      var wa = normalizeWa(phone);
      guests.push({ name: name, wa: wa, rawPhone: phone.trim() });
    });
    return guests;
  }

  // Impor CSV sederhana: kolom pertama nama, kolom kedua nomor (opsional).
  // Ringan pakai split biasa tanpa dependency; baris "Nama"/"Name" dianggap header.
  function parseCsvText(text) {
    var lines = String(text || '').split(/\r?\n/);
    var out = [];
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line) continue;
      if (i === 0 && /^(nama|name)\b/i.test(line)) continue;
      out.push(line);
    }
    return out.join('\n');
  }

  /* --------------------------------------------------------------- Pesan WA */
  // Data placeholder otomatis dari config — selalu segar saat tombol generate.
  function placeholderMap(name, link) {
    return {
      nama: name,
      anak: String(child.name || ''),
      tanggal: String(eventData.dayLabel || ''),
      waktu: String(eventData.timeLabel || ''),
      lokasi: [eventData.address, eventData.addressDetail]
        .filter(function (v) { return String(v || '').trim(); })
        .join(', '),
      host: String(sender.host || ''),
      link: link
    };
  }

  function fillTemplate(template, map) {
    return String(template || '').replace(/\{(nama|anak|tanggal|waktu|lokasi|host|link)\}/g, function (all, key) {
      return Object.prototype.hasOwnProperty.call(map, key) ? map[key] : all;
    });
  }

  function buildLink(base, name) {
    return base + (base.indexOf('?') === -1 ? '?' : '&') + 'to=' + encodeURIComponent(name);
  }

  /* ------------------------------------------------------------- Renderer */
  function clearNode(el) {
    while (el && el.firstChild) el.removeChild(el.firstChild);
  }

  function makeTag(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text; // teks murni — input tamu tak pernah jadi HTML
    return el;
  }

  function renderResults() {
    var list = byId('guestList');
    var summary = byId('resultSummary');
    var bulk = byId('bulkActions');
    clearNode(list);

    if (!state.guests.length) {
      summary.textContent = 'Belum ada data. Isi daftar tamu lalu tekan “Buat Link Undangan”.';
      bulk.hidden = true;
      return;
    }

    var withWa = state.guests.filter(function (g) { return g.wa; }).length;
    var total = state.guests.length;
    summary.textContent = total + ' tamu · ' + withWa + ' siap kirim WA langsung · ' +
      (total - withWa) + ' tanpa nomor (pilih kontak manual)';

    state.guests.forEach(function (guest) {
      var card = makeTag('article', 'guest-card');
      var head = makeTag('div', 'guest-card__head');
      head.appendChild(makeTag('h3', 'guest-card__name', guest.name));

      var badge = makeTag('span', guest.wa ? 'badge' : 'badge badge--muted',
        guest.wa ? 'WA langsung' : 'tanpa nomor');
      head.appendChild(badge);
      card.appendChild(head);

      var link = document.createElement('a');
      link.className = 'link-code';
      link.href = guest.link;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = guest.link;
      card.appendChild(link);

      var actions = makeTag('div', 'guest-card__actions');

      var waBtn = document.createElement('a');
      waBtn.className = 'btn btn--primary btn--sm';
      waBtn.href = guest.waUrl;
      waBtn.target = '_blank';
      waBtn.rel = 'noopener noreferrer';
      waBtn.textContent = 'Kirim WhatsApp';
      actions.appendChild(waBtn);

      var copyLink = makeTag('button', 'btn btn--ghost btn--sm', 'Salin Link');
      copyLink.type = 'button';
      copyLink.addEventListener('click', function () {
        copyText(guest.link).then(function (ok) {
          toast(ok ? 'Link undangan ' + guest.name + ' tersalin ✔' : 'Gagal menyalin, silakan salin manual.');
        });
      });
      actions.appendChild(copyLink);

      var copyMsg = makeTag('button', 'btn btn--ghost btn--sm', 'Salin Pesan');
      copyMsg.type = 'button';
      copyMsg.addEventListener('click', function () {
        copyText(guest.message).then(function (ok) {
          toast(ok ? 'Pesan untuk ' + guest.name + ' tersalin ✔' : 'Gagal menyalin, silakan salin manual.');
        });
      });
      actions.appendChild(copyMsg);

      var preview = makeTag('a', 'guest-card__preview', 'Preview ↗');
      preview.href = guest.link;
      preview.target = '_blank';
      preview.rel = 'noopener noreferrer';
      actions.appendChild(preview);

      card.appendChild(actions);
      list.appendChild(card);
    });

    bulk.hidden = false;
  }

  /* ------------------------------------------------------------------ Setup */
  function setupGuestInput() {
    byId('generateBtn').addEventListener('click', function () {
      var base = safeHttpUrl(byId('baseUrl').value.trim() || defaultBaseUrl());
      if (!base) base = defaultBaseUrl();
      state.base = base;

      var template = byId('messageTemplate').value;
      state.guests = parseGuestLines(byId('guestInput').value).map(function (guest) {
        var link = buildLink(base, guest.name);
        var message = fillTemplate(template, placeholderMap(guest.name, link));
        var waUrl = 'https://wa.me/' + (guest.wa ? guest.wa : '') +
          '?text=' + encodeURIComponent(message);
        return {
          name: guest.name,
          wa: guest.wa,
          rawPhone: guest.rawPhone,
          link: link,
          message: message,
          waUrl: waUrl
        };
      });

      renderResults();
      if (state.guests.length) {
        toast(state.guests.length + ' link undangan berhasil dibuat ✔');
      } else {
        toast('Daftar tamu masih kosong.');
      }
    });

    byId('sampleBtn').addEventListener('click', function () {
      byId('guestInput').value = [
        'Bapak Hasan, 6281234567890',
        'Bu Aminah dan Keluarga',
        'Pak Budi, 081234567890',
        'Keluarga Om Dedi'
      ].join('\n');
      toast('Contoh daftar tamu diisi.');
    });

    byId('clearBtn').addEventListener('click', function () {
      byId('guestInput').value = '';
      state.guests = [];
      renderResults();
      toast('Daftar tamu dikosongkan.');
    });

    byId('csvFile').addEventListener('change', function () {
      var input = this;
      var file = input.files && input.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var text = parseCsvText(String(reader.result || ''));
        if (!text) {
          toast('CSV kosong atau tidak terbaca.');
          return;
        }
        var area = byId('guestInput');
        area.value = area.value.replace(/\s+$/, '') + (area.value ? '\n' : '') + text;
        toast('CSV diimpor ke daftar tamu ✔');
      };
      reader.onerror = function () { toast('Gagal membaca file CSV.'); };
      reader.readAsText(file);
      input.value = '';
    });
  }

  function setupMessagePanel() {
    var preset = byId('presetSelect');
    var template = byId('messageTemplate');
    var base = byId('baseUrl');

    preset.addEventListener('change', function () {
      template.value = PRESETS[preset.value] || PRESETS.formal;
      store(STORE_TEMPLATE, template.value);
      toast('Preset “' + (preset.value === 'santai' ? 'Santai' : 'Formal') + '” dimuat.');
    });

    template.addEventListener('input', function () {
      store(STORE_TEMPLATE, template.value);
    });

    base.addEventListener('input', function () {
      store(STORE_BASE, base.value);
    });

    byId('chipRow').addEventListener('click', function (ev) {
      var chip = ev.target.closest ? ev.target.closest('.chip') : null;
      if (!chip) return;
      var token = '{' + chip.getAttribute('data-chip') + '}';
      var at = template.selectionStart == null ? template.value.length : template.selectionStart;
      template.value = template.value.slice(0, at) + token + template.value.slice(at);
      template.focus();
      template.selectionStart = template.selectionEnd = at + token.length;
      store(STORE_TEMPLATE, template.value);
    });
  }

  function setupBulkActions() {
    byId('copyAllLinks').addEventListener('click', function () {
      if (!state.guests.length) return;
      var text = state.guests.map(function (g) { return g.name + ' — ' + g.link; }).join('\n');
      copyText(text).then(function (ok) {
        toast(ok ? 'Semua link tersalin ✔' : 'Gagal menyalin, silakan salin manual.');
      });
    });

    byId('copyAllMessages').addEventListener('click', function () {
      if (!state.guests.length) return;
      var text = state.guests.map(function (g) {
        return '— ' + g.name + ' —\n' + g.message;
      }).join('\n\n');
      copyText(text).then(function (ok) {
        toast(ok ? 'Semua pesan tersalin ✔' : 'Gagal menyalin, silakan salin manual.');
      });
    });
  }

  /* ------------------------------------------------------------------- Init */
  function init() {
    var sub = byId('genSub');
    if (sub) {
      sub.textContent = [child.name ? 'Tasyakuran Khitanan ' + child.name : '',
        eventData.dayLabel || ''].filter(Boolean).join(' — ');
    }

    var template = byId('messageTemplate');
    var base = byId('baseUrl');

    var savedTemplate = loadStore(STORE_TEMPLATE);
    template.value = savedTemplate || PRESETS.formal;

    var savedBase = loadStore(STORE_BASE) || '';
    // Abaikan nilai tersimpan yang usang: alamat generator sendiri atau server
    // lokal (localhost/127.0.0.1) — link undangan harus domain produksi.
    if (/generate\.html|localhost|127\.0\.0\.1/i.test(savedBase)) savedBase = '';
    // safeHttpUrl('') me-resolve ke URL halaman ini sendiri — jangan dipakai
    // untuk nilai kosong; kosong harus jatuh ke defaultBaseUrl().
    base.value = savedBase ? safeHttpUrl(savedBase) : defaultBaseUrl();

    setupGuestInput();
    setupMessagePanel();
    setupBulkActions();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

