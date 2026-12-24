/*
 * home.js — Ana sayfa
 *  - Üzerinde çalışılan projeleri, sayfada çalışan denemeleriyle birlikte gösterir ("homeOrder" değeri olanlar)
 *  - Diğer projeleri kart olarak listeler
 *  - Hepsi data/data.json'dan createElement ile oluşturulur
 */

function createPicture({ src, alt, width, height }) {
  const image = createElement("img", "exhibit-picture");
  Object.assign(image, { src, alt, width, height, loading: "lazy" });
  return image;
}

function createExhibit(project, data) {
  const [demoInfo] = project.demos;
  const section = createElement("section", `exhibit project-color project-color--${project.id}`);
  const titleId = `exhibit-${project.id}`;
  section.setAttribute("aria-labelledby", titleId);

  const title = createElement("h2", "", demoInfo.title);
  title.id = titleId;
  const link = createElement("a", "exhibit-link", `${project.title} projesini incele`);
  link.href = getProjectUrl(project.id);

  const header = createElement("header", "exhibit-header");
  header.append(title, createElement("p", "exhibit-text", demoInfo.text), link);

  // Galerisinde "onHome" işaretli bir ekran görüntüsü varsa başlığın yanında gösterilir
  const picture = (project.gallery || []).find((item) => item.onHome);
  if (picture) {
    header.classList.add("exhibit-header--picture");
    header.append(createPicture(picture));
  }

  const inner = createElement("div", "container exhibit-inner");
  inner.append(header, createDemo(demoInfo, data));
  section.append(inner);
  return section;
}

async function loadHomeContent() {
  const exhibits = document.getElementById("exhibits");
  const otherProjects = document.getElementById("other-projects");
  if (!exhibits || !otherProjects) return;
  renderStatus(exhibits, "loading", "Projeler yükleniyor...");

  try {
    const data = await loadPortfolioData();
    const highlighted = data.projects
      .filter((project) => project.homeOrder)
      .sort((first, second) => first.homeOrder - second.homeOrder);
    const others = data.projects.filter((project) => !project.homeOrder);

    exhibits.setAttribute("aria-busy", "false");
    exhibits.replaceChildren(...highlighted.map((project) => createExhibit(project, data)));
    otherProjects.replaceChildren(...others.map((project) => createProjectCard(project)));
  } catch (error) {
    console.error("Ana sayfa verisi yüklenemedi:", error);
    renderStatus(exhibits, "error", DATA_ERROR_MESSAGE, loadHomeContent);
  }
}

loadHomeContent();
