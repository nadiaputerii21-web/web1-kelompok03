// Pencarian real-time dan filter status pada tabel laporan.
document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("reportSearch");
  const statusFilter = document.getElementById("statusFilter");
  const tableBody = document.querySelector("#reportTable tbody");
  const resultCount = document.getElementById("reportResultCount");
  const printButton = document.getElementById("printReport");

  if (!searchInput || !statusFilter || !tableBody || !resultCount) return;

  const rows = Array.from(tableBody.querySelectorAll("tr"));

  function filterReports() {
    const keyword = searchInput.value.trim().toLocaleLowerCase("id");
    const selectedStatus = statusFilter.value;
    let visibleCount = 0;

    rows.forEach((row) => {
      const agenda = row.cells[1].textContent.toLocaleLowerCase("id");
      const status = row.cells[3].textContent.trim();
      const matchesKeyword = agenda.includes(keyword);
      const matchesStatus = selectedStatus === "all" || status === selectedStatus;
      const isVisible = matchesKeyword && matchesStatus;

      row.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    resultCount.textContent = `Menampilkan ${visibleCount} dari ${rows.length} agenda.`;
  }

  searchInput.addEventListener("input", filterReports);
  statusFilter.addEventListener("change", filterReports);

  if (printButton) {
    printButton.addEventListener("click", () => window.print());
  }
});
