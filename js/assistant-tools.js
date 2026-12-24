/*
 * assistant-tools.js — "Asistana bir iş ver" denemesinin araçları
 *  - Her araç: hangi isteği tanır (matches), ne yapar (run) ve internete ne gönderir (outside)
 *  - Hava, döviz ve Vikipedi cevapları anahtarsız, herkese açık servislerden canlı alınır
 *  - Hesap makinesi ve yapılacaklar listesi yalnızca tarayıcıda çalışır
 */

const NOTHING_SENT = "Hiçbir şey";
const DAILY_MODEL = "Qwen3.6 35B";

/* ---------- Hava durumu (Open-Meteo) ---------- */
const WEATHER_WORDS = /^(hava|havası|havalar|durumu|nasıl|nasil|bugün|yarın|yarınki|bugünkü|sıcaklık|sıcaklığı|kaç|derece|yağmur|yağmurlu|kar|karlı|yağacak|yağar|yağıyor|mı|mi|mu|var|olacak|için|şimdi|göster|söyle|ne)$/;

/* Dünya Meteoroloji Örgütü hava kodları: [en büyük kod, anlamı] */
const WEATHER_CODES = [
  [0, "açık"],
  [2, "parçalı bulutlu"],
  [3, "kapalı"],
  [48, "sisli"],
  [57, "çisentili"],
  [67, "yağmurlu"],
  [77, "karlı"],
  [82, "sağanak yağışlı"],
  [86, "kar sağanaklı"],
  [99, "gök gürültülü"],
];

/* "Rize'de yarın hava nasıl?" -> "rize" */
function findCity(text) {
  return text
    .toLocaleLowerCase("tr")
    .replace(/['’]\p{L}+/gu, "")
    .split(/[^\p{L}]+/u)
    .filter((word) => word && !WEATHER_WORDS.test(word))
    .join(" ");
}

async function searchCity(name) {
  const query = new URLSearchParams({ name, count: "1", language: "tr" });
  const { results } = await fetchJson(`https://geocoding-api.open-meteo.com/v1/search?${query}`);
  return results?.[0];
}

async function answerWeather(text) {
  const cityName = findCity(text) || "rize";
  // Kesme işareti yazılmadıysa ek ayrılamaz: "ankarada" bulunamazsa "ankara" denenir
  const city = (await searchCity(cityName)) || (await searchCity(cityName.replace(/(de|da|te|ta)$/, "")));
  if (!city) return { text: `“${cityName}” adında bir yer bulamadım. Şehir adını yazıp yeniden dener misin?` };

  const query = new URLSearchParams({
    latitude: city.latitude,
    longitude: city.longitude,
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    timezone: "auto",
    forecast_days: "2",
  });
  const { daily } = await fetchJson(`https://api.open-meteo.com/v1/forecast?${query}`);
  const day = /yarın/i.test(text) ? 1 : 0;
  const [, weather] = WEATHER_CODES.find(([maxCode]) => daily.weather_code[day] <= maxCode);
  const low = Math.round(daily.temperature_2m_min[day]);
  const high = Math.round(daily.temperature_2m_max[day]);

  return {
    title: `${city.name}, ${day === 1 ? "yarın" : "bugün"}: ${weather}`,
    text: `En düşük ${low}, en yüksek ${high} derece. Yağış ihtimali %${daily.precipitation_probability_max[day]}.`,
    outside: `Yalnızca yer adı: ${city.name}`,
    source: { name: "Open-Meteo", url: "https://open-meteo.com/" },
  };
}

/* ---------- Döviz (Frankfurter) ---------- */
const CURRENCIES = [
  { code: "USD", name: "dolar", pattern: /dolar|usd|\$/ },
  { code: "EUR", name: "euro", pattern: /euro|avro|eur|€/ },
  { code: "GBP", name: "sterlin", pattern: /sterlin|gbp|£/ },
  { code: "CHF", name: "İsviçre frangı", pattern: /frangı|\bfrank\b|chf/ },
  { code: "JPY", name: "yen", pattern: /\byen\b|jpy/ },
];

function findCurrency(text) {
  return CURRENCIES.find(({ pattern }) => pattern.test(text.toLocaleLowerCase("tr")));
}

/* "1.250,50" ve "1250.5" yazımlarını sayıya çevirir */
function parseAmount(text) {
  const [number] = text.match(/\d[\d.,]*/) || ["1"];
  const isTurkish = number.includes(",") || /^\d{1,3}(\.\d{3})+$/.test(number);
  return Number(isTurkish ? number.replace(/\./g, "").replace(",", ".") : number.replace(/[.,]$/, "")) || 1;
}

async function answerCurrency(text) {
  const currency = findCurrency(text);
  const amount = parseAmount(text);
  const lowerText = text.toLocaleLowerCase("tr");
  // "500 lira kaç dolar" ters yönde sorulmuş bir istektir
  const isFromLira = /(lira|\btl\b).*kaç/.test(lowerText) && lowerText.search(/lira|\btl\b/) < lowerText.search(currency.pattern);
  const { rates, date } = await fetchJson(
    `https://api.frankfurter.dev/v1/latest?${new URLSearchParams({ base: currency.code, symbols: "TRY" })}`
  );

  const format = (value) => value.toLocaleString("tr-TR", { maximumFractionDigits: 2 });
  const result = isFromLira ? amount / rates.TRY : amount * rates.TRY;
  return {
    title: isFromLira
      ? `${format(amount)} lira = ${format(result)} ${currency.name}`
      : `${format(amount)} ${currency.name} = ${format(result)} lira`,
    text: `${formatDate(date)} tarihli Avrupa Merkez Bankası kuru.`,
    outside: `Yalnızca para birimi: ${currency.code}`,
    source: { name: "Frankfurter", url: "https://frankfurter.dev/" },
  };
}

/* ---------- Vikipedi ---------- */
const WIKI_QUESTION = /\s*(nedir|ne demektir|ne demek|kimdir|nerededir|nerede|hakkında.*|neresidir|anlat|araştır)\s*[?.!]*\s*$/i;

async function answerFromWikipedia(text) {
  const topic = text.replace(WIKI_QUESTION, "").replace(/[?!.]+$/, "").trim() || text;
  const query = new URLSearchParams({
    action: "query",
    format: "json",
    origin: "*",
    generator: "search",
    gsrsearch: topic,
    gsrlimit: "1",
    prop: "extracts|info",
    inprop: "url",
    exintro: "1",
    explaintext: "1",
    exsentences: "2",
  });
  const result = await fetchJson(`https://tr.wikipedia.org/w/api.php?${query}`);
  const [page] = Object.values(result.query?.pages || {});
  if (!page?.extract) return { text: `“${topic}” için Vikipedi'de bir madde bulamadım.` };

  return {
    title: page.title,
    text: `${page.extract.trim()} [1]`,
    outside: `Yalnızca arama ifadesi: ${topic}`,
    source: { name: `[1] Vikipedi: ${page.title}`, url: page.fullurl },
  };
}

/* ---------- Hesap makinesi ---------- */
const MAX_RESULT_DIGITS = 400;
const OPERATORS = {
  "+": { priority: 1, run: (a, b) => a + b },
  "-": { priority: 1, run: (a, b) => a - b },
  "*": { priority: 2, run: (a, b) => a * b },
  "/": { priority: 2, run: (a, b) => a / b },
  "**": { priority: 3, run: (a, b) => a ** b },
};

/* "2 üzeri 64 kaç?" -> ["2", "**", "64"] ; işlem yoksa boş dizi döner */
function readExpression(text) {
  const expression = text
    .toLocaleLowerCase("tr")
    .replace(/üzeri|üssü|\^/g, "**")
    .replace(/çarpı|kere|×|(?<=\d)\s*x\s*(?=\d)/g, "*")
    .replace(/artı/g, "+")
    .replace(/eksi/g, "-")
    .replace(/bölü|÷/g, "/")
    .replace(/\d{1,3}(\.\d{3})+(?!\d)/g, (number) => number.replaceAll(".", "")) // 15.000 -> 15000
    .replace(/(\d),(\d)/g, "$1.$2");
  const [match] = expression.match(/[-\d(][\d\s.()+\-*/]*[\d)]/) || [""];
  const tokens = match.match(/\d+(?:\.\d+)?|\*\*|[-+*/()]/g) || [];
  return tokens.some((token) => token in OPERATORS) ? tokens : [];
}

/* İşlem önceliğine göre hesaplar; tam sayılarda BigInt kullanıldığı için büyük sonuçlar da kesindir */
function calculate(tokens) {
  const isExact = tokens.every((token) => token !== "/" && !token.includes("."));
  const toNumber = isExact ? BigInt : Number;
  let position = 0;

  function readValue() {
    const token = tokens[position];
    position += 1;
    if (token === "-") return -readValue();
    if (token === "(") {
      const value = readOperation(1);
      if (tokens[position] !== ")") throw new Error("Parantez kapanmıyor.");
      position += 1;
      return value;
    }
    if (token === undefined || !/^\d/.test(token)) throw new Error("İşlem eksik yazılmış.");
    return toNumber(token);
  }

  function readOperation(minPriority) {
    let left = readValue();
    while (OPERATORS[tokens[position]]?.priority >= minPriority) {
      const sign = tokens[position];
      const { priority, run } = OPERATORS[sign];
      position += 1;
      // Üs alma sağdan sola gider: 2 ** 3 ** 2 = 2 ** 9
      const right = readOperation(sign === "**" ? priority : priority + 1);
      const isTooBig = sign === "**" && String(left).length * Number(right) > MAX_RESULT_DIGITS;
      if (isTooBig || (sign === "**" && right < 0)) throw new Error("Bu üs, denemenin sınırını aşıyor.");
      left = run(left, right);
    }
    return left;
  }

  const result = readOperation(1);
  if (position < tokens.length) throw new Error("İşlem eksik yazılmış.");
  if (!isExact && !Number.isFinite(result)) throw new Error("Bu işlemin sonucu bir sayı değil.");
  return result;
}

function answerCalculation(text) {
  const tokens = readExpression(text);
  const signs = { "**": "üzeri", "*": "×", "/": "÷" };
  const expression = tokens.map((token) => signs[token] || token.replace(".", ",")).join(" ");
  try {
    return {
      title: calculate(tokens).toLocaleString("tr-TR", { maximumFractionDigits: 6 }),
      text: `İşlem: ${expression}. Hesabı dil modeli değil, kod yapar.`,
    };
  } catch (error) {
    return { text: `${error.message} Örnek: (12 + 8) * 5` };
  }
}

/* ---------- Yapılacaklar ve tarih ---------- */
const todoItems = [];

function answerTodo(text) {
  const task = text
    .replace(/[,;:]?\s*(yapılacaklar\S*|listeme|listeye)/i, "")
    .replace(/\s*(ekle|yaz|koy)\S*\s*$/i, "")
    .trim();
  const isAdding = /ekle|yaz|koy/i.test(text) && task !== "";
  if (isAdding) todoItems.push({ text: task.charAt(0).toLocaleUpperCase("tr") + task.slice(1), isDone: false });
  return {
    text: todoItems.length === 0 ? "Listen boş. “Lab raporunu bitir, listeme ekle” yazmayı dene." : "",
    todo: todoItems,
  };
}

function answerDate() {
  const now = new Date();
  return {
    title: now.toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
    text: `Saat ${now.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}. Model tarihi kendisi bilemez, saati bilgisayardan okur.`,
  };
}

/* ---------- Araç listesi: ilk eşleşen araç çalışır (istek küçük harfe çevrilmiş gelir) ---------- */
const LIVE = "Canlı cevap";
const IN_PAGE = "Bu sayfada çalıştı";

const PAGE_TOOLS = [
  { name: "Yapılacaklar", kind: IN_PAGE, outside: NOTHING_SENT, matches: (text) => /listem|listeye|yapılacak/.test(text), run: answerTodo },
  { name: "Döviz kuru", kind: LIVE, outside: "Yalnızca para birimi", matches: (text) => findCurrency(text) !== undefined, run: answerCurrency },
  { name: "Hava durumu", kind: LIVE, outside: "Yalnızca yer adı", matches: (text) => /(?<!\p{L})hava(sı|lar)?(?!\p{L})|derece|yağmur|kar yağ/u.test(text), run: answerWeather },
  { name: "Tarih ve saat", kind: IN_PAGE, outside: NOTHING_SENT, matches: (text) => /günlerden|saat kaç|tarih ne/.test(text), run: answerDate },
  { name: "Hesap makinesi", kind: IN_PAGE, outside: NOTHING_SENT, matches: (text) => readExpression(text).length > 0, run: answerCalculation },
];

const WIKIPEDIA_TOOL = { name: "Vikipedi", kind: LIVE, outside: "Yalnızca arama ifadesi", matches: (text) => WIKI_QUESTION.test(text), run: answerFromWikipedia };

/*
 * İsteği uygun araca yollar. routes: data.json'daki, bu sayfada örneği gösterilen işler (sunum, görsel, kod...)
 * Dönen değer: { tool, kind, models, outside, run }
 */
function chooseTool(text, routes) {
  const request = text.toLocaleLowerCase("tr");
  const toChoice = ({ name, kind, outside, run }) => ({ tool: name, kind, outside, models: DAILY_MODEL, run: () => run(text) });

  const pageTool = PAGE_TOOLS.find((tool) => tool.matches(request));
  if (pageTool) return toChoice(pageTool);

  const route = routes.find(({ pattern }) => new RegExp(pattern).test(request));
  if (route) {
    const hasSample = route.picture || route.cards || route.approval;
    return { ...route, kind: hasSample ? "Hazır örnek" : "Yalnızca yol", run: () => route };
  }

  if (WIKIPEDIA_TOOL.matches(request)) return toChoice(WIKIPEDIA_TOOL);
  return {
    tool: "Araç gerekmez, sohbet",
    kind: "Yalnızca yol",
    models: DAILY_MODEL,
    outside: NOTHING_SENT,
    run: () => ({
      text: "Bunu doğrudan sohbet modeli yanıtlar. Model bu sayfada değil bilgisayarımda çalıştığı için cevabı burada gösteremiyorum.",
      canSearch: true,
    }),
  };
}
