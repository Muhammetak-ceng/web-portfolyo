/*
 * contact.js — İletişim formu
 *  - Gönderimde preventDefault ile JavaScript doğrulaması
 *  - Hata mesajları ilgili alanın hemen altında gösterilir
 *  - Form taslağı localStorage'da saklanır, sayfa yenilense de kaybolmaz
 *  - Başarılı gönderimde kullanıcıya geri bildirim verilir
 */

const DRAFT_STORAGE_KEY = "portfolio-contact-draft";
const DRAFT_FIELDS = ["name", "email", "subject", "message"];
const FAKE_SEND_DELAY_MS = 900;

const contactForm = document.getElementById("contact-form");
const messageField = document.getElementById("message");
const charCounter = document.getElementById("char-counter");
const submitButton = document.getElementById("submit-btn");
const clearDraftButton = document.getElementById("clear-draft-btn");
const draftNote = document.getElementById("draft-note");
const formAlert = document.getElementById("form-alert");

/*
 * Her alan için Türkçe hata mesajı üretir.
 * HTML'deki required / minlength / type="email" kuralları Constraint Validation API
 * (field.validity) üzerinden okunur; e-posta için ek olarak daha sıkı bir desen kontrol edilir.
 */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function getFieldErrorMessage(field) {
  const value = field.type === "checkbox" ? field.checked : field.value.trim();

  switch (field.name) {
    case "name":
      if (!value) return "Lütfen adınızı ve soyadınızı yazın.";
      if (value.length < Number(field.minLength)) return `Ad soyad en az ${field.minLength} karakter olmalı.`;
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
      return "";

    case "consent":
      return value ? "" : "Devam etmek için onay kutusunu işaretleyin.";

    default:
      return "";
  }
}

/* Alanı doğrular, hatayı yanındaki <p class="field-error"> içine yazar; geçerliyse true döner */
function validateField(field) {
  const errorMessage = getFieldErrorMessage(field);
  const errorElement = document.getElementById(`${field.id}-error`);

  errorElement.textContent = errorMessage;
  field.setAttribute("aria-invalid", String(Boolean(errorMessage)));

  if (field.classList.contains("form-control")) {
    field.classList.toggle("is-invalid", Boolean(errorMessage));
    field.classList.toggle("is-valid", !errorMessage);
  }

  return !errorMessage;
}

function validateForm() {
  const fields = Array.from(contactForm.elements).filter((element) => element.name);
  let firstInvalidField = null;

  fields.forEach((field) => {
    const fieldIsValid = validateField(field);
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
  formAlert.className = `form-alert form-alert--${type} is-visible`;
  formAlert.textContent = message;
}

function hideFormAlert() {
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
    draftNote.textContent = "💾 Taslak otomatik kaydedildi.";
  } else {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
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

  draftNote.textContent = "📝 Önceki taslağınız geri yüklendi.";
}

function clearFormState() {
  contactForm.reset();
  try {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch (error) {
    console.warn("Taslak silinemedi:", error);
  }

  contactForm.querySelectorAll(".field-error").forEach((errorElement) => {
    errorElement.textContent = "";
  });
  contactForm.querySelectorAll(".form-control").forEach((field) => {
    field.classList.remove("is-invalid", "is-valid");
    field.removeAttribute("aria-invalid");
  });

  draftNote.textContent = "";
  updateCharCounter();
}

/* Gerçek bir sunucu olmadığı için gönderim kısa bir bekleme ile taklit edilir */
function simulateSend() {
  return new Promise((resolve) => setTimeout(resolve, FAKE_SEND_DELAY_MS));
}

async function handleSubmit(event) {
  event.preventDefault();
  hideFormAlert();

  if (!validateForm()) {
    showFormAlert("error", "Lütfen işaretli alanları düzeltip tekrar deneyin.");
    return;
  }

  const senderName = contactForm.elements.name.value.trim();

  submitButton.disabled = true;
  submitButton.textContent = "Gönderiliyor...";

  await simulateSend();

  clearFormState();
  submitButton.disabled = false;
  submitButton.textContent = "Mesajı Gönder 🚀";

  // Kullanıcının yazdığı isim textContent ile eklenir (innerHTML yok → XSS riski yok)
  showFormAlert("success", `✅ Teşekkürler ${senderName}! Mesajınız alındı, en kısa sürede dönüş yapacağım.`);
}

function setupContactForm() {
  if (!contactForm) return;

  restoreDraft();
  updateCharCounter();

  contactForm.addEventListener("submit", handleSubmit);

  // Yazarken: taslağı kaydet, sayaç güncelle, daha önce hatalı olan alanı canlı doğrula
  contactForm.addEventListener("input", (event) => {
    const field = event.target;
    if (field === messageField) updateCharCounter();
    if (field.getAttribute("aria-invalid") === "true") validateField(field);
    saveDraft();
  });

  // Alandan çıkınca (focusout kabarcıklanır) doğrula — boş ve hiç dokunulmamış alanları atla
  contactForm.addEventListener("focusout", (event) => {
    const field = event.target;
    if (field.name && field.type !== "checkbox" && field.value.trim() !== "") {
      validateField(field);
    }
  });

  contactForm.addEventListener("change", (event) => {
    if (event.target.type === "checkbox" || event.target.tagName === "SELECT") {
      validateField(event.target);
      saveDraft();
    }
  });

  clearDraftButton.addEventListener("click", () => {
    clearFormState();
    hideFormAlert();
    draftNote.textContent = "🧹 Form temizlendi.";
  });
}

setupContactForm();
