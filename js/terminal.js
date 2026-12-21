/*
 * terminal.js — Ana sayfadaki etkileşimli terminal
 *  - Komutlar TERMINAL_COMMANDS nesnesinde tanımlıdır; yeni komut eklemek için buraya bir satır eklemek yeterlidir
 *  - Yukarı / aşağı ok: komut geçmişi, sağ ok: önerilen komutu tamamlama
 *  - Kullanıcının yazdığı her şey textContent ile ekrana yazılır
 */

const TYPING_DELAY_MS = 90;

const terminalForm = document.getElementById("terminal-form");
const terminalInput = document.getElementById("terminal-input");
const terminalOutput = document.getElementById("terminal-output");
const terminalShortcuts = document.getElementById("terminal-shortcuts");

const commandHistory = [];
let historyIndex = 0;
let terminalProjects = [];
let demoCancelled = false;

/* "Yardım" ile "yardim" aynı komut sayılsın diye Türkçe harfleri sadeleştirir */
function simplifyCommand(text) {
  const plainLetters = { ı: "i", ş: "s", ğ: "g", ü: "u", ö: "o", ç: "c" };
  return text
    .trim()
    .toLocaleLowerCase("tr-TR")
    .replace(/[ışğüöç]/g, (letter) => plainLetters[letter]);
}

function printLine(text, className = "") {
  terminalOutput.append(createElement("p", `terminal-line ${className}`.trim(), text));
}

/* Solda komut ya da proje adı, sağda açıklaması olan satır. Ad, tıklanabilir bir butondur. */
function printCommandRow(command, label, description) {
  const row = createElement("p", "terminal-line terminal-row");
  const button = createElement("button", "terminal-command", label);
  button.type = "button";
  button.dataset.command = command;
  row.append(button, createElement("span", "terminal-muted", description));
  terminalOutput.append(row);
}

function printLink(text, url) {
  const line = createElement("p", "terminal-line");
  const link = createElement("a", "", text);
  link.href = url;
  line.append(link);
  terminalOutput.append(line);
}

const TERMINAL_COMMANDS = {
  yardim: {
    description: "komutları listeler",
    run() {
      Object.entries(TERMINAL_COMMANDS).forEach(([name, command]) => {
        printCommandRow(command.example || name, command.usage || name, command.description);
      });
    },
  },
  projeler: {
    description: "projelerimi listeler",
    run() {
      if (terminalProjects.length === 0) {
        printLine("Proje verisi yüklenemedi. Sayfayı yenileyip tekrar deneyin.", "terminal-error");
        return;
      }
      terminalProjects.forEach((project) => {
        printCommandRow(`ac ${project.id}`, project.id, project.category);
      });
    },
  },
  ac: {
    description: "bir projenin sayfasını açar",
    usage: "ac <proje>",
    example: "ac kodmentor",
    run(projectId) {
      const project = terminalProjects.find((item) => item.id === projectId);
      if (!project) {
        printLine(projectId ? `"${projectId}" adında bir proje yok.` : "Hangi proje? Örnek: ac kodmentor", "terminal-error");
        printLine("Proje adlarını görmek için: projeler", "terminal-muted");
        return;
      }
      printLine(`${project.title} açılıyor...`);
      window.location.href = getProjectUrl(project.id);
    },
  },
  hakkimda: {
    description: "kısaca ben",
    run() {
      printLine("Muhammet AK. Recep Tayyip Erdoğan Üniversitesi, Bilgisayar Mühendisliği öğrencisi.");
      printLink("Hakkımda sayfası", "about.html");
    },
  },
  iletisim: {
    description: "bana nasıl ulaşılır",
    run() {
      printLink("akmuhammet.dev@gmail.com", "mailto:akmuhammet.dev@gmail.com");
      printLink("İletişim formu", "contact.html");
    },
  },
  tema: {
    description: "açık / koyu temayı değiştirir",
    run() {
      const isDark = toggleTheme();
      printLine(isDark ? "Koyu tema açıldı." : "Açık tema açıldı.");
    },
  },
  temizle: {
    description: "ekranı temizler",
    run() {
      terminalOutput.replaceChildren();
    },
  },
};

function runCommand(rawText) {
  const typedText = rawText.trim();
  if (!typedText) return;

  commandHistory.push(typedText);
  historyIndex = commandHistory.length;
  printLine(typedText, "terminal-echo");

  const [commandName, ...args] = simplifyCommand(typedText).split(/\s+/);

  // Object.hasOwn: "constructor" gibi hazır nesne adlarının komut sanılmasını önler
  if (Object.hasOwn(TERMINAL_COMMANDS, commandName)) {
    TERMINAL_COMMANDS[commandName].run(args.join(" "));
  } else {
    printLine(`"${typedText}" diye bir komut yok. Listeyi görmek için: yardim`, "terminal-error");
  }

  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

/* Yazılan metni tek bir komuta ya da proje adına tamamlar; birden fazla eşleşme varsa dokunmaz */
function completeCommand(text) {
  const typed = simplifyCommand(text);
  if (!typed) return text;

  const options = [
    ...Object.keys(TERMINAL_COMMANDS),
    ...terminalProjects.map((project) => `ac ${project.id}`),
  ];
  const matches = options.filter((option) => option.startsWith(typed));
  return matches.length === 1 ? matches[0] : text;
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
  } else if (event.key === "ArrowRight" && terminalInput.selectionStart === terminalInput.value.length) {
    terminalInput.value = completeCommand(terminalInput.value);
  }
}

function handleCommandClick(event) {
  const button = event.target.closest("[data-command]");
  if (!button) return;
  demoCancelled = true;
  terminalInput.value = "";
  runCommand(button.dataset.command);
}

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

/* Açılışta "projeler" komutunu harf harf yazar; ziyaretçi terminale dokunursa gösteri durur */
async function playIntroDemo() {
  const demoCommand = "projeler";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!reduceMotion) {
    await wait(600);
    for (let length = 1; length <= demoCommand.length; length += 1) {
      if (demoCancelled) return;
      terminalInput.value = demoCommand.slice(0, length);
      await wait(TYPING_DELAY_MS);
    }
  }

  if (demoCancelled) return;
  terminalInput.value = "";
  runCommand(demoCommand);
}

function cancelDemo() {
  if (demoCancelled) return;
  demoCancelled = true;
  terminalInput.value = "";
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
  terminalShortcuts.addEventListener("click", handleCommandClick);

  printLine("Bu siteyi komut yazarak da gezebilirsiniz.");

  try {
    const data = await loadPortfolioData();
    terminalProjects = Array.isArray(data.projects) ? data.projects : [];
  } catch (error) {
    console.error("Terminal proje verisini yükleyemedi:", error);
  }

  playIntroDemo();
}

startTerminal();
