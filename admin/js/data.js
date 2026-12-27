// Pengelolaan tabel peserta: pencarian, filter, tambah, detail, dan hapus.
document.addEventListener("DOMContentLoaded", () => {
  const tableBody = document.getElementById("participantRows");
  const searchInput = document.getElementById("participantSearch");
  const paymentFilter = document.getElementById("paymentFilter");
  const resultCount = document.getElementById("participantResultCount");
  const addForm = document.getElementById("addParticipantForm");
  const addModalElement = document.getElementById("addParticipantModal");
  const deleteModalElement = document.getElementById("deleteModal");
  const detailModalElement = document.getElementById("detailModal");

  if (!tableBody || !searchInput || !paymentFilter || !resultCount) return;

  const toastElement = document.getElementById("actionToast");
  const toastMessage = document.getElementById("toastMessage");
  const toast = toastElement && window.bootstrap
    ? bootstrap.Toast.getOrCreateInstance(toastElement)
    : null;
  let rowPendingDelete = null;

  function showToast(message) {
    if (!toast || !toastMessage) return;
    toastMessage.textContent = message;
    toast.show();
  }

  function updateNumbers() {
    const rows = Array.from(tableBody.querySelectorAll("tr"));
    const total = rows.length;
    const paid = rows.filter((row) => row.cells[4].textContent.trim() === "Lunas").length;
    const pending = total - paid;

    document.getElementById("totalParticipants").textContent = String(total);
    document.getElementById("verifiedParticipants").textContent = String(paid);
    document.getElementById("pendingParticipants").textContent = String(pending);
    rows.forEach((row, index) => {
      row.cells[0].textContent = String(index + 1);
    });
  }

  function filterRows() {
    const keyword = searchInput.value.trim().toLocaleLowerCase("id");
    const status = paymentFilter.value;
    const rows = Array.from(tableBody.querySelectorAll("tr"));
    let visible = 0;

    rows.forEach((row) => {
      const searchableText = `${row.cells[1].textContent} ${row.cells[2].textContent}`.toLocaleLowerCase("id");
      const rowStatus = row.cells[4].textContent.trim();
      const matches = searchableText.includes(keyword) && (status === "all" || rowStatus === status);
      row.hidden = !matches;
      if (matches) visible += 1;
    });

    resultCount.textContent = `Menampilkan ${visible} dari ${rows.length} peserta.`;
  }

  function makeActionButton(label, className, target) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = label;
    button.dataset.bsToggle = "modal";
    button.dataset.bsTarget = target;
    return button;
  }

  function makeParticipantRow(name, email, category, payment) {
    const row = document.createElement("tr");
    const number = document.createElement("th");
    number.scope = "row";
    const nameCell = document.createElement("td");
    nameCell.className = "participant-name";
    const emailCell = document.createElement("td");
    const categoryCell = document.createElement("td");
    const paymentCell = document.createElement("td");
    const actionsCell = document.createElement("td");
    actionsCell.className = "text-end";

    // textContent digunakan agar input pengguna tidak diperlakukan sebagai HTML.
    nameCell.textContent = name;
    emailCell.textContent = email;
    categoryCell.textContent = category;

    const badge = document.createElement("span");
    badge.className = payment === "Lunas" ? "badge text-bg-success" : "badge text-bg-warning";
    badge.textContent = payment;
    paymentCell.append(badge);

    const detailButton = makeActionButton("Detail", "btn btn-sm btn-outline-primary detail-button", "#detailModal");
    const deleteButton = makeActionButton("Hapus", "btn btn-sm btn-outline-danger delete-button", "#deleteModal");
    actionsCell.append(detailButton, document.createTextNode(" "), deleteButton);
    row.append(number, nameCell, emailCell, categoryCell, paymentCell, actionsCell);
    return row;
  }

  searchInput.addEventListener("input", filterRows);
  paymentFilter.addEventListener("change", filterRows);

  if (addForm) {
    addForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.getElementById("newName");
      const email = document.getElementById("newEmail");
      const category = document.getElementById("newCategory");
      const payment = document.getElementById("newPayment");
      const error = document.getElementById("addFormError");

      const valid = name.checkValidity() && name.value.trim().length >= 3
        && email.checkValidity() && category.value !== "" && payment.value !== "";

      if (!valid) {
        error.classList.remove("d-none");
        return;
      }

      error.classList.add("d-none");
      tableBody.append(makeParticipantRow(name.value.trim(), email.value.trim(), category.value, payment.value));
      addForm.reset();
      bootstrap.Modal.getOrCreateInstance(addModalElement).hide();
      updateNumbers();
      filterRows();
      showToast("Peserta berhasil ditambahkan ke tabel contoh.");
    });
  }

  tableBody.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const row = button.closest("tr");
    if (!row) return;

    if (button.classList.contains("detail-button")) {
      const details = document.getElementById("participantDetails");
      details.replaceChildren();
      const labels = ["Nama", "Email", "Kategori", "Status pembayaran"];
      [row.cells[1].textContent, row.cells[2].textContent, row.cells[3].textContent, row.cells[4].textContent]
        .forEach((value, index) => {
          const paragraph = document.createElement("p");
          const strong = document.createElement("strong");
          strong.textContent = `${labels[index]}: `;
          paragraph.append(strong, document.createTextNode(value));
          details.append(paragraph);
        });
    }

    if (button.classList.contains("delete-button")) {
      rowPendingDelete = row;
      document.getElementById("deleteParticipantName").textContent = row.cells[1].textContent;
    }
  });

  const confirmDelete = document.getElementById("confirmDelete");
  if (confirmDelete) {
    confirmDelete.addEventListener("click", () => {
      if (!rowPendingDelete) return;
      rowPendingDelete.remove();
      rowPendingDelete = null;
      bootstrap.Modal.getOrCreateInstance(deleteModalElement).hide();
      updateNumbers();
      filterRows();
      showToast("Peserta berhasil dihapus dari tabel contoh.");
    });
  }

  if (deleteModalElement) {
    deleteModalElement.addEventListener("hidden.bs.modal", () => {
      rowPendingDelete = null;
    });
  }

  updateNumbers();
  filterRows();
});

document.addEventListener("DOMContentLoaded", () => {
  const tableBody = document.getElementById("participantRows");
  if (!tableBody || tableBody.dataset.kehadiranInit) return;
  tableBody.dataset.kehadiranInit = "1";
  tableBody.querySelectorAll("tr").forEach((row) => {
    if (!row.dataset.kehadiran) row.dataset.kehadiran = "belum";
  });
});
