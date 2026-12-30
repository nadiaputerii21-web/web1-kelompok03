document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("registrationForm");
  if (!form) return;

  const message = document.getElementById("message");
  const count = document.getElementById("messageCount");
  const status = document.getElementById("formMessage");

  if (message && count) {
    message.addEventListener("input", () => {
      count.textContent = String(message.value.length);
    });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let valid = true;
    form.querySelectorAll("[required]").forEach((field) => {
      const error = document.getElementById(field.id + "Error");
      const fieldValid = field.type === "checkbox" ? field.checked : field.checkValidity() && field.value.trim() !== "";
      field.setAttribute("aria-invalid", String(!fieldValid));
      if (error) error.textContent = fieldValid ? "" : (field.dataset.error || "Bagian ini wajib diisi dengan benar.");
      if (!fieldValid) valid = false;
    });

    status.hidden = false;
    if (!valid) {
      status.className = "form-message error";
      status.textContent = "Periksa kembali data yang ditandai. Pastikan semua kolom wajib sudah benar.";
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) {
        firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
        firstInvalid.focus({ preventScroll: true });
      }
      return;
    }

    status.className = "form-message success";
    status.textContent = "Pemeriksaan formulir berhasil. Ini merupakan demonstrasi front-end; data belum dikirim atau disimpan ke server.";
    form.reset();
    if (count) count.textContent = "0";
    form.querySelectorAll("[aria-invalid]").forEach((field) => field.removeAttribute("aria-invalid"));
    form.querySelectorAll(".field-error").forEach((node) => node.textContent = "");
  });
});

// Pastikan status formulir diumumkan ke pembaca layar
document.addEventListener("DOMContentLoaded", () => {
  const statusEl = document.getElementById("formStatus") || document.querySelector(".form-message");
  if (statusEl && !statusEl.hasAttribute("aria-live")) {
    statusEl.setAttribute("aria-live", "polite");
  }
});
