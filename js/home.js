/*
 * home.js — Ana sayfa
 *  - data/data.json'dan öne çıkan projeleri ve teknoloji listesini çekip createElement ile oluşturur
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

/* Bir teknoloji satırı: adı, notu ve o teknolojiyi kullandığım projelerin bağlantıları */
function createSkillRow(skill, projects) {
  const row = createElement("li", "skill-row");
  row.append(createElement("h3", "skill-name", skill.name), createElement("p", "skill-note", skill.note));

  const projectLinks = createElement("p", "skill-projects");
  skill.projects
    .map((projectId) => projects.find((project) => project.id === projectId))
    .filter(Boolean)
    .forEach((project) => {
      const link = createElement("a", "", project.title);
      link.href = getProjectUrl(project.id);
      projectLinks.append(link);
    });

  row.append(projectLinks);
  return row;
}

function renderSkills(skills, projects, container) {
  container.setAttribute("aria-busy", "false");
  const list = createElement("ul", "skill-list");
  list.append(...skills.map((skill) => createSkillRow(skill, projects)));
  container.replaceChildren(list);
}

async function loadHomeContent() {
  const featuredGrid = document.getElementById("featured-grid");
  const skillsContainer = document.getElementById("skills-container");
  if (!featuredGrid || !skillsContainer) return;

  renderStatus(featuredGrid, "loading", "Projeler yükleniyor...");
  renderStatus(skillsContainer, "loading", "Teknolojiler yükleniyor...");

  try {
    const data = await loadPortfolioData();
    const skills = Array.isArray(data.skills) ? data.skills : [];
    const projects = Array.isArray(data.projects) ? data.projects : [];

    renderFeaturedProjects(projects, featuredGrid);
    renderSkills(skills, projects, skillsContainer);
  } catch (error) {
    console.error("Ana sayfa verisi yüklenemedi:", error);
    renderStatus(featuredGrid, "error", DATA_ERROR_MESSAGE, loadHomeContent);
    renderStatus(skillsContainer, "error", DATA_ERROR_MESSAGE, loadHomeContent);
  }
}

loadHomeContent();
