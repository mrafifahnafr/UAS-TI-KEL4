/* ==========================================================================
   MUSIO STUDIO — Authentication Module (auth.js)
   Menangani Registrasi, Login (Username/Email & Password), Remember Me,
   Lupa Password, dan Simulasi Lanjutkan dengan Google via localStorage.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initPasswordToggles();
  initLoginForm();
  initRegisterForm();
  initGoogleDemoButtons();
  initForgotPasswordModal();
});

function showFieldError(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  el.classList.toggle("show", Boolean(msg));
}

function initPasswordToggles() {
  document.querySelectorAll(".toggle-pass-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.target);
      if (!target) return;
      const isPass = target.type === "password";
      target.type = isPass ? "text" : "password";
      btn.textContent = isPass ? "Sembunyikan" : "Lihat";
    });
  });
}

function initLoginForm() {
  const form = document.getElementById("loginForm");
  if (!form) return;

  // Demo quick-fill helper
  const demoBtn = document.getElementById("fillDemoBtn");
  if (demoBtn) {
    demoBtn.addEventListener("click", () => {
      document.getElementById("loginIdentifier").value = "musisi";
      document.getElementById("loginPassword").value = "musio123";
      showToast("Akun demo diisi (musisi / musio123). Klik Masuk!", "info");
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const identifier = document.getElementById("loginIdentifier").value.trim();
    const password = document.getElementById("loginPassword").value;
    const remember = document.getElementById("rememberMe").checked;

    showFieldError("loginIdentifierError", "");
    showFieldError("loginPasswordError", "");

    let valid = true;
    if (!identifier) {
      showFieldError("loginIdentifierError", "Masukkan username atau alamat email Anda.");
      valid = false;
    }
    if (!password) {
      showFieldError("loginPasswordError", "Password tidak boleh kosong.");
      valid = false;
    }
    if (!valid) return;

    const users = getUsers();
    const hashedInput = hashPassword(password);
    const matched = users.find(
      (u) =>
        (u.email.toLowerCase() === identifier.toLowerCase() ||
          u.username.toLowerCase() === identifier.toLowerCase()) &&
        (u.passwordHash === hashedInput || u.password === password)
    );

    if (!matched) {
      showFieldError("loginPasswordError", "Username/email atau password salah. Coba akun demo: musisi / musio123.");
      showToast("Login gagal. Periksa kembali akun Anda.", "error");
      return;
    }

    setCurrentUser(matched, remember);
    showToast(`Selamat datang kembali, ${matched.fullName}!`, "success");

    const params = new URLSearchParams(window.location.search);
    const redirect = params.get("redirect") || "index.html";
    setTimeout(() => {
      window.location.href = redirect;
    }, 700);
  });
}

function initRegisterForm() {
  const form = document.getElementById("registerForm");
  if (!form) return;

  const passInput = document.getElementById("regPassword");
  const strengthBar = document.getElementById("strengthBar");
  const strengthLabel = document.getElementById("strengthLabel");

  if (passInput && strengthBar) {
    passInput.addEventListener("input", () => {
      const val = passInput.value;
      let score = 0;
      if (val.length >= 6) score += 1;
      if (val.length >= 10) score += 1;
      if (/[A-Z]/.test(val) && /[0-9]/.test(val)) score += 1;
      if (/[^A-Za-z0-9]/.test(val)) score += 1;

      const levels = [
        { w: "0%", c: "transparent", t: "" },
        { w: "30%", c: "#ef4444", t: "Lemah — gunakan minimal 6 karakter & angka" },
        { w: "60%", c: "#f59e0b", t: "Cukup kuat" },
        { w: "85%", c: "#22c55e", t: "Kuat" },
        { w: "100%", c: "#10b981", t: "Sangat kuat" }
      ];
      const lvl = levels[score];
      strengthBar.style.width = lvl.w;
      strengthBar.style.background = lvl.c;
      if (strengthLabel) strengthLabel.textContent = lvl.t;
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fullName = document.getElementById("regName").value.trim();
    const username = document.getElementById("regUsername").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const whatsapp = document.getElementById("regWhatsapp").value.trim();
    const password = document.getElementById("regPassword").value;

    ["regNameError", "regUsernameError", "regEmailError", "regWhatsappError", "regPasswordError"].forEach((id) =>
      showFieldError(id, "")
    );

    let valid = true;
    if (fullName.length < 3) {
      showFieldError("regNameError", "Nama lengkap minimal 3 karakter.");
      valid = false;
    }
    if (!/^[a-zA-Z0-9_.-]{3,20}$/.test(username)) {
      showFieldError("regUsernameError", "Username 3–20 karakter (huruf, angka, titik, underscore).");
      valid = false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showFieldError("regEmailError", "Format alamat email tidak valid.");
      valid = false;
    }
    if (!/^(\+62|62|0)8[0-9]{7,12}$/.test(whatsapp.replace(/[\s-]/g, ""))) {
      showFieldError("regWhatsappError", "Masukkan nomor WhatsApp Indonesia yang valid (contoh: 081234567890).");
      valid = false;
    }
    if (password.length < 6) {
      showFieldError("regPasswordError", "Password minimal 6 karakter.");
      valid = false;
    }
    if (!valid) return;

    const users = getUsers();
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      showFieldError("regEmailError", "Email sudah terdaftar. Silakan masuk.");
      return;
    }
    if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
      showFieldError("regUsernameError", "Username sudah digunakan.");
      return;
    }

    const newUser = {
      id: "usr-" + Date.now(),
      fullName,
      username,
      email,
      whatsapp,
      passwordHash: hashPassword(password)
    };
    users.push(newUser);
    saveUsers(users);
    setCurrentUser(newUser, true);

    showToast("Akun berhasil dibuat! Mengalihkan ke Beranda...", "success");
    setTimeout(() => {
      window.location.href = "index.html";
    }, 800);
  });
}

function initGoogleDemoButtons() {
  document.querySelectorAll(".google-demo-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const googleUser = {
        id: "usr-google-demo",
        fullName: "Musisi Google",
        username: "musisi.google",
        email: "musisi.google@gmail.com",
        whatsapp: "081234567890"
      };
      setCurrentUser(googleUser, true);
      showToast("Berhasil masuk dengan akun Google demo!", "success");
      setTimeout(() => {
        window.location.href = "sewa.html";
      }, 700);
    });
  });
}

function initForgotPasswordModal() {
  const trigger = document.getElementById("forgotPassTrigger");
  const modal = document.getElementById("forgotModal");
  const closeBtn = document.getElementById("closeForgotModal");
  const form = document.getElementById("forgotForm");
  if (!trigger || !modal) return;

  trigger.addEventListener("click", (e) => {
    e.preventDefault();
    modal.classList.add("open");
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", () => modal.classList.remove("open"));
  }
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.remove("open");
  });

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("forgotEmail").value.trim();
      if (!email) {
        showToast("Masukkan email akun Anda.", "error");
        return;
      }
      showToast(`Tautan reset password (simulasi) telah dikirim ke ${email}.`, "success");
      modal.classList.remove("open");
      form.reset();
    });
  }
}
