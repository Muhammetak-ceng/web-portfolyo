/*
 * assistant.js — "Yerel LLM Asistanı" denemesi
 *  - Ziyaretçi bir istek yazar; istek uygun araca yollanır (js/assistant-tools.js) ve izlediği yol gösterilir:
 *    araç, çalışan modeller, internete giden bilgi
 *  - Cevap canlı alınır, sayfada hesaplanır ya da hazır bir örnek gösterilir
 *  - Model haritasındaki "Bunu dene" butonları isteği ASK_EVENT olayıyla buraya gönderir
 */

const ASK_EVENT = "assistant:ask";
const START_REQUEST = "Kümelerden bilgi kartı hazırla";

/* ---------- Cevap türleri ---------- */
function createTodoList(items) {
  const list = createElement("ul", "todo-list");
  items.forEach((item) => {
    const checkbox = createElement("input", "");
    checkbox.type = "checkbox";
    checkbox.checked = item.isDone;
    checkbox.addEventListener("change", () => {
      item.isDone = checkbox.checked;
    });
    const label = createElement("label", "check-field");
    label.append(checkbox, createElement("span", "", item.text));
    const row = document.createElement("li");
    row.append(label);
    list.append(row);
  });
  return list;
}

/* Tıklayınca büyüyen örnek görsel */
function createPicture(picture) {
  const link = createElement("a", "answer-picture");
  link.href = picture.src;
  attachLightbox(link, picture);
  const image = document.createElement("img");
  Object.assign(image, { src: picture.src, alt: picture.alt, width: picture.width, height: picture.height });
  link.append(image);
  return link;
}

/* Bilgi kartları: bilinmeyen kart sıranın sonuna döner */
function createCardDeck(cards) {
  const box = createElement("div", "card-deck");
  const queue = [...cards];

  function showNext() {
    const [card] = queue;
    if (!card) {
      box.replaceChildren(createElement("p", "", "Kartlar bitti. Asistan, zorlandığın kartları sonraki günlerde yeniden sorar."));
      return;
    }

    const answer = createElement("p", "card-answer", card.answer);
    answer.hidden = true;
    const showButton = createElement("button", "btn btn-solid", "Cevabı göster");
    const knownButton = createElement("button", "btn btn-line", "Bildim");
    const unknownButton = createElement("button", "btn btn-line", "Bilemedim");
    const buttons = createElement("div", "demo-buttons");
    buttons.append(showButton);
    [showButton, knownButton, unknownButton].forEach((button) => {
      button.type = "button";
    });

    showButton.addEventListener("click", () => {
      answer.hidden = false;
      buttons.replaceChildren(knownButton, unknownButton);
      knownButton.focus({ preventScroll: true });
    });
    knownButton.addEventListener("click", () => {
      queue.shift();
      showNext();
      box.querySelector("button")?.focus({ preventScroll: true });
    });
    unknownButton.addEventListener("click", () => {
      queue.push(queue.shift());
      showNext();
      box.querySelector("button").focus({ preventScroll: true });
    });
    box.replaceChildren(createElement("p", "card-question", card.question), answer, buttons);
  }

  showNext();
  return box;
}

/* Kod ajanı: plan gösterilir, onay verilmeden hiçbir adım çalışmaz */
function createApproval({ plan, approved, rejected }) {
  const box = createElement("div", "approval");
  const list = createElement("ol", "approval-plan");
  list.append(...plan.map((step) => createElement("li", "", step)));

  const result = createElement("p", "approval-result", "Ajan planını yazdı ve senin onayını bekliyor.");
  const approveButton = createElement("button", "btn btn-solid", "Onayla");
  const rejectButton = createElement("button", "btn btn-line", "Reddet");
  const buttons = createElement("div", "demo-buttons");
  buttons.append(approveButton, rejectButton);

  const decide = (isApproved) => {
    list.classList.toggle("is-done", isApproved);
    result.textContent = isApproved ? approved : rejected;
  };
  [approveButton, rejectButton].forEach((button) => {
    button.type = "button";
    button.addEventListener("click", () => decide(button === approveButton));
  });

  box.append(list, result, buttons);
  return box;
}

/* ---------- Deneme ---------- */
function createAssistantDemo({ examples, routes }) {
  const demo = createElement("div", "demo demo-assistant");
  let lastRequestId = 0; // geç gelen eski cevabın yenisinin üstüne yazılmasını önler

  /* İstek kutusu ve hazır istekler */
  const form = createElement("form", "ask-form");
  const label = createElement("label", "", "İsteğin");
  label.htmlFor = "assistant-request";
  const input = createElement("input", "form-control");
  Object.assign(input, { type: "text", id: label.htmlFor, maxLength: 120, autocomplete: "off", enterKeyHint: "send" });
  input.placeholder = "Örneğin: Ankara'da hava nasıl?";
  const sendButton = createElement("button", "btn btn-solid", "Gönder");
  sendButton.type = "submit";
  form.append(label, input, sendButton);

  const exampleList = createElement("div", "ask-examples");
  exampleList.setAttribute("role", "group");
  exampleList.setAttribute("aria-label", "Hazır istekler");
  examples.forEach((example) => {
    const button = createElement("button", "ask-example", example);
    button.type = "button";
    button.addEventListener("click", () => ask(example));
    exampleList.append(button);
  });

  /* İsteğin izlediği yol: araç, model, dışarı giden */
  const route = createElement("dl", "ask-route");
  const routeValues = ["Araç", "Çalışan model", "İnternete giden"].map((title, index) => {
    const row = createElement("div", "ask-stop");
    row.style.setProperty("--order", index);
    const value = createElement("dd", "");
    row.append(createElement("dt", "", title), value);
    route.append(row);
    return value;
  });

  const answer = createElement("div", "ask-answer");
  answer.setAttribute("role", "status");

  function showRoute(values) {
    values.forEach((value, index) => {
      routeValues[index].textContent = value;
    });
  }

  function renderAnswer(result, kind, text) {
    const parts = [createElement("p", "answer-kind", kind)];
    if (result.title) parts.push(createElement("p", "answer-title", result.title));
    if (result.text) parts.push(createElement("p", "", result.text));
    if (result.todo?.length) parts.push(createTodoList(result.todo));
    if (result.picture) parts.push(createPicture(result.picture));
    if (result.cards) parts.push(createCardDeck(result.cards));
    if (result.approval) parts.push(createApproval(result.approval));
    if (result.source) {
      const source = createElement("p", "answer-source");
      source.append("Kaynak: ", createExternalLink(result.source.url, result.source.name, "", "kaynak"));
      parts.push(source);
    }
    if (result.canSearch) {
      const searchButton = createElement("button", "btn btn-line", "Vikipedi'de ara");
      searchButton.type = "button";
      searchButton.addEventListener("click", () => ask(`${text.replace(/[?!.]+$/, "")} nedir?`));
      parts.push(searchButton);
    }
    answer.setAttribute("aria-busy", "false");
    answer.replaceChildren(...parts);
  }

  async function ask(text) {
    lastRequestId += 1;
    const requestId = lastRequestId;
    const choice = chooseTool(text, routes);

    input.value = text;
    showRoute([choice.tool, choice.models, choice.outside]);
    // Yol animasyonu her istekte yeniden başlar
    route.classList.remove("is-running");
    void route.offsetWidth;
    route.classList.add("is-running");

    try {
      const pending = choice.run();
      if (pending instanceof Promise) renderStatus(answer, "loading", "Cevap alınıyor...");
      const result = await pending;
      if (requestId !== lastRequestId) return;
      if (result.outside) showRoute([choice.tool, choice.models, result.outside]);
      renderAnswer(result, choice.kind, text);
    } catch (error) {
      if (requestId !== lastRequestId) return;
      console.warn("Asistan denemesi cevap alamadı:", error);
      renderStatus(answer, "error", "Servise ulaşılamadı. Bağlantını kontrol edip yeniden dene.", () => ask(text));
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (text) ask(text);
    else input.focus();
  });
  document.addEventListener(ASK_EVENT, (event) => {
    ask(event.detail);
    form.scrollIntoView({ block: "start" });
    input.focus({ preventScroll: true });
  });

  const result = createElement("div", "ask-result");
  result.append(route, answer);
  demo.append(
    form,
    exampleList,
    result,
    createElement(
      "p",
      "demo-note",
      "Bu sayfada dil modeli çalışmaz; aracı basit kurallar seçer. Hava, döviz ve Vikipedi cevapları canlıdır. Sunum ve görsel asistanın kendi çıktısıdır; kart ve kod örnekleri nasıl çalıştığını gösterir."
    )
  );
  ask(START_REQUEST);
  input.value = "";
  return demo;
}
