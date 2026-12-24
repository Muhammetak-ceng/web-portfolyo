/*
 * home.js — Ana sayfa
 *  - Giriş: js/word-model.js'teki küçük dil modeli cümleyi kelime kelime yazar; sıradaki kelimeyi ziyaretçi de seçebilir
 *  - Bir kelimenin genişliği ve kalınlığı, modelin o kelimeye verdiği olasılığı gösterir
 *  - Her projeyi, sayfada çalışan denemesiyle birlikte data/data.json'dan oluşturur
 */

const CANDIDATE_LIMIT = 6;
const MAX_SENTENCE_WORDS = 14;
const WRITING_DELAY_MS = 420;

const writerText = document.getElementById("writer-text");
const writerCandidates = document.getElementById("writer-candidates");
const writerQuestion = document.getElementById("writer-question");
const writerPanel = document.getElementById("writer-panel");
const writerStatus = document.getElementById("writer-status");
const writeButton = document.getElementById("writer-write");
const restartButton = document.getElementById("writer-restart");
const randomnessInput = document.getElementById("writer-randomness");

const writer = { model: null, words: [], timerId: 0 };

/* Olasılığı (0-1) yazı tipinin genişlik ve kalınlık değerlerine çevirir */
function applyProbabilityStyle(element, probability) {
  element.style.setProperty("--word-width", `${Math.round(58 + probability * 72)}%`);
  element.style.setProperty("--word-weight", Math.round(330 + probability * 520));
}

function isSentenceFinished() {
  return writer.words.length > 0 && writer.words[writer.words.length - 1].word === SENTENCE_END;
}

/* Cümle bittiyse yeni bir cümlenin ilk kelimelerini önerir */
function getCandidates() {
  const words = isSentenceFinished() ? [] : writer.words.map(({ word }) => word);
  // Çok uzayan cümlede, mümkünse nokta seçilir
  const candidates = predictNextWords(writer.model, words, Number(randomnessInput.value));
  const end = candidates.find(({ word }) => word === SENTENCE_END);
  return words.length >= MAX_SENTENCE_WORDS && end ? [end] : candidates;
}

function capitalize(word) {
  return word.charAt(0).toLocaleUpperCase("tr") + word.slice(1);
}

function appendWordToPage({ word, probability }) {
  const isPunctuation = word === SENTENCE_END || word === ",";
  const text = writer.words.length === 1 ? capitalize(word) : word;
  const element = createElement("span", "writer-word", text);
  applyProbabilityStyle(element, probability);
  element.title = `Olasılık: %${Math.round(probability * 100)}`;
  writerText.append(isPunctuation ? "" : " ", element);
}

function addWord(candidate) {
  if (isSentenceFinished()) clearSentence();
  writer.words.push(candidate);
  appendWordToPage(candidate);
  renderCandidates();
}

function clearSentence() {
  writer.words = [];
  writerText.replaceChildren();
}

function createCandidateButton(candidate) {
  const percent = Math.round(candidate.probability * 100);
  const label = candidate.word === SENTENCE_END ? "Cümleyi bitir" : candidate.word;
  const isStart = writer.words.length === 0 || isSentenceFinished();
  const button = createElement("button", "candidate");
  button.type = "button";
  button.style.setProperty("--share", `${percent}%`);

  const word = createElement("span", "candidate-word", isStart ? capitalize(label) : label);
  applyProbabilityStyle(word, candidate.probability);
  button.append(word, createElement("span", "candidate-percent", `%${percent}`));
  button.addEventListener("click", () => {
    stopWriting();
    addWord(candidate);
    announceSentence();
    // Tıklanan buton listeden kalktığı için klavye odağı ilk yeni seçeneğe taşınır
    const nextButton = writerCandidates.querySelector("button");
    if (nextButton) nextButton.focus({ preventScroll: true });
  });
  return button;
}

function renderCandidates() {
  const isStart = writer.words.length === 0 || isSentenceFinished();
  writerQuestion.textContent = isStart ? "Cümle neyle başlasın?" : "Sıradaki kelime ne olsun?";
  writerCandidates.replaceChildren(...getCandidates().slice(0, CANDIDATE_LIMIT).map(createCandidateButton));
}

/* Ekran okuyucuya her kelimeyi değil, cümlenin son halini bildirir */
function announceSentence() {
  writerStatus.textContent = writerText.textContent.trim();
}

function stopWriting() {
  clearTimeout(writer.timerId);
  writer.timerId = 0;
}

function writeNextWord() {
  addWord(pickRandomWord(getCandidates()));
  if (isSentenceFinished()) {
    announceSentence();
    return;
  }
  writer.timerId = setTimeout(writeNextWord, WRITING_DELAY_MS);
}

/* Cümleyi baştan sona yazar; hareket azaltma tercihi varsa beklemeden tamamlar */
function writeSentence() {
  stopWriting();
  if (isSentenceFinished()) clearSentence();

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    do {
      addWord(pickRandomWord(getCandidates()));
    } while (!isSentenceFinished());
    announceSentence();
    return;
  }
  writeNextWord();
}

function setupWriter(sentences) {
  if (!writerText || !Array.isArray(sentences) || sentences.length === 0) return;

  writer.model = trainWordModel(sentences);
  document.getElementById("writer-size").textContent = String(sentences.length);
  writerPanel.hidden = false;
  clearSentence();

  writeButton.addEventListener("click", writeSentence);
  restartButton.addEventListener("click", () => {
    stopWriting();
    clearSentence();
    renderCandidates();
  });
  randomnessInput.addEventListener("input", () => {
    const { min, max, value } = randomnessInput;
    randomnessInput.style.setProperty("--progress", `${((value - min) / (max - min)) * 100}%`);
    renderCandidates();
  });
  randomnessInput.dispatchEvent(new Event("input"));
  writeSentence();
}

/* ---------- Denenebilir projeler ---------- */
function createExhibit(project) {
  const section = createElement("section", `exhibit project-color project-color--${project.id}`);
  const titleId = `exhibit-${project.id}`;
  section.setAttribute("aria-labelledby", titleId);

  const title = createElement("h2", "", project.demo.title);
  title.id = titleId;
  const link = createElement("a", "exhibit-link", `${project.title} projesini incele`);
  link.href = getProjectUrl(project.id);

  const text = createElement("header", "exhibit-header");
  text.append(title, createElement("p", "exhibit-text", project.demo.text), link);

  const inner = createElement("div", "container exhibit-inner");
  inner.append(text, createProjectDemo(project));
  section.append(inner);
  return section;
}

async function loadHomeContent() {
  const exhibits = document.getElementById("exhibits");
  if (!exhibits) return;
  renderStatus(exhibits, "loading", "Projeler yükleniyor...");

  try {
    const data = await loadPortfolioData();
    const projects = data.projects
      .filter((project) => project.demo)
      .sort((first, second) => first.demo.order - second.demo.order);

    exhibits.setAttribute("aria-busy", "false");
    exhibits.replaceChildren(...projects.map(createExhibit));
    setupWriter(data.sentences);
  } catch (error) {
    console.error("Ana sayfa verisi yüklenemedi:", error);
    renderStatus(exhibits, "error", DATA_ERROR_MESSAGE, loadHomeContent);
  }
}

loadHomeContent();
