/*
 * projects.js — Projeler sayfası
 *  - data/data.json'dan projeleri çeker ve kartları dinamik oluşturur
 *  - Arama (input), kategori filtresi (click), sadece favoriler (change)
 *  - GitHub REST API'den herkese açık depoları çeker (API anahtarı gerekmez)
 */

// TODO: Kendi GitHub kullanıcı adınızla değiştirin.
const GITHUB_USERNAME = "octocat";
const GITHUB_REPO_LIMIT = 6;
const ALL_CATEGORIES = "Tümü";

// Sayfanın anlık durumu: filtreler değiştikçe liste bu nesneye göre yeniden çizilir
const projectsState = {
  allProjects: [],
  searchTerm: "",
  activeCategory: ALL_CATEGORIES,
  onlyFavorites: false,
};

const projectsGrid = document.getElementById("projects-grid");
const resultCount = document.getElementById("result-count");
const searchInput = document.getElementById("project-search");
const filterGroup = document.getElementById("filter-group");
const favoritesOnlyCheckbox = document.getElementById("favorites-only");
const reposGrid = document.getElementById("repos-grid");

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

function handleFavoriteChange() {
  // "Sadece favoriler" açıkken favoriden çıkarılan kart listeden kalkmalı
  if (projectsState.onlyFavorites) {
    renderProjects();
  }
}

function renderProjects() {
  const visibleProjects = getVisibleProjects();
  const totalCount = projectsState.allProjects.length;

  resultCount.textContent = `${totalCount} projeden ${visibleProjects.length} tanesi gösteriliyor.`;

  if (visibleProjects.length === 0) {
    const emptyMessage = projectsState.onlyFavorites
      ? "Bu ölçütlere uyan favori proje yok. Kartlardaki 🤍 butonuyla favori ekleyebilirsiniz."
      : "Aramanıza uygun proje bulunamadı. Farklı bir kelime deneyin.";
    projectsGrid.replaceChildren(createElement("p", "empty-state", emptyMessage));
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
  setActiveFilterButton(buttons[0]);
}

function setupProjectControls() {
  // 1) input olayı: her tuş vuruşunda listeyi süz
  searchInput.addEventListener("input", (event) => {
    projectsState.searchTerm = normalizeText(event.target.value);
    renderProjects();
  });

  // 2) click olayı (olay delegasyonu): kategori butonları
  filterGroup.addEventListener("click", (event) => {
    const clickedButton = event.target.closest(".filter-btn");
    if (!clickedButton) return;

    projectsState.activeCategory = clickedButton.dataset.category;
    setActiveFilterButton(clickedButton);
    renderProjects();
  });

  // 3) change olayı: sadece favoriler
  favoritesOnlyCheckbox.addEventListener("change", (event) => {
    projectsState.onlyFavorites = event.target.checked;
    renderProjects();
  });
}

async function loadProjects() {
  renderStatus(projectsGrid, "loading", "Projeler yükleniyor...");
  resultCount.textContent = "";

  try {
    const data = await fetchJson(DATA_URL);
    projectsState.allProjects = data.projects;
    renderFilterButtons(data.projects);
    renderProjects();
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
    createElement("li", "", `⭐ ${repo.stargazers_count}`),
    createElement("li", "", `🍴 ${repo.forks_count}`),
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
  if (error.status === 404) return `"${GITHUB_USERNAME}" adlı GitHub kullanıcısı bulunamadı.`;
  if (error.status === 403) return "GitHub API istek sınırı aşıldı. Lütfen birkaç dakika sonra tekrar deneyin.";
  if (!navigator.onLine) return "İnternet bağlantısı yok gibi görünüyor. Bağlantınızı kontrol edin.";
  return "GitHub depoları yüklenirken bir hata oluştu.";
}

async function loadGithubRepos() {
  renderStatus(reposGrid, "loading", "GitHub depoları yükleniyor...");

  const apiUrl =
    `https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}/repos` +
    `?sort=updated&per_page=${GITHUB_REPO_LIMIT}`;

  try {
    const repos = await fetchJson(apiUrl);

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

setupProjectControls();
setGithubProfileLink();
loadProjects();
loadGithubRepos();
