/*
 * word-model.js — Tarayıcıda çalışan küçük dil modeli
 *  - Eğitim: data/data.json'daki cümlelerde, hangi iki kelimeden sonra hangi kelimenin kaç kez geldiğini sayar
 *  - Tahmin: son iki kelimeye bakıp sıradaki kelimelerin olasılığını hesaplar
 *  - Büyük dil modelleri de aynı soruyu yanıtlar: "Buraya kadarki metinden sonra hangi parça gelir?"
 */

const SENTENCE_START = "<baş>";
const SENTENCE_END = ".";

/* "Mira dinler." -> ["Mira", "dinler", "."] */
function splitIntoWords(sentence) {
  return sentence.replace(/([.,])/g, " $1").trim().split(/\s+/);
}

/* Modelin bildiği her şey bu tablodadır: "son iki kelime" -> { sıradaki kelime: kaç kez geldi } */
function trainWordModel(sentences) {
  const model = new Map();

  sentences.forEach((sentence) => {
    const words = [SENTENCE_START, SENTENCE_START, ...splitIntoWords(sentence)];
    for (let index = 2; index < words.length; index += 1) {
      const lastTwoWords = `${words[index - 2]} ${words[index - 1]}`;
      if (!model.has(lastTwoWords)) model.set(lastTwoWords, new Map());
      const counts = model.get(lastTwoWords);
      counts.set(words[index], (counts.get(words[index]) || 0) + 1);
    }
  });
  return model;
}

/*
 * Sıradaki kelimeleri olasılığa göre büyükten küçüğe döndürür: [{ word, probability }]
 * randomness (rastgelelik): 1 = sayıldığı gibi; küçük değer en olası kelimeyi öne çıkarır, büyük değer farkları azaltır
 */
function predictNextWords(model, words, randomness = 1) {
  const context = [SENTENCE_START, SENTENCE_START, ...words];
  const counts = model.get(context.slice(-2).join(" ")) || new Map([[SENTENCE_END, 1]]);

  const scores = [...counts].map(([word, count]) => ({ word, score: count ** (1 / randomness) }));
  const total = scores.reduce((sum, item) => sum + item.score, 0);
  return scores
    .map(({ word, score }) => ({ word, probability: score / total }))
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
