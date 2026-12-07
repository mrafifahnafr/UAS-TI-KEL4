/* ==========================================================================
   MUSIO STUDIO — Riwayat Booking & Order Receipt Management (riwayat.js)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  if (!document.getElementById("historyListMount")) return;
  initRiwayatPage();
});

function initRiwayatPage() {
  const listMount = document.getElementById("historyListMount");
  const statTotalBookings = document.getElementById("statTotalBookings");
  const statTotalHours = document.getElementById("statTotalHours");
  const statTotalSpent = document.getElementById("statTotalSpent");
  const filterBtns = document.querySelectorAll(".history-filter-chip");
  let activeFilter = "all";

  const renderHistory = () => {
    const all = getBookings();
    const paid = all.filter((b) => b.status === "paid");

    if (statTotalBookings) statTotalBookings.textContent = paid.length;
    if (statTotalHours) {
      const hours = paid.reduce((sum, b) => sum + (b.hours ? b.hours.length : 0), 0);
      statTotalHours.textContent = `${hours} Jam`;
    }
    if (statTotalSpent) {
      const spent = paid.reduce((sum, b) => sum + Number(b.total || 0), 0);
      statTotalSpent.textContent = formatRupiah(spent);
    }

    const filtered = activeFilter === "all" ? all : all.filter((b) => b.status === activeFilter);

    if (!filtered.length) {
      listMount.innerHTML = `
        <div style="text-align:center; padding:42px 20px; background:var(--card-bg); border-radius:20px; border:1px solid var(--border-subtle);">
          <h3>Belum ada riwayat booking</h3>
          <p style="color:var(--text-muted); margin:8px 0 18px;">Mulai pesan studio favoritmu sekarang untuk mendapatkan Order Receipt resmi.</p>
          <a href="sewa.html" class="btn btn-cta">Pilih Studio Sekarang</a>
        </div>
      `;
      return;
    }

    listMount.innerHTML = filtered
      .map(
        (b) => `
        <article class="history-item">
          <div>
            <div style="display:flex; flex-wrap:wrap; align-items:center; gap:10px; margin-bottom:6px;">
              <strong style="font-size:1.15rem;">${b.studioName}</strong>
              <span class="service-badge">${b.serviceName}</span>
              <span class="status-pill ${b.status}">${b.status === "paid" ? "Lunas & Tercatat" : "Dibatalkan"}</span>
            </div>
            <div style="font-size:0.88rem; color:var(--text-muted); display:flex; flex-wrap:wrap; gap:14px;">
              <span>Kode: <strong style="color:#fff;">${b.code}</strong></span>
              <span>Tanggal: <strong style="color:#fff;">${formatTanggalIndo(b.date)}</strong></span>
              <span>Waktu: <strong style="color:#fff;">${b.timeLabel}</strong></span>
            </div>
            <div style="font-size:0.84rem; color:var(--text-muted); margin-top:4px;">
              Penyewa: ${b.customerName} (${b.whatsapp}) • Pembayaran: ${b.paymentMethod}
            </div>
          </div>
          <div style="display:flex; flex-direction:column; align-items:flex-end; gap:10px;">
            <strong style="font-size:1.2rem; color:#f6c963;">${formatRupiah(b.total)}</strong>
            <div style="display:flex; gap:8px;">
              <button type="button" class="btn btn-cta btn-sm view-receipt-btn" data-code="${b.code}">Order Receipt</button>
              ${
                b.status === "paid"
                  ? `<button type="button" class="btn btn-outline btn-sm cancel-booking-btn" data-code="${b.code}">Batalkan</button>`
                  : ""
              }
            </div>
          </div>
        </article>
      `
      )
      .join("");

    listMount.querySelectorAll(".view-receipt-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = getBookings().find((b) => b.code === btn.dataset.code);
        if (found) openReceiptModal(found);
      });
    });

    listMount.querySelectorAll(".cancel-booking-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const list = getBookings();
        const target = list.find((b) => b.code === btn.dataset.code);
        if (!target) return;
        target.status = "cancelled";
        saveBookings(list);
        showToast(`Booking ${target.code} dibatalkan. Slot waktu kini tersedia kembali.`, "info");
        renderHistory();
      });
    });
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.status;
      renderHistory();
    });
  });

  renderHistory();
}
