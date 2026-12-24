/*
 * tree.js — "Tarif Maliyet Hesaplayıcı" denemesi
 *  - Fiyatları bir B+ ağacında tutar: her düğümde en çok MAX_KEYS sayı bulunur, dolan düğüm ikiye bölünür
 *  - Bütün sayılar en alttaki yapraklardadır; üst düğümler yalnızca yol gösterir
 *  - Ağaç SVG ile çizilir, düğümler eski yerinden yeni yerine kayar
 */

const MAX_KEYS = 3;
const MAX_TREE_SIZE = 18;
// Örnek fiyatlar öyle seçildi ki ilk ekleme (72) hem yaprağı hem kökü böler
const START_PRICES = [45, 120, 80, 20, 155, 95, 60, 32, 140, 110, 68];
const TREE_SHAPE = { keyWidth: 48, nodeHeight: 44, gap: 18, levelHeight: 96, padding: 14 };
const TREE_MOVE_MS = 450;
const MAX_TREE_SCALE = 1.5;
const SVG_NAMESPACE = "http://www.w3.org/2000/svg";

/* ---------- Veri yapısı ---------- */
let nextNodeId = 1;

function createTreeNode(keys, children = null) {
  nextNodeId += 1;
  return { id: nextNodeId, keys, children };
}

/* Aranan sayının hangi alt düğümde olduğunu bulur */
function findChildIndex(node, key) {
  const index = node.keys.findIndex((nodeKey) => key < nodeKey);
  return index === -1 ? node.keys.length : index;
}

/* Kökten yaprağa kadar geçilen düğümler */
function findTreePath(root, key) {
  const path = [root];
  while (path[path.length - 1].children) {
    const node = path[path.length - 1];
    path.push(node.children[findChildIndex(node, key)]);
  }
  return path;
}

/* Dolu düğümü ortadan böler. Yaprakta ortadaki sayı aşağıda da kalır, üst düğümlerde yukarı taşınır. */
function splitTreeNode(node) {
  const middle = Math.ceil(node.keys.length / 2);
  const promotedKey = node.keys[middle];
  const right = node.children
    ? createTreeNode(node.keys.slice(middle + 1), node.children.slice(middle + 1))
    : createTreeNode(node.keys.slice(middle));

  node.keys = node.keys.slice(0, middle);
  if (node.children) node.children = node.children.slice(0, middle + 1);
  return { promotedKey, right };
}

/* Sayıyı ekler; yeni kökü ve kaç düğümün bölündüğünü döndürür */
function insertIntoTree(root, key) {
  const path = findTreePath(root, key);
  const leaf = path[path.length - 1];
  leaf.keys = [...leaf.keys, key].sort((first, second) => first - second);

  let splitCount = 0;
  let newRoot = root;
  for (let depth = path.length - 1; depth >= 0 && path[depth].keys.length > MAX_KEYS; depth -= 1) {
    const { promotedKey, right } = splitTreeNode(path[depth]);
    splitCount += 1;
    if (depth === 0) {
      newRoot = createTreeNode([promotedKey], [root, right]);
    } else {
      const parent = path[depth - 1];
      const position = findChildIndex(parent, promotedKey);
      parent.keys.splice(position, 0, promotedKey);
      parent.children.splice(position + 1, 0, right);
    }
  }
  return { root: newRoot, splitCount };
}

/* ---------- Yerleşim: yapraklar yan yana, üst düğümler çocuklarının ortasında ---------- */
function layoutTree(root) {
  const boxes = [];
  const links = [];
  let nextX = 0;
  let depthCount = 0;

  function place(node, depth) {
    depthCount = Math.max(depthCount, depth + 1);
    const width = node.keys.length * TREE_SHAPE.keyWidth;
    const box = { node, width, x: 0, y: depth * TREE_SHAPE.levelHeight };

    if (node.children) {
      const childBoxes = node.children.map((child) => place(child, depth + 1));
      const first = childBoxes[0];
      const last = childBoxes[childBoxes.length - 1];
      box.x = (first.x + last.x + last.width) / 2 - width / 2;
      childBoxes.forEach((child, index) => links.push({ from: box, to: child, index }));
    } else {
      box.x = nextX;
      nextX += width + TREE_SHAPE.gap;
    }
    boxes.push(box);
    return box;
  }

  place(root, 0);
  return {
    boxes,
    links,
    width: nextX - TREE_SHAPE.gap,
    height: (depthCount - 1) * TREE_SHAPE.levelHeight + TREE_SHAPE.nodeHeight,
  };
}

function createSvgElement(tagName, attributes = {}) {
  const element = document.createElementNS(SVG_NAMESPACE, tagName);
  Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
  return element;
}

function createTreeBox(box, pathIds, activeKey) {
  const { keyWidth, nodeHeight } = TREE_SHAPE;
  const group = createSvgElement("g", { class: box.node.children ? "tree-node" : "tree-node tree-node--leaf" });
  if (pathIds.has(box.node.id)) group.classList.add("is-on-path");

  group.append(createSvgElement("rect", { width: box.width, height: nodeHeight, rx: 6 }));
  box.node.keys.forEach((key, index) => {
    if (key === activeKey && !box.node.children) {
      group.append(
        createSvgElement("rect", { class: "tree-active", x: index * keyWidth, width: keyWidth, height: nodeHeight, rx: 6 })
      );
    }
    const text = createSvgElement("text", { x: (index + 0.5) * keyWidth, y: nodeHeight / 2 + 6, "text-anchor": "middle" });
    text.textContent = key;
    group.append(text);
  });
  return group;
}

/* ---------- Arayüz ---------- */
function createTreeDemo() {
  const demo = createElement("div", "demo demo-tree");

  const form = createElement("form", "tree-form");
  const label = createElement("label", "", "Tarif maliyeti (TL)");
  label.htmlFor = "tree-price";
  const input = createElement("input", "form-control");
  Object.assign(input, { type: "number", id: "tree-price", name: "price", min: "1", max: "999", inputMode: "numeric" });
  input.value = "72";
  const addButton = createElement("button", "btn btn-solid", "Ekle");
  addButton.type = "submit";
  const findButton = createElement("button", "btn btn-line", "Bul");
  const randomButton = createElement("button", "btn btn-line", "Rastgele ekle");
  const resetButton = createElement("button", "btn btn-line", "Baştan");
  [findButton, randomButton, resetButton].forEach((button) => {
    button.type = "button";
  });
  const row = createElement("div", "demo-buttons");
  row.append(input, addButton, findButton, randomButton, resetButton);
  form.append(label, row);

  const message = createElement("p", "demo-message");
  message.setAttribute("role", "status");

  const canvas = createElement("div", "tree-canvas");
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "group");
  canvas.setAttribute("aria-label", "B+ ağacı çizimi, yana kaydırılabilir");
  const svg = createSvgElement("svg", { role: "img" });
  canvas.append(svg);

  let root = createTreeNode([]);
  let positions = new Map(); // düğüm id'si -> ekrandaki son yeri
  let frameId = 0;
  let treeSize = { width: 1, height: 1 };
  let treeScale = 1;

  /* Ağaç, yer varsa büyütülür; dar ekranda küçültülmez, yana kaydırılır */
  function fitTree() {
    treeScale = Math.min(Math.max(canvas.clientWidth / treeSize.width, 1), MAX_TREE_SCALE);
    svg.setAttribute("width", treeSize.width * treeScale);
    svg.setAttribute("height", treeSize.height * treeScale);
  }

  const getAllKeys = (node = root) => (node.children ? node.children.flatMap((child) => getAllKeys(child)) : node.keys);

  function draw({ path = [], activeKey = null } = {}) {
    cancelAnimationFrame(frameId);
    const { boxes, links, width, height } = layoutTree(root);
    const { padding, keyWidth, nodeHeight } = TREE_SHAPE;
    const fullWidth = width + padding * 2;
    const fullHeight = height + padding * 2;
    svg.setAttribute("viewBox", `${-padding} ${-padding} ${fullWidth} ${fullHeight}`);
    treeSize = { width: fullWidth, height: fullHeight };
    fitTree();
    svg.setAttribute("aria-label", `Yapraklardaki fiyatlar, küçükten büyüğe: ${getAllKeys().join(", ")}`);

    const pathIds = new Set(path.map((node) => node.id));
    const lines = links.map(({ from, to }) => {
      const line = createSvgElement("line", { class: "tree-link" });
      if (pathIds.has(from.node.id) && pathIds.has(to.node.id)) line.classList.add("is-on-path");
      return line;
    });
    // B+ ağacında yapraklar birbirine de bağlıdır; fiyatlar bu yolla sırayla okunur
    const leaves = boxes.filter((box) => !box.node.children);
    const leafLines = leaves.slice(1).map(() => createSvgElement("line", { class: "tree-link tree-link--leaf" }));
    const groups = boxes.map((box) => createTreeBox(box, pathIds, activeKey));
    svg.replaceChildren(...lines, ...leafLines, ...groups);

    // Yeni düğümler, bölündükleri yerin yakınından (solundaki düğümden) çıkar
    const starts = new Map();
    let previousStart = null;
    boxes.forEach((box) => {
      const start = positions.get(box.node.id) || previousStart || { x: box.x, y: box.y };
      starts.set(box.node.id, start);
      previousStart = start;
    });

    function moveTo(progress) {
      const current = new Map();
      boxes.forEach((box, index) => {
        const start = starts.get(box.node.id);
        const x = start.x + (box.x - start.x) * progress;
        const y = start.y + (box.y - start.y) * progress;
        current.set(box.node.id, { x, y });
        groups[index].setAttribute("transform", `translate(${x} ${y})`);
      });
      links.forEach(({ from, to, index }, linkIndex) => {
        const start = current.get(from.node.id);
        const end = current.get(to.node.id);
        lines[linkIndex].setAttribute("x1", start.x + index * keyWidth);
        lines[linkIndex].setAttribute("y1", start.y + nodeHeight);
        lines[linkIndex].setAttribute("x2", end.x + to.width / 2);
        lines[linkIndex].setAttribute("y2", end.y);
      });
      leafLines.forEach((line, index) => {
        const left = current.get(leaves[index].node.id);
        const right = current.get(leaves[index + 1].node.id);
        line.setAttribute("x1", left.x + leaves[index].width);
        line.setAttribute("y1", left.y + nodeHeight / 2);
        line.setAttribute("x2", right.x);
        line.setAttribute("y2", right.y + nodeHeight / 2);
      });
      positions = current;
    }

    if (positions.size === 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      moveTo(1);
      return;
    }
    const startTime = performance.now();
    const animate = (now) => {
      const time = Math.min((now - startTime) / TREE_MOVE_MS, 1);
      moveTo(1 - (1 - time) ** 3); // sona doğru yavaşlar
      if (time < 1) frameId = requestAnimationFrame(animate);
    };
    moveTo(0);
    frameId = requestAnimationFrame(animate);
  }

  /* Dar ekranda ilgili yaprağı görünür alana getirir */
  function scrollToKey(key) {
    const box = layoutTree(root).boxes.find(({ node }) => !node.children && node.keys.includes(key));
    if (box) canvas.scrollTo({ left: (box.x + box.width / 2) * treeScale - canvas.clientWidth / 2, behavior: "smooth" });
  }

  function addPrice(price) {
    if (getAllKeys().includes(price)) {
      message.textContent = `${price} ağaçta zaten var.`;
      return;
    }
    if (getAllKeys().length >= MAX_TREE_SIZE) {
      message.textContent = "Ağaç ekrana sığmayacak kadar büyüdü. Baştan başlayabilirsin.";
      return;
    }
    const result = insertIntoTree(root, price);
    const grew = result.root !== root;
    root = result.root;
    draw({ path: findTreePath(root, price), activeKey: price });
    scrollToKey(price);

    if (result.splitCount === 0) message.textContent = `${price} eklendi. Yaprakta yer vardı, bölünme olmadı.`;
    else if (grew) message.textContent = `${price} eklendi. ${result.splitCount} düğüm bölündü ve ağaca yeni bir kat eklendi.`;
    else message.textContent = `${price} eklendi. Yer kalmadığı için ${result.splitCount} düğüm bölündü.`;
  }

  function findPrice(price) {
    const path = findTreePath(root, price);
    const exists = path[path.length - 1].keys.includes(price);
    draw({ path, activeKey: exists ? price : null });
    scrollToKey(exists ? price : path[path.length - 1].keys[0]);
    message.textContent = exists
      ? `${price} bulundu. ${getAllKeys().length} fiyat arasında ${path.length} düğüme bakmak yetti.`
      : `${price} yok. Olsaydı işaretli yaprakta olurdu.`;
  }

  /* Alandaki sayıyı okur; geçersizse uyarır ve null döndürür */
  function readPrice() {
    const price = Number(input.value);
    const isValid = Number.isInteger(price) && price >= 1 && price <= 999;
    input.setAttribute("aria-invalid", String(!isValid));
    if (isValid) return price;
    message.textContent = "1 ile 999 arasında bir tam sayı yaz.";
    input.focus();
    return null;
  }

  function reset() {
    root = createTreeNode([]);
    positions = new Map();
    START_PRICES.forEach((price) => {
      root = insertIntoTree(root, price).root;
    });
    draw();
    message.textContent = `Ağaçta ${START_PRICES.length} tarifin maliyeti var. Bir sayı ekle, dolan düğümün nasıl bölündüğünü gör.`;
  }

  form.noValidate = true;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const price = readPrice();
    if (price !== null) addPrice(price);
  });
  findButton.addEventListener("click", () => {
    const price = readPrice();
    if (price !== null) findPrice(price);
  });
  randomButton.addEventListener("click", () => {
    const usedKeys = new Set(getAllKeys());
    let price;
    do {
      price = 10 + Math.floor(Math.random() * 190);
    } while (usedKeys.has(price));
    input.value = String(price);
    addPrice(price);
  });
  resetButton.addEventListener("click", reset);

  demo.append(form, message, canvas);
  reset();
  new ResizeObserver(fitTree).observe(canvas);
  return demo;
}
