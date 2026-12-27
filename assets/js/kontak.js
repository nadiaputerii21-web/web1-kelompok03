// Validasi formulir pendaftaran dan penghitung karakter pesan.
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("registrationForm");
  const message = document.getElementById("message");
  const messageCount = document.getElementById("messageCount");
  const formMessage = document.getElementById("formMessage");

  if (!form) return;

  const fields = [
    { id: "fullName", error: "nameError", text: "Nama lengkap minimal 3 karakter." },
    { id: "email", error: "emailError", text: "Masukkan alamat email yang valid." },
    { id: "phone", error: "phoneError", text: "Masukkan nomor telepon yang valid." },
    { id: "institution", error: "institutionError", text: "Asal instansi wajib diisi." },
    { id: "attendanceDate", error: "dateError", text: "Tanggal pendaftaran wajib diisi." },
    { id: "participantType", error: "typeError", text: "Silakan pilih kategori peserta." }
  ];

  if (message && messageCount) {
    message.addEventListener("input", () => {
      messageCount.textContent = String(message.value.length);
    });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let isValid = true;

    fields.forEach((field) => {
      const input = document.getElementById(field.id);
      const error = document.getElementById(field.error);
      const valid = input.checkValidity() && input.value.trim() !== "";

      input.setAttribute("aria-invalid", String(!valid));
      error.textContent = valid ? "" : field.text;
      if (!valid) isValid = false;
    });

    const consent = document.getElementById("consent");
    const consentError = document.getElementById("consentError");
    consentError.textContent = consent.checked ? "" : "Persetujuan wajib dicentang.";
    if (!consent.checked) isValid = false;

    formMessage.hidden = false;
    if (!isValid) {
      formMessage.className = "form-message form-message-error";
      formMessage.textContent = "Periksa kembali kolom yang ditandai. Pastikan semua data wajib sudah benar.";
      const firstInvalid = form.querySelector('[aria-invalid="true"]') || consent;
      firstInvalid.focus();
      return;
    }

    formMessage.className = "form-message form-message-success";
    formMessage.textContent = "Validasi berhasil. Ini masih demonstrasi front-end; data belum dikirim ke server.";
    form.reset();
    if (messageCount) messageCount.textContent = "0";
    fields.forEach((field) => {
      document.getElementById(field.id).removeAttribute("aria-invalid");
    });
  });
});

document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("form");
  if (!form || form.dataset.focusBound) return;
  form.dataset.focusBound = "1";
  form.addEventListener("invalid", (e) => {
    const firstInvalid = form.querySelector(":invalid");
    if (firstInvalid && e.target === firstInvalid) {
      firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, true);
});
