/* ==========================================================================
   MUSIO STUDIO — Testimoni & Review Module (testimoni.js)
   Rating bintang 1-5 interaktif, simpan review di localStorage, grafik bar
   distribusi rating, filter per studio, dan hapus ulasan sendiri.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  if (!document.getElementById("reviewForm")) return;
  initTestimoniPage();
});

function initTestimoniPage() {
  const form = document.getElementById("reviewForm");
  const authorInput = document.getElementById("reviewAuthor");
  const studioSelect = document.getElementById("reviewStudio");
  const commentInput = document.getElementById("reviewComment");
  const starBtns = document.querySelectorAll(".star-btn");
  const ratingText = document.getElementById("ratingLabelText");
  const filterBtns = document.querySelectorAll(".review-filter-chip");
  const listMount = document.getElementById("reviewsListMount");
  const avgScoreEl = document.getElementById("avgRatingScore");
  const avgCountEl = document.getElementById("avgRatingCount");
  const barsMount = document.getElementById("ratingBarsMount");

  let selectedRating = 5;
  let activeFilter = "all";

  // Jika belum login, ganti form kirim ulasan dengan ajakan login (daftar testimoni & grafik tetap tampil)
  const user = getCurrentUser();
  if (!user) {
    form.innerHTML = `
      <div style="text-align:center; padding:10px 6px;">
        <h2 style="font-family:var(--font-display); font-size:1.8rem; margin-bottom:8px; color:#ffffff;">Masuk untuk Menulis Ulasan</h2>
        <p style="color:var(--text-muted); margin-bottom:20px; font-size:0.94rem;">
          Silakan masuk atau daftar akun Musio Studio terlebih dahulu untuk memberikan rating bintang dan ulasan.
        </p>
        <div style="display:flex; flex-wrap:wrap; gap:12px; justify-content:center;">
          <a href="login.html?redirect=testimoni.html" class="btn btn-cta" style="min-width:150px;">Masuk</a>
          <a href="register.html" class="btn btn-outline" style="min-width:150px;">Daftar Akun</a>
        </div>
      </div>
    `;
  } else if (authorInput) {
    authorInput.value = user.fullName || user.username;
  }

  // Populate studio select
  if (studioSelect) {
    studioSelect.innerHTML = MUSIO_DATA.studios
      .map((s) => `<option value="${s.id}">${s.name}</option>`)
      .join("");
  }

  const labels = ["", "Kurang memuaskan", "Cukup baik", "Bagus", "Sangat bagus", "Luar biasa!"];

  const syncStars = (val) => {
    starBtns.forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.value) <= val);
    });
    if (ratingText) ratingText.textContent = `${val}/5 — ${labels[val]}`;
  };

  starBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedRating = Number(btn.dataset.value);
      syncStars(selectedRating);
    });
  });
  syncStars(selectedRating);

  const renderReviewsAndStats = () => {
    const allReviews = getReviews();
    const filtered = activeFilter === "all" ? allReviews : allReviews.filter((r) => r.studioId === activeFilter);

    // Compute Rating Distribution Chart
    const total = allReviews.length;
    const avg = total ? (allReviews.reduce((s, r) => s + Number(r.rating), 0) / total).toFixed(1) : "0.0";
    if (avgScoreEl) avgScoreEl.textContent = avg;
    if (avgCountEl) avgCountEl.textContent = `Berdasarkan ${total} ulasan penyewa`;

    if (barsMount) {
      let barsHtml = "";
      for (let star = 5; star >= 1; star--) {
        const count = allReviews.filter((r) => Number(r.rating) === star).length;
        const pct = total ? Math.round((count / total) * 100) : 0;
        barsHtml += `
          <div class="bar-row">
            <span>${star} ★</span>
            <div class="bar-track"><div class="bar-fill" style="width:${pct}%;"></div></div>
            <span>${count}</span>
          </div>
        `;
      }
      barsMount.innerHTML = barsHtml;
    }

    if (!filtered.length) {
      listMount.innerHTML = `<p style="text-align:center; color:var(--text-muted); padding:24px;">Belum ada ulasan untuk kategori studio ini.</p>`;
      return;
    }

    listMount.innerHTML = filtered
      .map((r) => {
        const st = getStudioById(r.studioId);
        const canDelete = Boolean(
          user && (r.userId === user.id || (!r.userId && r.id.startsWith("rev-user-")))
        );
        return `
          <article class="review-card-inline">
            <div class="review-user-meta">
              <div class="review-avatar">${r.author.charAt(0).toUpperCase()}</div>
              <div>
                <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
                  <strong>${r.author}</strong>
                  <span class="service-badge" style="font-size:0.7rem; padding:2px 9px;">${st.name}</span>
                  <span style="font-size:0.76rem; color:var(--text-muted);">${formatTanggalIndo(r.date)}</span>
                </div>
                <p style="margin-top:6px; font-size:0.94rem; color:rgba(255,255,255,0.92);">${r.comment}</p>
              </div>
            </div>
            <div style="display:flex; flex-direction:column; align-items:flex-end; gap:8px;">
              <div class="review-stars">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</div>
              ${
                canDelete
                  ? `<button type="button" class="nav-auth-btn delete-review-btn" data-id="${r.id}" style="font-size:0.72rem; padding:4px 10px;">Hapus</button>`
                  : ""
              }
            </div>
          </article>
        `;
      })
      .join("");

    listMount.querySelectorAll(".delete-review-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const updated = getReviews().filter((r) => r.id !== btn.dataset.id);
        saveReviews(updated);
        showToast("Ulasan berhasil dihapus.", "info");
        renderReviewsAndStats();
      });
    });
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.studio;
      renderReviewsAndStats();
    });
  });

  if (user) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const author = authorInput.value.trim();
      const studioId = studioSelect.value;
      const comment = commentInput.value.trim();

      if (author.length < 2) {
        showToast("Masukkan nama Anda minimal 2 karakter.", "error");
        return;
      }
      if (comment.length < 10) {
        showToast("Tuliskan ulasan minimal 10 karakter.", "error");
        return;
      }

      const reviews = getReviews();
      reviews.unshift({
        id: "rev-user-" + Date.now(),
        userId: user.id,
        studioId,
        author,
        rating: selectedRating,
        comment,
        date: getTodayISO()
      });
      saveReviews(reviews);

      commentInput.value = "";
      selectedRating = 5;
      syncStars(5);
      showToast("Terima kasih! Ulasan Anda berhasil ditambahkan.", "success");
      renderReviewsAndStats();
    });
  }

  renderReviewsAndStats();
}
