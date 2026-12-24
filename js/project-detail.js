/*
 * project-detail.js — Proje detay sayfası
 *  - Adresteki ?id=... değerini okur ve data/data.json'daki eşleşen projeyi gösterir
 *  - Tek bir HTML sayfası bütün projeler için kullanılır
 */

const projectContainer = document.getElementById("project-detail");

function createTextSection(title, text) {
  const section = createElement("section", "detail-section");
  section.append(createElement("h2", "", title), createElement("p", "", text));
  return section;
}

function createDetailHeader(project) {
  const header = createElement("header", "detail-header");
  header.append(
    createElement("p", "detail-meta", `${project.category}, ${project.period}`),
    createElement("h1", "", project.title),
    createElement("p", "detail-lead", project.description)
  );

  const actions = createElement("div", "detail-actions");
  const demoLink = createExternalLink(project.demoUrl, "Siteyi aç", "btn btn-primary", project.title);
  const repoLink = createExternalLink(project.repoUrl, "Kaynak kod", "btn btn-outline", project.title);
  actions.append(...[demoLink, repoLink].filter(Boolean), createFavoriteButton(project));

  if (!repoLink) {
    actions.append(createElement("p", "detail-note", "Kaynak kod herkese açık değil."));
  }

  header.append(actions);
  return header;
}

function createHighlights(project) {
  const section = createElement("section", "detail-section");
  const list = createElement("ul", "detail-list");
  list.append(...project.highlights.map((highlight) => createElement("li", "", highlight)));
  section.append(createElement("h2", "", "Neler var?"), list);
  return section;
}

/* İsteğe bağlı ekran görüntüleri: --ratio sayesinde aynı satırdaki görüntüler eşit yükseklikte durur */
function createGallery(gallery) {
  const section = createElement("section", "detail-wide");
  const list = createElement("div", "gallery");

  gallery.forEach((picture) => {
    const { src, alt, caption, width, height } = picture;
    const figure = createElement("figure", "gallery-item");
    figure.style.setProperty("--ratio", (width / height).toFixed(3));

    const link = createElement("a", "gallery-link");
    link.href = src;
    attachLightbox(link, picture);

    const image = document.createElement("img");
    image.src = src;
    image.alt = alt;
    image.width = width;
    image.height = height;
    image.loading = "lazy";

    link.append(image);
    figure.append(link, createElement("figcaption", "", caption));
    list.append(figure);
  });

  section.append(createElement("h2", "", "Ekran görüntüleri"), list);
  return section;
}

/* İsteğe bağlı yetenek listesi: başlık ve tek cümlelik açıklama */
function createCapabilities(capabilities) {
  const section = createElement("section", "detail-wide");
  const list = createElement("ul", "capability-grid");

  capabilities.forEach(({ title, text }) => {
    const item = createElement("li", "capability");
    item.append(createElement("h3", "", title), createElement("p", "", text));
    list.append(item);
  });

  section.append(createElement("h2", "", "Neler yapabiliyor?"), list);
  return section;
}

/* Projenin kendi deposundan otomatik gelen güncel durum (scripts/update-projects.mjs) */
function createLatestSection({ version, date, commits, added }) {
  const section = createTextSection("Güncel durum", `Sürüm ${version}. Son değişiklik: ${formatDate(date)}.`);
  if (added) section.append(createElement("p", "", `Son sürümde eklenenler: ${added.join(", ")}.`));
  const commitText = Number.isFinite(commits) ? `Bugüne kadar ${commits} commit. ` : "";
  section.append(createElement("p", "detail-note", `${commitText}Bilgiler projenin deposundan otomatik alınır.`));
  return section;
}

function createFacts(project) {
  const aside = createElement("aside", "detail-facts");
  aside.setAttribute("aria-label", "Proje bilgileri");

  const list = document.createElement("dl");
  project.facts.forEach((fact) => {
    list.append(createElement("dt", "", fact.label), createElement("dd", "", fact.value));
  });

  aside.append(list, createTagList(project.tags));
  return aside;
}

/* Listenin sonunda başa döner; böylece her projede önceki ve sonraki bağlantısı olur */
function createPager(projects, currentIndex) {
  const nav = createElement("nav", "detail-pager");
  nav.setAttribute("aria-label", "Diğer projeler");

  const neighbours = [
    { label: "Önceki proje", project: projects[(currentIndex - 1 + projects.length) % projects.length] },
    { label: "Sonraki proje", project: projects[(currentIndex + 1) % projects.length] },
  ];

  neighbours.forEach(({ label, project }) => {
    const link = createElement("a", "pager-link");
    link.href = getProjectUrl(project.id);
    link.append(createElement("span", "pager-label", label), createElement("span", "pager-title", project.title));
    nav.append(link);
  });
  return nav;
}

/* Deneme paneli projenin hafif tonunda gösterilir */
function createDemoSection(demoInfo, project, data) {
  const section = createElement("section", `detail-demo project-color project-color--${project.id}`);
  const titleId = `demo-${demoInfo.type}`;
  section.setAttribute("aria-labelledby", titleId);
  const title = createElement("h2", "", demoInfo.title);
  title.id = titleId;
  section.append(title, createElement("p", "detail-demo-text", demoInfo.text), createDemo(demoInfo, data));
  return section;
}

function renderProject(data, currentIndex) {
  const { projects } = data;
  const project = projects[currentIndex];
  document.title = `${project.title} | Muhammet AK`;

  const backLink = createElement("p", "back-link");
  const allProjects = createElement("a", "", "Bütün projeler");
  allProjects.href = "projects.html";
  backLink.append(allProjects);

  const story = createElement("div", "detail-story");
  story.append(
    createTextSection("Neden yaptım?", project.problem),
    createTextSection("Nasıl çalışıyor?", project.solution),
    createHighlights(project)
  );
  if (project.latest) story.append(createLatestSection(project.latest));

  const body = createElement("div", "detail-body");
  body.append(story, createFacts(project));

  const article = createElement("article", "container detail");
  article.append(
    backLink,
    createDetailHeader(project),
    body,
    ...project.demos.map((demoInfo) => createDemoSection(demoInfo, project, data))
  );
  if (project.capabilities) article.append(createCapabilities(project.capabilities));
  if (project.gallery) article.append(createGallery(project.gallery));
  article.append(createPager(projects, currentIndex));

  projectContainer.className = "";
  projectContainer.setAttribute("aria-busy", "false");
  projectContainer.replaceChildren(article);
}

function renderNotFound() {
  document.title = "Proje bulunamadı | Muhammet AK";
  const box = createElement("div", "empty-state");
  const link = createElement("a", "btn btn-primary", "Bütün projeler");
  link.href = "projects.html";
  box.append(
    createElement("h1", "", "Proje bulunamadı"),
    createElement("p", "", "Bağlantı eski ya da eksik olabilir. Listeden bir proje seçebilirsiniz."),
    link
  );
  projectContainer.setAttribute("aria-busy", "false");
  projectContainer.replaceChildren(box);
}

async function loadProjectDetail() {
  if (!projectContainer) return;
  projectContainer.className = "container section";
  renderStatus(projectContainer, "loading", "Proje yükleniyor...");

  const projectId = new URLSearchParams(window.location.search).get("id");

  try {
    const data = await loadPortfolioData();
    const currentIndex = data.projects.findIndex((project) => project.id === projectId);

    if (currentIndex === -1) {
      renderNotFound();
      return;
    }
    renderProject(data, currentIndex);
  } catch (error) {
    console.error("Proje yüklenemedi:", error);
    renderStatus(projectContainer, "error", DATA_ERROR_MESSAGE, loadProjectDetail);
  }
}

loadProjectDetail();
