/*
 * writer.js — "Yerel LLM Asistanı" sayfasındaki ikinci deneme
 *  - js/word-model.js'teki küçük dil modeli cümleyi kelime kelime kurar; sıradaki kelimeyi ziyaretçi de seçebilir
 *  - Bir kelimenin genişliği ve kalınlığı, modelin o kelimeye verdiği olasılığı gösterir
 */

const CANDIDATE_LIMIT = 6;
const WRITING_DELAY_MS = 420;

/* Olasılığı (0-1) yazı tipinin genişlik ve kalınlık değerlerine çevirir */
function applyProbabilityStyle(element, probability) {
  element.style.setProperty("--word-width", `${Math.round(58 + probability * 72)}%`);
  element.style.setProperty("--word-weight", Math.round(330 + probability * 520));
}

function capitalize(word) {
  return word.charAt(0).toLocaleUpperCase("tr") + word.slice(1);
}

function createWriterDemo(sentences) {
  const demo = createElement("div", "demo demo-writer");
  const model = trainWordModel(sentences);
  let words = []; // cümlede şu ana kadar yazılan kelimeler
  let timerId = 0;

  const sentence = createElement("p", "writer-text");
  const status = createElement("p", "visually-hidden");
  status.setAttribute("role", "status");
  const question = createElement("p", "writer-question");
  const candidateList = createElement("div", "candidates");

  const randomness = createElement("input", "range");
  Object.assign(randomness, { type: "range", id: "writer-randomness", min: "0.3", max: "3", step: "0.1" });
  randomness.value = "1";
  const randomnessLabel = createElement("label", "", "Rastgelelik");
  randomnessLabel.htmlFor = randomness.id;
  const randomnessField = createElement("div", "demo-field");
  randomnessField.append(randomnessLabel, randomness);

  const writeButton = createElement("button", "btn btn-solid", "Model yazsın");
  const restartButton = createElement("button", "btn btn-line", "Baştan");
  writeButton.type = "button";
  restartButton.type = "button";
  const buttons = createElement("div", "demo-buttons");
  buttons.append(writeButton, restartButton);

  const isFinished = () => words[words.length - 1] === SENTENCE_END;
  const isStart = () => words.length === 0 || isFinished();
  /* Cümle bittiyse yeni bir cümlenin ilk kelimelerini önerir */
  const getCandidates = () => predictNextWords(model, isFinished() ? [] : words, Number(randomness.value));

  function clearSentence() {
    words = [];
    sentence.replaceChildren();
  }

  function addWord({ word, probability }) {
    if (isFinished()) clearSentence();
    words.push(word);
    const element = createElement("span", "writer-word", words.length === 1 ? capitalize(word) : word);
    applyProbabilityStyle(element, probability);
    sentence.append(word === SENTENCE_END ? "" : " ", element);
    renderCandidates();
  }

  function createCandidateButton(candidate) {
    const percent = Math.round(candidate.probability * 100);
    const label = candidate.word === SENTENCE_END ? "Cümleyi bitir" : candidate.word;
    const button = createElement("button", "candidate");
    button.type = "button";
    button.style.setProperty("--share", `${percent}%`);

    const word = createElement("span", "candidate-word", isStart() ? capitalize(label) : label);
    applyProbabilityStyle(word, candidate.probability);
    button.append(word, createElement("span", "candidate-percent", `%${percent}`));
    button.addEventListener("click", () => {
      clearTimeout(timerId);
      addWord(candidate);
      announce();
      // Tıklanan buton listeden kalktığı için klavye odağı ilk yeni seçeneğe taşınır
      candidateList.querySelector("button").focus({ preventScroll: true });
    });
    return button;
  }

  function renderCandidates() {
    question.textContent = isStart() ? "Cümle neyle başlasın?" : "Sıradaki kelime ne olsun?";
    candidateList.replaceChildren(...getCandidates().slice(0, CANDIDATE_LIMIT).map(createCandidateButton));
  }

  /* Ekran okuyucuya her kelimeyi değil, cümlenin son halini bildirir */
  function announce() {
    status.textContent = sentence.textContent.trim();
  }

  /* Kelimeleri sırayla ekler; hareket azaltma tercihi varsa beklemeden tamamlar */
  function writeSentence() {
    clearTimeout(timerId);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    do {
      addWord(pickRandomWord(getCandidates()));
    } while (reduceMotion && !isFinished());

    if (isFinished()) announce();
    else timerId = setTimeout(writeSentence, WRITING_DELAY_MS);
  }

  writeButton.addEventListener("click", writeSentence);
  restartButton.addEventListener("click", () => {
    clearTimeout(timerId);
    clearSentence();
    renderCandidates();
  });
  randomness.addEventListener("input", () => {
    const { min, max, value } = randomness;
    randomness.style.setProperty("--progress", `${((value - min) / (max - min)) * 100}%`);
    renderCandidates();
  });

  const picker = createElement("div", "writer-picker");
  picker.append(question, candidateList);
  const controls = createElement("div", "writer-controls");
  controls.append(randomnessField, buttons);
  demo.append(sentence, status, picker, controls);

  // Deneme boş açılmaz: örnek bir cümlenin ilk iki kelimesi hazır gelir
  randomness.dispatchEvent(new Event("input"));
  addWord(getCandidates()[0]);
  addWord(getCandidates()[0]);
  return demo;
}
