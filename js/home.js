/*
 * home.js — Ana sayfa
 *  - Üzerinde çalışılan projeleri görüntüsüyle öne çıkarır (data.json'da "home" alanı olanlar)
 *  - Diğer projeleri liste olarak gösterir
 */

function createFeature(project) {
  const feature = createElement("article", "feature");

  const image = createElement("img", "feature-image");
  Object.assign(image, project.home.image, { loading: "lazy" });

  const link = createElement("a", "feature-link", "İncele ve dene");
  link.href = getProjectUrl(project.id);
  link.setAttribute("aria-label", `İncele ve dene: ${project.title}`);
  const linkRow = document.createElement("p");
  linkRow.append(link);

  const text = document.createElement("div");
  text.append(createElement("h3", "", project.title), createElement("p", "", project.home.text), linkRow);
  feature.append(image, text);
  return feature;
}

async function loadHomeContent() {
  const features = document.getElementById("features");
  const otherProjects = document.getElementById("other-projects");
  if (!features || !otherProjects) return;
  renderStatus(features, "loading", "Projeler yükleniyor...");

  try {
    const { projects } = await loadPortfolioData();
    const featured = projects
      .filter((project) => project.home)
      .sort((first, second) => first.home.order - second.home.order);

    features.setAttribute("aria-busy", "false");
    features.replaceChildren(...featured.map(createFeature));
    otherProjects.replaceChildren(
      ...projects.filter((project) => !project.home).map((project) => createProjectCard(project))
    );
  } catch (error) {
    console.error("Ana sayfa verisi yüklenemedi:", error);
    renderStatus(features, "error", DATA_ERROR_MESSAGE, loadHomeContent);
  }
}

loadHomeContent();
