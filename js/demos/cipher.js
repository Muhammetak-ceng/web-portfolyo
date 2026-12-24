/*
 * cipher.js — "Şifre Yöneticisi" denemesi
 *  - Yazıyı tarayıcının kendi şifreleme aracıyla (Web Crypto) gerçekten şifreler
 *  - Ana parola -> PBKDF2 -> 256 bit anahtar -> AES-256-GCM
 *  - Örnek değerlerle açılır; "Sıfırla" kutuları boşaltır, ziyaretçi kendi yazısını dener
 *  - Hiçbir değer saklanmaz ya da sunucuya gönderilmez
 */

const KEY_ROUNDS = 100000;
const SALT_BYTES = 16;
const IV_BYTES = 12;
const CIPHER_DELAY_MS = 180;

async function deriveCipherKey(masterPassword, salt) {
  const passwordBytes = new TextEncoder().encode(masterPassword);
  const baseKey = await crypto.subtle.importKey("raw", passwordBytes, "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: KEY_ROUNDS },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

/* Her seferinde yeni tuz ve başlangıç değeri üretildiği için aynı yazı bile farklı sonuç verir */
async function encryptText(text, masterPassword) {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const key = await deriveCipherKey(masterPassword, salt);
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(text));
  return { salt, iv, data: new Uint8Array(data) };
}

/* Ana parola yanlışsa tarayıcı hata fırlatır */
async function decryptText({ salt, iv, data }, masterPassword) {
  const key = await deriveCipherKey(masterPassword, salt);
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data));
}

/* value: açılıştaki örnek, placeholder: kutu boşaltılınca görünen yönlendirme */
function createCipherField(id, labelText, value, placeholder) {
  const field = createElement("div", "demo-field");
  const label = createElement("label", "", labelText);
  label.htmlFor = id;
  const input = createElement("input", "form-control");
  Object.assign(input, { type: "text", id, maxLength: 32, autocomplete: "off", spellcheck: false, placeholder });
  input.value = value;
  field.append(label, input);
  return { field, input };
}

function createByteTile(byte) {
  const tile = createElement("span", "byte", byte.toString(16).padStart(2, "0"));
  tile.style.setProperty("--value", (byte / 255).toFixed(2));
  return tile;
}

function createCipherDemo() {
  const demo = createElement("div", "demo demo-cipher");
  if (!window.crypto || !crypto.subtle) {
    demo.append(createElement("p", "demo-message", "Bu deneme için sayfanın HTTPS üzerinden açılması gerekiyor."));
    return demo;
  }

  const secret = createCipherField("cipher-text", "Gizlenecek yazı", "denizmavisi42", "Kendi yazını yaz");
  const master = createCipherField("cipher-master", "Ana parola", "ornek-ana-parola", "Bir parola uydur");
  const resetButton = createElement("button", "btn btn-line", "Sıfırla");
  resetButton.type = "button";
  const resetRow = createElement("div", "demo-buttons");
  resetRow.append(resetButton);
  const inputs = createElement("div", "demo-controls");
  inputs.append(secret.field, master.field, resetRow);

  const tiles = createElement("div", "bytes");
  tiles.setAttribute("aria-hidden", "true");
  const message = createElement("p", "demo-message");
  message.setAttribute("role", "status");

  const openForm = createElement("form", "cipher-open");
  const attempt = createCipherField("cipher-attempt", "Bu parolayla açmayı dene", "yanlis-parola", "Ana parolayı yaz");
  const openButton = createElement("button", "btn btn-solid", "Aç");
  openButton.type = "submit";
  const openRow = createElement("div", "demo-buttons");
  openRow.append(attempt.input, openButton);
  attempt.field.append(openRow);
  const openResult = createElement("p", "cipher-result");
  openResult.setAttribute("role", "status");
  openForm.append(attempt.field, openResult);

  let encrypted = null;
  let timerId = 0;
  let requestNumber = 0;

  async function update() {
    requestNumber += 1;
    const currentRequest = requestNumber;
    openResult.textContent = "";

    // İki kutu da dolmadan şifrelenecek bir şey yoktur
    if (!secret.input.value || !master.input.value) {
      encrypted = null;
      tiles.replaceChildren();
      message.textContent = secret.input.value
        ? "Şimdi bir ana parola yaz; şifreli hâli burada görünecek."
        : "Gizlemek istediğin bir şey yaz; şifreli hâli burada görünecek.";
      return;
    }

    try {
      const result = await encryptText(secret.input.value, master.input.value);
      if (currentRequest !== requestNumber) return; // bu arada yeni bir harf yazıldı
      encrypted = result;
      tiles.replaceChildren(...[...result.iv, ...result.data].map(createByteTile));
      message.textContent = `${secret.input.value.length} karakter, ${result.iv.length + result.data.length} baytlık şifreli veriye dönüştü.`;
    } catch (error) {
      console.error("Şifreleme denemesi başarısız:", error);
      message.textContent = "Tarayıcı şifreleme işlemini tamamlayamadı.";
    }
  }

  [secret.input, master.input].forEach((input) => {
    input.addEventListener("input", () => {
      clearTimeout(timerId);
      timerId = setTimeout(update, CIPHER_DELAY_MS);
    });
  });

  resetButton.addEventListener("click", () => {
    clearTimeout(timerId);
    [secret, master, attempt].forEach(({ input }) => {
      input.value = "";
    });
    update();
    secret.input.focus();
  });

  openForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!encrypted) {
      openResult.textContent = "Önce yukarıya bir yazı ve ana parola yaz.";
      openResult.classList.remove("is-open");
      return;
    }
    try {
      const text = await decryptText(encrypted, attempt.input.value);
      openResult.textContent = `Açıldı: ${text || "(boş yazı)"}`;
      openResult.classList.add("is-open");
    } catch (error) {
      openResult.textContent = "Açılmadı. Ana parola yanlış.";
      openResult.classList.remove("is-open");
    }
  });

  const output = createElement("div", "cipher-output");
  output.append(tiles, message);
  demo.append(
    inputs,
    output,
    openForm,
    createElement(
      "p",
      "demo-note",
      "Gerçek parolanı yazma. Yazdıkların saklanmaz ve bir yere gönderilmez. Projenin kendisi Java ile yazıldı; burada aynı yöntem tarayıcının şifreleme aracıyla gösteriliyor."
    )
  );
  update();
  return demo;
}
