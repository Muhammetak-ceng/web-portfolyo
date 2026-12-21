/*
 * projects.js — Projeler sayfası
 *  - data/data.json'dan projeleri çeker ve kartları dinamik oluşturur
 *  - Arama (input), kategori filtresi (click), sadece favoriler (change)
 *  - GitHub REST API'den herkese açık depoları, bu sitenin son commit'lerini ve dil dağılımını çeker
 *    (API anahtarı gerekmez)
 */

const GITHUB_USERNAME = "Muhammetak-ceng";
const GITHUB_REPO_LIMIT = 6;
const GITHUB_COMMIT_LIMIT = 5;
const SITE_REPO_NAME = "web-portfolyo";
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
const siteActivity = document.getElementById("site-activity");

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
function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
}

function createRepoRow(repo) {
  const card = createElement("li", "repo-row");

  const name = createElement("h3", "repo-name");
  name.append(createExternalLink(repo.html_url, repo.name, "", "GitHub deposu") || repo.name);

  card.append(
    name,
    // API'den gelen açıklama dış kaynaklı veridir; textContent ile yazılır
    createElement("p", "repo-description", repo.description || "Bu depo için açıklama eklenmemiş."),
    createElement("p", "repo-meta", `${repo.language || "Dil belirtilmemiş"}, ${formatDate(repo.updated_at)}`)
  );
  return card;
}

function getGithubErrorMessage(error) {
  if (error.name === "AbortError") return "GitHub API yanıt vermedi (zaman aşımı). Lütfen tekrar deneyin.";
  if (error.status === 404) return `"${GITHUB_USERNAME}" adlı GitHub kullanıcısı bulunamadı.`;
  if (error.status === 403) return "GitHub API istek sınırı aşıldı. Lütfen birkaç dakika sonra tekrar deneyin.";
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
    const allRepos = await fetchJson(apiUrl);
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

function createCommitList(commits) {
  const list = createElement("ol", "commit-list");
  commits.forEach((item) => {
    const row = createElement("li", "commit-row");
    // Commit mesajının yalnızca ilk satırı (başlığı) gösterilir
    const title = item.commit.message.split("\n")[0];
    row.append(
      createElement("span", "commit-title", title),
      createElement("span", "commit-date", formatDate(item.commit.author.date))
    );
    list.append(row);
  });
  return list;
}

function createActivityBlock(title, content) {
  const block = createElement("div", "activity-block");
  block.append(createElement("h3", "", title), content);
  return block;
}

async function loadSiteActivity() {
  renderStatus(siteActivity, "loading", "Son değişiklikler yükleniyor...");
  const repoUrl = `https://api.github.com/repos/${GITHUB_USERNAME}/${SITE_REPO_NAME}`;

  try {
    // İki istek birbirini beklemeden aynı anda gönderilir
    const [commits, languages] = await Promise.all([
      fetchJson(`${repoUrl}/commits?per_page=${GITHUB_COMMIT_LIMIT}`),
      fetchJson(`${repoUrl}/languages`),
    ]);

    siteActivity.setAttribute("aria-busy", "false");
    siteActivity.replaceChildren(
      createActivityBlock("Bu sitenin son commit'leri", createCommitList(commits)),
      createActivityBlock("Dil dağılımı", createLanguageChart(languages))
    );
  } catch (error) {
    // 404: depo gizli demektir; hata yerine bilgi gösterilir
    if (error.status === 404) {
      siteActivity.setAttribute("aria-busy", "false");
      siteActivity.replaceChildren(
        createElement("p", "empty-state", "Bu sitenin deposu herkese açıldığında son commit'ler burada görünecek.")
      );
      return;
    }
    console.error("Site etkinliği yüklenemedi:", error);
    renderStatus(siteActivity, "error", getGithubErrorMessage(error), loadSiteActivity);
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
  loadSiteActivity();
}
