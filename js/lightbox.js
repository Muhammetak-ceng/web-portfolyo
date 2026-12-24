/*
 * lightbox.js — Ekran görüntüsünü sayfadan ayrılmadan büyütür
 *  - Boşluğa ya da görüntüye tıklayınca, Kapat butonuyla veya Escape ile kapanır
 *  - Tarayıcının kendi <dialog> öğesini kullanır; kapanınca odak tıklanan görüntüye döner
 */

let lightbox = null; // ilk açılışta bir kez oluşturulur

/* closedby="any" desteklemeyen tarayıcılarda (Safari) boşluğa tıklamayı elle yakalar */
function closeOnBackdropClick(event) {
  if (event.target !== lightbox.dialog) return;
  const box = lightbox.dialog.getBoundingClientRect();
  const isInside =
    event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
  if (!isInside) lightbox.dialog.close();
}

function createLightbox() {
  const dialog = createElement("dialog", "lightbox");
  dialog.setAttribute("closedby", "any");
  dialog.setAttribute("aria-label", "Büyütülmüş ekran görüntüsü");

  const image = createElement("img", "lightbox-image");
  image.addEventListener("click", () => dialog.close());

  const caption = createElement("p", "");
  const closeButton = createElement("button", "lightbox-close", "Kapat");
  closeButton.type = "button";
  closeButton.addEventListener("click", () => dialog.close());
  const bar = createElement("div", "lightbox-bar");
  bar.append(caption, closeButton);

  dialog.append(image, bar);
  document.body.append(dialog);
  lightbox = { dialog, image, caption };
  if (!("closedBy" in HTMLDialogElement.prototype)) dialog.addEventListener("click", closeOnBackdropClick);
}

function openLightbox({ src, alt, caption, width, height }) {
  if (!lightbox) createLightbox();
  Object.assign(lightbox.image, { src, alt, width, height });
  lightbox.caption.textContent = caption;
  lightbox.dialog.showModal();
}

/* Bağlantı normal tıklamada büyütür; Ctrl ya da orta tuşla yine yeni sekmede açılır */
function attachLightbox(link, picture) {
  link.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || !("showModal" in HTMLDialogElement.prototype)) return;
    event.preventDefault();
    openLightbox(picture);
  });
}
