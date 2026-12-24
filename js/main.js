/*
 * main.js — Tüm sayfalarda ortak kullanılan kodlar.
 *  - Mobil menü (aç / kapat, dış tıklama, Escape, pencere boyutu)
 *  - Karanlık mod (localStorage'da saklanır, sekmeler arası eşitlenir)
 *  - Kaydırınca header çizgisi
 *  - Ortak yardımcılar: fetchJson, renderStatus, createProjectCard, favoriler
 */

const THEME_STORAGE_KEY = "portfolio-theme";
const FAVORITES_STORAGE_KEY = "portfolio-favorites";
const DATA_URL = "data/data.json";
const DESKTOP_NAV_BREAKPOINT = 768;
const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
const FETCH_TIMEOUT_MS = 10000;
const DATA_ERROR_MESSAGE = "İçerik gösterilemedi. Tekrar dene butonu sayfayı güncel dosyalarla yeniden açar.";
const OFFLINE_MESSAGE = "Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.";
const REFRESH_FLAG = "portfolio-refreshed";

/* ---------- Güvenli localStorage yardımcıları ---------- */
function readFromStorage(key, fallbackValue) {
  try {
    const storedValue = localStorage.getItem(key);
    return storedValue === null ? fallbackValue : JSON.parse(storedValue);
  } catch (error) {
    return fallbackValue;
  }
}

function writeToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn("localStorage'a yazılamadı:", error);
  }
}

function removeFromStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.warn("localStorage'dan silinemedi:", error);
  }
}

/* ---------- DOM yardımcısı: createElement + sınıf + metin ---------- */
function createElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    // Güvenli kodlama: içerik her zaman textContent ile yazılır (innerHTML kullanılmaz)
    element.textContent = text;
  }
  return element;
}

/* SVG öğeleri kendi ad alanıyla oluşturulur */
function createSvgElement(tagName, attributes = {}) {
  const element = document.createElementNS(SVG_NAMESPACE, tagName);
  Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
  return element;
}

/* Yalnızca boş olmayan http/https bağlantılarına izin verir (javascript: vb. engellenir) */
function isSafeUrl(url) {
  if (typeof url !== "string" || url.trim() === "") {
    return false;
  }

  try {
    const parsedUrl = new URL(url, window.location.href);
    return parsedUrl.protocol === "https:" || parsedUrl.protocol === "http:";
  } catch (error) {
    return false;
  }
}

/* ---------- Veri çekme: fetch + async/await + zaman aşımı ---------- */
async function fetchJson(url, { timeoutMs = FETCH_TIMEOUT_MS, ...options } = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { ...options, signal: controller.signal });

    if (!response.ok) {
      const httpError = new Error(`Sunucu ${response.status} durum koduyla yanıt verdi.`);
      httpError.status = response.status;
      throw httpError;
    }

    return await response.json();
  } finally {
    clearTimeout(timeoutId);
  }
}

/*
 * Site verisini data/data.json'dan fetch ile okur; "no-cache" tarayıcının eski kopyayı sormadan kullanmasını önler.
 * index.html çift tıklanarak (file://) açıldığında tarayıcı yerel fetch'e izin vermez;
 * bu durumda data/data.js'teki aynı verinin kopyası kullanılır.
 */
async function loadPortfolioData() {
  try {
    return await fetchJson(DATA_URL, { cache: "no-cache" });
  } catch (error) {
    if (window.PORTFOLIO_DATA) {
      console.warn("data.json okunamadı, data/data.js içindeki yedek veri kullanılıyor.", error);
      return window.PORTFOLIO_DATA;
    }
    throw error;
  }
}

/* ---------- Yükleniyor / hata kutusu ---------- */
function renderStatus(container, type, message, onRetry) {
  if (!container) return;

  container.setAttribute("aria-busy", String(type === "loading"));
  container.replaceChildren();

  const statusBox = createElement("div", `status-box status-box--${type}`);
  statusBox.setAttribute("role", type === "error" ? "alert" : "status");

  if (type === "loading") {
    const spinner = createElement("span", "spinner");
    spinner.setAttribute("aria-hidden", "true");
    statusBox.append(spinner);
  }

  statusBox.append(createElement("p", "", message));

  if (typeof onRetry === "function") {
    const retryButton = createElement("button", "btn btn-outline btn-sm", "Tekrar dene");
    retryButton.type = "button";
    retryButton.addEventListener("click", onRetry);
    statusBox.append(retryButton);
  }

  container.append(statusBox);
}

/*
 * İçerik oluşturulamadığında çağrılır. Olası neden, yeni bir yayından sonra tarayıcının sakladığı eski dosyalardır.
 * Bu yüzden sayfa oturumda bir kez kendiliğinden yenilenir; sorun sürerse hata kutusu gösterilir.
 */
function showDataError(container) {
  if (sessionStorage.getItem(REFRESH_FLAG)) {
    renderStatus(container, "error", DATA_ERROR_MESSAGE, () => refreshSiteFiles(container));
    return;
  }
  sessionStorage.setItem(REFRESH_FLAG, "1");
  refreshSiteFiles(container);
}

/* Sayfanın dosyalarını önbelleği atlayarak yeniden indirir, sonra sayfayı yeniler */
async function refreshSiteFiles(container) {
  renderStatus(container, "loading", "Sayfa güncelleniyor...");
  const files = [...document.querySelectorAll("script[src], link[rel='stylesheet']")].map((file) => file.src || file.href);

  try {
    await Promise.all([window.location.href, ...files].map((url) => fetch(url, { cache: "reload" })));
    window.location.reload();
  } catch (error) {
    console.error("Dosyalar yenilenemedi:", error);
    renderStatus(container, "error", OFFLINE_MESSAGE, () => refreshSiteFiles(container));
  }
}

/* ---------- Favoriler (localStorage) ---------- */
function getFavoriteIds() {
  const favoriteIds = readFromStorage(FAVORITES_STORAGE_KEY, []);
  return Array.isArray(favoriteIds) ? favoriteIds : [];
}

function isFavorite(projectId) {
  return getFavoriteIds().includes(projectId);
}

function toggleFavorite(projectId) {
  const favoriteIds = getFavoriteIds();
  const updatedIds = favoriteIds.includes(projectId)
    ? favoriteIds.filter((id) => id !== projectId)
    : [...favoriteIds, projectId];

  writeToStorage(FAVORITES_STORAGE_KEY, updatedIds);
  return updatedIds.includes(projectId);
}

function createFavoriteButton(project, onFavoriteChange) {
  const button = createElement("button", "fav-btn", "Favori");
  button.type = "button";
  button.setAttribute("aria-label", `Favori: ${project.title}`);

  const showState = (favorite) => {
    button.classList.toggle("is-favorite", favorite);
    button.setAttribute("aria-pressed", String(favorite));
  };
  showState(isFavorite(project.id));

  button.addEventListener("click", () => {
    showState(toggleFavorite(project.id));
    if (typeof onFavoriteChange === "function") {
      onFavoriteChange();
    }
  });
  return button;
}

/* ---------- Proje parçaları (data.json'daki bir nesneden) ---------- */
function getProjectUrl(projectId) {
  return `project.html?id=${encodeURIComponent(projectId)}`;
}

/* "2026-12-22" -> "22 Aralık 2026" */
function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function createTagList(tags) {
  const tagList = createElement("ul", "tag-list");
  tagList.setAttribute("aria-label", "Kullanılan teknolojiler");
  tagList.append(...tags.map((tagName) => createElement("li", "tag", tagName)));
  return tagList;
}

/* Yeni sekmede açılan güvenli bağlantı; adres boş ya da geçersizse null döner */
function createExternalLink(url, text, className, projectTitle) {
  if (!isSafeUrl(url)) return null;

  const link = createElement("a", className, text);
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.setAttribute("aria-label", `${text}: ${projectTitle} (yeni sekmede açılır)`);
  return link;
}

function createProjectCard(project, onFavoriteChange) {
  const card = createElement("article", "project-card");

  const image = createElement("img", `project-image project-color project-color--${project.id}`);
  image.src = project.image;
  image.alt = project.imageAlt;
  image.loading = "lazy";
  image.width = 640;
  image.height = 400;

  // Başlıktaki bağlantı CSS ile bütün kartı kaplar; kartın her yeri tıklanabilir olur
  const title = createElement("h3", "project-title");
  const titleLink = createElement("a", "project-link", project.title);
  titleLink.href = getProjectUrl(project.id);
  title.append(titleLink);

  const footer = createElement("div", "project-footer");
  footer.append(createTagList(project.tags), createFavoriteButton(project, onFavoriteChange));

  const body = createElement("div", "project-body");
  body.append(
    createElement("p", "project-meta", `${project.category}, ${project.year}`),
    title,
    createElement("p", "project-description", project.description)
  );
  // latest alanını GitHub Actions günde bir kez projelerin depolarından getirir
  if (project.latest) {
    body.append(createElement("p", "project-update", `Son güncelleme: ${formatDate(project.latest.date)}`));
  }
  body.append(footer);

  card.append(image, body);
  return card;
}

/* ---------- Karanlık mod ---------- */
function applyThemeMode(isDark, themeButton) {
  document.documentElement.classList.toggle("dark", isDark);

  const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
  if (colorSchemeMeta) {
    colorSchemeMeta.content = isDark ? "dark" : "light";
  }

  if (themeButton) {
    themeButton.textContent = isDark ? "Açık tema" : "Koyu tema";
  }
}

/* Temayı değiştirir, tercihi saklar ve yeni durumu döndürür (terminaldeki "tema" komutu da kullanır) */
function toggleTheme() {
  const isDark = !document.documentElement.classList.contains("dark");
  applyThemeMode(isDark, document.getElementById("theme-toggle"));
  try {
    localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
  } catch (error) {
    console.warn("Tema tercihi kaydedilemedi:", error);
  }
  return isDark;
}

function setupThemeToggle() {
  const themeButton = document.getElementById("theme-toggle");
  if (!themeButton) return;

  applyThemeMode(document.documentElement.classList.contains("dark"), themeButton);

  themeButton.addEventListener("click", toggleTheme);

  // Başka bir sekmede tema değişirse bu sekmeyi de güncelle
  window.addEventListener("storage", (event) => {
    if (event.key !== THEME_STORAGE_KEY) return;
    const isDark =
      event.newValue === "dark" ||
      (event.newValue === null && window.matchMedia("(prefers-color-scheme: dark)").matches);
    applyThemeMode(isDark, themeButton);
  });
}

/* ---------- Mobil menü ---------- */
function setupMobileNav() {
  const navToggle = document.getElementById("nav-toggle");
  const mainNav = document.getElementById("main-nav");
  const siteHeader = document.getElementById("site-header");
  if (!navToggle || !mainNav) return;

  function setMenuOpen(isOpen) {
    mainNav.classList.toggle("is-open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
  }

  navToggle.addEventListener("click", () => {
    setMenuOpen(!mainNav.classList.contains("is-open"));
  });

  // Bir bağlantıya tıklanınca menüyü kapat
  mainNav.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      setMenuOpen(false);
    }
  });

  // Menü dışına tıklanınca kapat
  document.addEventListener("click", (event) => {
    if (
      mainNav.classList.contains("is-open") &&
      siteHeader &&
      !siteHeader.contains(event.target)
    ) {
      setMenuOpen(false);
    }
  });

  // Escape tuşu ile kapat ve odağı butona geri ver
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mainNav.classList.contains("is-open")) {
      setMenuOpen(false);
      navToggle.focus();
    }
  });

  // Masaüstü genişliğine geçilince açık kalan menüyü sıfırla
  window.addEventListener("resize", () => {
    if (window.innerWidth >= DESKTOP_NAV_BREAKPOINT) {
      setMenuOpen(false);
    }
  });
}

/* ---------- Kaydırınca header çizgisi ---------- */
function setupHeaderBorder() {
  const header = document.getElementById("site-header");
  if (!header) return;

  const updateBorder = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
  updateBorder();
  window.addEventListener("scroll", updateBorder, { passive: true });
}

function updateFooterYear() {
  const currentYear = String(new Date().getFullYear());
  document.querySelectorAll(".current-year").forEach((element) => {
    element.textContent = currentYear;
  });
}

/* ---------- Başlat ---------- */
setupThemeToggle();
setupMobileNav();
setupHeaderBorder();
updateFooterYear();
