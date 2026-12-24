/*
 * demos/index.js — Deneme türleri
 *  - data/data.json'daki her denemenin "type" değeri, onu oluşturan fonksiyonla eşleşir
 *  - Ana sayfa ve proje detay sayfası denemeleri buradan ister
 *  - Fonksiyonlar ancak çağrılınca aranır; bu sayede ana sayfa yalnızca kullandığı deneme dosyalarını yükler
 */

const DEMO_TYPES = {
  memory: () => createMemoryDemo(),
  writer: (data) => createWriterDemo(data.sentences),
  debugger: () => createDebuggerDemo(),
  tree: () => createTreeDemo(),
  cipher: () => createCipherDemo(),
  xray: () => createXrayDemo(),
};

function createDemo(demoInfo, data) {
  return DEMO_TYPES[demoInfo.type](data);
}
