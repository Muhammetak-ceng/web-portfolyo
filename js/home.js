/*
 * home.js — Ana sayfa
 *  - Proje adasını (js/island-map.js) kurar
 *  - Seçilen durağın projesini haritanın yanındaki kartta gösterir
 */

const FIRST_STOP_ID = "yerel-llm";

function createStopImage(project) {
  const image = createElement("img", `stop-image project-color project-color--${project.id}`);
  Object.assign(image, { src: project.image, alt: project.imageAlt, width: 640, height: 400 });
  return image;
}

function createStepButton(text, label, onClick) {
  const button = createElement("button", "btn btn-outline", text);
  button.type = "button";
  if (label) button.setAttribute("aria-label", label);
  button.addEventListener("click", onClick);
  return button;
}

/* Kartın yazısı ve görseli her seçimde yeniden oluşturulur */
function renderStop(container, stop, index) {
  const { project } = stop;
  const title = createElement("h2", "stop-title");
  title.append(createElement("span", "stop-number", String(index + 1)), project.title);

  container.replaceChildren(
    createStopImage(project),
    createElement("p", "stop-meta", `${project.period}, ${stop.height} commit`),
    title,
    createElement("p", "", project.stop.text)
  );
}

function setupIsland(data, container) {
  const card = document.getElementById("stop-card");
  const content = createElement("div", "stop-content");
  content.setAttribute("aria-live", "polite");
  const link = createElement("a", "btn btn-primary", "İncele ve dene");

  const showStop = (stop, index) => {
    renderStop(content, stop, index);
    link.href = getProjectUrl(stop.id);
    link.setAttribute("aria-label", `İncele ve dene: ${stop.project.title}`);
  };

  const map = createIslandMap({
    projects: data.projects,
    nextGoal: data.nextGoal,
    activeId: FIRST_STOP_ID,
    onSelect: showStop,
  });

  // Butonlar yerinde kalır; böylece klavyeyle art arda basılabilir
  const actions = createElement("div", "stop-actions");
  actions.append(
    link,
    createStepButton("←", "Önceki durak", () => map.selectNext(-1)),
    createStepButton("→", "Sonraki durak", () => map.selectNext(1))
  );
  card.replaceChildren(content, actions);
  card.hidden = false;

  const controls = createElement("div", "island-controls");
  controls.append(
    createElement("p", "", "Sürükleyerek çevir, bir durağa dokun."),
    createStepButton("Sola çevir", "", () => map.turn(-1)),
    createStepButton("Sağa çevir", "", () => map.turn(1))
  );

  container.setAttribute("aria-busy", "false");
  container.replaceChildren(map.element, controls);

  const firstIndex = map.stops.findIndex((stop) => stop.id === FIRST_STOP_ID);
  showStop(map.stops[firstIndex], firstIndex);
}

async function loadHomeContent() {
  const container = document.getElementById("island");
  if (!container) return;
  renderStatus(container, "loading", "Ada yükleniyor...");

  try {
    setupIsland(await loadPortfolioData(), container);
  } catch (error) {
    console.error("Ana sayfa verisi yüklenemedi:", error);
    renderStatus(container, "error", DATA_ERROR_MESSAGE, loadHomeContent);
  }
}

loadHomeContent();
