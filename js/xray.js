/*
 * xray.js — Röntgen modu (bütün sayfalarda)
 *  - Sayfadaki anlamsal etiketleri ve Grid / Flexbox kutularını üstüne çizerek gösterir
 *  - Çizimler ayrı bir katmandadır; sayfanın kendi düzenini değiştirmez
 *  - Alt bilgideki butonla ya da ana sayfadaki denemeyle açılır, Escape ile kapanır
 */

const SEMANTIC_TAGS = ["header", "nav", "main", "section", "article", "aside", "footer", "search", "form"];
// Buton ve bağlantı gibi küçük parçalar gösterilmez; yoksa etiketler üst üste biner
const XRAY_SKIPPED = ".xray-layer, .xray-bar, svg, button, a, label, li, p";
const XRAY_MIN_WIDTH = 90;
const XRAY_MIN_HEIGHT = 40;

let xrayLayer = null;
let xrayObserver = null;

/* Elemanın türünü döndürür: "grid", "flex", "tag" ya da ilgisizse null */
function getXrayKind(element) {
  const { display } = getComputedStyle(element);
  if (display.includes("grid")) return "grid";
  if (display.includes("flex")) return "flex";
  return SEMANTIC_TAGS.includes(element.localName) ? "tag" : null;
}

function describeXrayBox(element, kind) {
  const tag = `<${element.localName}>`;
  if (kind === "tag") return tag;
  if (kind === "flex") return `${tag} Flexbox`;
  const columnCount = getComputedStyle(element).gridTemplateColumns.split(" ").length;
  return `${tag} Grid, ${columnCount} sütun`;
}

function findXrayElements() {
  return [...document.body.querySelectorAll("*")]
    .filter((element) => !element.closest(XRAY_SKIPPED))
    .map((element) => ({ element, kind: getXrayKind(element), box: element.getBoundingClientRect() }))
    .filter(({ kind, box }) => kind && box.width >= XRAY_MIN_WIDTH && box.height >= XRAY_MIN_HEIGHT);
}

function countXrayKinds() {
  const counts = { tag: 0, grid: 0, flex: 0 };
  findXrayElements().forEach(({ element, kind }) => {
    if (SEMANTIC_TAGS.includes(element.localName)) counts.tag += 1;
    if (kind !== "tag") counts[kind] += 1;
  });
  return counts;
}

function drawXrayBoxes() {
  xrayLayer.style.height = `${document.documentElement.scrollHeight}px`;
  xrayLayer.replaceChildren(
    ...findXrayElements().map(({ element, kind, box }) => {
      const frame = createElement("div", `xray-box xray-box--${kind}`);
      // Üst menü kaydırınca yerinde kaldığı için onun kutuları da ekrana sabitlenir
      const isFixed = Boolean(element.closest(".site-header"));
      frame.classList.toggle("is-fixed", isFixed);
      frame.style.left = `${box.left + (isFixed ? 0 : window.scrollX)}px`;
      frame.style.top = `${box.top + (isFixed ? 0 : window.scrollY)}px`;
      frame.style.width = `${box.width}px`;
      frame.style.height = `${box.height}px`;
      frame.append(createElement("span", "xray-label", describeXrayBox(element, kind)));
      return frame;
    })
  );
}

function isXrayOpen() {
  return xrayLayer !== null;
}

function createXrayBar() {
  const bar = createElement("div", "xray-bar");
  bar.setAttribute("role", "status");
  const legend = createElement("ul", "xray-legend");
  legend.append(
    createElement("li", "xray-key xray-key--tag", "Anlamsal etiket"),
    createElement("li", "xray-key xray-key--grid", "Grid"),
    createElement("li", "xray-key xray-key--flex", "Flexbox")
  );
  const closeButton = createElement("button", "btn btn-solid btn-sm", "Röntgeni kapat");
  closeButton.type = "button";
  closeButton.addEventListener("click", () => toggleXray(false));
  bar.append(legend, closeButton);
  return bar;
}

function toggleXray(shouldOpen = !isXrayOpen()) {
  if (shouldOpen === isXrayOpen()) return;

  if (shouldOpen) {
    xrayLayer = createElement("div", "xray-layer");
    xrayLayer.setAttribute("aria-hidden", "true");
    document.body.append(xrayLayer, createXrayBar());
    drawXrayBoxes();
    // Pencere boyutu ya da içerik değişince kutular yeniden çizilir
    xrayObserver = new ResizeObserver(drawXrayBoxes);
    xrayObserver.observe(document.querySelector("main"));
  } else {
    xrayObserver.disconnect();
    xrayLayer.remove();
    xrayLayer = null;
    document.querySelector(".xray-bar").remove();
  }

  document.documentElement.classList.toggle("is-xray", shouldOpen);
  document.querySelectorAll("[data-xray-toggle]").forEach((button) => {
    button.setAttribute("aria-pressed", String(shouldOpen));
  });
}

/* "Kişisel Portfolyo" denemesi: sayfanın kendi yapısını sayar ve röntgeni açar */
function createXrayDemo() {
  const demo = createElement("div", "demo demo-xray");
  const button = createElement("button", "btn btn-solid btn-large", "Bu sayfanın röntgenini çek");
  button.type = "button";
  button.dataset.xrayToggle = "";
  button.setAttribute("aria-pressed", "false");

  const list = createElement("dl", "xray-counts");
  const showCounts = () => {
    const counts = countXrayKinds();
    list.replaceChildren(
      ...[
        ["anlamsal etiket", counts.tag],
        ["Grid kutusu", counts.grid],
        ["Flexbox kutusu", counts.flex],
      ].map(([name, count]) => {
        const row = createElement("div", "xray-count");
        row.append(createElement("dt", "", name), createElement("dd", "", String(count)));
        return row;
      })
    );
  };

  demo.append(button, list, createElement("p", "demo-note", "Escape tuşuyla kapanır. Her sayfanın altındaki bağlantıyla da açılır."));
  // Sayım, sayfanın kalanı yerleştikten sonra yapılır
  setTimeout(showCounts, 400);
  return demo;
}

document.addEventListener("click", (event) => {
  if (event.target.closest("[data-xray-toggle]")) toggleXray();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && isXrayOpen()) toggleXray(false);
});
