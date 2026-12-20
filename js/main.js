/*
 * main.js — Tüm sayfalarda ortak kullanılan kodlar.
 *  - Mobil menü (aç / kapat, dış tıklama, Escape, pencere boyutu)
 *  - Karanlık mod (localStorage'da saklanır, sekmeler arası eşitlenir)
 *  - Kaydırınca beliren bölümler ve header gölgesi
 *  - Ortak yardımcılar: fetchJson, renderStatus, createProjectCard, favoriler
 */

const THEME_STORAGE_KEY = "portfolio-theme";
const FAVORITES_STORAGE_KEY = "portfolio-favorites";
const DATA_URL = "data/data.json";
const DESKTOP_NAV_BREAKPOINT = 768;
const FETCH_TIMEOUT_MS = 10000;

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
async function fetchJson(url) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(url, { signal: controller.signal });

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
 * Site verisini data/data.json'dan fetch ile okur.
 * index.html çift tıklanarak (file://) açıldığında tarayıcı yerel fetch'e izin vermez;
 * bu durumda data/data.js'teki aynı verinin kopyası kullanılır.
 */
async function loadPortfolioData() {
  try {
    return await fetchJson(DATA_URL);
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
    const retryButton = createElement("button", "btn btn-outline btn-sm", "Tekrar dene ↻");
    retryButton.type = "button";
    retryButton.addEventListener("click", onRetry);
    statusBox.append(retryButton);
  }

  container.append(statusBox);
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

function updateFavoriteButton(button, projectTitle, favorite) {
  button.classList.toggle("is-favorite", favorite);
  button.setAttribute("aria-pressed", String(favorite));
  button.setAttribute(
    "aria-label",
    favorite ? `${projectTitle} projesini favorilerden çıkar` : `${projectTitle} projesini favorilere ekle`
  );
  button.textContent = favorite ? "❤️" : "🤍";
}

/* ---------- Proje kartı (data.json'daki bir nesneden) ---------- */
function createProjectCard(project, onFavoriteChange) {
  const card = createElement("article", "project-card");

  // Görsel alanı
  const media = createElement("div", "project-media");
  const image = document.createElement("img");
  image.src = project.image;
  image.alt = project.imageAlt;
  image.loading = "lazy";
  image.width = 640;
  image.height = 400;
  media.append(image, createElement("span", "project-category", project.category));

  // Metin alanı
  const body = createElement("div", "project-body");
  const title = createElement("h3", "project-title", project.title);
  const year = createElement("span", "project-year", `${project.year} yılı`);
  const description = createElement("p", "project-description", project.description);

  const tagList = createElement("ul", "tag-list");
  tagList.setAttribute("aria-label", "Kullanılan teknolojiler");
  project.tags.forEach((tagName) => {
    tagList.append(createElement("li", "tag", tagName));
  });

  // Bağlantılar ve favori butonu
  const footer = createElement("div", "project-footer");

  if (isSafeUrl(project.demoUrl)) {
    const demoLink = createElement("a", "btn btn-primary btn-sm", "İncele");
    demoLink.href = project.demoUrl;
    demoLink.target = "_blank";
    demoLink.rel = "noopener noreferrer";
    demoLink.setAttribute("aria-label", `${project.title} projesini incele (yeni sekmede açılır)`);
    footer.append(demoLink);
  }

  if (isSafeUrl(project.repoUrl)) {
    const repoLink = createElement("a", "btn btn-outline btn-sm", "Kod");
    repoLink.href = project.repoUrl;
    repoLink.target = "_blank";
    repoLink.rel = "noopener noreferrer";
    repoLink.setAttribute("aria-label", `${project.title} kaynak kodu (yeni sekmede açılır)`);
    footer.append(repoLink);
  }

  const favoriteButton = createElement("button", "fav-btn");
  favoriteButton.type = "button";
  updateFavoriteButton(favoriteButton, project.title, isFavorite(project.id));

  favoriteButton.addEventListener("click", () => {
    const nowFavorite = toggleFavorite(project.id);
    updateFavoriteButton(favoriteButton, project.title, nowFavorite);
    if (typeof onFavoriteChange === "function") {
      onFavoriteChange(project.id, nowFavorite);
    }
  });
  footer.append(favoriteButton);

  body.append(title, year, description, tagList, footer);
  card.append(media, body);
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
    const icon = themeButton.querySelector(".theme-icon");
    if (icon) {
      icon.textContent = isDark ? "☀️" : "🌙";
    }
    themeButton.setAttribute("aria-label", isDark ? "Aydınlık moda geç" : "Karanlık moda geç");
    themeButton.setAttribute("aria-pressed", String(isDark));
  }
}

function setupThemeToggle() {
  const themeButton = document.getElementById("theme-toggle");
  if (!themeButton) return;

  applyThemeMode(document.documentElement.classList.contains("dark"), themeButton);

  themeButton.addEventListener("click", () => {
    const darkActive = !document.documentElement.classList.contains("dark");
    applyThemeMode(darkActive, themeButton);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkActive ? "dark" : "light");
    } catch (error) {
      console.warn("Tema tercihi kaydedilemedi:", error);
    }
  });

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

/* ---------- Kaydırma efektleri ---------- */
function setupHeaderShadow() {
  const header = document.getElementById("site-header");
  if (!header) return;

  const updateShadow = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
  updateShadow();
  window.addEventListener("scroll", updateShadow, { passive: true });
}

function setupScrollReveal() {
  const revealElements = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window)) {
    revealElements.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealElements.forEach((element) => observer.observe(element));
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
setupHeaderShadow();
setupScrollReveal();
updateFooterYear();
