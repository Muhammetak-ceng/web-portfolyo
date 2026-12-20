/*
 * home.js — Ana sayfa
 *  - Hero'daki rol yazısını belirli aralıklarla değiştirir
 *  - data/data.json'dan yetenekleri ve öne çıkan projeleri çekip createElement ile oluşturur
 */

const HERO_ROLES = ["Web Geliştirici", "Frontend Meraklısı", "Mobil Uygulama Geliştirici", "Mühendis Adayı"];
const ROLE_CHANGE_INTERVAL_MS = 2800;

function startRoleRotation() {
  const roleElement = document.getElementById("hero-role");
  if (!roleElement) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return;

  let roleIndex = 0;

  setInterval(() => {
    // Sekme arka plandayken gereksiz DOM güncellemesini atla
    if (document.hidden) return;

    roleElement.classList.add("is-changing");

    // Solma animasyonu bitince yazıyı değiştir ve geri göster
    setTimeout(() => {
      roleIndex = (roleIndex + 1) % HERO_ROLES.length;
      roleElement.textContent = HERO_ROLES[roleIndex];
      roleElement.classList.remove("is-changing");
    }, 300);
  }, ROLE_CHANGE_INTERVAL_MS);
}

function createSkillCard(skill) {
  const card = createElement("article", "skill-card");

  const icon = createElement("span", "skill-icon", skill.icon);
  icon.setAttribute("aria-hidden", "true");

  const name = createElement("h3", "skill-name", skill.name);
  const category = createElement("span", "skill-category", `${skill.category} · %${skill.level}`);

  const meter = createElement("div", "skill-meter");
  meter.setAttribute("role", "progressbar");
  meter.setAttribute("aria-label", `${skill.name} seviyesi`);
  meter.setAttribute("aria-valuemin", "0");
  meter.setAttribute("aria-valuemax", "100");
  meter.setAttribute("aria-valuenow", String(skill.level));

  const meterFill = createElement("div", "skill-meter-fill");
  meterFill.style.width = `${skill.level}%`;
  meter.append(meterFill);

  card.append(icon, name, category, meter);
  return card;
}

function renderSkills(skills, container) {
  container.setAttribute("aria-busy", "false");
  container.replaceChildren(...skills.map(createSkillCard));
}

function renderFeaturedProjects(projects, container) {
  container.setAttribute("aria-busy", "false");
  const featuredProjects = projects.filter((project) => project.featured);

  if (featuredProjects.length === 0) {
    container.replaceChildren(createElement("p", "empty-state", "Henüz öne çıkan proje yok."));
    return;
  }

  container.replaceChildren(...featuredProjects.map((project) => createProjectCard(project)));
}

function updateStats(skills, projects) {
  const projectCount = document.getElementById("stat-projects");
  const skillCount = document.getElementById("stat-skills");
  if (projectCount) projectCount.textContent = String(projects.length);
  if (skillCount) skillCount.textContent = String(skills.length);
}

async function loadHomeContent() {
  const skillsGrid = document.getElementById("skills-grid");
  const featuredGrid = document.getElementById("featured-grid");
  if (!skillsGrid || !featuredGrid) return;

  renderStatus(skillsGrid, "loading", "Yetenekler yükleniyor...");
  renderStatus(featuredGrid, "loading", "Projeler yükleniyor...");

  try {
    const data = await loadPortfolioData();
    const skills = Array.isArray(data.skills) ? data.skills : [];
    const projects = Array.isArray(data.projects) ? data.projects : [];

    renderSkills(skills, skillsGrid);
    renderFeaturedProjects(projects, featuredGrid);
    updateStats(skills, projects);
  } catch (error) {
    console.error("Ana sayfa verisi yüklenemedi:", error);
    const message = "Veriler yüklenemedi. Siteyi bir sunucu üzerinden (ör. Live Server) açtığınızdan emin olun.";
    renderStatus(skillsGrid, "error", message, loadHomeContent);
    renderStatus(featuredGrid, "error", message, loadHomeContent);
  }
}

startRoleRotation();
loadHomeContent();
