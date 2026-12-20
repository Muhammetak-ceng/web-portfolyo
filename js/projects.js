/*
 * projects.js — Projeler sayfası
 *  - data/data.json'dan projeleri çeker ve kartları dinamik oluşturur
 *  - Arama (input), kategori filtresi (click), sadece favoriler (change)
 *  - GitHub REST API'den herkese açık depoları çeker (API anahtarı gerekmez)
 */

const GITHUB_USERNAME = "Muhammetak-ceng";
const GITHUB_REPO_LIMIT = 6;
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
      ? "Bu ölçütlere uyan favori proje yok. Kartlardaki 🤍 butonuyla favori ekleyebilirsiniz."
      : "Aramanıza uygun proje bulunamadı. Farklı bir kelime deneyin.";
    emptyBox.append(createElement("p", "", emptyMessage));

    const resetButton = createElement("button", "btn btn-outline btn-sm", "Filtreleri sıfırla");
    resetButton.type = "button";
    resetButton.addEventListener("click", resetFilters);
    emptyBox.append(resetButton);

    projectsGrid.replaceChildren(emptyBox);
    return;
  }

  projectsGrid.replaceChildren(
    ...visibleProjects.map((project) => createProjectCard(project, handleFavoriteChange))
  );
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
    renderProjects(true);
  });

  // 3) change olayı: sadece favoriler
  favoritesOnlyCheckbox.addEventListener("change", (event) => {
    projectsState.onlyFavorites = event.target.checked;
    renderProjects(true);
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
    const data = await fetchJson(DATA_URL);
    projectsState.allProjects = Array.isArray(data.projects) ? data.projects : [];
    renderFilterButtons(projectsState.allProjects);
    updateFavoritesCount();
    renderProjects(false);
  } catch (error) {
    console.error("Projeler yüklenemedi:", error);
    renderStatus(
      projectsGrid,
      "error",
      "Projeler yüklenemedi. Siteyi bir sunucu üzerinden (ör. Live Server) açtığınızdan emin olun.",
      loadProjects
    );
  }
}

/* ---------- GitHub API ---------- */
function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
}

function createRepoCard(repo) {
  const card = createElement("article", "repo-card");

  const name = createElement("h3", "repo-name", repo.name);
  // API'den gelen açıklama dış kaynaklı veridir; textContent ile yazılır
  const description = createElement("p", "repo-description", repo.description || "Bu depo için açıklama eklenmemiş.");

  const meta = createElement("ul", "repo-meta");
  meta.setAttribute("aria-label", "Depo bilgileri");
  meta.append(
    createElement("li", "", `💻 ${repo.language || "Belirtilmemiş"}`),
    createElement("li", "", `⭐ ${repo.stargazers_count ?? 0}`),
    createElement("li", "", `🍴 ${repo.forks_count ?? 0}`),
    createElement("li", "", `🕒 ${formatDate(repo.updated_at)}`)
  );

  card.append(name, description, meta);

  if (isSafeUrl(repo.html_url)) {
    const link = createElement("a", "repo-link", "GitHub'da görüntüle →");
    link.href = repo.html_url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", `${repo.name} deposunu GitHub'da görüntüle (yeni sekmede açılır)`);
    card.append(link);
  }

  return card;
}

function getGithubErrorMessage(error) {
  if (error.name === "AbortError") return "GitHub API yanıt vermedi (zaman aşımı). Lütfen tekrar deneyin.";
  if (error.status === 404) return `"${GITHUB_USERNAME}" adlı GitHub kullanıcısı bulunamadı.`;
  if (error.status === 403) return "GitHub API istek sınırı aşıldı. Lütfen birkaç dakika sonra tekrar deneyin.";
  if (!navigator.onLine) return "İnternet bağlantısı yok gibi görünüyor. Bağlantınızı kontrol edin.";
  return "GitHub depoları yüklenirken bir hata oluştu.";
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

    reposGrid.replaceChildren(...repos.map(createRepoCard));
  } catch (error) {
    console.error("GitHub depoları yüklenemedi:", error);
    renderStatus(reposGrid, "error", getGithubErrorMessage(error), loadGithubRepos);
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
}
