/*
 * model-map.js — Hangi işi hangi model yapıyor?
 *  - Solda işler, sağda modeller durur; aralarındaki patikalar data.json'daki eşleşmeyi gösterir
 *  - Bir işe dokununca onu yapan modeller, bir modele dokununca yaptığı işler öne çıkar
 */

function createModelMap({ text, jobs, models }, onTry) {
  const section = createElement("section", "detail-wide");
  const map = createElement("div", "model-map");
  const lines = createSvgElement("svg", { class: "model-lines", "aria-hidden": "true" });

  const panel = createElement("div", "model-panel");
  panel.setAttribute("role", "status");

  /* Her düğme: { item, button, isJob }; her patika: { job, model, path } */
  const createNode = (item, isJob) => {
    const button = createElement("button", isJob ? "map-node map-node--job" : "map-node", item.name);
    button.type = "button";
    const node = { item, button, isJob };
    button.addEventListener("click", () => select(node));
    return node;
  };
  const jobNodes = jobs.map((job) => createNode(job, true));
  const modelNodes = models.map((model) => createNode(model, false));

  const links = jobNodes.flatMap((job) =>
    job.item.models.map((id) => {
      const path = createSvgElement("path");
      lines.append(path);
      return { job, model: modelNodes.find((node) => node.item.id === id), path };
    })
  );

  const createColumn = (title, nodes) => {
    const column = createElement("div", "map-column");
    column.setAttribute("role", "group");
    column.setAttribute("aria-label", title);
    column.append(createElement("p", "map-title", title), ...nodes.map(({ button }) => button));
    return column;
  };
  map.append(createColumn("İş", jobNodes), lines, createColumn("Model", modelNodes));

  function renderPanel({ item, isJob }) {
    const parts = [createElement("h3", "", item.name), createElement("p", "", isJob ? item.text : item.role)];
    if (isJob) {
      const outside = createElement("p", "model-outside");
      outside.append(createElement("strong", "", "İnternete giden: "), item.outside || "hiçbir şey");
      parts.push(outside);
    }
    if (item.try) {
      const tryButton = createElement("button", "btn btn-line", `Bunu dene: “${item.try}”`);
      tryButton.type = "button";
      tryButton.addEventListener("click", () => onTry(item.try));
      parts.push(tryButton);
    }
    panel.replaceChildren(...parts);
  }

  function select(selected) {
    const activeLinks = links.filter(({ job, model }) => job === selected || model === selected);
    [...jobNodes, ...modelNodes].forEach((node) => {
      const isLinked = activeLinks.some(({ job, model }) => job === node || model === node);
      node.button.classList.toggle("is-linked", isLinked);
      node.button.setAttribute("aria-pressed", String(node === selected));
    });
    links.forEach((link) => link.path.classList.toggle("is-active", activeLinks.includes(link)));
    activeLinks.forEach(({ path }) => lines.append(path)); // seçili patikalar üstte çizilir
    renderPanel(selected);
  }

  /* Patikalar düğmelerin gerçek yerinden çizilir; ekran boyutu değişince yeniden hesaplanır */
  function drawLines() {
    const box = lines.getBoundingClientRect();
    lines.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    links.forEach(({ job, model, path }) => {
      const [from, to] = [job, model].map(({ button }) => {
        const { top, height } = button.getBoundingClientRect();
        return top + height / 2 - box.top;
      });
      const middle = box.width / 2;
      path.setAttribute("d", `M0 ${from}C${middle} ${from} ${middle} ${to} ${box.width} ${to}`);
    });
  }

  new ResizeObserver(drawLines).observe(map);
  select(jobNodes[0]);
  const layout = createElement("div", "model-layout");
  layout.append(map, panel);
  section.append(createElement("h2", "", "Neler yapıyor, hangi modelle?"), createElement("p", "detail-wide-text", text), layout);
  return section;
}
