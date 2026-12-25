/* ==========================================================================
   Undangan Khitanan — app.js
   Semua konten dirender dari window.INVITATION (data/config.js).
   Tanpa library, tanpa build step.
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------- Konfigurasi */
  var cfg = window.INVITATION || {};
  var child = cfg.child || {};
  var parents = cfg.parents || {};
  var eventData = cfg.event || {};
  var amplop = cfg.amplop || {};
  var gallery = cfg.gallery || {};
  var backgrounds = cfg.backgrounds || {};
  var musicData = cfg.music || {};
  var rsvp = cfg.rsvp || {};
  var sender = cfg.sender || {};

  var features = {
    countdown: true,
    music: true,
    amplop: true,
    rsvp: true,
    gallery: true,
    coverLock: true,
    autoScroll: false
  };
  if (cfg.features) {
    Object.keys(features).forEach(function (key) {
      if (typeof cfg.features[key] === 'boolean') features[key] = cfg.features[key];
    });
  }

  var eventType = String(eventData.type || 'khitanan').toLowerCase() === 'sunatan'
    ? 'Sunatan'
    : 'Khitanan';

  var LABELS = {
    invitation: 'Undangan ' + eventType,
    salam: 'Assalamualaikum Warahmatullahi Wabarakatuh',
    salamTitle: 'Salam & Doa',
    guestEyebrow: 'Kepada Yth. Bapak/Ibu/Saudara/i',
    guestFallback: '— Sahabat —',
    guestNote: 'Mohon doa restu dan kehadiran Bapak/Ibu/Saudara/i',
    eventTitle: 'Detail Acara',
    eventLead: 'Dengan memohon rahmat dan ridha Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada acara:',
    agendaTitle: 'Susunan Acara',
    maps: 'Lihat Lokasi',
    countdownTitle: 'Menuju Hari Bahagia',
    countdownLead: 'Hitung mundur menuju hari acara',
    countdownDone: 'Hari ini hari bahagia kami 🎉',
    galleryTitle: 'Galeri Foto',
    galleryLead: 'Momen kebersamaan ananda',
    amplopTitle: 'Amplop Digital',
    amplopLead: 'Doa restu Anda adalah hadiah terindah. Jika ingin memberi tanda kasih, dapat melalui:',
    copyAccount: 'Salin nomor',
    copyOk: 'Nomor rekening tersalin ✔',
    copyFail: 'Gagal menyalin, silakan salin manual.',
    closingTitle: 'Terima Kasih',
    closingText: 'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.\n\nWassalamualaikum Warahmatullahi Wabarakatuh',
    rsvp: 'Konfirmasi Kehadiran',
    share: 'Bagikan Undangan',
    shareOk: 'Tautan undangan tersalin ✔',
    musicPlay: 'Putar musik',
    musicPause: 'Jeda musik'
  };

  var state = {
    guest: LABELS.guestFallback,
    gallery: { folder: '', photos: [], altBase: 'ananda' },
    reduceMotion: window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  };

  /* ------------------------------------------------------------------ Helper */
  function byId(id) {
    return document.getElementById(id);
  }

  function setText(id, value) {
    var el = byId(id);
    if (el) el.textContent = value == null ? '' : String(value);
    return el;
  }

  function setHidden(id, hidden) {
    var el = byId(id);
    if (el) el.hidden = hidden;
  }

  var HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  // Escape untuk nilai yang dimasukkan ke innerHTML (konfigurasi/tamu).
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return HTML_ESCAPES[ch];
    });
  }

  function onlyDigits(value) {
    return String(value == null ? '' : value).replace(/[^\d]/g, '');
  }

  function safeHttpUrl(value) {
    try {
      var url = new URL(String(value), window.location.href);
      return (url.protocol === 'https:' || url.protocol === 'http:') ? url.href : '';
    } catch (err) {
      return '';
    }
  }

  function formatDay(date) {
    try {
      return new Intl.DateTimeFormat('id-ID', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta'
      }).format(date);
    } catch (err) {
      return '';
    }
  }

  /* ------------------------------------------------------- Nama tamu (?to=) */
  function readGuest() {
    var raw = '';
    try {
      raw = new URLSearchParams(window.location.search).get('to') || '';
    } catch (err) {
      raw = '';
    }
    // Rapikan spasi dan batasi panjang; nilai tetap dimasukkan sebagai teks,
    // bukan HTML, sehingga tag/atribut tidak pernah dieksekusi.
    raw = raw.replace(/\s+/g, ' ').trim().slice(0, 60);
    return raw || LABELS.guestFallback;
  }

  /* ---------------------------------------------------------------- Cover */
  function renderCover() {
    var title = [LABELS.invitation, child.name].filter(Boolean).join(' — ');
    document.title = title || 'Undangan';

    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', 'Undangan ' + eventType.toLowerCase() + ' ' + (child.name || '') +
        (eventData.dayLabel ? ' — ' + eventData.dayLabel : '') +
        '. Mohon doa restu dan kehadiran Bapak/Ibu/Saudara/i.');
    }
    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title || 'Undangan');

    setText('coverEyebrow', LABELS.invitation);
    setText('coverName', child.name || '');
    setText('coverMeta', child.nickname ? 'Ananda ' + child.nickname : '');
    setText('coverDate', eventData.dayLabel || '');
  }

  /* --------------------------------------------------------- Salam & Quote */
  function renderSalam() {
    setText('salamGreeting', LABELS.salam);
    setText('salamTitle', LABELS.salamTitle);
    setText('quoteText', cfg.quote || '');
    setText('quoteCaption', child.nickname ? 'Doa untuk ananda ' + child.nickname : (child.name || ''));
  }

  /* ---------------------------------------------------------------- Kepada */
  function renderGuest() {
    setText('guestEyebrow', LABELS.guestEyebrow);
    setText('guestName', state.guest);
    setText('guestNote', LABELS.guestNote);
  }


  /* ---------------------------------------------------------- Detail Acara */
  function renderEvent() {
    setText('acaraTitle', LABELS.eventTitle);
    setText('acaraLead', LABELS.eventLead);

    var date = eventData.dateISO ? new Date(eventData.dateISO) : null;
    var dateValid = date && !isNaN(date.getTime());
    setText('eventDay', eventData.dayLabel || (dateValid ? formatDay(date) : ''));
    setText('eventTime', eventData.timeLabel || '');
    setText('eventAddress', eventData.address || '');

    var mapsLink = byId('mapsLink');
    var mapsUrl = safeHttpUrl(eventData.mapsUrl || '');
    if (mapsLink) {
      if (mapsUrl) {
        mapsLink.href = mapsUrl;
        mapsLink.textContent = LABELS.maps;
        mapsLink.hidden = false;
      } else {
        mapsLink.hidden = true;
      }
    }

    setText('agendaTitle', LABELS.agendaTitle);
    var agendaList = byId('agendaList');
    var agenda = Array.isArray(eventData.agenda) ? eventData.agenda.filter(Boolean) : [];
    if (!agendaList) return;

    if (agenda.length) {
      agendaList.innerHTML = agenda.map(function (item) {
        return '<li>' +
          '<span class="agenda__time">' + esc(item.time || '') + '</span>' +
          '<span class="agenda__title">' + esc(item.title || '') + '</span>' +
          '</li>';
      }).join('');
    } else {
      agendaList.hidden = true;
      setText('agendaTitle', '');
      var agendaCard = agendaList.closest('.card');
      if (agendaCard) agendaCard.hidden = true;
    }
  }

  /* -------------------------------------------------------------- Countdown */
  function setupCountdown() {
    var section = byId('countdown');
    var target = eventData.dateISO ? new Date(eventData.dateISO) : null;
    var valid = !!(target && !isNaN(target.getTime()));

    if (!features.countdown || !valid) {
      if (section) section.hidden = true;
      return;
    }

    var grid = byId('countdownGrid');
    var done = byId('countdownDone');
    var numbers = {
      days: grid ? grid.querySelector('[data-unit="days"]') : null,
      hours: grid ? grid.querySelector('[data-unit="hours"]') : null,
      minutes: grid ? grid.querySelector('[data-unit="minutes"]') : null,
      seconds: grid ? grid.querySelector('[data-unit="seconds"]') : null
    };
    var timer = null;

    setText('countdownTitle', LABELS.countdownTitle);
    setText('countdownLead', LABELS.countdownLead);
    if (done) done.textContent = LABELS.countdownDone;
    if (section) section.hidden = false;

    function pad(value) {
      return String(value).padStart(2, '0');
    }

    function tick() {
      // Selalu baca ulang Date.now() agar tidak menumpuk drift interval.
      var diff = target.getTime() - Date.now();

      if (diff <= 0) {
        if (timer) clearInterval(timer);
        if (grid) grid.hidden = true;
        if (done) done.hidden = false;
        return;
      }

      if (grid) grid.hidden = false;
      if (done) done.hidden = true;

      var days = Math.floor(diff / 86400000);
      var hours = Math.floor((diff % 86400000) / 3600000);
      var minutes = Math.floor((diff % 3600000) / 60000);
      var seconds = Math.floor((diff % 60000) / 1000);

      if (numbers.days) numbers.days.textContent = pad(days);
      if (numbers.hours) numbers.hours.textContent = pad(hours);
      if (numbers.minutes) numbers.minutes.textContent = pad(minutes);
      if (numbers.seconds) {
        var secondsText = pad(seconds);
        if (numbers.seconds.textContent !== secondsText) {
          numbers.seconds.textContent = secondsText;
          if (!state.reduceMotion) {
            // Muat ulang animasi agar angka detik terasa "berdetak".
            numbers.seconds.classList.remove('is-tick');
            void numbers.seconds.offsetWidth;
            numbers.seconds.classList.add('is-tick');
          }
        }
      }
    }

    tick();
    timer = setInterval(tick, 1000);
  }


  /* ----------------------------------------------------------------- Galeri */
  function setupGallery() {
    var section = byId('galeri');
    var root = byId('galleryGrid');
    var viewport = byId('galleryViewport');
    var track = byId('galleryTrack');
    var dotsWrap = byId('galleryDots');
    var counter = byId('galleryCounter');
    var toggle = byId('galleryToggle');
    var status = byId('galleryStatus');
    var prevBtn = byId('galleryPrev');
    var nextBtn = byId('galleryNext');
    var photos = Array.isArray(gallery.photos) ? gallery.photos.filter(function (item) {
      return typeof item === 'string' && item.trim() !== '';
    }) : [];

    if (!features.gallery || !root || !viewport || !track || photos.length === 0) {
      if (section) section.hidden = true;
      return;
    }

    var folder = String(gallery.folder || 'assets/img/gallery/');
    if (folder.charAt(folder.length - 1) !== '/') folder += '/';

    state.gallery = {
      folder: folder,
      photos: photos,
      altBase: child.nickname || child.name || 'ananda'
    };

    setText('galeriTitle', LABELS.galleryTitle);
    setText('galeriLead', LABELS.galleryLead);
    if (section) section.hidden = false;

    var AUTO_MS = 6000;
    var slides = [];
    var dots = [];
    var current = 0;
    var frame = 0;
    var failed = 0;
    var autoTimer = null;
    var resizeTimer = null;
    var inView = false;
    var userPaused = state.reduceMotion;
    var hoverPaused = false;
    var focusPaused = false;

    track.textContent = '';
    if (dotsWrap) dotsWrap.textContent = '';

    function norm(index) {
      return ((index % photos.length) + photos.length) % photos.length;
    }

    function available(index) {
      return !!(slides[index] && !slides[index].hidden);
    }

    function nextAvailable(from, step) {
      for (var k = 1; k <= photos.length; k++) {
        var index = norm(from + step * k);
        if (available(index)) return index;
      }
      return from;
    }

    function canAuto() {
      var lightbox = byId('lightbox');
      return !state.reduceMotion && photos.length > 1 && !root.hidden &&
        !userPaused && inView && !hoverPaused && !focusPaused &&
        !document.hidden && !(lightbox && lightbox.open) &&
        !document.documentElement.classList.contains('cover-lock');
    }

    function queueAuto() {
      if (autoTimer) { window.clearTimeout(autoTimer); autoTimer = null; }
      if (!canAuto()) return;
      autoTimer = window.setTimeout(function () {
        autoTimer = null;
        goTo(nextAvailable(current, 1), true, false, false);
        queueAuto();
      }, AUTO_MS);
    }

    function paintToggle() {
      if (!toggle) return;
      var enabled = !state.reduceMotion && !userPaused && photos.length > 1;
      toggle.hidden = photos.length < 2 || state.reduceMotion;
      toggle.setAttribute('aria-pressed', enabled ? 'true' : 'false');
      toggle.setAttribute('aria-label', enabled ? 'Jeda slideshow' : 'Putar slideshow');
      toggle.textContent = enabled ? '❚❚' : '▶';
    }

    function paint(index, announce) {
      current = index;
      slides.forEach(function (el, i) {
        var active = i === current;
        el.tabIndex = active ? 0 : -1;
        el.setAttribute('aria-hidden', active ? 'false' : 'true');
        if (active) el.setAttribute('aria-current', 'true');
        else el.removeAttribute('aria-current');
      });
      dots.forEach(function (dot, i) {
        if (i === current) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
      if (counter) counter.textContent = (current + 1) + ' / ' + photos.length;
      if (announce && status) status.textContent = 'Foto ' + (current + 1) + ' dari ' + photos.length;
    }

    function goTo(index, animate, fromUser, announce) {
      if (!slides.length) return;
      index = norm(index);
      if (!available(index)) index = nextAvailable(index, 1);
      if (!available(index)) return;

      current = index;
      paint(index, false);
      var left = slides[index].offsetLeft;
      if (animate && !state.reduceMotion) {
        if (typeof viewport.scrollTo === 'function') {
          viewport.scrollTo({ left: left, behavior: 'smooth' });
        } else {
          viewport.scrollLeft = left;
        }
      } else {
        var previousBehavior = viewport.style.scrollBehavior;
        viewport.style.scrollBehavior = 'auto';
        viewport.scrollLeft = left;
        viewport.style.scrollBehavior = previousBehavior;
      }

      if (fromUser) {
        pauseByUser();
        if (announce !== false) paint(index, true);
      }
    }

    function pauseByUser() {
      if (state.reduceMotion || photos.length < 2) return;
      userPaused = true;
      paintToggle();
      queueAuto();
    }

    function readScroll() {
      frame = 0;
      var center = viewport.scrollLeft + viewport.clientWidth / 2;
      var best = current;
      var bestDistance = Infinity;
      slides.forEach(function (el, i) {
        if (!available(i)) return;
        var slideCenter = el.offsetLeft + el.offsetWidth / 2;
        var distance = Math.abs(slideCenter - center);
        if (distance < bestDistance) { bestDistance = distance; best = i; }
      });
      if (best !== current) paint(best, false);
    }

    function requestScrollPaint() {
      if (frame) return;
      frame = window.requestAnimationFrame(readScroll);
    }

    photos.forEach(function (file, index) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gallery__item';
      btn.dataset.index = String(index);
      btn.tabIndex = -1;
      btn.setAttribute('aria-label', 'Buka foto ' + (index + 1) + ' dari ' + photos.length);

      var img = document.createElement('img');
      img.alt = 'Foto ' + state.gallery.altBase + ' nomor ' + (index + 1);
      img.loading = (index === 0 || gallery.lazy === false) ? 'eager' : 'lazy';
      img.decoding = 'async';
      img.width = 800;
      img.height = 800;
      img.draggable = false;
      img.addEventListener('error', function () {
        btn.hidden = true;
        if (dots[index]) dots[index].hidden = true;
        failed++;
        if (failed >= photos.length) {
          root.hidden = true;
          if (status) status.textContent = 'Foto galeri belum tersedia.';
        } else if (index === current) {
          goTo(nextAvailable(index, 1), false, false, false);
        }
        queueAuto();
      }, { once: true });
      img.src = folder + file;

      btn.appendChild(img);
      track.appendChild(btn);
      slides.push(btn);

      if (dotsWrap) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'gallery__dot';
        dot.setAttribute('aria-label', 'Tampilkan foto ' + (index + 1) + ' dari ' + photos.length);
        dot.addEventListener('click', function () { goTo(index, true, true, true); });
        dotsWrap.appendChild(dot);
        dots.push(dot);
      }
    });

    if (photos.length < 2) {
      if (dotsWrap) dotsWrap.hidden = true;
      if (prevBtn) prevBtn.hidden = true;
      if (nextBtn) nextBtn.hidden = true;
    }

    viewport.addEventListener('scroll', requestScrollPaint, { passive: true });
    viewport.addEventListener('pointerdown', pauseByUser, { passive: true });
    viewport.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) pauseByUser();
    }, { passive: true });
    viewport.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'mouse') { hoverPaused = true; queueAuto(); }
    });
    viewport.addEventListener('pointerleave', function (e) {
      if (e.pointerType === 'mouse') { hoverPaused = false; queueAuto(); }
    });

    root.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current + 1, true, true, true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(current - 1, true, true, true); }
    });
    root.addEventListener('focusin', function () { focusPaused = true; queueAuto(); });
    root.addEventListener('focusout', function () {
      window.setTimeout(function () {
        if (!root.contains(document.activeElement)) { focusPaused = false; queueAuto(); }
      }, 0);
    });

    if (prevBtn) prevBtn.addEventListener('click', function () { goTo(current - 1, true, true, true); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goTo(current + 1, true, true, true); });
    if (toggle) toggle.addEventListener('click', function () {
      if (state.reduceMotion) return;
      userPaused = !userPaused;
      // Memilih "Putar slideshow" secara eksplisit boleh melanjutkan autoplay
      // walau fokus masih berada pada tombol.
      if (!userPaused) focusPaused = false;
      paintToggle();
      queueAuto();
    });

    document.addEventListener('visibilitychange', queueAuto);
    window.addEventListener('resize', function () {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        resizeTimer = null;
        goTo(current, false, false, false);
      }, 160);
    });

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        inView = !!(entries[0] && entries[0].isIntersecting);
        queueAuto();
      }, { threshold: [0.25] });
      observer.observe(section);
    } else {
      inView = true;
    }

    paint(0, false);
    paintToggle();
    current = 0;
    viewport.scrollLeft = 0;
    queueAuto();

    galleryUI = { refresh: queueAuto };

    setupLightbox({
      onOpen: pauseByUser,
      onClose: function (index) { goTo(index, false, false, false); }
    });
  }

  /* ------------------------------------------- Latar Salam → Detail Acara */
  function setupBackgroundScene() {
    var scene = byId('pageScene');
    var salam = byId('salam');
    var acara = byId('acara');
    var layers = scene ? scene.querySelectorAll('[data-scene-photo]') : [];
    if (!scene || !salam || !acara || layers.length < 2) return;

    var folder = String(backgrounds.folder || gallery.folder || 'assets/img/gallery/');
    if (folder.charAt(folder.length - 1) !== '/') folder += '/';

    function photoList(value) {
      return Array.isArray(value) ? value.filter(function (item) {
        return typeof item === 'string' && item.trim() !== '';
      }) : [];
    }

    // backgrounds.photos yang diisi eksplisit dipakai apa adanya (array kosong = matikan).
    // Bila tidak diisi, pakai dua foto galeri pertama sebagai fallback.
    var configured = Array.isArray(backgrounds.photos) ? photoList(backgrounds.photos) : null;
    var files = configured === null ? photoList(gallery.photos).slice(0, 2) : configured;
    if (!files.length) return;

    var sources = [files[0], files[1] || files[0]];
    var sectionIndex = -1;
    var frame = 0;

    function cssUrl(src) {
      return 'url("' + String(src).replace(/["\\]/g, '\\$&') + '")';
    }

    sources.forEach(function (file, index) {
      var src = folder + file;
      layers[index].style.backgroundImage = cssUrl(src);
      var preload = new Image();
      preload.decoding = 'async';
      preload.src = src;
    });

    document.body.classList.add('has-page-scene');

    function deactivate() {
      scene.classList.remove('is-active');
    }

    function paint() {
      frame = 0;
      if (document.documentElement.classList.contains('cover-lock')) {
        deactivate();
        return;
      }

      var mid = (window.innerHeight || document.documentElement.clientHeight) / 2;
      var salamRect = salam.getBoundingClientRect();
      var acaraRect = acara.getBoundingClientRect();
      var active = -1;
      if (salamRect.top <= mid && salamRect.bottom > mid) active = 0;
      else if (acaraRect.top <= mid && acaraRect.bottom > mid) active = 1;

      if (active < 0) {
        deactivate();
        return;
      }

      scene.classList.add('is-active');
      if (active !== sectionIndex) {
        sectionIndex = active;
        layers[0].classList.toggle('is-active', active === 0);
        layers[1].classList.toggle('is-active', active === 1);
      }
    }

    function requestPaint() {
      if (frame) return;
      frame = window.requestAnimationFrame(paint);
    }

    window.addEventListener('scroll', requestPaint, { passive: true });
    window.addEventListener('resize', requestPaint);
    window.addEventListener('load', requestPaint);

    sceneUI = { refresh: requestPaint };
    requestPaint();
  }

  /* --------------------------------------------------------------- Lightbox */
  function setupLightbox(options) {
    var opts = options || {};
    var dialog = byId('lightbox');
    var imgEl = byId('lightboxImg');
    var caption = byId('lightboxCaption');
    var prevBtn = byId('lightboxPrev');
    var nextBtn = byId('lightboxNext');
    var closeBtn = byId('lightboxClose');
    var grid = byId('galleryGrid');
    if (!dialog || !imgEl || !grid) return;

    var current = 0;
    var swipeStart = null;
    var closing = false;
    var closeToken = 0;

    function render(index) {
      var list = state.gallery.photos;
      if (!list.length) return;
      current = (index + list.length) % list.length;
      imgEl.src = state.gallery.folder + list[current];
      imgEl.alt = 'Foto ' + state.gallery.altBase + ' nomor ' + (current + 1);
      if (caption) caption.textContent = (current + 1) + ' / ' + list.length;
    }

    function closeNow() {
      if (typeof dialog.close === 'function' && dialog.open) dialog.close();
      else dialog.removeAttribute('open');
    }

    function open(index) {
      render(index);
      if (opts.onOpen) opts.onOpen();
      closeToken++;
      closing = false;
      dialog.classList.remove('is-closing');
      document.body.classList.add('is-lightbox-open');
      if (typeof dialog.showModal === 'function') {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    }

    function shut() {
      document.body.classList.remove('is-lightbox-open');
      if (!dialog.open || closing) return;
      if (state.reduceMotion) { closeNow(); return; }
      closing = true;
      var token = ++closeToken;
      dialog.classList.add('is-closing');
      window.setTimeout(function () {
        // Abaikan timer lama bila lightbox sempat dibuka lagi.
        if (token !== closeToken) return;
        closing = false;
        dialog.classList.remove('is-closing');
        closeNow();
      }, 220);
    }

    grid.addEventListener('click', function (e) {
      var item = e.target.closest('.gallery__item');
      if (!item || !grid.contains(item)) return;
      open(Number(item.dataset.index) || 0);
    });

    if (prevBtn) prevBtn.addEventListener('click', function () { render(current - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { render(current + 1); });
    if (closeBtn) closeBtn.addEventListener('click', shut);

    // Klik di area gelap (luar gambar) menutup pratinjau.
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) shut();
    });

    // Esc: mainkan animasi tutup dulu, jangan biarkan browser menutup seketika.
    dialog.addEventListener('cancel', function (e) {
      e.preventDefault();
      shut();
    });

    dialog.addEventListener('close', function () {
      closing = false;
      dialog.classList.remove('is-closing');
      document.body.classList.remove('is-lightbox-open');
      if (opts.onClose) opts.onClose(current);
    });

    // Geser horizontal untuk pindah foto, geser ke bawah untuk menutup.
    dialog.addEventListener('pointerdown', function (e) {
      swipeStart = { x: e.clientX, y: e.clientY };
    });
    dialog.addEventListener('pointerup', function (e) {
      if (!swipeStart) return;
      var dx = e.clientX - swipeStart.x;
      var dy = e.clientY - swipeStart.y;
      swipeStart = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
        render(dx < 0 ? current + 1 : current - 1);
      } else if (dy > 80 && Math.abs(dy) > Math.abs(dx)) {
        shut();
      }
    });
    dialog.addEventListener('pointercancel', function () { swipeStart = null; });

    document.addEventListener('keydown', function (e) {
      if (!dialog.open) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); render(current + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); render(current - 1); }
    });
  }


  /* ------------------------------------------------------------ Toast & copy */
  var toastTimer = null;

  function toast(message) {
    var el = byId('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('is-visible');
      toastTimer = null;
    }, 2400);
  }

  function copyText(value) {
    var textValue = String(value == null ? '' : value);
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(textValue).then(function () {
        return true;
      }).catch(function () {
        return legacyCopy(textValue);
      });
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

  /* ---------------------------------------------------------------- Amplop */
  function setupAmplop() {
    var section = byId('amplop');
    var account = String(amplop.account || '').trim();

    if (!features.amplop || !account) {
      if (section) section.hidden = true;
      return;
    }

    setText('amplopTitle', LABELS.amplopTitle);
    setText('amplopLead', LABELS.amplopLead);
    setText('amplopBank', amplop.bank || '');
    setText('amplopAccount', account);
    setText('amplopHolder', amplop.holder ? 'a.n. ' + amplop.holder : '');
    if (section) section.hidden = false;

    var copyBtn = byId('copyAccount');
    if (copyBtn) {
      copyBtn.textContent = LABELS.copyAccount;
      copyBtn.addEventListener('click', function () {
        copyText(account).then(function (ok) {
          toast(ok ? LABELS.copyOk : LABELS.copyFail);
        });
      });
    }
  }

  /* ----------------------------------------------------------------- Musik */
  function setupMusic() {
    var btn = byId('musicBtn');
    var audio = byId('bgm');
    var src = String(musicData.src || '').trim();

    if (!features.music || !src || !audio || !btn) {
      if (btn) btn.hidden = true;
      return;
    }

    var STORAGE_KEY = 'undangan:music';
    var playing = false;

    audio.src = src;
    btn.hidden = false;
    if (musicData.autoplayBlockedNote) btn.title = musicData.autoplayBlockedNote;

    function paint(on) {
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.setAttribute('aria-label', on ? LABELS.musicPause : LABELS.musicPlay);
      setText('musicIcon', on ? '✕' : '♪');
    }

    function remember(on) {
      try { sessionStorage.setItem(STORAGE_KEY, on ? 'on' : 'off'); } catch (err) { /* private mode */ }
    }

    function play() {
      // play() hanya dipanggil dari gestur pengguna (klik tombol / buka undangan).
      return audio.play().then(function () {
        playing = true;
        paint(true);
        remember(true);
      }).catch(function () {
        playing = false;
        paint(false);
      });
    }

    function pause() {
      audio.pause();
      playing = false;
      paint(false);
      remember(false);
    }

    btn.addEventListener('click', function () {
      if (playing) pause();
      else play();
    });

    audio.addEventListener('error', function () {
      // File musik tidak ada/rusak: sembunyikan tombol agar tidak membingungkan.
      playing = false;
      btn.hidden = true;
      paint(false);
    });

    paint(false);

    window.addEventListener('undangan:opened', function () {
      var pref = null;
      try { pref = sessionStorage.getItem(STORAGE_KEY); } catch (err) { pref = null; }
      if (pref !== 'off') play();
    });
  }


  /* ------------------------------------------------------- Footer: RSVP/share */
  function setupFooter() {
    var rsvpBtn = byId('rsvpBtn');
    var shareBtn = byId('shareBtn');
    var waNumber = onlyDigits(rsvp.waNumber);

    if (rsvpBtn && features.rsvp && waNumber) {
      var message = [rsvp.message || '', 'Nama: ' + state.guest, 'Undangan: ' + (child.name || '')]
        .filter(Boolean)
        .join('\n');
      rsvpBtn.href = 'https://wa.me/' + waNumber + '?text=' + encodeURIComponent(message);
      rsvpBtn.textContent = LABELS.rsvp;
      rsvpBtn.hidden = false;
    } else if (rsvpBtn) {
      rsvpBtn.hidden = true;
    }

    if (shareBtn && sender.whatsappShare !== false) {
      shareBtn.textContent = LABELS.share;
      shareBtn.hidden = false;
      shareBtn.addEventListener('click', function () {
        var url = window.location.href.split('#')[0];
        var payload = {
          title: document.title,
          text: LABELS.invitation + (child.name ? ' ' + child.name : '') +
            (eventData.dayLabel ? ' — ' + eventData.dayLabel : ''),
          url: url
        };

        if (navigator.share) {
          navigator.share(payload).catch(function (err) {
            if (err && err.name === 'AbortError') return;
            copyText(url).then(function (ok) {
              toast(ok ? LABELS.shareOk : LABELS.copyFail);
            });
          });
          return;
        }

        copyText(url).then(function (ok) {
          toast(ok ? LABELS.shareOk : LABELS.copyFail);
        });
      });
    }

    setText('footerNote', sender.host ? '© ' + new Date().getFullYear() + ' ' + sender.host : '');
  }

  /* ---------------------------------------------------------------- Penutup */
  function renderClosing() {
    setText('closingTitle', LABELS.closingTitle);
    setText('closingText', LABELS.closingText);
    setText('closingHost', sender.host || '');
    setText('closingFamily', parents.father || parents.mother
      ? 'Putra dari ' + [parents.father, parents.mother].filter(Boolean).join(' & ')
      : '');
  }

  /* ------------------------------------------------------------ Cover lock */
  var coverUnlock = null;
  var sectionNav = null;
  var progressUI = null;
  var autoScrollUI = null;
  var revealEvaluateAll = null;
  var galleryUI = null;
  var sceneUI = null;
  var openingCover = false;

  function setupCoverLock() {
    var root = document.documentElement;
    if (!features.coverLock) return;

    var prevBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    root.style.scrollBehavior = prevBehavior;

    function blockWheel(e) {
      if (!e.ctrlKey) e.preventDefault();
    }
    function blockTouch(e) {
      if (!e.touches || e.touches.length < 2) e.preventDefault();
    }
    function blockKeys(e) {
      if (e.defaultPrevented) return;
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].indexOf(e.key) < 0) return;
      var target = e.target;
      if (target && target.closest && target.closest('a, button, input, textarea, select')) return;
      e.preventDefault();
    }
    function keepTop() {
      if (window.scrollY !== 0) window.scrollTo(0, 0);
    }

    root.classList.add('cover-lock');
    window.addEventListener('wheel', blockWheel, { passive: false });
    window.addEventListener('touchmove', blockTouch, { passive: false });
    window.addEventListener('scroll', keepTop, { passive: true });
    document.addEventListener('keydown', blockKeys);

    coverUnlock = function () {
      if (!root.classList.contains('cover-lock')) return;
      root.classList.remove('cover-lock');
      window.removeEventListener('wheel', blockWheel);
      window.removeEventListener('touchmove', blockTouch);
      window.removeEventListener('scroll', keepTop);
      document.removeEventListener('keydown', blockKeys);
    };
  }

  /* -------------------------------------------------------- Navigasi snap */
  function snapTargets() {
    var items = [byId('cover')];
    Array.prototype.forEach.call(document.querySelectorAll('main .section'), function (el) {
      items.push(el);
    });
    return items.filter(function (el) {
      return el && !el.hidden && window.getComputedStyle(el).display !== 'none';
    });
  }

  function setupSnapKeys() {
    var supportsSnap = window.CSS && window.CSS.supports &&
      window.CSS.supports('scroll-snap-type', 'y mandatory');
    if (!supportsSnap || !document.querySelector('.section')) return;

    var timer = null;
    document.addEventListener('keydown', function (e) {
      if (document.documentElement.classList.contains('cover-lock')) return;
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      var target = e.target;
      if (target && target.closest && target.closest('input, textarea, select, [contenteditable]')) return;
      var lightbox = byId('lightbox');
      if (lightbox && lightbox.open) return;

      var key = e.key;
      var dir = (key === 'PageDown' || key === 'ArrowDown') ? 1
        : (key === 'PageUp' || key === 'ArrowUp') ? -1 : 0;
      var list = snapTargets();
      var next = null;
      var i;

      if (dir > 0) {
        for (i = 0; i < list.length; i++) {
          if (list[i].getBoundingClientRect().top > 4) { next = list[i]; break; }
        }
      } else if (dir < 0) {
        for (i = list.length - 1; i >= 0; i--) {
          if (list[i].getBoundingClientRect().top < -4) { next = list[i]; break; }
        }
      } else if (key === 'Home') {
        next = list[0];
      } else if (key === 'End') {
        next = list[list.length - 1];
      } else {
        return;
      }

      e.preventDefault();
      if (!next || timer) return;
      next.scrollIntoView({
        behavior: state.reduceMotion ? 'auto' : 'smooth',
        block: 'start'
      });
      timer = setTimeout(function () { timer = null; }, 650);
    });
  }

  var wheelGesture = { amount: 0, last: 0, until: 0 };

  function moveSection(dir) {
    var list = snapTargets();
    if (!list.length) return false;

    var index = 0;
    var best = Infinity;
    for (var i = 0; i < list.length; i++) {
      var distance = Math.abs(list[i].getBoundingClientRect().top);
      if (distance < best) { best = distance; index = i; }
    }
    var next = Math.min(Math.max(index + dir, 0), list.length - 1);
    if (next === index) return false;

    list[next].scrollIntoView({
      behavior: state.reduceMotion ? 'auto' : 'smooth',
      block: 'start'
    });
    return true;
  }

  function setupSnapWheel() {
    var supportsSnap = window.CSS && window.CSS.supports &&
      window.CSS.supports('scroll-snap-type', 'y mandatory');
    if (!supportsSnap || !document.querySelector('.section')) return;

    window.addEventListener('wheel', function (e) {
      if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey) return;
      if (!e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (document.documentElement.classList.contains('cover-lock')) return;
      var lightbox = byId('lightbox');
      if (lightbox && lightbox.open) return;

      // Bagian dengan scroller internal tetap memakai scroll native sampai batas.
      var scroller = e.target && e.target.closest && e.target.closest('#salam, #acara, #galeri');
      if (scroller && !scroller.hidden) {
        var canScroll = e.deltaY > 0
          ? scroller.scrollTop + scroller.clientHeight < scroller.scrollHeight - 1
          : scroller.scrollTop > 1;
        if (canScroll) return;
      }

      e.preventDefault();
      var now = Date.now();
      if (now < wheelGesture.until) {
        wheelGesture.until = now + 220; // tahan momentum satu gestur
        return;
      }

      var delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
      if (now - wheelGesture.last > 220) wheelGesture.amount = 0;
      wheelGesture.last = now;
      wheelGesture.amount += delta;
      if (Math.abs(wheelGesture.amount) < 24) return;

      var dir = wheelGesture.amount > 0 ? 1 : -1;
      wheelGesture.amount = 0;
      wheelGesture.until = now + 700;
      moveSection(dir);
    }, { passive: false });
  }

  /* ------------------------------------------------- Navigasi titik bagian */
  function setupSectionNav() {
    var nav = byId('sectionDots');
    if (!nav) return;

    var buttons = [];
    var activeIndex = -1;
    var built = false;
    var frame = 0;

    function targets() {
      return Array.prototype.filter.call(document.querySelectorAll('main .section'), function (el) {
        return !el.hidden && window.getComputedStyle(el).display !== 'none';
      });
    }

    function labelFor(el) {
      var title = el.querySelector('.section__title');
      var text = title && title.textContent ? title.textContent.trim() : '';
      return text || el.id;
    }

    function paint() {
      frame = 0;
      if (!built) return;
      var list = targets();
      var best = -1;
      var bestDistance = Infinity;
      list.forEach(function (el, index) {
        var rect = el.getBoundingClientRect();
        var distance = rect.top <= 1 && rect.bottom > 1 ? 0 : Math.abs(rect.top);
        if (distance < bestDistance) { bestDistance = distance; best = index; }
      });
      if (best < 0 || best === activeIndex) return;
      activeIndex = best;
      buttons.forEach(function (btn, index) {
        if (index === best) btn.setAttribute('aria-current', 'true');
        else btn.removeAttribute('aria-current');
      });
    }

    function requestPaint() {
      if (frame) return;
      frame = window.requestAnimationFrame(paint);
    }

    function build() {
      if (built) return;
      built = true;
      buttons = targets().map(function (el) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'section-dots__btn';
        btn.setAttribute('aria-label', 'Ke bagian ' + labelFor(el));

        var label = document.createElement('span');
        label.className = 'section-dots__label';
        label.textContent = labelFor(el);
        label.setAttribute('aria-hidden', 'true');

        btn.appendChild(label);
        btn.addEventListener('click', function () {
          el.scrollIntoView({
            behavior: state.reduceMotion ? 'auto' : 'smooth',
            block: 'start'
          });
        });
        nav.appendChild(btn);
        return btn;
      });
    }

    window.addEventListener('scroll', function () {
      if (nav.classList.contains('is-visible')) requestPaint();
    }, { passive: true });
    window.addEventListener('resize', requestPaint);

    sectionNav = {
      show: function () {
        build();
        nav.classList.add('is-visible');
        requestPaint();
      }
    };
  }

  /* -------------------------------------------------------- Progres gulir */
  function setupProgress() {
    var wrap = byId('scrollProgress');
    var bar = byId('scrollProgressBar');
    if (!wrap || !bar) return;
    var frame = 0;

    function paint() {
      frame = 0;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.width = (ratio * 100).toFixed(2) + '%';
    }

    function requestPaint() {
      if (frame) return;
      frame = window.requestAnimationFrame(paint);
    }

    window.addEventListener('scroll', requestPaint, { passive: true });
    window.addEventListener('resize', requestPaint);

    progressUI = {
      show: function () {
        wrap.classList.add('is-visible');
        requestPaint();
      }
    };
  }

  /* -------------------------------------------------------- Gulir otomatis */
  function setupAutoScroll() {
    var btn = byId('autoScrollBtn');
    if (!btn) return;
    if (!features.autoScroll) {
      btn.hidden = true;
      return;
    }

    var AUTO_SCROLL_MS = 7000;
    var timer = null;
    var active = false;
    var shown = false;

    function paint(on) {
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.setAttribute('aria-label', on ? 'Jeda gulir otomatis' : 'Mulai gulir otomatis');
      setText('autoScrollIcon', on ? '❚❚' : '▶');
    }

    function stop() {
      if (timer) { window.clearInterval(timer); timer = null; }
      if (!active) return;
      active = false;
      paint(false);
    }

    function start() {
      if (active || state.reduceMotion) return;
      active = true;
      paint(true);
      timer = window.setInterval(function () {
        if (!moveSection(1)) stop();
      }, AUTO_SCROLL_MS);
    }

    btn.addEventListener('click', function () {
      if (active) stop();
      else start();
    });

    // Interaksi pengguna menghentikan gulir otomatis (tombolnya sendiri dikecualikan).
    ['wheel', 'touchstart', 'keydown'].forEach(function (name) {
      window.addEventListener(name, function (event) {
        if (!active) return;
        var target = event.target;
        if (target && target.closest && target.closest('#autoScrollBtn')) return;
        stop();
      }, { passive: name !== 'keydown' });
    });

    autoScrollUI = {
      show: function () {
        if (shown) return;
        shown = true;
        btn.hidden = false;
        paint(false);
      }
    };
  }

  function revealChrome() {
    if (progressUI) progressUI.show();
    if (sectionNav) sectionNav.show();
    if (autoScrollUI) autoScrollUI.show();
  }

  /* --------------------------------------------------- Animasi masuk section */
  var REVEAL_GROUPS = [
    ['#salam', '#salamGreeting, #salamTitle, #guestEyebrow, #guestName, #guestNote, #quoteText, #quoteCaption', 55],
    ['#acara', '#acaraTitle, #acaraLead, #eventDay, #eventTime, #eventAddress, #mapsLink, #agendaTitle, .agenda li', 50],
    ['#countdown', '#countdownTitle, #countdownLead, .count-box', 65],
    ['#galeri', '#galeriTitle, #galeriLead, .gallery__item', 55],
    ['#amplop', '#amplopTitle, #amplopLead, #amplopBank, #amplopAccount, #amplopHolder, #copyAccount', 50],
    ['#penutup', '.maskot, #closingTitle, #closingText, #closingHost, #closingFamily, #rsvpBtn, #shareBtn, #footerNote', 45]
  ];

  function setupReveal() {
    if (state.reduceMotion || !('IntersectionObserver' in window)) return;

    var roots = [];
    REVEAL_GROUPS.forEach(function (group) {
      var root = document.querySelector(group[0]);
      if (!root || root.hidden) return;
      var items = Array.prototype.slice.call(root.querySelectorAll(group[1])).filter(function (el) {
        return !el.hidden && !el.closest('[hidden]') &&
          window.getComputedStyle(el).display !== 'none';
      });
      if (!items.length) return;

      items.forEach(function (el, index) {
        el.classList.add('reveal');
        if (group[2]) el.style.setProperty('--reveal-delay', index * group[2] + 'ms');
      });
      if (roots.indexOf(root) < 0) roots.push(root);
      root.__revealItems = (root.__revealItems || []).concat(items);
    });
    if (!roots.length) return;

    function isLocked() {
      return document.documentElement.classList.contains('cover-lock');
    }

    function evaluate(root) {
      if (!root || root.hidden) return;
      var items = root.__revealItems || [];
      var rect = root.getBoundingClientRect();
      var viewport = window.innerHeight || document.documentElement.clientHeight;
      var visible = Math.min(rect.bottom, viewport) - Math.max(rect.top, 0);
      var ratio = rect.height > 0 ? visible / rect.height : 0;
      var inView = rect.bottom > 0 && rect.top < viewport && ratio >= 0.25;

      if (inView) {
        root.classList.add('is-inview');
        root.classList.toggle('reveal-from-top', rect.top < 0);
        items.forEach(function (el) { el.classList.add('in-view'); });
      } else if (rect.bottom <= 0 || rect.top >= viewport) {
        root.classList.remove('is-inview');
        items.forEach(function (el) { el.classList.remove('in-view'); });
      }
    }

    var observer = new IntersectionObserver(function (entries) {
      // Jangan animasikan konten yang masih tertutup cover.
      if (isLocked()) return;
      entries.forEach(function (entry) { evaluate(entry.target); });
    }, { threshold: [0, 0.25] });

    roots.forEach(function (root) { observer.observe(root); });

    revealEvaluateAll = function (force) {
      if (!force && isLocked()) return;
      roots.forEach(evaluate);
    };
  }

  /* ----------------------------------------------------------- Tombol buka */
  function focusSalam() {
    var title = byId('salamTitle');
    if (!title) return;
    title.setAttribute('tabindex', '-1');
    title.focus({ preventScroll: true });
    title.addEventListener('blur', function () {
      title.removeAttribute('tabindex');
    }, { once: true });
  }

  function finishOpen(cover) {
    if (cover) {
      cover.hidden = true;
      cover.setAttribute('aria-hidden', 'true');
    }
    if (coverUnlock) { coverUnlock(); coverUnlock = null; }
    // Konten sudah tertutup cover sejak awal; mulai animasi masuk sekarang.
    if (revealEvaluateAll) revealEvaluateAll();
    if (sceneUI) sceneUI.refresh();
    if (galleryUI) galleryUI.refresh();
    revealChrome();
    focusSalam();
    openingCover = false;
  }

  function openCover() {
    var cover = byId('cover');
    if (!cover || openingCover) return;

    var openBtn = byId('openBtn');
    var locked = document.documentElement.classList.contains('cover-lock');

    window.dispatchEvent(new CustomEvent('undangan:opened'));

    // Tanpa cover lock, cukup antar ke bagian salam (cover tetap di tempatnya).
    if (!locked) {
      var salamEl = byId('salam');
      if (salamEl) {
        salamEl.scrollIntoView({
          behavior: state.reduceMotion ? 'auto' : 'smooth',
          block: 'start'
        });
      }
      return;
    }

    openingCover = true;
    if (openBtn) {
      openBtn.disabled = true;
      openBtn.setAttribute('aria-busy', 'true');
    }

    if (state.reduceMotion) {
      finishOpen(cover);
      return;
    }

    cover.classList.add('is-opening');
    // Teks section mulai muncul selagi veil memudar agar crossfade terasa halus.
    window.setTimeout(function () {
      if (revealEvaluateAll) revealEvaluateAll(true);
    }, 220);
    // Durasi terpanjang (ornamen kanan .78s) + jeda aman.
    window.setTimeout(function () { finishOpen(cover); }, 950);
  }

  function setupCoverButton() {
    var openBtn = byId('openBtn');
    if (!openBtn) return;
    openBtn.addEventListener('click', openCover);
  }

  /* ------------------------------------------------------------------ Init */
  function init() {
    state.guest = readGuest();

    renderCover();
    renderSalam();
    renderGuest();
    renderEvent();
    setupCountdown();
    setupGallery();
    setupBackgroundScene();
    setupAmplop();
    setupMusic();
    setupFooter();
    renderClosing();
    setupSectionNav();
    setupProgress();
    setupAutoScroll();
    setupCoverButton();
    setupCoverLock();
    setupSnapKeys();
    setupSnapWheel();
    setupReveal();

    // Tanpa cover lock: konten & chrome langsung tampil.
    if (!features.coverLock) {
      if (revealEvaluateAll) revealEvaluateAll();
      if (sceneUI) sceneUI.refresh();
      if (galleryUI) galleryUI.refresh();
      revealChrome();
    }
  }

  init();
})();

