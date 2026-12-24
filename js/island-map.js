/*
 * island-map.js — Proje adası: döndürülebilen, kat kat kâğıt maket görünümlü harita
 *  - Araziyi js/terrain.js hesaplar; burada her dilim <canvas> üzerine alttan üste boyanır
 *  - Dilimler yatay olduğu için adayı döndürmek yalnızca çizim matrisini değiştirir, eğriler yeniden hesaplanmaz
 *  - Duraklar canvas'ın üstünde duran gerçek butonlardır: fareyle, dokunarak ya da klavyeyle seçilir
 */

const VIEW = { width: 860, height: 550, centerX: 415, centerY: 315 };
const CANVAS_MARGIN = 0.08; // canvas haritadan bu oranda taşar; dönerken kıyı çizgileri kesilmez
const MAP_SCALE = 7.4; // bir arazi adımı kaç piksel
const MAP_TILT = 0.56; // 1: tam tepeden bakış, 0: yandan bakış
const MAX_LIFT = 165; // en yüksek tepe haritada en çok bu kadar piksel yükselir
const LAYER_COUNT = 14; // katman kalınlığı buna göre seçilir: 10, 20, 30... commit
const DRAG_START = 5; // bu kadar piksel kayana kadar dokunuş sayılır
const TURN_BUTTON_STEP = Math.PI / 6;
// Durak seçilince ada en çok bu kadar döner; zaman sırası soldan sağa okunur kalır
const MAX_SELECT_TURN = 0.5;
const COLOR_NAMES = ["sea-line", "land-low", "land-high", "land-edge", "trail"];

/* Renkleri CSS değişkenlerinden okur; tema değişince ada da değişir */
function readMapColors() {
  const style = getComputedStyle(document.documentElement);
  return Object.fromEntries(
    COLOR_NAMES.map((name) => {
      const hex = style.getPropertyValue(`--${name}`).trim();
      return [name, [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16))];
    })
  );
}

/* İki rengi karıştırır: share 0 ise ilki, 1 ise ikincisi */
function mixColors(first, second, share) {
  return first.map((value, index) => Math.round(value + (second[index] - value) * share));
}

function toCssColor(rgb, opacity = 1) {
  return `rgb(${rgb.join(" ")} / ${opacity})`;
}

/* data.json'daki projeleri zaman sırasına dizilmiş duraklara çevirir */
function getStops(projects) {
  return projects
    .filter((project) => project.stop)
    .sort((first, second) => first.start.localeCompare(second.start))
    .map((project) => ({
      project,
      id: project.id,
      name: project.stop.name,
      x: project.stop.x,
      y: project.stop.y,
      spread: project.stop.spread,
      // Otomatik güncellenen sayı varsa o kullanılır; yeni commit atıldıkça tepe büyür
      height: project.latest?.commits ?? project.stop.commits,
    }));
}

/* Tepeyi biraz öne getiren dönüş açısı */
function getStopAngle(stop) {
  const frontAngle = Math.atan2(stop.x, stop.y);
  return Math.min(Math.max(frontAngle, -MAX_SELECT_TURN), MAX_SELECT_TURN);
}

/* İki açı arasındaki en kısa yol (-180 ile 180 derece arası) */
function getShortestTurn(from, to) {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

function createIslandMap({ projects, nextGoal, activeId, onSelect }) {
  const stops = getStops(projects);
  const terrain = createTerrain(stops);
  const grid = sampleTerrain(terrain);
  const top = Math.max(...stops.map((stop) => stop.height));
  const lift = Math.min(MAX_LIFT / top, 1.4); // bir commit kaç piksel
  const layerStep = Math.max(Math.ceil(top / LAYER_COUNT / 10), 1) * 10;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const map = createElement("div", "island");
  const canvas = createElement("canvas", "island-canvas");
  canvas.setAttribute("aria-hidden", "true");
  const context = canvas.getContext("2d");

  // Kesimler bir kez hesaplanır; her karede yalnızca başka bir açıyla boyanır
  const slice = (level) => new Path2D(ringsToPath(sliceTerrain(grid, level)));
  const waterLines = [0.6, 1.1, 1.9].map(slice);
  const levels = [COAST_HEIGHT];
  for (let level = layerStep; level < top; level += layerStep) levels.push(level);
  const layers = levels.map((level, index) => ({
    path: slice(level),
    height: level,
    thickness: (level - (levels[index - 1] || 0)) * lift,
    share: index / (levels.length - 1),
  }));

  const trail = createTrail(nextGoal ? [...stops, nextGoal] : stops).map((point) => ({
    ...point,
    height: Math.max(terrain.getHeight(point.x, point.y), 0),
  }));

  const pins = createElement("ol", "island-pins");
  const buttons = stops.map((stop, index) => {
    const item = document.createElement("li");
    const button = createElement("button", "island-pin");
    button.type = "button";
    button.append(
      createElement("span", "island-pin-number", String(index + 1)),
      createElement("span", "island-pin-name", stop.name)
    );
    button.addEventListener("click", () => select(stop.id));
    item.append(button);
    pins.append(item);
    return button;
  });

  // Haritadaki son işaret bir proje değil, sıradaki hedef
  const goal = nextGoal ? createElement("li", "island-goal", nextGoal.name) : null;
  if (goal) pins.append(goal);

  map.append(canvas, pins);

  /* ---------- Dönüş ---------- */
  let activeIndex = Math.max(stops.findIndex((stop) => stop.id === activeId), 0);
  let targetAngle = getStopAngle(stops[activeIndex]);
  let angle = reduceMotion ? targetAngle : targetAngle - 1.1;
  let frameId = 0;

  /* Arazideki noktayı ekrandaki yerine çevirir */
  function project3d(point) {
    const x = point.x * Math.cos(angle) - point.y * Math.sin(angle);
    const y = point.x * Math.sin(angle) + point.y * Math.cos(angle);
    return {
      x: VIEW.centerX + x * MAP_SCALE,
      y: VIEW.centerY + y * MAP_SCALE * MAP_TILT - point.height * lift,
    };
  }

  /* Noktanın önünde (izleyiciye doğru) onu örtecek kadar yüksek arazi var mı? */
  function isHidden(point) {
    const risePerStep = (GRID_STEP * MAP_SCALE * MAP_TILT) / lift;
    for (let step = 1; step <= 14; step += 1) {
      const x = point.x + Math.sin(angle) * GRID_STEP * step;
      const y = point.y + Math.cos(angle) * GRID_STEP * step;
      if (readHeight(grid, x, y) > point.height + risePerStep * step + 2) return true;
    }
    return false;
  }

  /* Yolun görünen kısmını çizer; tepenin arkasında kalan yerde çizgi kesilir */
  function drawTrail(points) {
    let isDrawing = false;
    context.beginPath();
    points.forEach((point) => {
      if (isHidden(point)) {
        isDrawing = false;
        return;
      }
      const { x, y } = project3d(point);
      if (isDrawing) context.lineTo(x, y);
      else context.moveTo(x, y);
      isDrawing = true;
    });
    context.stroke();
  }

  function placeOnMap(element, point) {
    const { x, y } = project3d(point);
    element.style.left = `${(x / VIEW.width) * 100}%`;
    element.style.top = `${(y / VIEW.height) * 100}%`;
    return y;
  }

  let colors = readMapColors();
  let pixelRatio = 1; // haritadaki bir birim, canvas'ta kaç piksel

  /* Adım cinsinden araziyi ekrana çeviren matris; "height" dilimi yukarı kaldırır */
  function setLayerTransform(height, shiftX, shiftY) {
    const a = Math.cos(angle) * MAP_SCALE * pixelRatio;
    const c = -Math.sin(angle) * MAP_SCALE * pixelRatio;
    context.setTransform(
      a,
      -c * MAP_TILT,
      c,
      a * MAP_TILT,
      (VIEW.centerX + VIEW.width * CANVAS_MARGIN + shiftX) * pixelRatio,
      (VIEW.centerY + VIEW.height * CANVAS_MARGIN - height * lift + shiftY) * pixelRatio
    );
  }

  function drawLand() {
    context.lineWidth = 0.2;
    context.strokeStyle = toCssColor(colors["sea-line"]);
    setLayerTransform(0, 0, 0);
    waterLines.forEach((path) => context.stroke(path));

    layers.forEach(({ path, height, thickness, share }) => {
      const paper = mixColors(colors["land-low"], colors["land-high"], share);
      setLayerTransform(height, 5, thickness + 3);
      context.fillStyle = toCssColor(colors["land-edge"], 0.17);
      context.fill(path);

      // Aynı biçim biraz aşağıda koyu boyanınca katmanın kesilmiş kenarı oluşur
      context.fillStyle = toCssColor(mixColors(paper, colors["land-edge"], 0.24));
      for (let shift = thickness; shift > 1; shift -= 3.5) {
        setLayerTransform(height, 0, shift);
        context.fill(path);
      }

      setLayerTransform(height, 0, 0);
      context.fillStyle = toCssColor(paper);
      context.fill(path);
      context.strokeStyle = "rgb(255 255 255 / 0.3)";
      context.lineWidth = 0.13;
      context.stroke(path);
    });
  }

  function draw() {
    if (canvas.width === 0) return;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    drawLand();

    const offsetX = VIEW.width * CANVAS_MARGIN * pixelRatio;
    const offsetY = VIEW.height * CANVAS_MARGIN * pixelRatio;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, offsetX, offsetY);
    context.strokeStyle = toCssColor(colors.trail);
    context.lineWidth = (3 * VIEW.width) / Math.max(map.clientWidth, 1);
    context.lineCap = "round";
    context.lineJoin = "round";
    const split = trail.findIndex((point) => point.part >= activeIndex);
    context.setLineDash([]);
    drawTrail(trail.slice(0, split + 1)); // gidilen kısım düz çizgi
    context.setLineDash([1, context.lineWidth * 2.4]);
    drawTrail(trail.slice(split)); // sonrası noktalı
    context.setLineDash([]);

    buttons.forEach((button, index) => {
      const y = placeOnMap(button, stops[index]);
      button.style.zIndex = String(index === activeIndex ? VIEW.height : Math.round(y));
    });
    if (goal) placeOnMap(goal, { ...nextGoal, height: 0 });
  }

  /* Ada hedef açıya yumuşakça yaklaşır; fark kalmayınca çizim durur */
  function animate() {
    const difference = targetAngle - angle;
    if (reduceMotion || Math.abs(difference) < 0.002) {
      angle = targetAngle;
      frameId = 0;
      draw();
      return;
    }
    angle += difference * 0.09;
    draw();
    frameId = requestAnimationFrame(animate);
  }

  function turnTo(newAngle) {
    targetAngle = newAngle;
    if (!frameId) frameId = requestAnimationFrame(animate);
  }

  function select(id, shouldNotify = true) {
    activeIndex = stops.findIndex((stop) => stop.id === id);
    buttons.forEach((button, index) => {
      button.classList.toggle("is-active", index === activeIndex);
      button.setAttribute("aria-pressed", String(index === activeIndex));
    });
    turnTo(angle + getShortestTurn(angle, getStopAngle(stops[activeIndex])));
    if (shouldNotify && onSelect) onSelect(stops[activeIndex], activeIndex, stops.length);
  }

  /* ---------- Sürükleme ---------- */
  let drag = null;
  map.addEventListener("pointerdown", (event) => {
    drag = { startX: event.clientX, startAngle: targetAngle, isMoving: false };
  });
  map.addEventListener("pointermove", (event) => {
    if (!drag) return;
    const distance = event.clientX - drag.startX;
    if (!drag.isMoving && Math.abs(distance) < DRAG_START) return;
    if (!drag.isMoving) {
      drag.isMoving = true;
      map.setPointerCapture(event.pointerId);
      map.classList.add("is-dragging");
    }
    // Haritanın genişliği kadar sürüklemek yarım tur döndürür
    turnTo(drag.startAngle - (distance / map.clientWidth) * Math.PI);
  });
  const endDrag = () => {
    drag = null;
    map.classList.remove("is-dragging");
  };
  map.addEventListener("pointerup", endDrag);
  map.addEventListener("pointercancel", endDrag);

  /* Canvas, haritanın ekrandaki boyutuna ve ekranın çözünürlüğüne göre ayarlanır */
  function resizeCanvas() {
    const density = Math.min(window.devicePixelRatio || 1, 2);
    pixelRatio = (map.clientWidth / VIEW.width) * density;
    canvas.width = Math.round(VIEW.width * (1 + CANVAS_MARGIN * 2) * pixelRatio);
    canvas.height = Math.round(VIEW.height * (1 + CANVAS_MARGIN * 2) * pixelRatio);
    draw();
  }

  new ResizeObserver(resizeCanvas).observe(map);
  new MutationObserver(() => {
    colors = readMapColors();
    draw();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

  select(stops[activeIndex].id, false);

  return {
    element: map,
    select,
    stops,
    turn: (direction) => turnTo(targetAngle + direction * TURN_BUTTON_STEP),
    selectNext: (step) => select(stops[(activeIndex + step + stops.length) % stops.length].id),
  };
}
