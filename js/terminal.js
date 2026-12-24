/*
 * terminal.js — Ana sayfadaki terminal
 *  - Site, küçük bir dosya sistemi gibi gezilir: ls, cd, cat, pwd, open...
 *  - Klasörler ve dosyalar data/data.json'daki projelerden oluşturulur
 *  - Yukarı / aşağı ok: komut geçmişi, Tab: tamamlama
 *  - Kullanıcının yazdığı her şey textContent ile ekrana yazılır
 */

const TYPING_DELAY_MS = 90;
const HOME_SYMBOL = "~";

const terminalForm = document.getElementById("terminal-form");
const terminalInput = document.getElementById("terminal-input");
const terminalOutput = document.getElementById("terminal-output");
const terminalPrompt = document.getElementById("terminal-prompt");
const commandList = document.getElementById("command-list");

/*
 * Dosya sistemi iç içe nesnelerden oluşur:
 *  - klasör: { children: { ad: düğüm }, url }
 *  - dosya:  { lines: [metin], url }
 */
let fileSystem = { children: {} };
let currentPath = []; // [] = ev dizini, ["projeler", "kodmentor"] = ~/projeler/kodmentor

const commandHistory = [];
let historyIndex = 0;
let demoCancelled = false;

function buildFileSystem(projects) {
  const projectFolders = {};
  projects.forEach((project) => {
    const url = getProjectUrl(project.id);
    projectFolders[project.id] = {
      url,
      children: {
        "README.md": { url, lines: [project.title, project.description, `Teknolojiler: ${project.tags.join(", ")}`] },
      },
    };
  });

  return {
    url: "index.html",
    children: {
      projeler: { url: "projects.html", children: projectFolders },
      "hakkimda.txt": {
        url: "about.html",
        lines: [
          "RTEÜ Bilgisayar Mühendisliği 3. sınıf öğrencisiyim ve yapay zekâ alanına meraklıyım.",
          "Sürekli geliştirmeyi seviyorum; geliştirdikçe yeni bilgiler öğreniyorum.",
        ],
      },
      "yetenekler.txt": {
        url: "about.html",
        lines: [
          "Diller:         C, Java, Kotlin, Python, TypeScript, JavaScript, SQL, HTML/CSS",
          "Yapay zekâ:     Ollama, llama-server, RAG",
          "Siber güvenlik: OWASP Top 10, LLM güvenliği, OSINT",
        ],
      },
      "iletisim.txt": {
        url: "contact.html",
        lines: ["E-posta: akmuhammet.dev@gmail.com", "GitHub:  github.com/Muhammetak-ceng"],
      },
    },
  };
}

/* "../kodmentor", "~/projeler" gibi bir yolu, ev dizininden başlayan parçalara çevirir */
function resolvePath(pathText = "") {
  const startsAtHome = pathText.startsWith(HOME_SYMBOL) || pathText.startsWith("/");
  const resolved = startsAtHome ? [] : [...currentPath];

  pathText.split("/").forEach((part) => {
    if (part === "..") {
      resolved.pop();
    } else if (part !== "" && part !== "." && part !== HOME_SYMBOL) {
      resolved.push(part);
    }
  });
  return resolved;
}

/* Yoldaki düğümü bulur; yoksa null döner */
function findNode(path) {
  let node = fileSystem;
  for (const part of path) {
    // Object.hasOwn: "constructor" gibi hazır nesne adlarının dosya sanılmasını önler
    if (!node.children || !Object.hasOwn(node.children, part)) return null;
    node = node.children[part];
  }
  return node;
}

function formatPath(path) {
  return [HOME_SYMBOL, ...path].join("/");
}

/* ---------- Ekrana yazma ---------- */
function printLine(text, className = "") {
  terminalOutput.append(createElement("p", `terminal-line ${className}`.trim(), text));
}

function printError(text) {
  printLine(text, "terminal-error");
}

/* Klasör içeriğini tıklanabilir adlar olarak yazar; klasöre tıklamak cd, dosyaya tıklamak cat çalıştırır */
function printEntries(path, folder) {
  const line = createElement("p", "terminal-line terminal-entries");
  Object.entries(folder.children).forEach(([name, node]) => {
    const isFolder = Boolean(node.children);
    const button = createElement("button", isFolder ? "terminal-folder" : "terminal-file", isFolder ? `${name}/` : name);
    button.type = "button";
    button.dataset.command = `${isFolder ? "cd" : "cat"} ${formatPath([...path, name])}`;
    line.append(button);
  });
  terminalOutput.append(line);
}

function updatePrompt() {
  terminalPrompt.textContent = `${formatPath(currentPath)} $`;
}

/* ---------- Komutlar ---------- */
const TERMINAL_COMMANDS = {
  ls(pathText) {
    const path = resolvePath(pathText);
    const node = findNode(path);
    if (!node) {
      printError(`ls: ${pathText}: böyle bir dosya ya da klasör yok`);
    } else if (node.children) {
      printEntries(path, node);
    } else {
      printLine(pathText);
    }
  },

  cd(pathText) {
    const path = resolvePath(pathText || HOME_SYMBOL);
    const node = findNode(path);
    if (!node) {
      printError(`cd: ${pathText}: böyle bir klasör yok`);
      return;
    }
    if (!node.children) {
      printError(`cd: ${pathText}: klasör değil, okumak için: cat ${pathText}`);
      return;
    }
    currentPath = path;
    updatePrompt();
    printEntries(path, node);
  },

  cat(pathText) {
    if (!pathText) {
      printError("cat: dosya adı gerekli, örnek: cat hakkimda.txt");
      return;
    }
    const node = findNode(resolvePath(pathText));
    if (!node) {
      printError(`cat: ${pathText}: böyle bir dosya yok`);
    } else if (node.children) {
      printError(`cat: ${pathText}: bu bir klasör, girmek için: cd ${pathText}`);
    } else {
      node.lines.forEach((line) => printLine(line));
    }
  },

  open(pathText) {
    const node = findNode(resolvePath(pathText));
    if (!node) {
      printError(`open: ${pathText}: böyle bir dosya ya da klasör yok`);
      return;
    }
    printLine("Sayfa açılıyor...");
    window.location.href = node.url;
  },

  pwd() {
    printLine(formatPath(currentPath));
  },

  whoami() {
    printLine("muhammet");
  },

  theme() {
    printLine(toggleTheme() ? "Koyu tema açıldı." : "Açık tema açıldı.");
  },

  clear() {
    terminalOutput.replaceChildren();
  },

  help() {
    printLine(`Komutlar: ${Object.keys(TERMINAL_COMMANDS).join("  ")}`);
  },
};

function runCommand(rawText) {
  const typedText = rawText.trim();
  if (!typedText) return;

  commandHistory.push(typedText);
  historyIndex = commandHistory.length;
  printLine(`${formatPath(currentPath)} $ ${typedText}`, "terminal-echo");

  // "-la" gibi seçenekler yok sayılır, ilk yol dikkate alınır
  const [commandName, ...args] = typedText.split(/\s+/);
  const pathText = args.find((arg) => !arg.startsWith("-"));
  const command = commandName.toLowerCase();

  if (Object.hasOwn(TERMINAL_COMMANDS, command)) {
    TERMINAL_COMMANDS[command](pathText);
  } else {
    printError(`${commandName}: komut bulunamadı. Liste için: help`);
  }

  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

/* ---------- Tab ile tamamlama ---------- */
/* Son kelimeyi komut, klasör ya da dosya adına tamamlar; tek eşleşme yoksa metni aynen döndürür */
function completeText(text) {
  const words = text.split(" ");
  const lastWord = words.pop();
  if (!lastWord) return text;

  if (words.length === 0) {
    const matches = Object.keys(TERMINAL_COMMANDS).filter((name) => name.startsWith(lastWord));
    return matches.length === 1 ? `${matches[0]} ` : text;
  }

  const slashIndex = lastWord.lastIndexOf("/") + 1;
  const folderText = lastWord.slice(0, slashIndex);
  const folder = findNode(resolvePath(folderText));
  if (!folder || !folder.children) return text;

  const matches = Object.keys(folder.children).filter((name) => name.startsWith(lastWord.slice(slashIndex)));
  if (matches.length !== 1) return text;

  const suffix = folder.children[matches[0]].children ? "/" : "";
  return [...words, `${folderText}${matches[0]}${suffix}`].join(" ");
}

function showHistoryEntry(step) {
  historyIndex = Math.min(Math.max(historyIndex + step, 0), commandHistory.length);
  terminalInput.value = commandHistory[historyIndex] || "";
}

function handleTerminalKeydown(event) {
  if (event.key === "ArrowUp") {
    event.preventDefault();
    showHistoryEntry(-1);
  } else if (event.key === "ArrowDown") {
    event.preventDefault();
    showHistoryEntry(1);
  } else if (event.key === "Tab" && !event.shiftKey) {
    // Tamamlanacak bir şey yoksa Tab normal çalışır; klavye kullanıcısı terminalde sıkışmaz
    const completed = completeText(terminalInput.value);
    if (completed !== terminalInput.value) {
      event.preventDefault();
      terminalInput.value = completed;
    }
  }
}

function handleCommandClick(event) {
  const button = event.target.closest("[data-command]");
  if (!button) return;
  cancelDemo();
  terminalInput.value = "";
  runCommand(button.dataset.command);
}

/* ---------- Açılış gösterisi ---------- */
function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function cancelDemo() {
  if (demoCancelled) return;
  demoCancelled = true;
  terminalInput.value = "";
}

/* "ls" komutunu harf harf yazar; ziyaretçi terminale dokunursa gösteri durur */
async function playIntroDemo() {
  const demoCommand = "ls projeler";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!reduceMotion) {
    for (let length = 1; length <= demoCommand.length; length += 1) {
      if (demoCancelled) return;
      terminalInput.value = demoCommand.slice(0, length);
      await wait(TYPING_DELAY_MS);
    }
  }

  if (demoCancelled) return;
  demoCancelled = true;
  terminalInput.value = "";
  runCommand(demoCommand);
}

/* Gösteri, terminal ekranda görünür olduğunda başlar */
function startDemoWhenVisible() {
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      playIntroDemo();
    },
    { threshold: 0.4 }
  );
  observer.observe(terminalOutput);
}

async function startTerminal() {
  if (!terminalForm || !terminalInput || !terminalOutput) return;

  terminalForm.addEventListener("submit", (event) => {
    event.preventDefault();
    runCommand(terminalInput.value);
    terminalInput.value = "";
  });
  terminalInput.addEventListener("focus", cancelDemo, { once: true });
  terminalInput.addEventListener("keydown", handleTerminalKeydown);
  terminalOutput.addEventListener("click", handleCommandClick);
  commandList.addEventListener("click", handleCommandClick);

  let projects = [];
  try {
    const data = await loadPortfolioData();
    projects = Array.isArray(data.projects) ? data.projects : [];
  } catch (error) {
    console.error("Terminal proje verisini yükleyemedi:", error);
    printError("Proje verisi yüklenemedi; projeler klasörü boş görünecek.");
  }

  fileSystem = buildFileSystem(projects);
  updatePrompt();
  startDemoWhenVisible();
}

startTerminal();
