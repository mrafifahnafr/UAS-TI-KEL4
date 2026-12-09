/* ==========================================================================
   MUSIO STUDIO — Global UI, Navigation, Clock, Scroll Reveal & Audio Player
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initThemeToggle();
  initSoundEffects();
  initMobileNav();
  renderAuthNav();
  initLiveClock();
  initScrollReveal();
  initHomeInteractiveSections();
});

/* ---------------- MUSICAL UI SOUND TONE ENGINE (KALIMBA / MARIMBA WEB AUDIO) ---------------- */
const MusioSFX = (() => {
  let audioCtx = null;
  let enabled = localStorage.getItem(STORAGE_KEYS.SFX) !== "off";

  function initAudio() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  // Denting nada kalimba/marimba hangat (triangle wave, attack 0.02s, decay 0.55s)
  function playMusicalNote(frequency, delay = 0) {
    if (!enabled) return;
    try {
      const ctx = initAudio();
      if (!ctx) return;
      const now = ctx.currentTime + delay;

      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(frequency, now);

      gainNode.gain.setValueAtTime(0.001, now);
      gainNode.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.6);
    } catch (e) {
      // Abaikan jika browser memblokir autoplay sebelum interaksi
    }
  }

  function playPreset(preset, value = 0) {
    if (!enabled) return;
    switch (preset) {
      case "tab":
        playMusicalNote(329.63); // Nada E4 lembut untuk perpindahan tab
        break;
      case "note":
        // Nada G4 untuk not kiri ('masuk'), B4 untuk not kanan ('daftar')
        playMusicalNote(value === 0 ? 392.0 : 493.88);
        break;
      case "cta":
        // Dua nada hangat D5 -> E5 untuk tombol utama / submit
        playMusicalNote(587.33, 0);
        playMusicalNote(659.25, 0.12);
        break;
      case "star": {
        // Skala nada kalimba naik untuk rating 1-5 bintang
        const starNotes = [329.63, 392.0, 440.0, 493.88, 587.33];
        const idx = Math.max(0, Math.min(4, Number(value) - 1));
        playMusicalNote(starNotes[idx]);
        break;
      }
      case "faq":
        playMusicalNote(392.0, 0);
        playMusicalNote(493.88, 0.14);
        break;
      case "success":
        playMusicalNote(587.33, 0);
        playMusicalNote(659.25, 0.12);
        break;
      case "error":
        playMusicalNote(293.66, 0);
        playMusicalNote(246.94, 0.12);
        break;
      case "slot":
      default:
        playMusicalNote(440.0); // Nada A4 hangat untuk tombol, slot, kalender & filter
        break;
    }
  }

  return {
    play: playPreset,
    playNote: playMusicalNote,
    isEnabled: () => enabled,
    toggle: () => {
      enabled = !enabled;
      localStorage.setItem(STORAGE_KEYS.SFX, enabled ? "on" : "off");
      if (enabled) playMusicalNote(523.25); // C5 saat suara diaktifkan
      return enabled;
    }
  };
})();

function triggerHeroNoteBounce() {
  const widget = document.querySelector(".note-auth-widget");
  if (!widget) return;
  widget.classList.remove("note-playing");
  void widget.offsetWidth;
  widget.classList.add("note-playing");
}

const NAV_ICON_SVG = {
  soundOn:
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>',
  soundOff:
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>',
  moon:
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>',
  sun:
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>'
};

function initSoundEffects() {
  // Inject Sound On/Off toggle button right next to Theme Toggle in navbar
  const themeBtn = document.getElementById("themeToggleBtn");
  if (themeBtn && !document.getElementById("sfxToggleBtn")) {
    const sfxBtn = document.createElement("button");
    sfxBtn.type = "button";
    sfxBtn.id = "sfxToggleBtn";
    sfxBtn.className = "theme-toggle";
    sfxBtn.setAttribute("aria-label", "Aktifkan atau matikan nada tombol");
    const syncSfxIcon = () => {
      const on = MusioSFX.isEnabled();
      sfxBtn.innerHTML = on ? NAV_ICON_SVG.soundOn : NAV_ICON_SVG.soundOff;
      sfxBtn.title = on ? "Nada Aktif (klik untuk matikan)" : "Nada Mati (klik untuk aktifkan)";
    };
    syncSfxIcon();
    sfxBtn.addEventListener("click", () => {
      const on = MusioSFX.toggle();
      syncSfxIcon();
      showToast(on ? "Nada tombol aktif" : "Nada tombol dimatikan", "info");
    });
    themeBtn.insertAdjacentElement("beforebegin", sfxBtn);
  }

  // Global delegated sound listener on click (hanya bunyi saat benar-benar diklik/tap, bukan saat scroll di HP)
  document.addEventListener("click", (e) => {
    const target = e.target.closest(
      "button, a.btn, a.nav-auth-btn, .canva-tab a, .note-head-btn, .studio-capsule, .studio-card-img, .gallery-main, .gallery-item, .scroll-down-cue"
    );
    if (!target || target.disabled) return;
    if (target.id === "sfxToggleBtn" || target.id === "audioPlayBtn") return;

    if (target.classList.contains("star-btn")) {
      MusioSFX.play("star", target.dataset.value);
    } else if (target.closest(".canva-tab")) {
      MusioSFX.play("tab");
    } else if (target.classList.contains("note-head-btn")) {
      triggerHeroNoteBounce();
      MusioSFX.play("note", target.classList.contains("note-left") ? 0 : 1);
    } else if (target.classList.contains("faq-question")) {
      MusioSFX.play("faq");
    } else if (target.classList.contains("btn-cta") || target.classList.contains("btn-book")) {
      MusioSFX.play("cta");
    } else if (
      target.classList.contains("time-slot-btn") ||
      target.classList.contains("cal-day") ||
      target.classList.contains("filter-chip") ||
      target.classList.contains("shift-card") ||
      target.classList.contains("service-tab-btn") ||
      target.classList.contains("pay-method-btn")
    ) {
      MusioSFX.play("slot");
    } else {
      MusioSFX.play("default");
    }

    // Beri jeda singkat (180ms) pada link pindah halaman agar denting nada kalimba terdengar utuh
    const link = e.target.closest(
      "a.btn, a.nav-auth-btn, .canva-tab a, .note-head-btn, .studio-capsule, .studio-card-img"
    );
    if (!link || !MusioSFX.isEnabled()) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const href = link.getAttribute("href");
    if (!href || href.startsWith("#") || href.startsWith("javascript:") || link.target === "_blank") return;

    e.preventDefault();
    setTimeout(() => {
      window.location.href = link.href;
    }, 180);
  });
}

/* ---------------- TOAST NOTIFICATION ---------------- */
function showToast(message, type = "info") {
  if (type === "success") MusioSFX.play("success");
  else if (type === "error") MusioSFX.play("error");

  let container = document.querySelector(".toast-container");
  if (!container) {
    container = document.createElement("div");
    container.className = "toast-container";
    document.body.appendChild(container);
  }
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(20px)";
    toast.style.transition = "all 0.25s ease";
    setTimeout(() => toast.remove(), 260);
  }, 3400);
}

/* ---------------- PENGATUR TEMA (GRADIEN CERAH / MODE STUDIO GELAP) ---------------- */
function initThemeToggle() {
  const saved = localStorage.getItem(STORAGE_KEYS.THEME);
  if (saved === "dark") {
    document.body.classList.add("dark-studio");
  }
  const btn = document.getElementById("themeToggleBtn");
  if (!btn) return;
  const syncIcon = () => {
    const isDark = document.body.classList.contains("dark-studio");
    btn.innerHTML = isDark ? NAV_ICON_SVG.sun : NAV_ICON_SVG.moon;
    btn.title = isDark ? "Kembali ke Tema Gradien Cerah" : "Aktifkan Mode Studio Gelap";
  };
  syncIcon();
  btn.addEventListener("click", () => {
    document.body.classList.toggle("dark-studio");
    const isDark = document.body.classList.contains("dark-studio");
    localStorage.setItem(STORAGE_KEYS.THEME, isDark ? "dark" : "default");
    syncIcon();
    showToast(isDark ? "Mode Studio Gelap diaktifkan" : "Tema Gradien Cerah diaktifkan");
  });
}

/* ---------------- MOBILE NAVIGATION ---------------- */
function initMobileNav() {
  const toggleBtn = document.getElementById("mobileMenuBtn");
  const tabs = document.getElementById("mainNavTabs");
  const navWrap = tabs ? tabs.closest("nav") : null;
  if (!toggleBtn || !tabs) return;
  toggleBtn.addEventListener("click", () => {
    tabs.classList.toggle("open");
    if (navWrap) navWrap.classList.toggle("open");
    toggleBtn.setAttribute("aria-expanded", tabs.classList.contains("open"));
  });
}

/* ---------------- AUTH STATE IN NAVBAR & HERO ---------------- */
function renderAuthNav() {
  const slot = document.getElementById("authNavSlot");
  const tabs = document.getElementById("mainNavTabs");
  const navWrap = tabs ? tabs.closest("nav") : null;
  const user = getCurrentUser();

  const buildAuthHtml = (prefix) => {
    if (user) {
      const initial = (user.fullName || user.username || "M").charAt(0).toUpperCase();
      return `
        <span class="user-chip" title="Masuk sebagai ${user.email}">
          <span class="user-avatar">${initial}</span>
          <span>${user.username || user.fullName.split(" ")[0]}</span>
        </span>
        <button type="button" class="nav-auth-btn" id="${prefix}LogoutBtn">Keluar</button>
      `;
    }
    return `
      <a href="login.html" class="nav-auth-btn">Masuk</a>
      <a href="register.html" class="nav-auth-btn primary">Daftar</a>
    `;
  };

  const bindLogout = (id) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener("click", () => {
      setCurrentUser(null);
      showToast("Berhasil keluar dari akun Musio Studio.", "info");
      setTimeout(() => window.location.reload(), 500);
    });
  };

  if (slot) {
    slot.innerHTML = buildAuthHtml("nav");
    bindLogout("navLogoutBtn");
  }

  // Baris Masuk/Daftar khusus menu mobile (tampil besar & lega saat ikon ☰ dibuka)
  if (navWrap) {
    let mobileAuth = navWrap.querySelector(".mobile-auth-bar");
    if (!mobileAuth) {
      mobileAuth = document.createElement("div");
      mobileAuth.className = "mobile-auth-bar";
      navWrap.appendChild(mobileAuth);
    }
    mobileAuth.innerHTML = buildAuthHtml("mobileNav");
    bindLogout("mobileNavLogoutBtn");
  }

  // Update Hero Eighth-Note buttons if logged in
  const noteLeft = document.getElementById("heroNoteLeft");
  const noteRight = document.getElementById("heroNoteRight");
  if (noteLeft && noteRight && user) {
    noteLeft.textContent = "Sewa";
    noteLeft.href = "sewa.html";
    noteRight.textContent = "Riwayat";
    noteRight.href = "riwayat.html";
  }
}

/* ---------------- REAL-TIME CLOCK & LIVE OPEN STATUS ---------------- */
function initLiveClock() {
  const clockEl = document.getElementById("liveClockText");
  const dotEl = document.getElementById("liveStatusDot");
  if (!clockEl) return;

  const updateClock = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const ss = String(now.getSeconds()).padStart(2, "0");
    const hour = now.getHours();
    const isOpen = hour >= MUSIO_DATA.operatingHours.open && hour < MUSIO_DATA.operatingHours.close;
    clockEl.textContent = `${isOpen ? "Buka" : "Tutup"} • ${hh}:${mm}:${ss}`;
    if (dotEl) {
      dotEl.classList.toggle("closed", !isOpen);
    }
  };
  updateClock();
  setInterval(updateClock, 1000);
}

/* ---------------- SCROLL REVEAL ANIMATION ---------------- */
function initScrollReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  items.forEach((el) => obs.observe(el));
}

/* ---------------- HOME PAGE: FAQ ACCORDION, CREW & AUDIO PREVIEW ---------------- */
function initHomeInteractiveSections() {
  // 1. Render FAQ Accordion with Spinning CD Icons
  const faqContainer = document.getElementById("faqAccordion");
  if (faqContainer) {
    faqContainer.innerHTML = MUSIO_DATA.faqs
      .map(
        (item, idx) => `
        <div class="faq-item ${idx === 0 ? "open" : ""}">
          <button type="button" class="faq-question" aria-expanded="${idx === 0}">
            <span>${item.q}</span>
            <span class="cd-disc" aria-hidden="true"></span>
          </button>
          <div class="faq-answer">
            <p>${item.a}</p>
          </div>
        </div>
      `
      )
      .join("");

    faqContainer.querySelectorAll(".faq-question").forEach((btn) => {
      btn.addEventListener("click", () => {
        const parent = btn.closest(".faq-item");
        const isOpen = parent.classList.contains("open");
        faqContainer.querySelectorAll(".faq-item").forEach((el) => {
          el.classList.remove("open");
          el.querySelector(".faq-question").setAttribute("aria-expanded", "false");
        });
        if (!isOpen) {
          parent.classList.add("open");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  // 2. Render Meet The Group ("Dibalik Layar")
  const crewGrid = document.getElementById("crewGrid");
  if (crewGrid) {
    crewGrid.innerHTML = MUSIO_DATA.crew
      .map(
        (member) => `
        <article class="crew-card">
          <div class="crew-pass-top">
            <span>NPM: ${member.id}</span>
            <span class="barcode-strip" aria-hidden="true"></span>
          </div>
          <div class="crew-avatar">
            ${
              member.photo
                ? `<img src="${member.photo}" alt="${member.name}" loading="lazy">`
                : member.initials
            }
          </div>
          <div class="crew-info">
            <h4>${member.name}</h4>
            <p>${member.role}</p>
          </div>
        </article>
      `
      )
      .join("");
  }

  // 3. Init Custom Web Audio Studio Preview Player (on Home or Studio Detail)
  initAudioPreviewPlayer();
}

/* ---------------- CUSTOM WEB AUDIO SYNTH PREVIEW PLAYER ---------------- */
function initAudioPreviewPlayer() {
  const playBtn = document.getElementById("audioPlayBtn");
  const volSlider = document.getElementById("audioVolume");
  const statusText = document.getElementById("audioNowPlaying");
  const eqBars = document.getElementById("audioEqBars");
  const trackBtns = document.querySelectorAll(".track-pill");

  if (!playBtn) return;

  const tracks = {
    pop: {
      title: "POP Studio — Bright Synth & Pop Groove (118 BPM)",
      tempoMs: 420,
      chords: [
        [261.63, 329.63, 392.0], // C
        [293.66, 369.99, 440.0], // D
        [220.0, 261.63, 329.63], // Am
        [196.0, 246.94, 293.66]  // G
      ],
      wave: "triangle"
    },
    rnb: {
      title: "RnB Studio — Warm Electric Piano Neo-Soul (84 BPM)",
      tempoMs: 650,
      chords: [
        [220.0, 261.63, 329.63, 392.0], // Am7
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [293.66, 349.23, 440.0, 523.25], // Dm7
        [196.0, 246.94, 329.63, 392.0]   // G6
      ],
      wave: "sine"
    },
    rockhard: {
      title: "RockHard Studio — Punchy Power Chord Riff (132 BPM)",
      tempoMs: 360,
      chords: [
        [164.81, 246.94, 329.63], // E5
        [196.0, 293.66, 392.0],   // G5
        [220.0, 329.63, 440.0],   // A5
        [146.83, 220.0, 293.66]   // D5
      ],
      wave: "sawtooth"
    }
  };

  let activeKey = playBtn.dataset.defaultTrack || "pop";
  let audioCtx = null;
  let gainNode = null;
  let loopId = null;
  let step = 0;
  let isPlaying = false;

  const playChordStep = () => {
    if (!audioCtx || !gainNode) return;
    const t = tracks[activeKey] || tracks.pop;
    const chord = t.chords[step % t.chords.length];
    const now = audioCtx.currentTime;

    chord.forEach((freq) => {
      const osc = audioCtx.createOscillator();
      const noteGain = audioCtx.createGain();
      osc.type = t.wave;
      osc.frequency.setValueAtTime(freq, now);

      const level = t.wave === "sawtooth" ? 0.045 : 0.08;
      noteGain.gain.setValueAtTime(0.001, now);
      noteGain.gain.exponentialRampToValueAtTime(level, now + 0.04);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + (t.tempoMs / 1000) * 0.92);

      osc.connect(noteGain);
      noteGain.connect(gainNode);
      osc.start(now);
      osc.stop(now + t.tempoMs / 1000);
    });
    step += 1;
  };

  const stopPlayback = () => {
    isPlaying = false;
    if (loopId) clearInterval(loopId);
    loopId = null;
    playBtn.textContent = "▶";
    if (eqBars) eqBars.classList.remove("playing");
  };

  const startPlayback = () => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      showToast("Browser tidak mendukung Web Audio API.", "error");
      return;
    }
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
      gainNode = audioCtx.createGain();
      gainNode.gain.value = volSlider ? Number(volSlider.value) : 0.6;
      gainNode.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    stopPlayback();
    isPlaying = true;
    playBtn.textContent = "❚❚";
    if (eqBars) eqBars.classList.add("playing");
    if (statusText) statusText.textContent = tracks[activeKey].title;
    playChordStep();
    loopId = setInterval(playChordStep, tracks[activeKey].tempoMs);
  };

  playBtn.addEventListener("click", () => {
    if (isPlaying) {
      stopPlayback();
    } else {
      startPlayback();
    }
  });

  if (volSlider) {
    volSlider.addEventListener("input", () => {
      if (gainNode) gainNode.gain.value = Number(volSlider.value);
    });
  }

  trackBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      trackBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeKey = btn.dataset.track;
      step = 0;
      if (statusText) statusText.textContent = tracks[activeKey].title;
      if (isPlaying) startPlayback();
    });
  });
}
