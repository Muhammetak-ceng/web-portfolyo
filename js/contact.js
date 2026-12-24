/*
 * contact.js — İletişim formu
 *  - Gönderimde preventDefault ile JavaScript doğrulaması
 *  - Hata mesajları ilgili alanın hemen altında gösterilir ve aria-describedby ile bağlanır
 *  - Form taslağı localStorage'da saklanır, sayfa yenilense de kaybolmaz
 *  - Doğrulanan mesaj fetch ile FormSubmit servisine gönderilir, servis onu e-posta olarak iletir
 *  - Gönderilemezse yazılanlar silinmez; mesajı e-posta uygulamasında açan bağlantı gösterilir
 */

const DRAFT_STORAGE_KEY = "portfolio-contact-draft";
const DRAFT_FIELDS = ["name", "email", "subject", "message"];
const CONTACT_EMAIL = "akmuhammet.dev@gmail.com";
const FORM_SERVICE_URL = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`; // hesap ya da gizli anahtar gerektirmez
const FORM_TIMEOUT_MS = 60000; // servis e-postayı gönderene kadar yanıt vermediği için uzun beklenir
const SLOW_NOTICE_MS = 5000;
const ERROR_ANNOUNCE_DELAY_MS = 400;

const contactForm = document.getElementById("contact-form");
const messageField = document.getElementById("message");
const charCounter = document.getElementById("char-counter");
const submitButton = document.getElementById("submit-btn");
const clearDraftButton = document.getElementById("clear-draft-btn");
const draftNote = document.getElementById("draft-note");
const formAlert = document.getElementById("form-alert");
const formAnnouncer = document.getElementById("form-announcer");

/*
 * Her alan için Türkçe hata mesajı üretir.
 * HTML'deki required / minlength / maxlength / type="email" kuralları Constraint Validation API
 * (field.validity) üzerinden okunur; e-posta için ek olarak daha sıkı bir desen kontrol edilir.
 */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const touchedFields = new WeakSet();
let announceTimerId = null;

function getFieldErrorMessage(field) {
  const value = field.type === "checkbox" ? field.checked : field.value.trim();

  switch (field.name) {
    case "name":
      if (!value) return "Lütfen adınızı ve soyadınızı yazın.";
      if (value.length < Number(field.minLength)) return `Ad soyad en az ${field.minLength} karakter olmalı.`;
      if (field.maxLength > 0 && value.length > Number(field.maxLength)) {
        return `Ad soyad en fazla ${field.maxLength} karakter olabilir.`;
      }
      return "";

    case "email":
      if (!value) return "Lütfen e-posta adresinizi yazın.";
      if (field.validity.typeMismatch || !EMAIL_PATTERN.test(value)) {
        return "Geçerli bir e-posta adresi girin (ör. ad@alanadi.com).";
      }
      return "";

    case "subject":
      return value ? "" : "Lütfen bir konu seçin.";

    case "message":
      if (!value) return "Lütfen mesajınızı yazın.";
      if (value.length < Number(field.minLength)) {
        return `Mesaj en az ${field.minLength} karakter olmalı (şu an ${value.length}).`;
      }
      if (field.maxLength > 0 && value.length > Number(field.maxLength)) {
        return `Mesaj en fazla ${field.maxLength} karakter olabilir.`;
      }
      return "";

    case "consent":
      return value ? "" : "Devam etmek için onay kutusunu işaretleyin.";

    default:
      return "";
  }
}

/* Hata mesajının id'sini yalnızca hata varken aria-describedby listesine ekler */
function syncErrorDescription(field, hasError) {
  const errorId = field.dataset.error;
  if (!errorId) return;

  const existingIds = (field.getAttribute("aria-describedby") || "")
    .split(/\s+/)
    .filter((id) => id && id !== errorId);

  if (hasError) {
    existingIds.push(errorId);
  }

  if (existingIds.length > 0) {
    field.setAttribute("aria-describedby", existingIds.join(" "));
  } else {
    field.removeAttribute("aria-describedby");
  }
}

function announceFieldError(field, errorMessage) {
  if (!formAnnouncer || !errorMessage) return;

  const labelElement = field.labels && field.labels[0];
  const labelPrefix = labelElement ? `${labelElement.textContent.replace("*", "").trim()}: ` : "";

  clearTimeout(announceTimerId);
  formAnnouncer.textContent = "";
  announceTimerId = setTimeout(() => {
    formAnnouncer.textContent = `${labelPrefix}${errorMessage}`;
  }, ERROR_ANNOUNCE_DELAY_MS);
}

/* Alanı doğrular, hatayı yanındaki <p class="field-error"> içine yazar; geçerliyse true döner */
function validateField(field, shouldAnnounce = false) {
  const errorMessage = getFieldErrorMessage(field);
  const errorElement = document.getElementById(field.dataset.error || `${field.id}-error`);
  const hasError = Boolean(errorMessage);

  if (errorElement) {
    errorElement.textContent = errorMessage;
  }

  field.setAttribute("aria-invalid", String(hasError));
  syncErrorDescription(field, hasError);

  if (field.classList.contains("form-control")) {
    field.classList.toggle("is-invalid", hasError);
    field.classList.toggle("is-valid", !hasError);
  }

  if (hasError && shouldAnnounce) {
    announceFieldError(field, errorMessage);
  }

  return !hasError;
}

function getNamedFields() {
  return Array.from(contactForm.elements).filter((element) => element.name);
}

function validateForm() {
  const fields = getNamedFields();
  let firstInvalidField = null;

  fields.forEach((field) => {
    touchedFields.add(field);
    const fieldIsValid = validateField(field, false);
    if (!fieldIsValid && !firstInvalidField) {
      firstInvalidField = field;
    }
  });

  if (firstInvalidField) {
    firstInvalidField.focus();
  }

  return firstInvalidField === null;
}

function updateCharCounter() {
  const currentLength = messageField.value.length;
  const maxLength = Number(messageField.maxLength);
  charCounter.textContent = `${currentLength} / ${maxLength}`;
  charCounter.classList.toggle("is-limit", currentLength >= maxLength);
}

function showFormAlert(type, message) {
  formAlert.setAttribute("role", type === "error" ? "alert" : "status");
  formAlert.className = `form-alert form-alert--${type} is-visible`;
  formAlert.textContent = message;
}

function hideFormAlert() {
  formAlert.setAttribute("role", "status");
  formAlert.className = "form-alert";
  formAlert.textContent = "";
}

/* ---------- Taslak (localStorage) ---------- */
function saveDraft() {
  const draft = {};
  DRAFT_FIELDS.forEach((fieldName) => {
    draft[fieldName] = contactForm.elements[fieldName].value;
  });

  const hasContent = Object.values(draft).some((value) => value.trim() !== "");
  if (hasContent) {
    writeToStorage(DRAFT_STORAGE_KEY, draft);
    draftNote.textContent = "Taslak otomatik kaydedildi.";
  } else {
    removeFromStorage(DRAFT_STORAGE_KEY);
    draftNote.textContent = "";
  }
}

function restoreDraft() {
  const draft = readFromStorage(DRAFT_STORAGE_KEY, null);
  if (!draft || typeof draft !== "object") return;

  DRAFT_FIELDS.forEach((fieldName) => {
    if (typeof draft[fieldName] === "string") {
      // .value ataması HTML olarak yorumlanmaz; güvenlidir
      contactForm.elements[fieldName].value = draft[fieldName];
    }
  });

  draftNote.textContent = "Önceki taslağınız geri yüklendi.";
}

function clearFormState() {
  contactForm.reset();
  removeFromStorage(DRAFT_STORAGE_KEY);
  clearTimeout(announceTimerId);
  if (formAnnouncer) formAnnouncer.textContent = "";

  contactForm.querySelectorAll(".field-error").forEach((errorElement) => {
    errorElement.textContent = "";
  });

  getNamedFields().forEach((field) => {
    touchedFields.delete(field);
    field.classList.remove("is-invalid", "is-valid");
    field.setAttribute("aria-invalid", "false");
    syncErrorDescription(field, false);
  });

  draftNote.textContent = "";
  updateCharCounter();
}

/* ---------- Gönderme ---------- */
function getMessageData() {
  const { name, email, subject, message, _honey } = contactForm.elements;
  return {
    name: name.value.trim(),
    email: email.value.trim(),
    subject: subject.selectedOptions[0].textContent,
    message: message.value.trim(),
    honey: _honey.value,
  };
}

/* Alt çizgili alanlar servisin ayarlarıdır. Düz form biçimi, JSON'un gerektirdiği CORS ön isteğini önler */
async function sendMessage({ name, email, subject, message, honey }) {
  const result = await fetchJson(FORM_SERVICE_URL, {
    method: "POST",
    timeoutMs: FORM_TIMEOUT_MS,
    headers: { Accept: "application/json" },
    body: new URLSearchParams({
      _subject: `${subject} (${name})`,
      _replyto: email,
      _honey: honey,
      _template: "table",
      "Ad Soyad": name,
      "E-posta": email,
      Konu: subject,
      Mesaj: message,
    }),
  });
  // Servis hatayı da 200 koduyla bildirebilir; sonuç success alanındadır ("true" metin olarak gelir)
  if (String(result.success) !== "true") throw new Error(result.message || "Servis mesajı kabul etmedi.");
}

/*
 * İstek servise gitti ama sonucu gelmedi: süre doldu, sunucu hata verdi ya da bağlantı uzun bekleyişten sonra koptu.
 * Servis e-postayı bu durumda da iletmiş olabilir, bu yüzden "gönderilemedi" denmez.
 */
function isResultUnknown(error, waitedMs) {
  const isLateDisconnect = error instanceof TypeError && waitedMs > SLOW_NOTICE_MS;
  return error.name === "AbortError" || error.status >= 500 || error instanceof SyntaxError || isLateDisconnect;
}

/* Gönderilememe nedenini ziyaretçinin anlayacağı biçimde yazar */
function getSendErrorMessage(error) {
  if (error.status === 429) return "Kısa sürede çok fazla deneme yapıldı. Birkaç dakika sonra tekrar deneyin.";
  if (/activat/i.test(error.message)) return "Form henüz açık değil, site sahibinin onayı bekleniyor.";
  return "Mesaj gönderilemedi.";
}

/* Yedek yol: konu ve metni doldurulmuş e-posta bağlantısı */
function createMailLink({ name, email, subject, message }) {
  const subjectText = encodeURIComponent(`${subject} (${name})`);
  const bodyText = encodeURIComponent(`${message}\n\n${name}\n${email}`);
  const link = createElement("a", "", "E-posta uygulamasında aç");
  link.href = `mailto:${CONTACT_EMAIL}?subject=${subjectText}&body=${bodyText}`;
  return link;
}

function setSending(isSending) {
  submitButton.disabled = isSending;
  submitButton.textContent = isSending ? "Gönderiliyor..." : "Mesajı gönder";
}

async function handleSubmit(event) {
  event.preventDefault();
  hideFormAlert();

  if (!validateForm()) {
    showFormAlert("error", "Lütfen işaretli alanları düzeltip tekrar deneyin.");
    return;
  }

  const data = getMessageData();
  const startTime = Date.now();
  setSending(true);
  const noticeId = setTimeout(() => {
    showFormAlert("info", "Mesajınız gönderiliyor. Bu bir dakikayı bulabilir, sayfayı kapatmayın.");
  }, SLOW_NOTICE_MS);
  try {
    await sendMessage(data);
    clearFormState();
    // Kullanıcının yazdığı isim textContent ile eklenir (innerHTML yok → XSS riski yok)
    showFormAlert("success", `Teşekkürler ${data.name}! Mesajınız gönderildi. Yanıtı ${data.email} adresine yazacağım.`);
  } catch (error) {
    console.warn("Mesaj servisi sonuç bildirmedi:", error);
    if (isResultUnknown(error, Date.now() - startTime)) {
      showFormAlert("info", "Mesajınız yola çıktı ama servisten onay gelmedi. Büyük olasılıkla ulaştı, tekrar göndermenize gerek yok. Birkaç gün içinde yanıt almazsanız: ");
    } else {
      showFormAlert("error", `${getSendErrorMessage(error)} Yazdıklarınız duruyor. Kendi uygulamanızdan da gönderebilirsiniz: `);
    }
    formAlert.append(createMailLink(data));
  } finally {
    clearTimeout(noticeId);
    setSending(false);
    submitButton.focus({ preventScroll: true }); // devre dışı kalan buton odağı kaybeder
  }
}

function setupContactForm() {
  if (!contactForm) return;

  restoreDraft();
  updateCharCounter();

  contactForm.addEventListener("submit", handleSubmit);

  // Yazarken: taslağı kaydet, sayaç güncelle, önceden hatalı olan alanı sessizce yeniden doğrula
  contactForm.addEventListener("input", (event) => {
    const field = event.target;
    if (field.name) touchedFields.add(field);
    if (field === messageField) updateCharCounter();
    if (field.getAttribute("aria-invalid") === "true") {
      validateField(field, false);
    }
    saveDraft();
  });

  // Alandan çıkınca: kullanıcı alanla etkileşime girdiyse doğrula ve hatayı sesli duyur
  contactForm.addEventListener("focusout", (event) => {
    const field = event.target;
    if (field.name && field.type !== "checkbox" && (touchedFields.has(field) || field.value.trim() !== "")) {
      validateField(field, true);
    }
  });

  contactForm.addEventListener("change", (event) => {
    const field = event.target;
    if (field.type === "checkbox" || field.tagName === "SELECT") {
      touchedFields.add(field);
      validateField(field, true);
      saveDraft();
    }
  });

  clearDraftButton.addEventListener("click", () => {
    clearFormState();
    hideFormAlert();
    draftNote.textContent = "Form temizlendi.";
  });
}

setupContactForm();
