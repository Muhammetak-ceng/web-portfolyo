/*
 * matrix.js — Hakkımda sayfasındaki proje / dil matrisi
 *  - data/data.json'daki projelerden tablo olarak oluşturulur
 *  - Bir kareye gelince satırı ve sütunu vurgular, anlamını altta yazar
 */

// data.json'daki değerler: 2 = ana dil, 1 = yardımcı dil, yoksa kullanılmadı
const USAGE_LABELS = ["kullanılmadı", "yardımcı dil", "ana dil"];
const MATRIX_HINT = "Dolu kare ana dil, soluk kare yardımcı dil. Ayrıntı için bir kareye gel.";

function createMatrixCell(project, language, order) {
  const usage = project.languages[language] || 0;
  const cell = createElement("td", `matrix-cell matrix-cell--${usage}`);
  cell.dataset.language = language;
  cell.dataset.description = `${project.title}, ${language}: ${USAGE_LABELS[usage]}`;
  cell.style.setProperty("--order", order);
  cell.append(createElement("span", "visually-hidden", USAGE_LABELS[usage]));
  return cell;
}

function createMatrixHead(languages) {
  const row = document.createElement("tr");
  row.append(createElement("td", ""));
  languages.forEach((language) => {
    const header = createElement("th", "matrix-language");
    header.scope = "col";
    header.dataset.language = language;
    header.append(createElement("span", "", language));
    row.append(header);
  });
  const head = document.createElement("thead");
  head.append(row);
  return head;
}

function createMatrixRow(project, languages, rowIndex) {
  const row = document.createElement("tr");
  const header = createElement("th", "matrix-project");
  header.scope = "row";
  const link = createElement("a", "", project.title);
  link.href = getProjectUrl(project.id);
  header.append(link);
  row.append(header, ...languages.map((language, column) => createMatrixCell(project, language, rowIndex + column)));
  return row;
}

function setupMatrixHighlight(table, description) {
  table.addEventListener("pointerover", (event) => {
    const cell = event.target.closest(".matrix-cell");
    table.querySelectorAll("[data-language]").forEach((item) => {
      item.classList.toggle("is-active", Boolean(cell) && item.dataset.language === cell.dataset.language);
    });
    description.textContent = cell ? cell.dataset.description : MATRIX_HINT;
  });

  table.addEventListener("pointerleave", () => {
    table.querySelectorAll(".is-active").forEach((item) => item.classList.remove("is-active"));
    description.textContent = MATRIX_HINT;
  });
}

function renderLanguageMatrix(projects, languages, container) {
  const table = createElement("table", "matrix-table");
  table.append(createElement("caption", "visually-hidden", "Projelerde kullandığım programlama dilleri"));
  const body = document.createElement("tbody");
  body.append(...projects.map((project, index) => createMatrixRow(project, languages, index)));
  table.append(createMatrixHead(languages), body);

  const description = createElement("p", "matrix-description", MATRIX_HINT);
  setupMatrixHighlight(table, description);
  container.setAttribute("aria-busy", "false");
  container.replaceChildren(table, description);
}

async function loadLanguageMatrix() {
  const container = document.getElementById("language-matrix");
  if (!container) return;
  renderStatus(container, "loading", "Matris yükleniyor...");

  try {
    const data = await loadPortfolioData();
    renderLanguageMatrix(data.projects, data.languages, container);
  } catch (error) {
    console.error("Dil matrisi yüklenemedi:", error);
    renderStatus(container, "error", DATA_ERROR_MESSAGE, loadLanguageMatrix);
  }
}

loadLanguageMatrix();
