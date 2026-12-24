/*
 * c-review.js — C kodunda sık yapılan yedi hatayı arayan küçük inceleme
 *  - Her kural koda bakar; hata bulursa { line, problem, reason, check } döndürür, bulamazsa null
 *  - Çözüm yazmaz: Sorun, Nedeni, Kontrol adımı (KodMentor'un cevap biçimi)
 *  - Kod çalıştırılmaz ve hiçbir yere gönderilmez
 */

const CONTROL_HEADER = /^(?:\}\s*)?(?:else\s+)?(if|for|while|switch)\b/;

/* Yorumların ve tırnak içindeki yazıların yerine boşluk koyar; satır numaraları değişmez */
function hideCommentsAndTexts(code) {
  return code.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, (part) => {
    const isText = part[0] === '"' || part[0] === "'";
    return isText ? `${part[0]}${" ".repeat(part.length - 2)}${part[0]}` : part.replace(/[^\n]/g, " ");
  });
}

function getLineNumber(code, position) {
  return code.slice(0, position).split("\n").length;
}

/* start konumundaki açılan işaretin kapandığı yeri bulur; kapanmıyorsa -1 döner */
function findClosing(code, start, open, close) {
  let depth = 0;
  for (let index = start; index < code.length; index += 1) {
    if (code[index] === open) depth += 1;
    if (code[index] === close) depth -= 1;
    if (depth === 0) return index;
  }
  return -1;
}

/* do { ... } while (koşul); satırındaki while yeni bir döngü başlatmaz */
function isEndOfDoLoop(code, position) {
  return /\bdo\b/.test(code) && code.slice(0, position).trimEnd().endsWith("}");
}

/* Bütün while ve for döngüleri: { type, condition, step, body, start, end } */
function findLoops(code) {
  return [...code.matchAll(/\b(while|for)\s*\(/g)].flatMap((match) => {
    const open = match.index + match[0].length - 1;
    const close = findClosing(code, open, "(", ")");
    if (close === -1 || (match[1] === "while" && isEndOfDoLoop(code, match.index))) return [];

    const header = code.slice(open + 1, close);
    const [, forCondition = "", step = ""] = header.split(";");
    const bodyStart = close + 1 + code.slice(close + 1).search(/\S|$/);
    const bodyEnd = code[bodyStart] === "{" ? findClosing(code, bodyStart, "{", "}") : code.indexOf(";", bodyStart);
    return {
      type: match[1],
      condition: match[1] === "for" ? forCondition : header,
      step,
      body: code.slice(bodyStart, bodyEnd + 1),
      start: match.index,
      end: bodyEnd + 1,
    };
  });
}

function removeInnerParentheses(text) {
  const shorter = text.replace(/\([^()]*\)/g, " ");
  return shorter === text ? text : removeInnerParentheses(shorter);
}

/* i++, --i, i += 2, i = ..., scanf(..., &i) */
function isChanged(name, code) {
  return new RegExp(
    `(?<![\\w.])${name}\\s*(?:\\+\\+|--|[-+*/%]?=(?!=))|(?:\\+\\+|--)\\s*${name}\\b|&\\s*${name}\\b`
  ).test(code);
}

/* Koşul i < 5 iken i yalnızca azalıyorsa (ya da i > 0 iken yalnızca artıyorsa) değişken sınırdan uzaklaşır */
function isMovingAway(condition, code) {
  const [, name, sign] = condition.match(/^\s*(\w+)\s*([<>])/) || [];
  if (!name) return false;
  const goes = (operator) =>
    new RegExp(`\\b${name}\\s*(?:[${operator}]{2}|[${operator}]=|=\\s*${name}\\s*[${operator}])|[${operator}]{2}\\s*${name}\\b`).test(code);
  return sign === "<" ? goes("-") && !goes("+") : goes("+") && !goes("-");
}

/* ---------- Kurallar ---------- */
function checkBrackets(code) {
  const openBraces = [];
  const openParentheses = [];

  for (let index = 0; index < code.length; index += 1) {
    const sign = code[index];
    if (sign === "(") openParentheses.push(index);
    if (sign === "{") openBraces.push(index);

    const isExtra = sign === ")" && openParentheses.pop() === undefined;
    const isLineEnd = /[;{]/.test(sign) && /^[ \t]*(\n|$)/.test(code.slice(index + 1));
    if (isExtra || (isLineEnd && openParentheses.length > 0)) {
      return {
        line: getLineNumber(code, isExtra ? index : openParentheses.pop()),
        problem: "Bu satırda parantez sayısı tutmuyor.",
        reason: "Açılan her parantez kapanmalı; derleyici eksik ya da fazla parantezde ifadenin nerede bittiğini bilemez.",
        check: "Satırdaki ( ve ) işaretlerini tek tek say. Sayıları eşit mi?",
      };
    }
    if (sign === "}" && openBraces.pop() === undefined) {
      return {
        line: getLineNumber(code, index),
        problem: "Burada fazladan bir } var.",
        reason: "Bu işaretin kapatacağı açık bir blok kalmamış.",
        check: "Yukarıdaki her { için bir } eşleştir. Hangisi boşta kalıyor?",
      };
    }
  }

  if (openBraces.length === 0) return null;
  return {
    line: getLineNumber(code, openBraces.pop()),
    problem: "Bu satırda açılan { hiç kapanmıyor.",
    reason: "Derleyici bloğun nerede bittiğini bulamadan dosyanın sonuna geliyor.",
    check: "Bu bloğun son satırı hangisi olmalı? Ondan sonra } var mı?",
  };
}

function checkMissingSemicolon(code) {
  const lines = code.split("\n");
  const index = lines.findIndex((line, lineIndex) => {
    let statement = line.trim();
    const next = lines.slice(lineIndex + 1).find((text) => text.trim() !== "")?.trim() ?? "";

    // if (...) deyim: parantezden sonrası ayrı bir deyimdir
    if (CONTROL_HEADER.test(statement)) {
      const close = findClosing(statement, statement.indexOf("("), "(", ")");
      statement = statement.slice(close + 1).trim();
    }
    if (statement === "" || statement.startsWith("#") || /^(else|do)$/.test(statement)) return false;
    if (/^[\d\s,.'"-]+$/.test(statement)) return false; // birkaç satıra yazılmış dizi değerleri
    if (/[;{}:,(\[&|=<>+*/?-]$/.test(statement) && !/(\+\+|--)$/.test(statement)) return false;
    return !/^[{)\].,&|=<>+*/?:-]/.test(next); // sonraki satırda devam eden ifade ya da fonksiyon başlığı
  });

  if (index === -1) return null;
  return {
    line: index + 1,
    problem: "Bu satırdaki deyim bitmemiş görünüyor.",
    reason: "C'de satır sonu deyimi bitirmez. Derleyici sonraki satırı da aynı deyimin devamı sanır.",
    check: "Bu satırın son karakterine bak. Üstündeki satırlar hangi işaretle bitiyor?",
  };
}

function checkEarlySemicolon(code) {
  const index = code.split("\n").findIndex((line) => {
    const isDoLoop = line.trim().startsWith("while") && /\bdo\b/.test(code);
    if (isDoLoop || !/^\s*(if|for|while)\s*\(/.test(line)) return false;
    const close = findClosing(line, line.indexOf("("), "(", ")");
    return close !== -1 && line.slice(close + 1).trim() === ";";
  });

  if (index === -1) return null;
  return {
    line: index + 1,
    problem: "Koşul, altındaki satırı etkilemiyor.",
    reason: "Parantezden hemen sonraki ; boş bir deyimdir. Koşul yalnızca bu boş deyime bağlanır.",
    check: "Satır sonundaki ; olmasaydı koşula hangi satır bağlanırdı?",
  };
}

function checkAssignmentInCondition(code) {
  for (const match of code.matchAll(/\b(?:if|while)\s*\(/g)) {
    const open = match.index + match[0].length - 1;
    const condition = code.slice(open + 1, findClosing(code, open, "(", ")"));
    // İç parantezdeki atama bilerek yapılmış olabilir: while ((c = getchar()) != EOF)
    const assignment = removeInnerParentheses(condition).match(/(\w+(?:\[\w+\])?)\s*=(?!=)/);
    if (assignment) {
      return {
        line: getLineNumber(code, match.index),
        problem: `Koşul ${assignment[1]} değerini karşılaştırmıyor, değiştiriyor.`,
        reason: "Tek = değer atar. Atanan değer sıfır değilse koşul her zaman doğru sayılır.",
        check: `Bu satırdan sonra ${assignment[1]} kaç oldu? Eşitliği sormak için hangi işaret kullanılır?`,
      };
    }
  }
  return null;
}

function checkUninitialized(code) {
  for (const match of code.matchAll(/\b(static\s+)?(?:int|float|double|char|long|short)\s+([^;(){}]*);/g)) {
    const before = code.slice(0, match.index);
    const isInsideBlock = before.split("{").length > before.split("}").length;
    if (match[1] || !isInsideBlock) continue; // static ve genel değişkenler sıfırla başlar

    const rest = code.slice(match.index + match[0].length);
    for (const part of match[2].split(",")) {
      const name = part.replace(/[\s*]/g, "");
      if (!/^\w+$/.test(name)) continue; // ilk değeri olan değişkenler ve diziler
      const use = rest.match(new RegExp(`(?<![\\w.>])${name}\\b\\s*(=(?!=))?`));
      if (!use || use[1] || rest.slice(0, use.index).trimEnd().endsWith("&")) continue;
      return {
        line: getLineNumber(code, match.index + match[0].length + use.index),
        problem: `${name} değer almadan kullanılıyor.`,
        reason: "Fonksiyon içindeki bir değişken kendiliğinden sıfır olmaz; içinde bellekte kalmış rastgele bir değer bulunur.",
        check: `${name} değişkeninin tanımlandığı satıra bak. İlk değeri kaç olmalı?`,
      };
    }
  }
  return null;
}

function checkArrayLimit(code) {
  const arrays = [...code.matchAll(/\b(?:int|float|double|char|long|short)\s+(\w+)\s*\[\s*(\d+)\s*\]/g)];

  for (const [, name, sizeText] of arrays) {
    const size = Number(sizeText);
    for (const { type, condition, step, body, start } of findLoops(code)) {
      const limit = condition.match(/(\w+)\s*(<=?)\s*(\w+)/);
      if (!limit || !new RegExp(`\\b${name}\\s*\\[\\s*${limit[1]}\\s*\\]`).test(body + (type === "for" ? step : ""))) continue;

      // Sınır bir sayı ya da değeri kodda yazan bir isim olabilir: int n = 5; #define N 5
      const known = code.match(new RegExp(`\\b${limit[3]}\\s*=?\\s*(\\d+)`));
      const limitValue = Number(limit[3]) || Number(known?.[1]);
      const lastIndex = limit[2] === "<=" ? limitValue : limitValue - 1;
      if (lastIndex >= size) {
        return {
          line: getLineNumber(code, start),
          problem: `Döngü, ${name} dizisinin dışına taşıyor.`,
          reason: `${size} elemanlı dizinin sıra numaraları 0 ile ${size - 1} arasındadır. Döngü ${lastIndex} numaralı elemana da gidiyor.`,
          check: `${limit[1]} değişkeninin son turdaki değeri kaç? Dizide o numaralı eleman var mı?`,
        };
      }
    }
  }
  return null;
}

function checkEndlessLoop(code) {
  for (const { type, condition, step, body, start, end } of findLoops(code)) {
    const names = (condition.match(/[A-Za-z_]\w*/g) || []).filter((name) => name !== "true");
    const canStop = condition.includes("(") || /\b(break|return|exit|goto)\b/.test(body);
    if (names.length === 0 || canStop) continue;

    if (isMovingAway(condition, `${body} ${step}`)) {
      return {
        line: getLineNumber(code, start),
        problem: "Döngü ters yöne gidiyor.",
        reason: `${names[0]} her turda sınıra yaklaşmak yerine uzaklaşıyor, bu yüzden koşul doğru kalıyor.`,
        check: `${names[0]} ilk üç turda hangi değerleri alıyor? Sınıra yaklaşıyor mu?`,
      };
    }
    if (names.some((name) => isChanged(name, `${body} ${step} ${condition}`))) continue;

    const changedAfter = names.find((name) => isChanged(name, code.slice(end).split("\n").slice(0, 3).join("\n")));
    return {
      line: getLineNumber(code, start),
      problem: "Döngü hiç bitmiyor.",
      reason: changedAfter
        ? `${changedAfter}, döngüden sonra değişiyor. Döngü bitmediği için o satıra hiç sıra gelmiyor.`
        : `${names[0]} her turda aynı kalıyor, bu yüzden koşul hep doğru.`,
      check:
        type === "for"
          ? "for satırının üçüncü bölümüne bak. Her turun sonunda ne değişiyor?"
          : `Döngünün süslü parantezleri arasında ${names[0]} değerini değiştiren bir satır var mı?`,
    };
  }
  return null;
}

/* Önce yazım hataları aranır; onlar düzelmeden mantık kuralları yanlış sonuç verebilir */
const REVIEW_RULES = [
  checkBrackets,
  checkMissingSemicolon,
  checkEarlySemicolon,
  checkAssignmentInCondition,
  checkUninitialized,
  checkArrayLimit,
  checkEndlessLoop,
];

/* KodMentor gibi yalnızca ilk önemli sorunu döndürür; sorun yoksa null */
function reviewCode(code) {
  const cleanCode = hideCommentsAndTexts(code);
  for (const rule of REVIEW_RULES) {
    const finding = rule(cleanCode);
    if (finding) return finding;
  }
  return null;
}
