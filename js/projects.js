/*
 * projects.js — Projeler sayfası
 *  - data/data.json'dan projeleri çeker ve kartları dinamik oluşturur
 *  - Arama (input), kategori filtresi (click), sadece favoriler (change)
 *  - GitHub REST API'den herkese açık depoları ve bu sitenin dil dağılımını çeker
 *    (API anahtarı gerekmez)
 */

const GITHUB_USERNAME = "Muhammetak-ceng";
const GITHUB_REPO_LIMIT = 6;
const SITE_REPO_NAME = "web-portfolyo";
const GITHUB_CACHE_PREFIX = "portfolio-github:";
const GITHUB_CACHE_MS = 60 * 60 * 1000; // 1 saat
const ALL_CATEGORIES = "Tümü";
const ANNOUNCER_DEBOUNCE_MS = 350;

// Sayfanın anlık durumu: filtreler değiştikçe liste bu nesneye göre yeniden çizilir
const projectsState = {
  allProjects: [],
  searchTerm: "",
  activeCategory: ALL_CATEGORIES,
  onlyFavorites: false,
};

const projectsGrid = document.getElementById("projects-grid");
const resultCount = document.getElementById("result-count");
const resultAnnouncer = document.getElementById("result-announcer");
const searchInput = document.getElementById("project-search");
const filterGroup = document.getElementById("filter-group");
const favoritesOnlyCheckbox = document.getElementById("favorites-only");
const favoritesCountElement = document.getElementById("favorites-count");
const reposGrid = document.getElementById("repos-grid");
const siteLanguages = document.getElementById("site-languages");

let announceTimerId = null;

/* Türkçe karakterleri doğru küçültmek için tr yerel ayarı kullanılır (İ → i, I → ı) */
function normalizeText(text) {
  return text.toLocaleLowerCase("tr-TR").trim();
}

function projectMatchesSearch(project, searchTerm) {
  if (!searchTerm) return true;
  const searchableText = [project.title, project.description, project.category, ...project.tags].join(" ");
  return normalizeText(searchableText).includes(searchTerm);
}

function getVisibleProjects() {
  const favoriteIds = getFavoriteIds();

  return projectsState.allProjects.filter((project) => {
    const categoryMatches =
      projectsState.activeCategory === ALL_CATEGORIES || project.category === projectsState.activeCategory;
    const favoriteMatches = !projectsState.onlyFavorites || favoriteIds.includes(project.id);
    return categoryMatches && favoriteMatches && projectMatchesSearch(project, projectsState.searchTerm);
  });
}

function updateFavoritesCount() {
  if (!favoritesCountElement) return;

  // data.json'dan kaldırılmış eski projelerin id'leri sayılmasın
  const existingIds = new Set(projectsState.allProjects.map((project) => project.id));
  const count = getFavoriteIds().filter((id) => existingIds.has(id)).length;
  favoritesCountElement.textContent = `(${count})`;
}

function announceResultCount(message) {
  if (!resultAnnouncer) return;
  clearTimeout(announceTimerId);
  announceTimerId = setTimeout(() => {
    resultAnnouncer.textContent = message;
  }, ANNOUNCER_DEBOUNCE_MS);
}

function resetFilters() {
  projectsState.searchTerm = "";
  projectsState.activeCategory = ALL_CATEGORIES;
  projectsState.onlyFavorites = false;

  if (searchInput) searchInput.value = "";
  if (favoritesOnlyCheckbox) favoritesOnlyCheckbox.checked = false;

  const firstButton = filterGroup ? filterGroup.querySelector(".filter-btn") : null;
  if (firstButton) setActiveFilterButton(firstButton);

  renderProjects(true);
}

function handleFavoriteChange() {
  updateFavoritesCount();
  // "Sadece favoriler" açıkken favoriden çıkarılan kart listeden kalkmalı
  if (projectsState.onlyFavorites) {
    renderProjects(true);
  }
}

function renderProjects(shouldAnnounce = false) {
  const visibleProjects = getVisibleProjects();
  const totalCount = projectsState.allProjects.length;
  const summaryText = `${totalCount} projeden ${visibleProjects.length} tanesi gösteriliyor.`;

  projectsGrid.setAttribute("aria-busy", "false");
  resultCount.textContent = summaryText;

  if (shouldAnnounce) {
    announceResultCount(summaryText);
  }

  if (visibleProjects.length === 0) {
    const emptyBox = createElement("div", "empty-state");
    const emptyMessage = projectsState.onlyFavorites
      ? 'Bu ölçütlere uyan favori proje yok. Kartlardaki "Favori" butonuyla ekleyebilirsiniz.'
      : "Aramanıza uygun proje bulunamadı. Farklı bir kelime deneyin.";
    emptyBox.append(createElement("p", "", emptyMessage));

    const resetButton = createElement("button", "btn btn-outline btn-sm", "Filtreleri sıfırla");
    resetButton.type = "button";
    resetButton.addEventListener("click", resetFilters);
    emptyBox.append(resetButton);

    projectsGrid.replaceChildren(emptyBox);
    return;
  }

  const cards = visibleProjects.map((project) => {
    const card = createProjectCard(project, handleFavoriteChange);
    // Her karta benzersiz ad verilir; tarayıcı filtre değişince kartı eski yerinden yenisine kaydırır
    card.style.viewTransitionName = `project-${project.id}`;
    return card;
  });
  projectsGrid.replaceChildren(...cards);
}

/* Destekleyen tarayıcılarda listeyi animasyonla, diğerlerinde doğrudan günceller */
function renderProjectsAnimated() {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduceMotion) {
    renderProjects(true);
    return;
  }
  document.startViewTransition(() => renderProjects(true));
}

function setActiveFilterButton(activeButton) {
  filterGroup.querySelectorAll(".filter-btn").forEach((button) => {
    const isActive = button === activeButton;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

/* Kategori butonlarını veri içindeki benzersiz kategorilerden oluştur */
function renderFilterButtons(projects) {
  const categories = [ALL_CATEGORIES, ...new Set(projects.map((project) => project.category))];

  const buttons = categories.map((category) => {
    const button = createElement("button", "filter-btn", category);
    button.type = "button";
    button.dataset.category = category;
    button.setAttribute("aria-pressed", "false");
    return button;
  });

  filterGroup.replaceChildren(...buttons);
  if (buttons.length > 0) {
    setActiveFilterButton(buttons[0]);
  }
}

function setupProjectControls() {
  // 1) input olayı: her tuş vuruşunda listeyi süz
  searchInput.addEventListener("input", (event) => {
    projectsState.searchTerm = normalizeText(event.target.value);
    renderProjects(true);
  });

  // 2) click olayı (olay delegasyonu): kategori butonları
  filterGroup.addEventListener("click", (event) => {
    const clickedButton = event.target.closest(".filter-btn");
    if (!clickedButton) return;

    projectsState.activeCategory = clickedButton.dataset.category;
    setActiveFilterButton(clickedButton);
    renderProjectsAnimated();
  });

  // 3) change olayı: sadece favoriler
  favoritesOnlyCheckbox.addEventListener("change", (event) => {
    projectsState.onlyFavorites = event.target.checked;
    renderProjectsAnimated();
  });

  // Başka bir sekmede favoriler değişirse eşitle
  window.addEventListener("storage", (event) => {
    if (event.key !== FAVORITES_STORAGE_KEY) return;
    updateFavoritesCount();
    if (projectsState.allProjects.length > 0) {
      renderProjects(false);
    }
  });
}

async function loadProjects() {
  renderStatus(projectsGrid, "loading", "Projeler yükleniyor...");
  resultCount.textContent = "";

  try {
    const data = await loadPortfolioData();
    projectsState.allProjects = Array.isArray(data.projects) ? data.projects : [];
    renderFilterButtons(projectsState.allProjects);
    updateFavoritesCount();
    renderProjects(false);
  } catch (error) {
    console.error("Projeler yüklenemedi:", error);
    renderStatus(projectsGrid, "error", DATA_ERROR_MESSAGE, loadProjects);
  }
}

/* ---------- GitHub API ---------- */
function readGithubCache(url) {
  try {
    return JSON.parse(localStorage.getItem(GITHUB_CACHE_PREFIX + url));
  } catch {
    return null; // Kayıt bozuk ya da localStorage kapalı
  }
}

function writeGithubCache(url, data) {
  try {
    localStorage.setItem(GITHUB_CACHE_PREFIX + url, JSON.stringify({ savedAt: Date.now(), data }));
  } catch {
    // localStorage kapalı veya dolu: önbellek olmadan devam edilir
  }
}

/* GitHub anahtarsız istekleri saatte 60 ile sınırlar. Yanıt bir saat saklanır;
   istek başarısız olursa varsa eski kayıt gösterilir. */
async function fetchGithub(url) {
  const cached = readGithubCache(url);
  if (cached && Date.now() - cached.savedAt < GITHUB_CACHE_MS) return cached.data;

  try {
    const data = await fetchJson(url);
    writeGithubCache(url, data);
    return data;
  } catch (error) {
    if (cached) return cached.data;
    throw error;
  }
}

function createRepoRow(repo) {
  const card = createElement("li", "repo-row");

  const name = createElement("h4", "repo-name");
  name.append(createExternalLink(repo.html_url, repo.name, "", "GitHub deposu") || repo.name);

  card.append(name);
  // API'den gelen açıklama dış kaynaklı veridir; textContent ile yazılır
  if (repo.description) card.append(createElement("p", "repo-description", repo.description));
  if (repo.language) card.append(createElement("p", "repo-meta", `Ana dil: ${repo.language}`));
  return card;
}

function getGithubErrorMessage(error) {
  if (error.name === "AbortError") return "GitHub API yanıt vermedi (zaman aşımı). Lütfen tekrar deneyin.";
  if (error.status === 404) return "Aranan bilgi GitHub'da bulunamadı.";
  if (error.status === 403) return "GitHub API istek sınırı aşıldı. Sınır en geç bir saat içinde sıfırlanır.";
  if (!navigator.onLine) return "İnternet bağlantısı yok gibi görünüyor. Bağlantınızı kontrol edin.";
  return "GitHub verileri yüklenirken bir hata oluştu.";
}

/* Başkasından kopyalanan (fork), şablon olarak işaretli ve arşivlenmiş depoları gizler;
   böylece listede yalnızca kendi geliştirdiğim projeler görünür. */
function isOwnRepo(repo) {
  return !repo.fork && !repo.is_template && !repo.archived;
}

async function loadGithubRepos() {
  renderStatus(reposGrid, "loading", "GitHub depoları yükleniyor...");

  // Filtrelemeden sonra yeterli depo kalması için limitten fazlası istenir
  const apiUrl =
    `https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}/repos` +
    `?sort=updated&per_page=30`;

  try {
    const allRepos = await fetchGithub(apiUrl);
    const repos = Array.isArray(allRepos) ? allRepos.filter(isOwnRepo).slice(0, GITHUB_REPO_LIMIT) : [];
    reposGrid.setAttribute("aria-busy", "false");

    if (repos.length === 0) {
      reposGrid.replaceChildren(createElement("p", "empty-state", "Henüz herkese açık bir depo yok."));
      return;
    }

    const list = createElement("ul", "repo-list");
    list.append(...repos.map(createRepoRow));
    reposGrid.replaceChildren(list);
  } catch (error) {
    console.error("GitHub depoları yüklenemedi:", error);
    renderStatus(reposGrid, "error", getGithubErrorMessage(error), loadGithubRepos);
  }
}

/* GitHub'ın bayt cinsinden verdiği dil dağılımını yüzdeye çevirip çubuk olarak çizer */
function createLanguageChart(languages) {
  const totalBytes = Object.values(languages).reduce((sum, bytes) => sum + bytes, 0);
  const list = createElement("ul", "language-list");

  Object.entries(languages).forEach(([name, bytes]) => {
    const percent = Math.round((bytes / totalBytes) * 100);
    const item = createElement("li", "language-item");
    const bar = createElement("span", "language-bar");
    bar.style.width = `${percent}%`;
    item.append(createElement("span", "", name), createElement("span", "", `%${percent}`), bar);
    list.append(item);
  });
  return list;
}

async function loadSiteLanguages() {
  renderStatus(siteLanguages, "loading", "Dil dağılımı yükleniyor...");

  try {
    const languages = await fetchGithub(
      `https://api.github.com/repos/${GITHUB_USERNAME}/${SITE_REPO_NAME}/languages`
    );
    siteLanguages.setAttribute("aria-busy", "false");
    siteLanguages.replaceChildren(createLanguageChart(languages));
  } catch (error) {
    console.error("Dil dağılımı yüklenemedi:", error);
    renderStatus(siteLanguages, "error", getGithubErrorMessage(error), loadSiteLanguages);
  }
}

function setGithubProfileLink() {
  const profileLink = document.getElementById("github-profile-link");
  if (profileLink) {
    profileLink.href = `https://github.com/${encodeURIComponent(GITHUB_USERNAME)}`;
    profileLink.textContent = `github.com/${GITHUB_USERNAME}`;
  }
}

if (projectsGrid && searchInput && filterGroup && favoritesOnlyCheckbox) {
  setupProjectControls();
  updateFavoritesCount();
  setGithubProfileLink();
  loadProjects();
  loadGithubRepos();
  loadSiteLanguages();
}
