/*
 * theme.js — <head> içinde, sayfa çizilmeden ÖNCE çalışır.
 *  - Aşamalı geliştirme (progressive enhancement) için <html> etiketine "js" sınıfını ekler.
 *  - localStorage'daki tema tercihini (yoksa işletim sistemi tercihini) uygular.
 *  - <meta name="color-scheme"> değerini güncelleyerek yerel tarayıcı bileşenlerini de eşler.
 */
(function applySavedTheme() {
  const THEME_STORAGE_KEY = "portfolio-theme";
  const root = document.documentElement;
  root.classList.add("js");

  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  } catch (error) {
    // Gizli sekme vb. durumlarda localStorage erişilemez olabilir; sistem tercihi kullanılır.
  }

  const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const shouldUseDark = savedTheme === "dark" || (savedTheme === null && systemPrefersDark);

  root.classList.toggle("dark", shouldUseDark);

  const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
  if (colorSchemeMeta) {
    colorSchemeMeta.content = shouldUseDark ? "dark" : "light";
  }
})();
