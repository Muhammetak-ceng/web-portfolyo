/*
 * memory.js — "Yerel LLM Asistanı" denemesi
 *  - Soru: Bir dil modeli bu bilgisayarın belleğine sığar mı?
 *  - Hesap: parametre sayısı (milyar) × bit ÷ 8 = gigabayt
 *  - Her kare 1 GB'tır; önce ekran kartı, dolunca RAM kullanılır
 */

const GPU_MEMORY_GB = 8;
const RAM_GB = 32;
const MODEL_SIZES = [4, 9, 35, 125]; // milyar parametre
const START_SIZE = 35;
const START_BITS = 4;

function formatGigabytes(value) {
  return `${value.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} GB`;
}

function createMemoryBank(title, cellCount) {
  const bank = createElement("div", "memory-bank");
  const cells = createElement("div", "memory-cells");
  cells.setAttribute("aria-hidden", "true");
  for (let index = 0; index < cellCount; index += 1) {
    cells.append(createElement("span", "memory-cell"));
  }
  bank.append(createElement("p", "memory-title", title), cells);
  return bank;
}

function createSizeOption(size, onChange) {
  const label = createElement("label", "choice");
  const input = document.createElement("input");
  input.type = "radio";
  input.name = "model-size";
  input.value = String(size);
  input.checked = size === START_SIZE;
  input.addEventListener("change", onChange);
  label.append(input, createElement("span", "", `${size} milyar`));
  return label;
}

function getMemoryMessage(neededGb) {
  if (neededGb <= GPU_MEMORY_GB) return "Tamamı ekran kartına sığıyor. En hızlı durum bu.";
  if (neededGb <= GPU_MEMORY_GB + RAM_GB) {
    return `Ekran kartı doluyor, kalan ${formatGigabytes(neededGb - GPU_MEMORY_GB)} RAM'e taşıyor. Çalışır ama yavaşlar.`;
  }
  return `Sığmıyor: ${formatGigabytes(neededGb - GPU_MEMORY_GB - RAM_GB)} açıkta kalıyor. Bit sayısını düşürmeyi dene.`;
}

function createMemoryDemo() {
  const demo = createElement("div", "demo demo-memory");

  const sizeGroup = createElement("fieldset", "demo-field");
  const sizeOptions = createElement("div", "choice-row");
  sizeOptions.append(...MODEL_SIZES.map((size) => createSizeOption(size, update)));
  sizeGroup.append(createElement("legend", "", "Modelin parametre sayısı"), sizeOptions);

  const bitsField = createElement("div", "demo-field");
  const bitsLabel = createElement("label", "", "Her parametre kaç bit?");
  bitsLabel.htmlFor = "model-bits";
  const bitsValue = createElement("output", "range-value");
  const bitsInput = createElement("input", "range");
  Object.assign(bitsInput, { type: "range", id: "model-bits", min: "2", max: "16", step: "1" });
  bitsInput.value = String(START_BITS);
  bitsInput.addEventListener("input", update);
  bitsField.append(bitsLabel, bitsInput, bitsValue);

  const controls = createElement("div", "demo-controls");
  controls.append(sizeGroup, bitsField);

  const total = createElement("p", "memory-total");
  const message = createElement("p", "demo-message");
  message.setAttribute("role", "status");
  const result = createElement("div", "memory-result");
  result.append(total, message);

  const banks = createElement("div", "memory-banks");
  banks.append(
    createMemoryBank(`Ekran kartı, ${GPU_MEMORY_GB} GB`, GPU_MEMORY_GB),
    createMemoryBank(`RAM, ${RAM_GB} GB`, RAM_GB)
  );
  const cells = [...banks.querySelectorAll(".memory-cell")];
  cells.forEach((cell, index) => cell.style.setProperty("--order", index));

  function update() {
    const size = Number(sizeOptions.querySelector("input:checked").value);
    const bits = Number(bitsInput.value);
    const neededGb = (size * bits) / 8;

    // Kare dolu (1), boş (0) ya da kısmen dolu olabilir
    cells.forEach((cell, index) => {
      cell.style.setProperty("--fill", Math.min(Math.max(neededGb - index, 0), 1));
    });
    bitsValue.textContent = `${bits} bit`;
    bitsInput.setAttribute("aria-valuetext", `${bits} bit`);
    bitsInput.style.setProperty("--progress", `${((bits - 2) / 14) * 100}%`);
    total.textContent = formatGigabytes(neededGb);
    message.textContent = getMemoryMessage(neededGb);
    demo.classList.toggle("is-over", neededGb > GPU_MEMORY_GB + RAM_GB);
  }

  demo.append(
    controls,
    result,
    banks,
    createElement(
      "p",
      "demo-note",
      "Her kare 1 GB. Hesap: parametre × bit ÷ 8. İşletim sisteminin ve sohbet geçmişinin kullandığı bellek dahil değildir."
    )
  );
  update();
  return demo;
}
