(() => {
  "use strict";

  const STORAGE_KEY = "cyberaware_participants_v1";
  const THEME_KEY = "cyberaware_admin_theme";
  const seedData = [
    { id: 1, name: "Alya Putri", email: "alya@email.com", institution: "UNISKA MAB", category: "Mahasiswa", payment: "Lunas", attendance: "Hadir" },
    { id: 2, name: "Rizky Pratama", email: "rizky@email.com", institution: "Poliban", category: "Mahasiswa", payment: "Menunggu", attendance: "Belum hadir" },
    { id: 3, name: "Nabila Zahra", email: "nabila@email.com", institution: "SMAN 1 Banjarmasin", category: "Pelajar", payment: "Lunas", attendance: "Hadir" },
    { id: 4, name: "Fajar Ramadhan", email: "fajar@email.com", institution: "UNISKA MAB", category: "Mahasiswa", payment: "Belum bayar", attendance: "Belum hadir" },
    { id: 5, name: "Siti Rahmah", email: "siti@email.com", institution: "UIN Antasari", category: "Mahasiswa", payment: "Lunas", attendance: "Hadir" },
    { id: 6, name: "Dimas Saputra", email: "dimas@email.com", institution: "SMKN 2 Banjarbaru", category: "Pelajar", payment: "Menunggu", attendance: "Belum hadir" },
    { id: 7, name: "Intan Maharani", email: "intan@email.com", institution: "Umum", category: "Umum", payment: "Lunas", attendance: "Belum hadir" },
    { id: 8, name: "Andi Kurniawan", email: "andi@email.com", institution: "UNLAM", category: "Mahasiswa", payment: "Belum bayar", attendance: "Belum hadir" }
  ];

  // Fallback memori dipakai jika localStorage diblokir/tidak tersedia.
  let memoryData = seedData.map(item => ({ ...item }));
  let storageAvailable = true;

  function readData() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) { memoryData = parsed; return parsed; }
      }
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryData));
      return memoryData;
    } catch (error) {
      storageAvailable = false;
      return memoryData;
    }
  }

  function saveData(data) {
    memoryData = data;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      storageAvailable = true;
    } catch (error) {
      storageAvailable = false;
    }
  }

  function readTheme() {
    try { return window.localStorage.getItem(THEME_KEY) || "dark"; }
    catch (error) { return "dark"; }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-bs-theme", theme);
    const toggle = document.getElementById("themeToggle");
    if (toggle) {
      toggle.setAttribute("aria-pressed", String(theme === "dark"));
      toggle.textContent = theme === "dark" ? "☀ Mode terang" : "☾ Mode gelap";
    }
    try { window.localStorage.setItem(THEME_KEY, theme); } catch (error) { /* tetap berfungsi untuk sesi ini */ }
  }

  function showToast(message, type = "success") {
    const toastEl = document.getElementById("adminToast");
    const toastBody = document.getElementById("toastMessage");
    if (!toastEl || !toastBody || !window.bootstrap) return;
    toastEl.classList.toggle("text-bg-success", type === "success");
    toastEl.classList.toggle("text-bg-danger", type === "danger");
    toastBody.textContent = message;
    bootstrap.Toast.getOrCreateInstance(toastEl).show();
  }

  function badgeClass(value) {
    if (value === "Lunas" || value === "Hadir") return "badge-soft-success";
    if (value === "Menunggu") return "badge-soft-warning";
    if (value === "Belum bayar") return "badge-soft-danger";
    return "badge-soft-secondary";
  }

  function updateSummary(data) {
    const total = data.length;
    const paid = data.filter(p => p.payment === "Lunas").length;
    const attended = data.filter(p => p.attendance === "Hadir").length;
    const unpaid = data.filter(p => p.payment !== "Lunas").length;
    const values = { total, paid, attended, unpaid };
    Object.entries(values).forEach(([key, value]) => {
      document.querySelectorAll(`[data-stat="${key}"]`).forEach(el => { el.textContent = value; });
    });
    document.querySelectorAll("[data-storage-status]").forEach(el => {
      el.textContent = storageAvailable ? "Penyimpanan lokal aktif" : "Penyimpanan browser tidak tersedia; perubahan hanya berlaku selama sesi ini.";
    });
  }

  function renderTable() {
    const tbody = document.getElementById("participantRows");
    if (!tbody) return;
    const data = readData();
    const query = (document.getElementById("searchParticipant")?.value || "").trim().toLowerCase();
    const filter = document.getElementById("paymentFilter")?.value || "Semua";
    const filtered = data.filter(p => {
      const matchesText = [p.name, p.email, p.institution, p.category].join(" ").toLowerCase().includes(query);
      return matchesText && (filter === "Semua" || p.payment === filter);
    });
    tbody.replaceChildren();
    filtered.forEach((p, index) => {
      const tr = document.createElement("tr");
      const cells = [
        String(index + 1), p.name, p.email, p.institution, p.category, p.payment, p.attendance
      ];
      cells.forEach((value, cellIndex) => {
        const td = document.createElement("td");
        if (cellIndex === 5 || cellIndex === 6) {
          const badge = document.createElement("span");
          badge.className = `badge rounded-pill ${badgeClass(value)}`;
          badge.textContent = value;
          td.append(badge);
        } else {
          td.textContent = value;
        }
        tr.append(td);
      });
      const action = document.createElement("td");
      action.className = "text-end text-nowrap";
      const detail = document.createElement("button");
      detail.type = "button"; detail.className = "btn btn-sm btn-outline-primary me-1";
      detail.textContent = "Detail"; detail.dataset.action = "detail"; detail.dataset.id = p.id;
      detail.dataset.bsToggle = "modal"; detail.dataset.bsTarget = "#detailModal";
      detail.setAttribute("aria-label", `Lihat detail ${p.name}`);
      const remove = document.createElement("button");
      remove.type = "button"; remove.className = "btn btn-sm btn-outline-danger";
      remove.textContent = "Hapus"; remove.dataset.action = "delete"; remove.dataset.id = p.id;
      remove.dataset.bsToggle = "modal"; remove.dataset.bsTarget = "#deleteModal";
      remove.setAttribute("aria-label", `Hapus data ${p.name}`);
      action.append(detail, remove); tr.append(action); tbody.append(tr);
    });
    const count = document.getElementById("resultCount");
    if (count) count.textContent = `Menampilkan ${filtered.length} dari ${data.length} pendaftar`;
    const empty = document.getElementById("emptyTable");
    if (empty) empty.classList.toggle("d-none", filtered.length !== 0);
    updateSummary(data);
  }

  function setupSorting() {
    const table = document.getElementById("participantTable");
    if (!table) return;
    table.querySelectorAll("[data-sort]").forEach(button => {
      button.addEventListener("click", () => {
        const key = button.dataset.sort;
        const header = button.closest("th");
        const current = header.getAttribute("aria-sort") || "none";
        const direction = current === "ascending" ? "descending" : "ascending";
        table.querySelectorAll("thead th[aria-sort]").forEach(other => other.setAttribute("aria-sort", "none"));
        header.setAttribute("aria-sort", direction);
        const data = readData();
        data.sort((a, b) => {
          const result = String(a[key] ?? "").localeCompare(String(b[key] ?? ""), "id", { sensitivity: "base" });
          return direction === "ascending" ? result : -result;
        });
        saveData(data);
        renderTable();
        header.setAttribute("aria-sort", direction);
      });
    });
  }

  function setupDataPage() {
    const table = document.getElementById("participantTable");
    if (!table) return;
    renderTable();
    setupSorting();
    document.getElementById("searchParticipant")?.addEventListener("input", renderTable);
    document.getElementById("paymentFilter")?.addEventListener("change", renderTable);

    const form = document.getElementById("addParticipantForm");
    form?.addEventListener("submit", event => {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.classList.add("was-validated");
        document.getElementById("addFormAlert")?.classList.remove("d-none");
        return;
      }
      document.getElementById("addFormAlert")?.classList.add("d-none");
      const formData = new FormData(form);
      const data = readData();
      data.push({
        id: Date.now(),
        name: String(formData.get("name")).trim(),
        email: String(formData.get("email")).trim(),
        institution: String(formData.get("institution")).trim(),
        category: String(formData.get("category")),
        payment: String(formData.get("payment")),
        attendance: "Belum hadir"
      });
      saveData(data); renderTable(); form.reset(); form.classList.remove("was-validated");
      bootstrap.Modal.getOrCreateInstance(document.getElementById("addParticipantModal")).hide();
      showToast("Data pendaftar berhasil ditambahkan.");
    });

    let selectedId = null;
    const detailModal = document.getElementById("detailModal");
    const deleteModal = document.getElementById("deleteModal");

    // event.relatedTarget mengambil tombol yang membuka modal.
    detailModal?.addEventListener("show.bs.modal", event => {
      const trigger = event.relatedTarget;
      selectedId = Number(trigger?.dataset.id);
      const participant = readData().find(p => p.id === selectedId);
      if (!participant) return;
      document.getElementById("detailName").textContent = participant.name;
      document.getElementById("detailEmail").textContent = participant.email;
      document.getElementById("detailInstitution").textContent = participant.institution;
      document.getElementById("detailCategory").textContent = participant.category;
      document.getElementById("detailPayment").value = participant.payment;
      document.getElementById("detailAttendance").value = participant.attendance;
    });

    deleteModal?.addEventListener("show.bs.modal", event => {
      const trigger = event.relatedTarget;
      selectedId = Number(trigger?.dataset.id);
      const participant = readData().find(p => p.id === selectedId);
      document.getElementById("deleteName").textContent = participant ? participant.name : "";
    });

    document.getElementById("saveDetail")?.addEventListener("click", () => {
      const data = readData();
      const item = data.find(p => p.id === selectedId);
      if (!item) return;
      item.payment = document.getElementById("detailPayment").value;
      item.attendance = document.getElementById("detailAttendance").value;
      saveData(data); renderTable();
      bootstrap.Modal.getOrCreateInstance(document.getElementById("detailModal")).hide();
      showToast("Status pendaftar berhasil diperbarui.");
    });

    document.getElementById("confirmDelete")?.addEventListener("click", () => {
      const data = readData().filter(p => p.id !== selectedId);
      saveData(data); renderTable();
      bootstrap.Modal.getOrCreateInstance(document.getElementById("deleteModal")).hide();
      showToast("Data pendaftar berhasil dihapus.", "success");
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyTheme(readTheme());
    document.getElementById("themeToggle")?.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
    });
    const data = readData();
    updateSummary(data);
    setupDataPage();
  });
})();
