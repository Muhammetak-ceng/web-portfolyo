/*
 * about.js — Hakkımda sayfası
 *  - Zaman çizelgesini data/data.json'daki projelerden, adadaki yolla aynı sırada oluşturur
 */

function createTimelineItem(project) {
  const item = createElement("li", "timeline-item");
  const content = createElement("article", "timeline-content");

  const title = createElement("h3", "timeline-title");
  const link = createElement("a", "", project.title);
  link.href = getProjectUrl(project.id);
  title.append(link);

  content.append(title, createElement("p", "", project.description));
  item.append(createElement("p", "timeline-date", project.period), content);
  return item;
}

async function loadTimeline() {
  const container = document.getElementById("timeline-container");
  if (!container) return;

  renderStatus(container, "loading", "Zaman çizelgesi yükleniyor...");

  try {
    const data = await loadPortfolioData();
    // "2026-10" biçimindeki tarihler metin olarak karşılaştırıldığında da doğru sıralanır
    const projects = [...data.projects].sort((first, second) => first.start.localeCompare(second.start));

    const list = createElement("ol", "timeline");
    list.append(...projects.map(createTimelineItem));
    // Yolun sonu: haritadaki gibi, henüz ulaşılmayan hedef
    if (data.nextGoal) list.append(createElement("li", "timeline-item timeline-goal", data.nextGoal.name));
    container.setAttribute("aria-busy", "false");
    container.replaceChildren(list);
  } catch (error) {
    console.error("Zaman çizelgesi yüklenemedi:", error);
    renderStatus(container, "error", DATA_ERROR_MESSAGE, loadTimeline);
  }
}

loadTimeline();
