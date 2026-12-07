/* ==========================================================================
   MUSIO STUDIO — Studio Catalog & Detail Module (catalog.js)
   Menangani Filter, Search, Sort di sewa.html serta galeri Lightbox,
   fasilitas, dan ulasan dinamis di studio-detail.html.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initCatalogPage();
  initStudioDetailPage();
});

/* ---------------- SEWA.HTML (OUR STUDIO CATALOG) ---------------- */
function initCatalogPage() {
  const grid = document.getElementById("studioCatalogGrid");
  if (!grid) return;

  const searchInput = document.getElementById("studioSearchInput");
  const sortSelect = document.getElementById("studioSortSelect");
  const filterBtns = document.querySelectorAll(".filter-chip");
  let activeCategory = "all";

  const renderStudios = () => {
    const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
    const sortBy = sortSelect ? sortSelect.value : "featured";

    let list = MUSIO_DATA.studios.map((st) => ({
      ...st,
      liveRating: Number(getStudioAverageRating(st.id))
    }));

    if (activeCategory !== "all") {
      list = list.filter((s) => s.category === activeCategory);
    }

    if (query) {
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(query) ||
          s.tagline.toLowerCase().includes(query) ||
          s.facilities.some((f) => f.toLowerCase().includes(query))
      );
    }

    if (sortBy === "price-asc") {
      list.sort((a, b) => a.prices.per_jam - b.prices.per_jam);
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => b.prices.per_jam - a.prices.per_jam);
    } else if (sortBy === "rating-desc") {
      list.sort((a, b) => b.liveRating - a.liveRating);
    }

    if (!list.length) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align:center; padding: 48px 20px; background: var(--card-bg); border-radius: 22px;">
          <h3>Studio tidak ditemukan</h3>
          <p style="color: var(--text-muted); margin-top: 6px;">Coba kata kunci lain seperti "drum", "piano", atau reset filter kategori.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = list
      .map(
        (st) => `
        <article class="studio-card">
          <a href="studio-detail.html?studio=${st.id}" class="studio-card-img">
            <img src="${st.image}" alt="${st.name}" loading="lazy">
            <span class="studio-size-badge">${st.size} • ${st.capacity}</span>
          </a>
          <div class="studio-card-header">
            <h3>${st.name}</h3>
            <span class="rating-badge"><span class="star">★</span> ${st.liveRating.toFixed(1)}/5</span>
          </div>
          <p style="font-size: 0.88rem; color: var(--text-muted);">${st.tagline}</p>
          <div class="price-lines">
            <div class="price-line">
              <span>Sewa per Jam</span>
              <strong>${formatShortK(st.prices.per_jam)}</strong>
            </div>
            <div class="price-line">
              <span>Sewa per Sif (3 Jam)</span>
              <strong>${formatShortK(st.prices.per_sif)}</strong>
            </div>
            <div class="price-line">
              <span>Recording per Sif (6 Jam)</span>
              <strong>${formatShortK(st.prices.recording)}</strong>
            </div>
          </div>
          <div class="studio-card-actions">
            <a href="studio-detail.html?studio=${st.id}" class="btn btn-outline btn-sm">Lihat Detail</a>
            <a href="booking.html?studio=${st.id}" class="btn btn-cta btn-sm">Book Now</a>
          </div>
        </article>
      `
      )
      .join("");
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.dataset.category;
      renderStudios();
    });
  });

  if (searchInput) searchInput.addEventListener("input", renderStudios);
  if (sortSelect) sortSelect.addEventListener("change", renderStudios);

  renderStudios();
}

/* ---------------- STUDIO-DETAIL.HTML ---------------- */
function initStudioDetailPage() {
  const detailRoot = document.getElementById("studioDetailRoot");
  if (!detailRoot) return;

  const params = new URLSearchParams(window.location.search);
  const studioId = params.get("studio") || "pop";
  const studio = getStudioById(studioId);
  const avgRating = getStudioAverageRating(studio.id);
  const studioReviews = getReviews().filter((r) => r.studioId === studio.id);

  document.title = `${studio.name} — Musio Studio`;

  // Render Galeri Kolase Studio (1 foto utama kiri + 3 foto sudut kanan)
  const galleryEl = document.getElementById("detailGallery");
  if (galleryEl) {
    const [img0, img1, img2, img3] = studio.gallery;
    galleryEl.innerHTML = `
      <div class="gallery-main" data-lightbox="${img0}">
        <img src="${img0}" alt="${studio.name} tampilan utama">
      </div>
      <div class="gallery-side">
        <div class="gallery-item" data-lightbox="${img1}">
          <img src="${img1}" alt="${studio.name} sudut ruang 1">
        </div>
        <div class="gallery-item" data-lightbox="${img2}">
          <img src="${img2}" alt="${studio.name} sudut ruang 2">
        </div>
        <div class="gallery-item" data-lightbox="${img3}">
          <img src="${img3}" alt="${studio.name} sudut ruang 3">
        </div>
      </div>
    `;
  }

  // Populate Meta
  const titleEl = document.getElementById("detailStudioName");
  const sizeEl = document.getElementById("detailStudioSize");
  const ratingEl = document.getElementById("detailStudioRating");
  const descEl = document.getElementById("detailStudioDesc");
  if (titleEl) titleEl.textContent = studio.name;
  if (sizeEl) sizeEl.textContent = `${studio.size} • ${studio.capacity}`;
  if (ratingEl) ratingEl.innerHTML = `<span class="star">★</span> ${avgRating}/5 (${studioReviews.length} ulasan)`;
  if (descEl) descEl.textContent = studio.description;

  // Populate Pricing Pills
  const priceBox = document.getElementById("detailPrices");
  if (priceBox) {
    priceBox.innerHTML = `
      <div class="service-pill-card">
        <span class="service-badge">Hemat & Populer</span>
        <h3>Sewa per Sif (3 Jam)</h3>
        <p>3 jam penuh dalam 1 sif latihan band/vokal.</p>
        <div class="service-price-row">
          <span class="service-price">${formatRupiah(studio.prices.per_sif)}</span>
          <a href="booking.html?studio=${studio.id}&service=per_sif" class="btn btn-cta btn-sm">Pilih</a>
        </div>
      </div>
      <div class="service-pill-card">
        <span class="service-badge">Bebas Pilih Jam</span>
        <h3>Sewa per Jam</h3>
        <p>Atur sendiri jam mulai hingga jam selesai.</p>
        <div class="service-price-row">
          <span class="service-price">${formatRupiah(studio.prices.per_jam)}/jam</span>
          <a href="booking.html?studio=${studio.id}&service=per_jam" class="btn btn-cta btn-sm">Pilih</a>
        </div>
      </div>
      <div class="service-pill-card">
        <span class="service-badge">+ Sound Engineer</span>
        <h3>Recording per Sif (6 Jam)</h3>
        <p>Tracking rekaman profesional 6 jam + rough mix.</p>
        <div class="service-price-row">
          <span class="service-price">${formatRupiah(studio.prices.recording)}</span>
          <a href="booking.html?studio=${studio.id}&service=recording" class="btn btn-cta btn-sm">Pilih</a>
        </div>
      </div>
    `;
  }

  // Populate Facilities
  const facEl = document.getElementById("detailFacilities");
  if (facEl) {
    facEl.innerHTML = studio.facilities.map((f) => `<span class="facility-chip">${f}</span>`).join("");
  }

  // Configure Audio Preview default track
  const playBtn = document.getElementById("audioPlayBtn");
  const nowPlaying = document.getElementById("audioNowPlaying");
  if (playBtn) {
    playBtn.dataset.defaultTrack = studio.id;
    if (nowPlaying) nowPlaying.textContent = `Preview Karakter Akustik ${studio.name}`;
  }

  // Populate Reviews
  const revList = document.getElementById("detailReviewsList");
  if (revList) {
    if (!studioReviews.length) {
      revList.innerHTML = `<p style="color: var(--text-muted);">Belum ada ulasan untuk ${studio.name}. Jadilah yang pertama di halaman Testimoni!</p>`;
    } else {
      revList.innerHTML = studioReviews
        .slice(0, 4)
        .map(
          (r) => `
          <div class="review-card-inline">
            <div class="review-user-meta">
              <div class="review-avatar">${r.author.charAt(0).toUpperCase()}</div>
              <div>
                <strong>${r.author}</strong>
                <div style="font-size: 0.78rem; color: var(--text-muted); margin-bottom: 4px;">${formatTanggalIndo(r.date)}</div>
                <p style="font-size: 0.92rem; color: rgba(255,255,255,0.9);">${r.comment}</p>
              </div>
            </div>
            <div class="review-stars" aria-label="${r.rating} dari 5 bintang">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</div>
          </div>
        `
        )
        .join("");
    }
  }

  // Book Now CTA Link
  const bookBtn = document.getElementById("detailBookNowBtn");
  if (bookBtn) {
    bookBtn.href = `booking.html?studio=${studio.id}`;
  }

  // Lightbox Modal for Gallery Photos
  const lightbox = document.getElementById("lightboxModal");
  const lightboxImg = document.getElementById("lightboxImg");
  const closeLb = document.getElementById("closeLightbox");
  if (lightbox && lightboxImg) {
    document.querySelectorAll("[data-lightbox]").forEach((el) => {
      el.addEventListener("click", () => {
        lightboxImg.src = el.dataset.lightbox;
        lightbox.classList.add("open");
      });
    });
    if (closeLb) closeLb.addEventListener("click", () => lightbox.classList.remove("open"));
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) lightbox.classList.remove("open");
    });
  }
}
