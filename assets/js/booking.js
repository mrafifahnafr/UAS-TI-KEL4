/* ==========================================================================
   MUSIO STUDIO — Interactive Booking, Calendar, Slot Picker & Receipt Engine
   Mendukung 3 Layanan:
   1. Sewa per Sif (3 Jam)
   2. Sewa per Jam (Bebas Pilih — Rentang Dari-Sampai & Grid Slot Interaktif)
   3. Recording per Sif (6 Jam) + Add-on Opsional
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  if (!document.getElementById("bookingPageRoot")) return;
  initBookingApp();
});

function initBookingApp() {
  const user = getCurrentUser();
  const root = document.getElementById("bookingPageRoot");
  if (!user && root) {
    const redirectTarget = encodeURIComponent(window.location.pathname.split("/").pop() + window.location.search);
    root.innerHTML = `
      <section class="auth-page-wrap" style="min-height:60vh;">
        <div class="auth-card" style="text-align:center; max-width:520px;">
          <h1 style="font-size:2.1rem;">Login Diperlukan</h1>
          <p class="auth-subtitle" style="margin-bottom:22px;">
            Silakan <strong>Masuk</strong> atau <strong>Daftar akun</strong> terlebih dahulu sebelum melakukan pemesanan studio agar jadwal dan <em>Order Receipt</em> tercatat atas nama akun Anda.
          </p>
          <div style="display:flex; flex-wrap:wrap; gap:12px; justify-content:center;">
            <a href="login.html?redirect=${redirectTarget}" class="btn btn-cta" style="min-width:150px;">Masuk</a>
            <a href="register.html" class="btn btn-outline" style="min-width:150px;">Daftar Akun</a>
          </div>
        </div>
      </section>
    `;
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const initialStudioId = params.get("studio") || "pop";
  const initialService = ["per_sif", "per_jam", "recording"].includes(params.get("service"))
    ? params.get("service")
    : "per_jam";

  const today = new Date();
  const state = {
    studioId: getStudioById(initialStudioId).id,
    serviceType: initialService,
    calYear: today.getFullYear(),
    calMonth: today.getMonth(), // 0-indexed
    selectedDate: getTodayISO(),
    selectedHours: [],       // for per_jam: array of contiguous start hours e.g. [13, 14, 15]
    selectedShiftId: null,   // for per_sif or recording
    selectedAddons: [],      // for recording addons
    promoCode: "",
    discountPercent: 0,
    paymentMethod: "QRIS"
  };

  // DOM Elements
  const studioSelect = document.getElementById("bookingStudioSelect");
  const studioHeading = document.getElementById("bookingStudioHeading");
  const previewImg = document.getElementById("bookingPreviewImg");
  const unitPriceHeadline = document.getElementById("unitPriceHeadline");
  const serviceTabBtns = document.querySelectorAll(".service-tab-btn");
  const calMonthLabel = document.getElementById("calMonthLabel");
  const calDaysGrid = document.getElementById("calDaysGrid");
  const calPrevBtn = document.getElementById("calPrevMonth");
  const calNextBtn = document.getElementById("calNextMonth");
  const selectedDateDisplay = document.getElementById("selectedDateDisplay");
  const timeSelectionMount = document.getElementById("timeSelectionMount");
  const addonsMount = document.getElementById("addonsMount");

  // Customer inputs (auto-fill from logged-in user)
  const custNameInput = document.getElementById("custName");
  const custWhatsappInput = document.getElementById("custWhatsapp");
  const custEmailInput = document.getElementById("custEmail");
  if (user) {
    if (custNameInput) custNameInput.value = user.fullName || "";
    if (custEmailInput) custEmailInput.value = user.email || "";
    if (custWhatsappInput) custWhatsappInput.value = user.whatsapp || "";
  }

  // Summary elements
  const sumStudio = document.getElementById("sumStudio");
  const sumService = document.getElementById("sumService");
  const sumDate = document.getElementById("sumDate");
  const sumTime = document.getElementById("sumTime");
  const sumUnitPrice = document.getElementById("sumUnitPrice");
  const sumDuration = document.getElementById("sumDuration");
  const sumAddonRow = document.getElementById("sumAddonRow");
  const sumAddonPrice = document.getElementById("sumAddonPrice");
  const sumDiscountRow = document.getElementById("sumDiscountRow");
  const sumDiscountVal = document.getElementById("sumDiscountVal");
  const sumTotal = document.getElementById("sumTotal");

  // Populate studio select
  if (studioSelect) {
    studioSelect.innerHTML = MUSIO_DATA.studios
      .map((s) => `<option value="${s.id}">${s.name} (${s.size})</option>`)
      .join("");
    studioSelect.value = state.studioId;
    studioSelect.addEventListener("change", () => {
      state.studioId = studioSelect.value;
      state.selectedHours = [];
      state.selectedShiftId = null;
      renderAll();
    });
  }

  // Service type tabs
  serviceTabBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.service === state.serviceType);
    btn.addEventListener("click", () => {
      state.serviceType = btn.dataset.service;
      state.selectedHours = [];
      state.selectedShiftId = null;
      state.selectedAddons = [];
      serviceTabBtns.forEach((b) => b.classList.toggle("active", b.dataset.service === state.serviceType));
      renderAll();
    });
  });

  // Calendar navigation
  if (calPrevBtn) {
    calPrevBtn.addEventListener("click", () => {
      state.calMonth -= 1;
      if (state.calMonth < 0) {
        state.calMonth = 11;
        state.calYear -= 1;
      }
      renderCalendar();
    });
  }
  if (calNextBtn) {
    calNextBtn.addEventListener("click", () => {
      state.calMonth += 1;
      if (state.calMonth > 11) {
        state.calMonth = 0;
        state.calYear += 1;
      }
      renderCalendar();
    });
  }

  // Promo code logic
  const promoInput = document.getElementById("promoCodeInput");
  const applyPromoBtn = document.getElementById("applyPromoBtn");
  const promoHint = document.getElementById("promoStatusHint");
  if (applyPromoBtn && promoInput) {
    applyPromoBtn.addEventListener("click", () => {
      const code = promoInput.value.trim().toUpperCase();
      if (!code) {
        state.promoCode = "";
        state.discountPercent = 0;
        if (promoHint) promoHint.textContent = "";
        renderSummary();
        return;
      }
      const promo = MUSIO_DATA.promoCodes[code];
      if (!promo) {
        state.promoCode = "";
        state.discountPercent = 0;
        if (promoHint) {
          promoHint.style.color = "#fca5a5";
          promoHint.textContent = "Kode promo tidak valid. Coba: MUSIO10, MAHASISWA, atau NEWBAND.";
        }
        showToast("Kode promo tidak ditemukan.", "error");
      } else {
        state.promoCode = code;
        state.discountPercent = promo.discountPercent;
        if (promoHint) {
          promoHint.style.color = "#86efac";
          promoHint.textContent = `✓ ${promo.label} berhasil diterapkan!`;
        }
        showToast(`${promo.label} aktif!`, "success");
      }
      renderSummary();
    });
  }

  // Payment method buttons
  document.querySelectorAll(".pay-method-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".pay-method-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.paymentMethod = btn.dataset.method;
    });
  });

  // Helpers: get already booked hours for (studioId, date)
  function getBookedHours(studioId, isoDate) {
    const bookings = getBookings();
    const taken = new Set();
    bookings.forEach((b) => {
      if (b.status === "paid" && b.studioId === studioId && b.date === isoDate) {
        (b.hours || []).forEach((h) => taken.add(Number(h)));
      }
    });
    return taken;
  }

  function isPastHour(isoDate, hour) {
    const todayISO = getTodayISO();
    if (isoDate !== todayISO) return false;
    const nowHour = new Date().getHours();
    return hour <= nowHour;
  }

  /* ---------------- RENDER CALENDAR ---------------- */
  function renderCalendar() {
    const months = [
      "Januari", "Februari", "Maret", "April", "Mei", "Juni",
      "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    ];
    calMonthLabel.textContent = `${months[state.calMonth]} ${state.calYear}`;

    const firstDay = new Date(state.calYear, state.calMonth, 1).getDay(); // 0=Min
    const daysInMonth = new Date(state.calYear, state.calMonth + 1, 0).getDate();
    const todayZero = new Date();
    todayZero.setHours(0, 0, 0, 0);
    const todayISO = getTodayISO();

    let html = "";
    for (let i = 0; i < firstDay; i++) {
      html += `<span class="cal-day empty"></span>`;
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${state.calYear}-${String(state.calMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const dateObj = new Date(state.calYear, state.calMonth, day);
      const isPast = dateObj < todayZero;
      const isSelected = iso === state.selectedDate;
      const isToday = iso === todayISO;

      html += `
        <button type="button"
          class="cal-day ${isSelected ? "selected" : ""} ${isToday ? "today" : ""}"
          data-date="${iso}"
          ${isPast ? "disabled" : ""}>
          ${day}
        </button>
      `;
    }
    calDaysGrid.innerHTML = html;

    calDaysGrid.querySelectorAll(".cal-day[data-date]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedDate = btn.dataset.date;
        state.selectedHours = [];
        state.selectedShiftId = null;
        renderCalendar();
        renderTimeSelection();
        renderSummary();
      });
    });

    if (selectedDateDisplay) {
      selectedDateDisplay.textContent = formatTanggalIndo(state.selectedDate);
    }
  }

  /* ---------------- RENDER TIME / SHIFT PICKER ---------------- */
  function renderTimeSelection() {
    const bookedSet = getBookedHours(state.studioId, state.selectedDate);

    if (state.serviceType === "per_jam") {
      const hours = MUSIO_DATA.services.per_jam.hours; // 10..22
      const startHour = state.selectedHours.length ? Math.min(...state.selectedHours) : null;
      const endHour = state.selectedHours.length ? Math.max(...state.selectedHours) + 1 : null;

      // Build quick "Dari Jam - Sampai Jam" range selectors (answers user UX request!)
      const startOptions = hours
        .map((h) => {
          const disabled = bookedSet.has(h) || isPastHour(state.selectedDate, h);
          return `<option value="${h}" ${disabled ? "disabled" : ""} ${startHour === h ? "selected" : ""}>${String(h).padStart(2, "0")}:00 ${disabled ? "(Tidak tersedia)" : ""}</option>`;
        })
        .join("");

      const endOptions = hours
        .map((h) => {
          const endVal = h + 1;
          return `<option value="${endVal}" ${endHour === endVal ? "selected" : ""}>${String(endVal).padStart(2, "0")}:00</option>`;
        })
        .join("");

      const slotsHtml = hours
        .map((h) => {
          const isBooked = bookedSet.has(h);
          const isPast = !isBooked && isPastHour(state.selectedDate, h);
          const isSelected = state.selectedHours.includes(h);
          let cls = "available";
          if (isBooked) cls = "booked";
          else if (isPast) cls = "past";
          else if (isSelected) cls = "selected";

          return `
            <button type="button" class="time-slot-btn ${cls}" data-hour="${h}" ${isBooked || isPast ? "disabled" : ""}>
              ${String(h).padStart(2, "0")}:00
            </button>
          `;
        })
        .join("");

      const rangeSummary = state.selectedHours.length
        ? `Terpilih: <strong>${String(startHour).padStart(2, "0")}:00 – ${String(endHour).padStart(2, "0")}:00 WIB (${state.selectedHours.length} Jam)</strong>`
        : "Klik jam di kotak bawah atau pilih dropdown <strong>Dari Jam – Sampai Jam</strong>.";

      timeSelectionMount.innerHTML = `
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 14px;">
          <div>
            <label style="font-size:0.8rem; color:rgba(255,255,255,0.75); display:block; margin-bottom:5px;">Dari Jam</label>
            <select id="rangeStartSelect" class="canva-select" style="padding:9px 14px; font-size:0.86rem;">
              <option value="">-- Pilih jam mulai --</option>
              ${startOptions}
            </select>
          </div>
          <div>
            <label style="font-size:0.8rem; color:rgba(255,255,255,0.75); display:block; margin-bottom:5px;">Sampai Jam</label>
            <select id="rangeEndSelect" class="canva-select" style="padding:9px 14px; font-size:0.86rem;">
              <option value="">-- Pilih jam selesai --</option>
              ${endOptions}
            </select>
          </div>
        </div>
        <div style="font-size: 0.84rem; color: #f6d386; margin-bottom: 6px;">Pilih Slot Waktu (klik untuk tambah/hapus jam):</div>
        <div class="slot-grid">${slotsHtml}</div>
        <div class="slot-legend">
          <span class="legend-item"><span class="dot dot-green"></span> Tersedia</span>
          <span class="legend-item"><span class="dot dot-purple"></span> Dipilih</span>
          <span class="legend-item"><span class="dot dot-red"></span> Terisi</span>
          <span class="legend-item"><span class="dot dot-gray"></span> Lewat / Tutup</span>
        </div>
        <p style="margin-top: 12px; font-size: 0.86rem; color: rgba(255,255,255,0.85);">${rangeSummary}</p>
      `;

      // Bind Slot Buttons (smart contiguous / toggle selection)
      timeSelectionMount.querySelectorAll(".time-slot-btn[data-hour]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const h = Number(btn.dataset.hour);
          if (state.selectedHours.includes(h)) {
            state.selectedHours = state.selectedHours.filter((x) => x !== h);
          } else {
            // If user already picked a start hour and clicks a later hour, auto-fill contiguous range if all free
            if (state.selectedHours.length === 1 && h > state.selectedHours[0]) {
              const range = [];
              let blocked = false;
              for (let cur = state.selectedHours[0]; cur <= h; cur++) {
                if (bookedSet.has(cur) || isPastHour(state.selectedDate, cur)) {
                  blocked = true;
                  break;
                }
                range.push(cur);
              }
              if (!blocked) {
                state.selectedHours = range;
              } else {
                showToast("Ada jam yang sudah terisi di antara rentang pilihanmu.", "error");
                return;
              }
            } else {
              state.selectedHours = [...state.selectedHours, h].sort((a, b) => a - b);
            }
          }
          renderTimeSelection();
          renderSummary();
        });
      });

      // Bind Range Dropdowns ("Dari Jam - Sampai Jam")
      const startSel = document.getElementById("rangeStartSelect");
      const endSel = document.getElementById("rangeEndSelect");
      const applyDropdownRange = () => {
        const s = Number(startSel.value);
        const e = Number(endSel.value);
        if (!s) return;
        const finalEnd = e && e > s ? e : s + 1;
        const range = [];
        for (let cur = s; cur < finalEnd; cur++) {
          if (bookedSet.has(cur) || isPastHour(state.selectedDate, cur)) {
            showToast(`Jam ${String(cur).padStart(2, "0")}:00 tidak tersedia di rentang tersebut.`, "error");
            return;
          }
          range.push(cur);
        }
        state.selectedHours = range;
        renderTimeSelection();
        renderSummary();
      };
      if (startSel) startSel.addEventListener("change", applyDropdownRange);
      if (endSel) endSel.addEventListener("change", applyDropdownRange);
    } else {
      // Shift Mode: per_sif (3 Jam) OR recording (6 Jam)
      const serviceDef = MUSIO_DATA.services[state.serviceType];
      const shiftsHtml = serviceDef.shifts
        .map((sh) => {
          const conflict = sh.hours.some((h) => bookedSet.has(h) || isPastHour(state.selectedDate, h));
          const isSelected = state.selectedShiftId === sh.id;
          return `
            <button type="button" class="shift-card ${isSelected ? "selected" : ""}" data-shift="${sh.id}" ${conflict ? "disabled" : ""}>
              <strong>${sh.label}</strong>
              <span>${String(sh.start).padStart(2, "0")}:00 – ${String(sh.end).padStart(2, "0")}:00 WIB (${sh.hours.length} Jam)</span>
              <div style="margin-top:6px; font-size:0.75rem; font-weight:700; color:${conflict ? "#fca5a5" : "#86efac"};">
                ${conflict ? "Tidak Tersedia / Terisi" : "✓ Tersedia"}
              </div>
            </button>
          `;
        })
        .join("");

      timeSelectionMount.innerHTML = `
        <div style="font-size: 0.86rem; color: #f6d386; margin-bottom: 6px;">
          Pilih Paket ${serviceDef.name}:
        </div>
        <div class="shift-grid">${shiftsHtml}</div>
      `;

      timeSelectionMount.querySelectorAll(".shift-card[data-shift]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.selectedShiftId = btn.dataset.shift;
          renderTimeSelection();
          renderSummary();
        });
      });
    }

    // Recording Add-ons
    if (addonsMount) {
      if (state.serviceType === "recording") {
        addonsMount.innerHTML = `
          <div style="margin-top:16px; padding-top:14px; border-top:1px solid rgba(255,255,255,0.14);">
            <div style="font-size:0.86rem; font-weight:700; color:#f6d386; margin-bottom:10px;">Layanan Tambahan Recording (Opsional):</div>
            ${MUSIO_DATA.services.recording.addons
              .map(
                (ad) => `
                <label class="checkbox-label" style="display:flex; justify-content:space-between; padding:10px 12px; border-radius:12px; background:rgba(255,255,255,0.05); margin-bottom:8px; font-size:0.86rem;">
                  <span>
                    <input type="checkbox" class="addon-check" value="${ad.id}" ${state.selectedAddons.includes(ad.id) ? "checked" : ""}>
                    ${ad.name}
                  </span>
                  <strong style="color:#f6c963;">+ ${formatRupiah(ad.price)}</strong>
                </label>
              `
              )
              .join("")}
          </div>
        `;
        addonsMount.querySelectorAll(".addon-check").forEach((chk) => {
          chk.addEventListener("change", () => {
            if (chk.checked) {
              if (!state.selectedAddons.includes(chk.value)) state.selectedAddons.push(chk.value);
            } else {
              state.selectedAddons = state.selectedAddons.filter((x) => x !== chk.value);
            }
            renderSummary();
          });
        });
      } else {
        addonsMount.innerHTML = "";
      }
    }
  }

  /* ---------------- CALCULATE PRICING & SUMMARY ---------------- */
  function computeOrder() {
    const studio = getStudioById(state.studioId);
    const serviceDef = MUSIO_DATA.services[state.serviceType];
    let unitPrice = 0;
    let durationLabel = "0 jam";
    let timeLabel = "Belum dipilih";
    let hours = [];
    let baseSubtotal = 0;

    if (state.serviceType === "per_jam") {
      unitPrice = studio.prices.per_jam;
      hours = [...state.selectedHours].sort((a, b) => a - b);
      durationLabel = `${hours.length} jam`;
      baseSubtotal = unitPrice * hours.length;
      if (hours.length) {
        const minH = hours[0];
        const maxH = hours[hours.length - 1] + 1;
        // Check if contiguous
        const isContiguous = hours.every((h, idx) => idx === 0 || h === hours[idx - 1] + 1);
        timeLabel = isContiguous
          ? `${String(minH).padStart(2, "0")}:00 - ${String(maxH).padStart(2, "0")}:00 WIB (${hours.length} Jam)`
          : hours.map((h) => `${String(h).padStart(2, "0")}:00`).join(", ") + ` (${hours.length} Jam)`;
      }
    } else {
      unitPrice = state.serviceType === "per_sif" ? studio.prices.per_sif : studio.prices.recording;
      const shift = serviceDef.shifts.find((s) => s.id === state.selectedShiftId);
      if (shift) {
        hours = [...shift.hours];
        durationLabel = `1 Sif (${shift.hours.length} jam)`;
        timeLabel = `${shift.label} • ${String(shift.start).padStart(2, "0")}:00 - ${String(shift.end).padStart(2, "0")}:00 WIB`;
        baseSubtotal = unitPrice;
      } else {
        durationLabel = `0 Sif`;
        baseSubtotal = 0;
      }
    }

    let addonTotal = 0;
    if (state.serviceType === "recording") {
      MUSIO_DATA.services.recording.addons.forEach((ad) => {
        if (state.selectedAddons.includes(ad.id)) addonTotal += ad.price;
      });
    }

    const subtotal = baseSubtotal + addonTotal;
    const discount = Math.round((subtotal * state.discountPercent) / 100);
    const total = Math.max(0, subtotal - discount);

    return {
      studio,
      serviceDef,
      unitPrice,
      durationLabel,
      timeLabel,
      hours,
      addonTotal,
      subtotal,
      discount,
      total
    };
  }

  function renderSummary() {
    const order = computeOrder();

    if (studioHeading) studioHeading.textContent = order.studio.name;
    if (previewImg) {
      previewImg.src = order.studio.image;
      previewImg.alt = order.studio.name;
    }
    if (unitPriceHeadline) {
      const unitSuffix = state.serviceType === "per_jam" ? "/jam" : "/sif";
      unitPriceHeadline.innerHTML = `${formatRupiah(order.unitPrice)} <span style="font-size:0.9rem; font-weight:500; color:#94a3b8;">${unitSuffix}</span>`;
    }

    if (sumStudio) sumStudio.textContent = order.studio.name;
    if (sumService) sumService.textContent = order.serviceDef.name;
    if (sumDate) sumDate.textContent = formatTanggalIndo(state.selectedDate);
    if (sumTime) sumTime.textContent = order.timeLabel;
    if (sumUnitPrice) sumUnitPrice.textContent = formatRupiah(order.unitPrice);
    if (sumDuration) sumDuration.textContent = order.durationLabel;

    if (sumAddonRow && sumAddonPrice) {
      sumAddonRow.style.display = order.addonTotal > 0 ? "flex" : "none";
      sumAddonPrice.textContent = formatRupiah(order.addonTotal);
    }
    if (sumDiscountRow && sumDiscountVal) {
      sumDiscountRow.style.display = order.discount > 0 ? "flex" : "none";
      sumDiscountVal.textContent = `- ${formatRupiah(order.discount)} (${state.promoCode})`;
    }
    if (sumTotal) sumTotal.textContent = formatRupiah(order.total);
  }

  function renderAll() {
    renderCalendar();
    renderTimeSelection();
    renderSummary();
  }

  /* ---------------- SUBMIT BOOKING & SHOW ORDER RECEIPT ---------------- */
  const bookingForm = document.getElementById("bookingConfirmForm");
  if (bookingForm) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const order = computeOrder();

      const name = custNameInput.value.trim();
      const whatsapp = custWhatsappInput.value.trim();
      const email = custEmailInput.value.trim();

      const setErr = (id, msg) => {
        const el = document.getElementById(id);
        if (el) {
          el.textContent = msg;
          el.classList.toggle("show", Boolean(msg));
        }
      };

      setErr("custNameError", "");
      setErr("custWhatsappError", "");
      setErr("custEmailError", "");

      let valid = true;
      if (!order.hours.length) {
        showToast("Silakan pilih jam atau paket sif terlebih dahulu!", "error");
        valid = false;
      }
      if (name.length < 3) {
        setErr("custNameError", "Nama penyewa minimal 3 karakter.");
        valid = false;
      }
      if (!/^(\+62|62|0)8[0-9]{7,12}$/.test(whatsapp.replace(/[\s-]/g, ""))) {
        setErr("custWhatsappError", "Format No. WhatsApp tidak valid (contoh: 081234567890).");
        valid = false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setErr("custEmailError", "Format email tidak valid.");
        valid = false;
      }
      if (!valid) return;

      // Double-booking safety check
      const bookedSet = getBookedHours(state.studioId, state.selectedDate);
      if (order.hours.some((h) => bookedSet.has(h))) {
        showToast("Maaf, salah satu slot jam baru saja terisi. Silakan pilih ulang.", "error");
        renderTimeSelection();
        return;
      }

      const code = `MS-${state.selectedDate.replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`;
      const newBooking = {
        code,
        userId: user.id,
        studioId: order.studio.id,
        studioName: order.studio.name,
        serviceType: state.serviceType,
        serviceName: order.serviceDef.name,
        date: state.selectedDate,
        hours: order.hours,
        timeLabel: order.timeLabel,
        customerName: name,
        whatsapp,
        email,
        paymentMethod: state.paymentMethod,
        promoCode: state.promoCode,
        discount: order.discount,
        addonTotal: order.addonTotal,
        subtotal: order.subtotal,
        total: order.total,
        status: "paid",
        createdAt: new Date().toISOString()
      };

      const bookings = getBookings();
      bookings.unshift(newBooking);
      saveBookings(bookings);

      // Clear selection & refresh slots so newly booked hours immediately turn red ("Terisi")
      state.selectedHours = [];
      state.selectedShiftId = null;
      renderTimeSelection();
      renderSummary();

      showToast("Booking berhasil & tercatat! Order Receipt siap.", "success");
      openReceiptModal(newBooking);
    });
  }

  renderAll();
}

/* ---------------- SHARED ORDER RECEIPT MODAL ---------------- */
function openReceiptModal(booking) {
  const modal = document.getElementById("receiptModal");
  const body = document.getElementById("receiptModalBody");
  if (!modal || !body) return;

  body.innerHTML = `
    <div id="receiptPrintable" class="receipt-paper">
      <div class="receipt-header">
        <h2>MUSIO STUDIO — ORDER RECEIPT</h2>
        <div style="font-size:0.84rem; color:#6b5b73;">Kode Booking: <strong>${booking.code}</strong></div>
        <span class="receipt-status">${booking.status === "paid" ? "✓ BOOKING BERHASIL & LUNAS" : "DIBATALKAN"}</span>
      </div>
      <div class="receipt-row"><span>Nama</span><strong>${booking.customerName}</strong></div>
      <div class="receipt-row"><span>No. WhatsApp</span><strong>${booking.whatsapp}</strong></div>
      <div class="receipt-row"><span>Email</span><strong>${booking.email}</strong></div>
      <div class="receipt-row"><span>Studio</span><strong>${booking.studioName}</strong></div>
      <div class="receipt-row"><span>Jenis Layanan</span><strong>${booking.serviceName}</strong></div>
      <div class="receipt-row"><span>Hari / Tanggal</span><strong>${formatTanggalIndo(booking.date)}</strong></div>
      <div class="receipt-row"><span>Waktu</span><strong>${booking.timeLabel}</strong></div>
      <div class="receipt-row"><span>Metode Pembayaran</span><strong>${booking.paymentMethod}</strong></div>
      ${booking.discount > 0 ? `<div class="receipt-row"><span>Diskon (${booking.promoCode})</span><strong>- ${formatRupiah(booking.discount)}</strong></div>` : ""}
      <div class="receipt-total-box">
        <span>Total Pembayaran</span>
        <span>${formatRupiah(booking.total)}</span>
      </div>
      <p style="margin-top:14px; font-size:0.78rem; color:#64748b; text-align:center;">
        Tunjukkan Order Receipt ini kepada kru Musio Studio 15 menit sebelum sesi dimulai.
      </p>
    </div>
    <div class="receipt-actions">
      <button type="button" class="btn btn-cta btn-sm" id="printReceiptBtn">Cetak / Simpan PDF</button>
      <button type="button" class="btn btn-book btn-sm" id="sendWaReceiptBtn">Kirim ke WhatsApp</button>
      <a href="riwayat.html" class="btn btn-outline btn-sm">Lihat Riwayat</a>
    </div>
  `;

  modal.classList.add("open");

  const closeBtn = document.getElementById("closeReceiptModal");
  if (closeBtn) closeBtn.onclick = () => modal.classList.remove("open");
  modal.onclick = (e) => {
    if (e.target === modal) modal.classList.remove("open");
  };

  document.getElementById("printReceiptBtn").onclick = () => window.print();
  document.getElementById("sendWaReceiptBtn").onclick = () => {
    const text = [
      `Halo Admin Musio Studio, saya ingin konfirmasi booking:`,
      ``,
      `*ORDER RECEIPT — MUSIO STUDIO*`,
      `Kode Booking: ${booking.code}`,
      `Nama: ${booking.customerName}`,
      `No. WhatsApp: ${booking.whatsapp}`,
      `Email: ${booking.email}`,
      `Studio: ${booking.studioName} (${booking.serviceName})`,
      `Hari/Tanggal: ${formatTanggalIndo(booking.date)}`,
      `Waktu: ${booking.timeLabel}`,
      `Total: ${formatRupiah(booking.total)} (${booking.paymentMethod})`
    ].join("\n");
    const waUrl = `https://wa.me/${MUSIO_DATA.adminWhatsApp}?text=${encodeURIComponent(text)}`;
    window.open(waUrl, "_blank", "noopener");
    showToast("Membuka WhatsApp dengan detail Order Receipt...", "success");
  };
}
