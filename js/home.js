/*
 * home.js — Ana sayfa
 *  - data/data.json'dan öne çıkan projeleri ve proje / dil matrisini createElement ile oluşturur
 *  - Matriste bir kareye gelince satırı ve sütunu vurgular, anlamını altta yazar
 */

function renderFeaturedProjects(projects, container) {
  const featuredProjects = projects.filter((project) => project.featured);
  container.setAttribute("aria-busy", "false");

  if (featuredProjects.length === 0) {
    container.replaceChildren(createElement("p", "empty-state", "Henüz öne çıkan proje yok."));
    return;
  }

  const cards = featuredProjects.map((project) => createProjectCard(project));
  cards[0].classList.add("project-card--lead");
  container.replaceChildren(...cards);
}

/* ---------- Proje / dil matrisi ---------- */
// data.json'daki değerler: 2 = ana dil, 1 = yardımcı dil, yoksa kullanılmadı
const USAGE_LABELS = ["kullanılmadı", "yardımcı dil", "ana dil"];
const MATRIX_HINT = "Turuncu ana dil, mavi yardımcı dil. Ayrıntı için bir kareye gelin.";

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
  const link = createElement("a", "", project.id);
  link.href = getProjectUrl(project.id);
  link.setAttribute("aria-label", project.title);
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

async function loadHomeContent() {
  const featuredGrid = document.getElementById("featured-grid");
  const matrixContainer = document.getElementById("language-matrix");
  if (!featuredGrid || !matrixContainer) return;

  renderStatus(featuredGrid, "loading", "Projeler yükleniyor...");
  renderStatus(matrixContainer, "loading", "Matris yükleniyor...");

  try {
    const data = await loadPortfolioData();
    const languages = Array.isArray(data.languages) ? data.languages : [];
    const projects = Array.isArray(data.projects) ? data.projects : [];

    renderFeaturedProjects(projects, featuredGrid);
    renderLanguageMatrix(projects, languages, matrixContainer);
  } catch (error) {
    console.error("Ana sayfa verisi yüklenemedi:", error);
    renderStatus(featuredGrid, "error", DATA_ERROR_MESSAGE, loadHomeContent);
    renderStatus(matrixContainer, "error", DATA_ERROR_MESSAGE, loadHomeContent);
  }
}

loadHomeContent();
