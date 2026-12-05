/*
 * theme.js — <head> içinde, sayfa çizilmeden ÖNCE çalışır.
 * localStorage'daki tema tercihini (yoksa işletim sistemi tercihini) <html> etiketine uygular.
 * Böylece koyu temada sayfa açılırken beyaz ekran "yanıp sönmez".
 */
(function applySavedTheme() {
  const THEME_STORAGE_KEY = "portfolio-theme";
  let savedTheme = null;

  try {
    savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  } catch (error) {
    // Gizli sekme vb. durumlarda localStorage erişilemez olabilir; varsayılan tema kullanılır.
  }

  const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const shouldUseDark = savedTheme === "dark" || (savedTheme === null && systemPrefersDark);

  if (shouldUseDark) {
    document.documentElement.classList.add("dark");
  }
})();
