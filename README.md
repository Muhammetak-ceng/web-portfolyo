# Kişisel Portfolyo — CEN303 Web Mobil Programlama Final Projesi

- **Canlı site:** https://muhammetak-ceng.github.io/web-portfolyo/
- **GitHub deposu:** https://github.com/Muhammetak-ceng/web-portfolyo

Hiçbir çerçeve (framework) veya kütüphane kullanılmadan, yalnızca **HTML, CSS ve JavaScript** ile geliştirilmiş;
çok sayfalı, duyarlı (responsive), erişilebilir ve etkileşimli kişisel portfolyo web sitesi.
Yalnızca Google Fonts (`Inter`, `Outfit`) web fontları kullanılmıştır.

## Sitenin amacı

Bilgisayar mühendisliği öğrencisi **Muhammet AK**'ın kendini, teknik yeteneklerini ve projelerini tanıtması;
ziyaretçilerin projeleri arayıp kategoriye göre filtreleyebilmesi, beğendiklerini favorilere ekleyebilmesi,
canlı GitHub depolarını inceleyebilmesi ve iletişim formu üzerinden mesaj bırakabilmesi.

## Sayfalar

| Sayfa | Dosya | İçerik |
|---|---|---|
| Ana Sayfa | `index.html` | Değişen rol yazılı hero, dinamik istatistikler, `data/data.json`'dan oluşturulan yetenek kartları ve öne çıkan projeler |
| Projeler | `projects.html` | Canlı arama, kategori filtresi, sayaçlı "Sadece favoriler" filtresi ile proje galerisi; GitHub REST API'den canlı depo listesi |
| Hakkımda | `about.html` | Biyografi, eğitim/deneyim zaman çizelgesi, erişilebilir yetenek çubukları, ilgi alanları |
| İletişim | `contact.html` | JavaScript ile doğrulanan, taslağı `localStorage`'da otomatik kaydedilen erişilebilir iletişim formu ve iletişim bilgileri |

## Klasör yapısı

```text
web-portfolyo/
├── index.html, projects.html, about.html, contact.html
├── css/
│   └── style.css          # Tek harici stil dosyası (HTML içinde satır içi style yok)
├── js/
│   ├── theme.js           # Tema tercihini ve color-scheme bilgisini sayfa çizilmeden uygular
│   ├── main.js            # Ortak: mobil menü, karanlık mod, fetchJson, renderStatus, kart oluşturma, favoriler
│   ├── home.js            # Ana sayfa: rol animasyonu, yetenekler ve öne çıkan projeler
│   ├── projects.js        # Projeler: arama, filtreleme, favori sayacı ve GitHub API
│   └── contact.js         # İletişim: form doğrulama, erişilebilir hata duyuruları ve taslak kaydı
├── data/
│   ├── data.json          # Yetenek ve proje verisi (fetch ile okunur)
│   └── data.js            # data.json'ın kopyası; site sunucusuz açıldığında yedek olarak kullanılır
└── img/                   # Profil, favicon, proje SVG görselleri ve ekran görüntüleri
```

## Gereksinimlerin karşılandığı yerler

### HTML
| Gereksinim | Konum |
|---|---|
| En az 3 ayrı sayfa | `index.html`, `projects.html`, `about.html`, `contact.html` (4 sayfa) |
| Tüm sayfalarda ortak gezinme menüsü | Her sayfada `<nav class="main-nav">` (ör. `index.html`, 29. satır) |
| Anlamsal etiketler | `header` (`index.html` 22), `nav` (29), `main` (49), `section`, `footer` (129); `search` (`projects.html` 62); `article` (`about.html` 60, zaman çizelgesi, iletişim kartları ve dinamik proje/yetenek/depo kartları) |
| `meta viewport` etiketi | Her sayfanın `<head>` kısmı (`index.html`, 5. satır) |
| Doğrulama nitelikli form | `contact.html` 95. satırdan itibaren: `required`, `minlength="3"`, `type="email"`, `maxlength`, `minlength="20"` |
| Görsellerde anlamlı `alt` metni | `index.html` 71, `about.html` 58; proje görsellerinin `alt` metinleri `data/data.json` → `imageAlt` |

### CSS (`css/style.css`)
| Gereksinim | Satır |
|---|---|
| Tek harici stil dosyası | `css/style.css` (HTML sayfalarında satır içi `style` kullanılmaz) |
| CSS değişkenleri (`:root`) ve `color-scheme` | `:root` 20. satır, koyu tema `html.dark` 65. satır |
| Flexbox kullanımı | `.header-inner` 322, `.stats` 616, `.project-footer`, `.toolbar`, `.footer-inner` |
| CSS Grid kullanımı | `.hero-grid` 521, `.skills-grid` 648, `.card-grid` 734, `.about-grid`, `.contact-grid` |
| Mobilde açılıp kapanan menü | `.main-nav` 363, `.main-nav.is-open` 377 |
| Medya sorguları (3 kırılma noktası) | Tablet `640px` → 1630, yatay menü `768px` → 1659, masaüstü `1024px` → 1710 |
| Geçiş (`transition`) ve animasyonlar | `.btn-primary:hover` 263, kaydırınca belirme `html.js .reveal` 1527, `@keyframes spin` 1538 ve diğer animasyonlar |
| `:hover` ve `:focus` / `:focus-visible` durumları | `:focus-visible` 157, `.btn-primary:hover` 263, `.form-control:focus` 1396 |
| Erişilebilirlik iyileştirmeleri | WCAG AA renk kontrastı, `prefers-reduced-motion` 1599, `@media (pointer: coarse)`, yüksek kontrast uyumlu odak halkaları |

### JavaScript: DOM ve olaylar
| Gereksinim | Konum |
|---|---|
| Harici `.js` dosyaları, satır içi olay yok | `js/` klasörü; HTML dosyalarında hiç `onclick` vb. satır içi olay yok |
| `addEventListener` ile 3+ farklı olay | `click` (`js/main.js` 285, `js/projects.js` 160), `input` (`js/projects.js` 154), `change` (`js/projects.js` 170), `submit` / `focusout` (`js/contact.js` 261, 275), `keydown` (`js/main.js` 308), `scroll` (`js/main.js` 330), `resize`, `storage` |
| JSON verisinden `createElement` ile dinamik öğe | `createElement` yardımcısı (`js/main.js` 42), `createProjectCard` (`js/main.js` 164), `createSkillCard` (`js/home.js` 34), `renderFilterButtons` (`js/projects.js` 135) |
| Arama ve filtreleme | `getVisibleProjects` (`js/projects.js` 43) — Türkçe büyük/küçük harf duyarlı arama, kategori filtresi, sadece favoriler ve filtre sıfırlama |
| `classList` ile görünüm değiştirme | Karanlık mod `applyThemeMode` (`js/main.js` 229), mobil menü `setupMobileNav` (`js/main.js` 274), favori butonu, aktif filtre, form doğrulama sınıfları |

### JavaScript: veri
| Gereksinim | Konum |
|---|---|
| `fetch` ve `async/await` ile veri çekme | `fetchJson` (`js/main.js` 69, zaman aşımı destekli); `loadHomeContent` (`js/home.js` 82); `loadProjects` (`js/projects.js` 185); `loadGithubRepos` (`js/projects.js` 255) |
| Yükleniyor ve hata durumları | `renderStatus` (`js/main.js` 106 — dönen yükleniyor göstergesi, hata kutusu ve "Tekrar dene" butonu) |
| `localStorage` kullanımı | Tema tercihi (`js/main.js` 257, `js/theme.js`), favoriler (`toggleFavorite`, `js/main.js` 143), iletişim formu taslağı (`saveDraft` `js/contact.js` 173, `restoreDraft` 189) |

### JavaScript: form (`js/contact.js`)
| Gereksinim | Satır |
|---|---|
| Gönderimde `preventDefault` ile doğrulama | `handleSubmit` 229–230 |
| Hata mesajının ilgili alanın yanında gösterilmesi | `validateField` 106 (her alanın altındaki `<p class="field-error">` ve dinamik `aria-describedby` bağlantısı) |
| Başarılı gönderimde kullanıcıya geri bildirim | `showFormAlert("success", ...)` 252 (kullanıcının adı `textContent` ile güvenle gösterilir) |

### Güvenli kodlama
- Kullanıcı girdisi ve API verisi her zaman `textContent` ile yazılır; projede **hiç `innerHTML` kullanılmaz** (`createElement`, `js/main.js` 42).
- Dış bağlantılar `isSafeUrl` (`js/main.js` 55) ile doğrulanır; yalnızca geçerli `http/https` adresleri eklenir ve `target="_blank"` bağlantılarda `rel="noopener noreferrer"` kullanılır.
- GitHub REST API **anahtarsız** kullanılır; depoda hiçbir gizli anahtar bulunmaz.

## Kullanılan API

- **GitHub REST API** — `https://api.github.com/users/Muhammetak-ceng/repos?sort=updated&per_page=30`
  Herkese açık ve anahtar gerektirmez (saatlik 60 istek sınırı aşılırsa veya bağlantı yoksa ekranda açıklayıcı hata mesajı ve "Tekrar dene" butonu gösterilir). Kullanıcı adı `js/projects.js` 8. satırdaki `GITHUB_USERNAME` sabitinde tanımlıdır. Fork, şablon ve arşivlenmiş depolar `isOwnRepo` (`js/projects.js` 251) ile gizlenir ve en son güncellenen 6 depo gösterilir.
- Yerel proje ve yetenek verisi `data/data.json` dosyasından `fetch` + `async/await` ile okunur.

## Yayına alma ve yerelde çalıştırma

Site yalnızca statik HTML, CSS ve JavaScript dosyalarından oluşur ve **GitHub Pages** üzerinden `main` dalı seçilerek ücretsiz yayınlanabilir (`Settings → Pages → Deploy from a branch → main / (root)`).

Veriler `fetch` ile `data/data.json` dosyasından okunur. `index.html` doğrudan çift tıklanarak açıldığında tarayıcı yerel `fetch` isteğine izin vermediği için `loadPortfolioData` (`js/main.js` 93) aynı verinin kopyası olan `data/data.js` dosyasını kullanır; böylece site zip içinden açıldığında da çalışır. GitHub depoları bölümü internet bağlantısı gerektirir.

En doğru sonuç için bir yerel sunucu kullanın:

- VS Code **Live Server** eklentisi ile `index.html` → "Open with Live Server", veya
- Terminalde: `python -m http.server 5500` → http://localhost:5500

## Ekran görüntüleri

| Sayfa | Masaüstü (1280×800) | Mobil (390×844) |
|---|---|---|
| Ana Sayfa | ![Ana sayfa masaüstü](img/screenshots/index-masaustu.png) | ![Ana sayfa mobil](img/screenshots/index-mobil.png) |
| Projeler | ![Projeler masaüstü](img/screenshots/projects-masaustu.png) | ![Projeler mobil](img/screenshots/projects-mobil.png) |
| Hakkımda | ![Hakkımda masaüstü](img/screenshots/about-masaustu.png) | ![Hakkımda mobil](img/screenshots/about-mobil.png) |
| İletişim | ![İletişim masaüstü](img/screenshots/contact-masaustu.png) | ![İletişim mobil](img/screenshots/contact-mobil.png) |

## Yapay zekâ / kaynak kullanım beyanı

Bu projenin ilk sürümü **Claude Code (Anthropic)** yardımıyla geliştirilmiş; kod incelemesi, erişilebilirlik (WCAG AA kontrast, ARIA, klavye odak yönetimi), duyarlı düzen düzeltmeleri ve dokümantasyon doğrulaması **Google Antigravity** yapay zekâ asistanı ile yapılmıştır. Konu, tasarım yönü, içerik ve teknik kontrol kararları tarafımdan verilmiş; tüm kod satır satır incelenip tarayıcıda masaüstü ve mobil boyutlarda test edilmiştir. Hazır şablon veya başka bir projenin kodu kopyalanmamıştır.
