/*
 * terrain.js — Proje adasının arazisi (yalnızca hesap, ekrana bir şey çizmez)
 *  - Her proje bir tepedir; tepenin yüksekliği projenin commit sayısına eşittir
 *  - Arazi, ızgara üzerinde hesaplanır ve belirli yüksekliklerden yatay dilimlere kesilir (eş yükselti eğrileri)
 */

const TERRAIN_SIZE = { width: 132, depth: 102 }; // adanın bulunduğu alan, "adım" cinsinden
const GRID_STEP = 2;
const COAST_HEIGHT = 3; // bu yüksekliğin altı denizdir

/* İki nokta arasındaki yumuşak tümsek: merkezde 1, uzaklaştıkça 0 */
function getBump(peak, x, y) {
  const dx = (x - peak.x) / peak.spread;
  const dy = (y - peak.y) / (peak.spread * 0.82);
  return Math.exp(-(dx * dx + dy * dy) / 2);
}

/* Kıyılar düzgün daire olmasın diye noktayı biraz kaydırır; tepelere yaklaştıkça kayma sıfırlanır */
function bendPoint(peaks, x, y) {
  const nearest = Math.min(...peaks.map((peak) => Math.hypot(x - peak.x, y - peak.y)));
  const strength = 4.2 * Math.min(nearest / 13, 1);
  return [
    x + strength * (Math.sin(y * 0.21 + 1.3) + 0.6 * Math.sin(x * 0.33 + y * 0.12)),
    y + strength * (Math.sin(x * 0.19 + 0.4) + 0.6 * Math.cos(y * 0.31 - x * 0.1)),
  ];
}

/*
 * Tümsekler birbirine karıştığı için yan tepe de yüksekliğe eklenir.
 * Güçler birkaç turda düzeltilir; sonunda her tepe tam olarak kendi commit sayısı kadar yüksektir.
 */
function createTerrain(peaks) {
  const powers = peaks.map((peak) => peak.height);
  const sumAt = (x, y) => peaks.reduce((sum, peak, index) => sum + powers[index] * getBump(peak, x, y), 0);
  for (let round = 0; round < 60; round += 1) {
    peaks.forEach((peak, index) => {
      powers[index] += peak.height - sumAt(peak.x, peak.y);
    });
  }
  return { getHeight: (x, y) => sumAt(...bendPoint(peaks, x, y)) };
}

/* Araziyi ızgara noktalarında ölçer */
function sampleTerrain(terrain) {
  const columns = Math.round(TERRAIN_SIZE.width / GRID_STEP) + 1;
  const rows = Math.round(TERRAIN_SIZE.depth / GRID_STEP) + 1;
  const toX = (column) => column * GRID_STEP - TERRAIN_SIZE.width / 2;
  const toY = (row) => row * GRID_STEP - TERRAIN_SIZE.depth / 2;
  const heights = Array.from({ length: rows }, (_, row) =>
    Array.from({ length: columns }, (__, column) => terrain.getHeight(toX(column), toY(row)))
  );
  return { columns, rows, heights, toX, toY };
}

/* Izgaradaki en yakın ölçümü verir; her karede çok kez sorulduğu için araziyi yeniden hesaplamaz */
function readHeight(grid, x, y) {
  const column = Math.round((x + TERRAIN_SIZE.width / 2) / GRID_STEP);
  const row = Math.round((y + TERRAIN_SIZE.depth / 2) / GRID_STEP);
  return grid.heights[row]?.[column] ?? 0;
}

/*
 * Bir ızgara karesinin dört köşesinden hangileri kesim yüksekliğinin üstünde?
 * 16 durumun her biri için eğrinin hangi kenarlardan geçtiği (T: üst, R: sağ, B: alt, L: sol)
 */
const EDGE_CASES = [
  [], ["LB"], ["BR"], ["LR"], ["TR"], ["LB", "TR"], ["TB"], ["LT"],
  ["LT"], ["TB"], ["LT", "BR"], ["TR"], ["LR"], ["BR"], ["LB"], [],
];

/* Izgarayı verilen yükseklikten keser ve kapalı eğrileri nokta listeleri olarak döndürür */
function sliceTerrain(grid, level) {
  const { columns, rows, heights, toX, toY } = grid;
  const points = new Map(); // kenar adı -> eğrinin o kenarı kestiği nokta
  const links = new Map(); // kenar adı -> bağlandığı iki kenar

  const addPoint = (name, columnA, rowA, columnB, rowB) => {
    if (!points.has(name)) {
      const first = heights[rowA][columnA];
      const ratio = (level - first) / (heights[rowB][columnB] - first);
      points.set(name, [
        toX(columnA) + (toX(columnB) - toX(columnA)) * ratio,
        toY(rowA) + (toY(rowB) - toY(rowA)) * ratio,
      ]);
    }
    return name;
  };
  const connect = (first, second) => {
    links.set(first, [...(links.get(first) || []), second]);
    links.set(second, [...(links.get(second) || []), first]);
  };

  for (let row = 0; row < rows - 1; row += 1) {
    for (let column = 0; column < columns - 1; column += 1) {
      const corners = [
        heights[row][column], heights[row][column + 1], heights[row + 1][column + 1], heights[row + 1][column],
      ];
      const caseIndex = corners.reduce((sum, height, index) => sum + (height > level ? 8 >> index : 0), 0);
      const edges = {
        T: () => addPoint(`h${row}-${column}`, column, row, column + 1, row),
        B: () => addPoint(`h${row + 1}-${column}`, column, row + 1, column + 1, row + 1),
        L: () => addPoint(`v${row}-${column}`, column, row, column, row + 1),
        R: () => addPoint(`v${row}-${column + 1}`, column + 1, row, column + 1, row + 1),
      };
      EDGE_CASES[caseIndex].forEach(([from, to]) => connect(edges[from](), edges[to]()));
    }
  }

  // Kenardan kenara yürüyerek parçaları kapalı eğrilere birleştirir
  const visited = new Set();
  const rings = [];
  links.forEach((_, start) => {
    if (visited.has(start)) return;
    const ring = [];
    let current = start;
    while (current && !visited.has(current)) {
      visited.add(current);
      ring.push(points.get(current));
      current = links.get(current).find((name) => !visited.has(name));
    }
    if (ring.length > 5) rings.push(ring);
  });
  return rings;
}

/* Köşeli eğriyi yumuşatıp SVG yolu olarak yazar */
function ringsToPath(rings) {
  const round = (value) => Math.round(value * 100) / 100;
  return rings
    .map((ring) => {
      const middle = (index) => {
        const [x1, y1] = ring[index % ring.length];
        const [x2, y2] = ring[(index + 1) % ring.length];
        return `${round((x1 + x2) / 2)} ${round((y1 + y2) / 2)}`;
      };
      const curves = ring.map((_, index) => {
        const [x, y] = ring[(index + 1) % ring.length];
        return `Q${round(x)} ${round(y)} ${middle(index + 1)}`;
      });
      return `M${middle(0)}${curves.join("")}Z`;
    })
    .join("");
}

/* Duraklardan sırayla geçen yumuşak patika (Catmull-Rom eğrisi) */
function createTrail(stops, pointsPerPart = 18) {
  const trail = [];
  for (let index = 0; index < stops.length - 1; index += 1) {
    const [before, from, to, after] = [
      stops[Math.max(index - 1, 0)], stops[index], stops[index + 1], stops[Math.min(index + 2, stops.length - 1)],
    ];
    for (let step = 0; step < pointsPerPart; step += 1) {
      const t = step / pointsPerPart;
      const curve = (a, b, c, d) =>
        0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
      trail.push({
        x: curve(before.x, from.x, to.x, after.x),
        y: curve(before.y, from.y, to.y, after.y),
        part: index,
      });
    }
  }
  const last = stops[stops.length - 1];
  trail.push({ x: last.x, y: last.y, part: stops.length - 2 });
  return trail;
}
