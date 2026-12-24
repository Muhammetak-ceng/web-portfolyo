/*
 * debugger.js — "KodMentor" denemesi
 *  - Bitmeyen bir C döngüsünü satır satır çalıştırır; değişkenleri ve ekrana yazılanı gösterir
 *  - Döngü takılınca KodMentor'un cevap biçimini gösterir: Sorun, Nedeni, Kontrol adımı (hazır çözüm verilmez)
 *  - Ziyaretçi eksik satırı iki yerden birine ekleyip sonucu kendisi görür
 */

const STUCK_AFTER_TURNS = 3;
const AUTO_STEP_MS = 320;

/* Satır türleri: set (değer ata), while, print, increase (i++), end (döngü başına dön), return */
function buildProgram(fixPlace) {
  const lines = [
    { kind: "set", name: "i", value: 0, code: "int i = 0;" },
    { kind: "set", name: "n", value: 5, code: "int n = 5;" },
    { kind: "while", code: "while (i < n) {" },
    { kind: "print", code: '    printf("%d ", i);' },
  ];
  if (fixPlace === "inside") lines.push({ kind: "increase", code: "    i++;", isNew: true });
  lines.push({ kind: "end", code: "}" });
  if (fixPlace === "outside") lines.push({ kind: "increase", code: "i++;", isNew: true });
  lines.push({ kind: "return", code: "return 0;" });
  return lines;
}

function createProgramState() {
  return { line: 0, variables: {}, output: [], turns: 0, finished: false };
}

/* Sıradaki tek satırı çalıştırır ve bir sonraki satırı belirler */
function runProgramLine(program, state) {
  const line = program[state.line];
  const loopStart = program.findIndex(({ kind }) => kind === "while");
  const loopEnd = program.findIndex(({ kind }) => kind === "end");
  let nextLine = state.line + 1;

  if (line.kind === "set") {
    state.variables[line.name] = line.value;
  } else if (line.kind === "while") {
    if (state.variables.i < state.variables.n) state.turns += 1;
    else nextLine = loopEnd + 1;
  } else if (line.kind === "print") {
    state.output.push(state.variables.i);
  } else if (line.kind === "increase") {
    state.variables.i += 1;
  } else if (line.kind === "end") {
    nextLine = loopStart;
  } else if (line.kind === "return") {
    state.finished = true;
    return;
  }
  state.line = nextLine;
}

function getMentorAnswer(fixPlace) {
  const reason =
    fixPlace === "outside"
      ? "i++ döngünün dışında kaldı. Döngü bitmediği için o satıra hiç sıra gelmiyor."
      : "i her turda 0 kalıyor, bu yüzden i < n koşulu hep doğru.";
  return [
    ["Sorun", "Döngü hiç bitmiyor."],
    ["Nedeni", reason],
    ["Kontrol adımı", "Döngünün süslü parantezleri arasında i'yi değiştiren bir satır var mı?"],
  ];
}

function createDebuggerDemo() {
  const demo = createElement("div", "demo demo-debugger");
  const codeList = createElement("ol", "code-lines");
  codeList.setAttribute("aria-label", "C programı");

  const variableList = createElement("dl", "variables");
  const mentor = createElement("div", "mentor");
  mentor.setAttribute("role", "status");

  const stepButton = createElement("button", "btn btn-solid", "Adım at");
  const runButton = createElement("button", "btn btn-line", "Çalıştır");
  const resetButton = createElement("button", "btn btn-line", "Baştan");
  const buttons = createElement("div", "demo-buttons");
  buttons.append(stepButton, runButton, resetButton);

  const fixButtons = createElement("div", "demo-buttons");
  const insideButton = createElement("button", "btn btn-line", "Döngünün içine ekle");
  const outsideButton = createElement("button", "btn btn-line", "Döngünün dışına ekle");
  fixButtons.append(insideButton, outsideButton);
  const fixBox = createElement("div", "fix-box");
  const fixTitle = createElement("p", "");
  fixTitle.append("Sence ", createElement("code", "", "i++;"), " satırı nereye gelmeli?");
  fixBox.append(fixTitle, fixButtons);

  let fixPlace = null;
  let program = buildProgram(fixPlace);
  let state = createProgramState();
  let timerId = null;

  const isStuck = () => state.turns > STUCK_AFTER_TURNS && fixPlace !== "inside";

  function renderCode() {
    codeList.replaceChildren(
      ...program.map((line, index) => {
        const item = createElement("li", "code-line");
        item.classList.toggle("is-current", index === state.line && !state.finished);
        item.classList.toggle("is-new", Boolean(line.isNew));
        item.classList.toggle("is-wrong", isStuck() && line.kind === "while");
        if (index === state.line && !state.finished) item.setAttribute("aria-current", "step");
        item.append(createElement("code", "", line.code));
        return item;
      })
    );
  }

  function renderVariables() {
    const rows = [
      ["i", state.variables.i ?? "yok"],
      ["n", state.variables.n ?? "yok"],
      ["Tur", state.turns],
      ["Ekran", state.output.join(" ") || "boş"],
    ];
    variableList.replaceChildren(
      ...rows.map(([name, value]) => {
        const row = createElement("div", "variable");
        row.append(createElement("dt", "", name), createElement("dd", "", String(value)));
        return row;
      })
    );
  }

  function renderMentor() {
    if (isStuck()) {
      const answer = document.createElement("dl");
      getMentorAnswer(fixPlace).forEach(([title, text]) => {
        answer.append(createElement("dt", "", title), createElement("dd", "", text));
      });
      mentor.replaceChildren(answer);
    } else if (state.finished) {
      mentor.replaceChildren(
        createElement("p", "", `Döngü ${state.turns} turda bitti. i her turda arttığı için koşul sonunda yanlış oldu.`)
      );
    } else {
      mentor.replaceChildren(
        createElement("p", "", "Bu programda bir hata var. Satır satır ilerle ve i değerini izle.")
      );
    }
  }

  function render() {
    renderCode();
    renderVariables();
    renderMentor();
    stepButton.disabled = isStuck() || state.finished;
    runButton.disabled = stepButton.disabled;
    fixBox.hidden = !(isStuck() || fixPlace);
    insideButton.disabled = fixPlace === "inside";
    outsideButton.disabled = fixPlace === "outside";
  }

  function stopTimer() {
    clearInterval(timerId);
    timerId = null;
  }

  function step() {
    if (state.finished || isStuck()) {
      stopTimer();
      return;
    }
    runProgramLine(program, state);
    render();
  }

  function restart(newFixPlace) {
    stopTimer();
    fixPlace = newFixPlace;
    program = buildProgram(fixPlace);
    state = createProgramState();
    render();
  }

  function startRunning() {
    stopTimer();
    timerId = setInterval(step, AUTO_STEP_MS);
  }

  [stepButton, runButton, resetButton, insideButton, outsideButton].forEach((button) => {
    button.type = "button";
  });
  stepButton.addEventListener("click", () => {
    stopTimer();
    step();
  });
  runButton.addEventListener("click", startRunning);
  resetButton.addEventListener("click", () => restart(null));
  insideButton.addEventListener("click", () => {
    restart("inside");
    startRunning();
  });
  outsideButton.addEventListener("click", () => {
    restart("outside");
    startRunning();
  });

  const editor = createElement("div", "editor");
  editor.append(codeList, buttons);
  const side = createElement("div", "debugger-side");
  side.append(variableList, mentor, fixBox);
  demo.append(
    editor,
    side,
    createElement(
      "p",
      "demo-note",
      "Bu küçük örnek, eklentinin cevap biçimini gösterir. KodMentor'un kendisi VS Code içinde çalışır ve senin yazdığın kodu inceler."
    )
  );
  render();
  return demo;
}
