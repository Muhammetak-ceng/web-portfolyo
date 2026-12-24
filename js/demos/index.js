/*
 * demos/index.js — Hangi projenin hangi denemesi var?
 *  - Ana sayfa ve proje detay sayfası denemeyi buradan ister
 */

const PROJECT_DEMOS = {
  "yerel-llm": createMemoryDemo,
  kodmentor: createDebuggerDemo,
  "tarif-maliyet": createTreeDemo,
  "sifre-yoneticisi": createCipherDemo,
  "web-portfolyo": createXrayDemo,
};

/* Deneme bölümünü oluşturur; projenin denemesi yoksa null döner */
function createProjectDemo(project) {
  if (!project.demo || !Object.hasOwn(PROJECT_DEMOS, project.id)) return null;
  return PROJECT_DEMOS[project.id]();
}
