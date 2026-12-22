/*
 * update-projects.mjs — Projelerin son gelişmelerini siteye aktarır.
 *  - Sitenin parçası değildir; GitHub Actions günde bir kez çalıştırır (.github/workflows/update-projects.yml)
 *  - Her projenin deposundaki portfolyo.json dosyasını okur, data/data.json ve data/data.js dosyalarını günceller
 *  - Depolar gizli olduğu için salt okunur anahtar gerekir; anahtar yalnızca GitHub Secrets'ta durur
 */
import { readFile, writeFile } from "node:fs/promises";

const OWNER = "Muhammetak-ceng";
const SOURCE_FILE = "portfolyo.json";
// id: data.json'daki proje, branch: güncel kodun bulunduğu dal
const SOURCES = [
  { id: "kodmentor", repo: "kodmentor", branch: "master" },
  { id: "yerel-llm", repo: "yerel-llm", branch: "main" },
];

const API_URL = process.env.GITHUB_API_URL || "https://api.github.com";
const TOKEN = process.env.PROJE_OKUMA_ANAHTARI;
const DATA_JSON = new URL("../data/data.json", import.meta.url);
const DATA_JS = new URL("../data/data.js", import.meta.url);
const ASSIGNMENT = "window.PORTFOLIO_DATA = ";

function readText(source, field, maxLength, isRequired) {
  const value = source[field];
  if (value === undefined && !isRequired) return undefined;
  if (typeof value !== "string" || !value.trim()) throw new Error(`"${field}" alanı boş ya da metin değil`);
  if (value.length > maxLength) throw new Error(`"${field}" en fazla ${maxLength} karakter olabilir`);
  return value.trim();
}

/* Yalnızca bilinen alanlar alınır; dosyaya yanlışlıkla yazılan başka bir bilgi siteye geçmez */
function toLatest(source) {
  const date = readText(source, "guncelleme", 10, true);
  const parsedDate = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
    throw new Error('"guncelleme" YYYY-AA-GG biçiminde geçerli bir tarih olmalı');
  }

  const latest = {
    version: readText(source, "surum", 40, true),
    date,
    text: readText(source, "yenilik", 300, true),
  };
  const measurement = readText(source, "olcum", 120, false);
  if (measurement) latest.measurement = measurement;
  return latest;
}

async function fetchLatest({ repo, branch }) {
  const response = await fetch(`${API_URL}/repos/${OWNER}/${repo}/contents/${SOURCE_FILE}?ref=${branch}`, {
    headers: {
      Accept: "application/vnd.github.raw+json",
      Authorization: `Bearer ${TOKEN}`,
      "User-Agent": "portfolio-updater",
    },
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error(`GitHub ${response.status} döndürdü (anahtarın süresi ve izni kontrol edilmeli)`);
  return toLatest(JSON.parse(await response.text()));
}

async function main() {
  if (!TOKEN) throw new Error("PROJE_OKUMA_ANAHTARI tanımlı değil");

  const oldJson = await readFile(DATA_JSON, "utf8");
  const data = JSON.parse(oldJson);

  for (const source of SOURCES) {
    const project = data.projects.find((item) => item.id === source.id);
    try {
      if (!project) throw new Error("data.json içinde bu proje yok");
      project.latest = await fetchLatest(source);
      console.log(`${source.id}: ${project.latest.version}, ${project.latest.date}`);
    } catch (error) {
      // Bir proje okunamazsa sitedeki eski bilgisi kalır, diğerleri yine güncellenir
      console.error(`::error::${source.id}: ${error.message}`);
      process.exitCode = 1;
    }
  }

  const newJson = `${JSON.stringify(data, null, 2)}\n`;
  const oldJs = await readFile(DATA_JS, "utf8");
  const header = oldJs.slice(0, oldJs.indexOf(ASSIGNMENT));
  await writeFile(DATA_JSON, newJson);
  await writeFile(DATA_JS, `${header}${ASSIGNMENT}${newJson.trimEnd()};\n`);
}

await main();
