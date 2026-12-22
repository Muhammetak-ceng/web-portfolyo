/*
 * update-projects.mjs — Projelerin güncel durumunu siteye aktarır.
 *  - Sitenin parçası değildir; GitHub Actions günde bir kez çalıştırır (.github/workflows/update-projects.yml)
 *  - Sürümü, son değişiklik tarihini, commit sayısını ve varsa CHANGELOG'daki yenilikleri doğrudan
 *    projelerin depolarından okur; data/data.json ve data/data.js dosyalarını günceller
 *  - Depolar gizli olduğu için salt okunur anahtar gerekir; anahtar yalnızca GitHub Secrets'ta durur
 */
import { readFile, writeFile } from "node:fs/promises";

const OWNER = "Muhammetak-ceng";
const VERSION_PATTERN = /"?version(?:Name)?"?\s*[:=]\s*"(\d+(?:\.\d+){1,3})"/;
const MAX_ADDED_ITEMS = 4;
const MAX_ITEM_LENGTH = 60;

// id: data.json'daki proje, branch: güncel kodun bulunduğu dal
const SOURCES = [
  {
    id: "kodmentor",
    repo: "kodmentor",
    branch: "master",
    versionFile: "package.json",
    changelog: "CHANGELOG.md",
  },
  {
    id: "yerel-llm",
    repo: "yerel-llm",
    branch: "main",
    versionFile: "mira_android/app/build.gradle.kts",
    versionPrefix: "Mira ",
  },
];

const API_URL = process.env.GITHUB_API_URL || "https://api.github.com";
const TOKEN = process.env.PROJE_OKUMA_ANAHTARI;
const DATA_JSON = new URL("../data/data.json", import.meta.url);
const DATA_JS = new URL("../data/data.js", import.meta.url);
const ASSIGNMENT = "window.PORTFOLIO_DATA = ";

async function requestGithub(path, accept) {
  const response = await fetch(`${API_URL}/repos/${OWNER}/${path}`, {
    headers: { Accept: accept, Authorization: `Bearer ${TOKEN}`, "User-Agent": "portfolio-updater" },
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) {
    throw new Error(`${path}: GitHub ${response.status} döndürdü (anahtarın süresi ve izni kontrol edilmeli)`);
  }
  return response;
}

async function readRepoFile({ repo, branch }, filePath) {
  const response = await requestGithub(
    `${repo}/contents/${filePath}?ref=${branch}`,
    "application/vnd.github.raw+json"
  );
  return response.text();
}

/* Son commit'in Türkiye saatine göre günü ve toplam commit sayısı; commit mesajları siteye alınmaz */
async function readActivity({ repo, branch }) {
  const response = await requestGithub(
    `${repo}/commits?sha=${branch}&per_page=1`,
    "application/vnd.github+json"
  );
  const [lastCommit] = await response.json();
  const commitDate = new Date(lastCommit.commit.committer.date);
  if (Number.isNaN(commitDate.getTime())) throw new Error("son commit'in tarihi okunamadı");

  // Sayfa başına bir commit istendiği için son sayfanın numarası toplam sayıya eşittir
  const lastPage = /[?&]page=(\d+)>; rel="last"/.exec(response.headers.get("link") || "");
  return {
    date: commitDate.toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" }),
    commits: lastPage ? Number(lastPage[1]) : 1,
  };
}

/* CHANGELOG'da verilen sürümün "Eklendi" bölümündeki kalın başlıkları alır */
function readAddedItems(changelog, version) {
  const release = changelog.split(/^## /m).find((part) => part.startsWith(`[${version}]`));
  const added = release && release.split(/^### /m).find((part) => part.startsWith("Eklendi"));
  if (!added) return [];
  return [...added.matchAll(/^- \*\*(.+?)\*\*/gm)]
    .map((match) => match[1].replace(/[`:]/g, "").trim())
    .filter((title) => title && title.length <= MAX_ITEM_LENGTH)
    .slice(0, MAX_ADDED_ITEMS);
}

async function fetchLatest(source) {
  const [activity, versionText, changelog] = await Promise.all([
    readActivity(source),
    readRepoFile(source, source.versionFile),
    source.changelog ? readRepoFile(source, source.changelog) : "",
  ]);

  const version = VERSION_PATTERN.exec(versionText)?.[1];
  if (!version) throw new Error(`${source.versionFile} içinde sürüm bulunamadı`);

  const latest = { version: `${source.versionPrefix || ""}${version}`, ...activity };
  const added = readAddedItems(changelog, version);
  if (added.length > 0) latest.added = added;
  return latest;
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
      console.log(`${source.id}: ${project.latest.version}, ${project.latest.date}, ${project.latest.commits} commit`);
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
