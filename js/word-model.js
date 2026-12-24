/*
 * word-model.js — Tarayıcıda çalışan küçük dil modeli
 *  - Eğitim: data/data.json'daki cümlelerde hangi kelimenin hangisinden sonra kaç kez geldiğini sayar
 *  - Tahmin: son iki kelimeye (üçlü) ve son kelimeye (ikili) bakıp sıradaki kelimelerin olasılığını hesaplar
 *  - Büyük dil modelleri de aynı soruyu yanıtlar: "Buraya kadarki metinden sonra hangi parça gelir?"
 */

const SENTENCE_START = "<baş>";
const SENTENCE_END = ".";
// Son iki kelimenin söylediğine, yalnızca son kelimeninkinden daha çok güvenilir
const TWO_WORD_WEIGHT = 0.7;

/* "Mira dinliyor." -> ["Mira", "dinliyor", "."] */
function splitIntoWords(sentence) {
  return sentence.replace(/([.,])/g, " $1").trim().split(/\s+/);
}

function countNextWord(table, context, nextWord) {
  if (!table.has(context)) table.set(context, new Map());
  const counts = table.get(context);
  counts.set(nextWord, (counts.get(nextWord) || 0) + 1);
}

function trainWordModel(sentences) {
  const model = { afterOneWord: new Map(), afterTwoWords: new Map(), sentenceCount: sentences.length };

  sentences.forEach((sentence) => {
    const words = [SENTENCE_START, SENTENCE_START, ...splitIntoWords(sentence)];
    for (let index = 2; index < words.length; index += 1) {
      countNextWord(model.afterOneWord, words[index - 1], words[index]);
      countNextWord(model.afterTwoWords, `${words[index - 2]} ${words[index - 1]}`, words[index]);
    }
  });
  return model;
}

/* Sayıları, toplamı "weight" olan olasılıklara çevirip ortak tabloya ekler */
function addProbabilities(probabilities, counts, weight) {
  if (!counts) return;
  const total = [...counts.values()].reduce((sum, count) => sum + count, 0);
  counts.forEach((count, word) => {
    probabilities.set(word, (probabilities.get(word) || 0) + (weight * count) / total);
  });
}

/*
 * Sıradaki kelimeleri olasılığa göre büyükten küçüğe döndürür: [{ word, probability }]
 * randomness (rastgelelik): 1 = sayıldığı gibi; küçük değer en olası kelimeyi öne çıkarır, büyük değer farkları azaltır
 */
function predictNextWords(model, words, randomness = 1) {
  const context = [SENTENCE_START, SENTENCE_START, ...words];
  const lastWord = context[context.length - 1];
  const twoWordCounts = model.afterTwoWords.get(`${context[context.length - 2]} ${lastWord}`);

  const probabilities = new Map();
  addProbabilities(probabilities, twoWordCounts, twoWordCounts ? TWO_WORD_WEIGHT : 0);
  addProbabilities(probabilities, model.afterOneWord.get(lastWord), twoWordCounts ? 1 - TWO_WORD_WEIGHT : 1);

  const scaled = [...probabilities].map(([word, value]) => ({ word, probability: value ** (1 / randomness) }));
  const total = scaled.reduce((sum, item) => sum + item.probability, 0);
  return scaled
    .map((item) => ({ word: item.word, probability: item.probability / total }))
    .sort((first, second) => second.probability - first.probability);
}

/* Zar atar: olasılığı yüksek kelimenin seçilme şansı da yüksektir */
function pickRandomWord(candidates) {
  let remaining = Math.random();
  for (const candidate of candidates) {
    remaining -= candidate.probability;
    if (remaining <= 0) return candidate;
  }
  return candidates[candidates.length - 1];
}
