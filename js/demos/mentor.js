/*
 * mentor.js — "KodMentor" denemesi
 *  - Ziyaretçi hatalı bir C programını düzenler ve inceletir (kurallar: js/c-review.js)
 *  - Cevap eklentideki gibi üç parçadır: Sorun, Nedeni, Kontrol adımı. Sorunlu satır kodda işaretlenir
 *  - Açıklama, tarayıcının Türkçe sesiyle dinlenebilir (Web Speech API)
 */

const IDLE_REVIEW_MS = 2000;
const SPEECH_RATES = [0.75, 1, 1.25, 1.5];

/* C terimlerinin okunuşu; sıralama önemlidir: önce uzun işaretler */
const SPOKEN_TERMS = [
  [/\bwhile\b/g, "vayl"],
  [/\bprintf\b/g, "print ef"],
  [/<=/g, " küçük eşittir "],
  [/==/g, " çift eşittir "],
  [/=/g, " eşittir "],
  [/;/g, " noktalı virgül "],
  [/[{}]/g, " süslü parantez "],
  [/[()]/g, " parantez "],
];

function toSpokenText(text) {
  return SPOKEN_TERMS.reduce((result, [term, spoken]) => result.replace(term, spoken), text);
}

/* Açıklamayı okuyan buton ve hız seçimi; tarayıcı desteklemiyorsa null döner */
function createReader(getText) {
  if (!("speechSynthesis" in window)) return null;

  const box = createElement("div", "mentor-reader");
  const button = createElement("button", "btn btn-line", "Seslendir");
  button.type = "button";
  const rateLabel = createElement("label", "", "Hız");
  rateLabel.htmlFor = "mentor-rate";
  const rateSelect = createElement("select", "form-control");
  rateSelect.id = rateLabel.htmlFor;
  rateSelect.append(
    ...SPEECH_RATES.map((rate) => new Option(`${rate.toLocaleString("tr-TR")}×`, rate, rate === 1, rate === 1))
  );
  const message = createElement("p", "demo-note");
  message.setAttribute("role", "status");

  function stop() {
    speechSynthesis.cancel();
    button.textContent = "Seslendir";
  }

  function read() {
    const voice = speechSynthesis.getVoices().find(({ lang }) => lang.toLowerCase().startsWith("tr"));
    if (!voice) {
      message.textContent = "Bu tarayıcıda Türkçe ses bulunamadı.";
      return;
    }
    message.textContent = "";
    const speech = new SpeechSynthesisUtterance(toSpokenText(getText()));
    speech.voice = voice;
    speech.lang = voice.lang;
    speech.rate = Number(rateSelect.value);
    speech.addEventListener("end", stop);
    speech.addEventListener("error", stop);
    speechSynthesis.speak(speech);
    button.textContent = "Durdur";
  }

  button.addEventListener("click", () => (speechSynthesis.speaking ? stop() : read()));
  window.addEventListener("pagehide", stop);
  speechSynthesis.getVoices(); // sesler arka planda yüklenir; liste ilk tıklamaya kadar hazır olur
  box.append(button, rateLabel, rateSelect, message);
  return { element: box, stop };
}

/* Satır numaralı kod kutusu; markLine sorunlu satırı işaretler, null işareti kaldırır */
function createCodeEditor(onInput) {
  const element = createElement("div", "code-editor");
  const numbers = createElement("ol", "code-numbers");
  numbers.setAttribute("aria-hidden", "true");
  const input = createElement("textarea", "code-input");
  Object.assign(input, { id: "mentor-code", spellcheck: false, wrap: "off", autocapitalize: "off" });
  input.setAttribute("autocomplete", "off");

  function markLine(lineNumber) {
    element.classList.toggle("has-mark", lineNumber !== null);
    if (lineNumber !== null) element.style.setProperty("--mark", lineNumber - 1);
  }

  function updateNumbers() {
    const lineCount = input.value.split("\n").length;
    input.rows = lineCount;
    if (numbers.children.length === lineCount) return;
    numbers.replaceChildren(...Array.from({ length: lineCount }, (_, index) => createElement("li", "", String(index + 1))));
  }

  input.addEventListener("input", () => {
    updateNumbers();
    markLine(null);
    onInput();
  });

  function setCode(code) {
    input.value = code;
    updateNumbers();
    markLine(null);
  }

  element.append(numbers, input);
  return { element, input, markLine, setCode };
}

function createMentorAnswer({ line, problem, reason, check }) {
  const answer = createElement("dl", "mentor-answer");
  const rows = [
    ["Sorun", `${line}. satır: ${problem}`],
    ["Nedeni", reason],
    ["Kontrol adımı", check],
  ];
  rows.forEach(([title, text]) => answer.append(createElement("dt", "", title), createElement("dd", "", text)));
  return answer;
}

function createMentorDemo({ programs }) {
  const demo = createElement("div", "demo demo-mentor");
  const files = programs.map((program) => ({ ...program, current: program.code, isSolved: false }));
  let activeFile = files[0];
  let idleTimerId = 0;

  /* ---------- Sol: dosyalar ve kod ---------- */
  const tabs = createElement("div", "file-tabs");
  tabs.setAttribute("role", "group");
  tabs.setAttribute("aria-label", "Örnek programlar");
  files.forEach((file) => {
    file.button = createElement("button", "file-tab", file.name);
    file.button.type = "button";
    file.button.addEventListener("click", () => openFile(file));
    tabs.append(file.button);
  });

  const editor = createCodeEditor(() => {
    activeFile.current = editor.input.value;
    clearTimeout(idleTimerId);
    if (idleInput.checked) idleTimerId = setTimeout(review, IDLE_REVIEW_MS);
  });
  const codeLabel = createElement("label", "visually-hidden", "C kodu");
  codeLabel.htmlFor = editor.input.id;

  const reviewButton = createElement("button", "btn btn-solid", "Kodu incele");
  const resetButton = createElement("button", "btn btn-line", "Baştan");
  reviewButton.type = "button";
  resetButton.type = "button";
  const buttons = createElement("div", "demo-buttons");
  buttons.append(reviewButton, resetButton);

  const editorBox = createElement("div", "editor");
  editorBox.append(tabs, codeLabel, editor.element, buttons);

  /* ---------- Sağ: KodMentor'un cevabı ---------- */
  const answer = createElement("div", "mentor");
  answer.setAttribute("role", "status");
  const reader = createReader(() => answer.textContent);

  const idleInput = createElement("input", "");
  idleInput.type = "checkbox";
  const idleLabel = createElement("label", "check-field");
  idleLabel.append(idleInput, createElement("span", "", "Yazmayı bırakınca kendisi baksın"));

  const score = createElement("p", "mentor-score");
  const side = createElement("div", "mentor-side");
  side.append(score, answer, ...(reader ? [reader.element] : []), idleLabel);

  /* Seslendirme yalnızca okunacak bir inceleme varken görünür */
  function showAnswer(content, canRead) {
    reader?.stop();
    answer.replaceChildren(content);
    if (reader) reader.element.hidden = !canRead;
  }

  const showMessage = (text) => showAnswer(createElement("p", "", text), false);

  function renderFiles() {
    files.forEach((file) => {
      file.button.setAttribute("aria-pressed", String(file === activeFile));
      file.button.textContent = file.isSolved ? `${file.name} ✓` : file.name;
    });
    const solvedCount = files.filter((file) => file.isSolved).length;
    score.textContent = `Düzeltilen program: ${solvedCount} / ${files.length}`;
  }

  function openFile(file) {
    clearTimeout(idleTimerId);
    activeFile = file;
    editor.setCode(file.current);
    showMessage("Bu programda bir hata var. Önce kendin ara, sonra incelet.");
    renderFiles();
  }

  function review() {
    clearTimeout(idleTimerId);
    const code = activeFile.current;
    const finding = reviewCode(code);
    const isKept = activeFile.keep.every((pattern) => new RegExp(pattern).test(code));

    editor.markLine(finding ? finding.line : null);
    activeFile.isSolved = !finding && isKept;
    if (finding) {
      showAnswer(createMentorAnswer(finding), true);
    } else if (code.trim() === "") {
      showMessage("İncelenecek kod yok. Bir şeyler yaz ya da baştan başla.");
    } else if (!isKept) {
      showMessage("Baktığım hatalardan hiçbiri yok ama program ilk hâlinden farklı bir iş yapıyor.");
    } else {
      const next = files.find((file) => !file.isSolved);
      showMessage(next ? `Doğru, hata gitti. Sırada ${next.name} var.` : "Beş programın beşi de tamam. Şimdi kendi kodunu yapıştırıp dene.");
    }
    renderFiles();
  }

  reviewButton.addEventListener("click", () => {
    review();
    answer.scrollIntoView({ block: "nearest" }); // telefonda cevap, kodun altında ve ekranın dışında kalabilir
  });
  resetButton.addEventListener("click", () => {
    activeFile.current = activeFile.code;
    activeFile.isSolved = false;
    openFile(activeFile);
  });
  // Eklentideki kısayol: Ctrl+Shift+9
  editor.input.addEventListener("keydown", (event) => {
    if (!event.ctrlKey || !event.shiftKey || event.code !== "Digit9") return;
    event.preventDefault();
    review();
  });

  demo.append(
    editorBox,
    side,
    createElement(
      "p",
      "demo-note",
      "Kendi C kodunu da yapıştırabilirsin. Bu sayfadaki inceleme sık yapılan yedi hatayı kurallarla arar ve kodun tarayıcından çıkmaz. Eklentide cevabı Gemini verir."
    )
  );
  openFile(activeFile);
  return demo;
}
