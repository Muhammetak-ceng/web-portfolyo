# Kişisel Portfolyo — CEN303 Web Mobil Programlama Final Projesi

- **Canlı site:** https://KULLANICIADI.github.io/web-portfolyo/ <!-- TODO: GitHub Pages adresinizi yazın -->
- **GitHub deposu:** https://github.com/KULLANICIADI/web-portfolyo <!-- TODO: depo adresinizi yazın -->

Hiçbir framework veya kütüphane kullanılmadan, yalnızca **HTML, CSS ve JavaScript** ile geliştirilmiş,
çok sayfalı, duyarlı (responsive) ve etkileşimli bir kişisel portfolyo sitesi.
Yalnızca Google Fonts (Inter, Outfit) web fontları kullanılmıştır.

## Sitenin amacı

Bir bilgisayar mühendisliği öğrencisinin kendini, yeteneklerini ve projelerini tanıtması;
ziyaretçilerin projeleri arayıp filtreleyebilmesi, beğendiklerini favorilere ekleyebilmesi ve
iletişim formu üzerinden mesaj bırakabilmesi.

## Sayfalar

| Sayfa | Dosya | İçerik |
|---|---|---|
| Ana Sayfa | `index.html` | Değişen rol yazılı hero, istatistikler, `data.json`'dan dinamik oluşturulan yetenek kartları ve öne çıkan projeler |
| Projeler | `projects.html` | Arama + kategori filtresi + "sadece favoriler" ile proje galerisi; GitHub API'den canlı depo listesi |
| Hakkımda | `about.html` | Biyografi, eğitim/deneyim zaman çizelgesi, animasyonlu yetenek çubukları, ilgi alanları |
| İletişim | `contact.html` | JavaScript ile doğrulanan iletişim formu (taslak otomatik kaydedilir), iletişim bilgileri |

## Klasör yapısı

```
web-portfolyo/
├── index.html, projects.html, about.html, contact.html
├── css/style.css          # Tek harici stil dosyası
├── js/
│   ├── theme.js           # Tema tercihini sayfa çizilmeden uygular
│   ├── main.js            # Ortak: menü, karanlık mod, fetch, kart oluşturma, favoriler
│   ├── home.js            # Ana sayfa
│   ├── projects.js        # Projeler sayfası + GitHub API
│   └── contact.js         # Form doğrulama + taslak
├── data/data.json         # Yetenek ve proje verisi
└── img/                   # Görseller (SVG) ve ekran görüntüleri
```

## Gereksinimlerin karşılandığı yerler

### HTML
| Gereksinim | Konum |
|---|---|
| En az 3 ayrı sayfa | `index.html`, `projects.html`, `about.html`, `contact.html` (4 sayfa) |
| Tüm sayfalarda ortak gezinme menüsü | Her sayfada `<nav class="main-nav">` (ör. `index.html`, 28. satır) |
| Anlamsal etiketler | `header` (`index.html` 21), `nav` (28), `main` (48), `section`, `footer` (128); `article` (`about.html` 59, zaman çizelgesi ve iletişim kartları) |
| meta viewport | Her sayfanın `<head>` kısmı (`index.html`, 5. satır) |
| Doğrulama nitelikli form | `contact.html` 91. satırdan itibaren: `required`, `minlength="3"`, `type="email"`, `maxlength`, `minlength="20"` |
| Anlamlı `alt` metinleri | `index.html` 70; proje görsellerinin `alt` metinleri `data/data.json` → `imageAlt` |

### CSS (`css/style.css`)
| Gereksinim | Satır |
|---|---|
| CSS değişkenleri (`:root`) | 20 (koyu tema değişkenleri: 61) |
| Flexbox | `.header-inner` 307, `.stats` 595, `.toolbar`, `.project-footer` |
| CSS Grid | `.hero-grid` 506, `.skills-grid` 627, `.card-grid` 713 |
| Mobilde açılıp kapanan menü | `.main-nav` 348, `.main-nav.is-open` 362 |
| Medya sorguları (3 kırılma noktası) | Tablet `640px` → 1516, menü `768px` → 1545, masaüstü `1024px` → 1596 |
| Geçiş ve animasyon | `transition` birçok yerde (ör. `.btn` / `.btn-primary:hover` 248); `@keyframes spin` 1437 ve diğer animasyonlar; kaydırınca belirme `.reveal` 1426 |
| `:hover` ve `:focus` durumları | `:focus-visible` 146, `.btn-primary:hover` 248, `.form-control:focus` 1300 |
| Erişilebilirlik (ek) | `prefers-reduced-motion` 1498 |

### JavaScript: DOM ve olaylar
| Gereksinim | Konum |
|---|---|
| Harici .js, satır içi olay yok | `js/` klasörü; HTML'de hiç `onclick` yok |
| `addEventListener` ile 3+ farklı olay | `click` (`js/main.js` 220, `js/projects.js` 108), `input` (`js/projects.js` 102), `change` (`js/projects.js` 118), `submit` / `focusout` (`js/contact.js` 210), `keydown` (`js/main.js` 237), `scroll` (`js/main.js` 259), `resize` |
| JSON verisinden `createElement` ile dinamik öğe | `createProjectCard` `js/main.js` 124, `createSkillCard` `js/home.js` 31, `renderFilterButtons` `js/projects.js` 85 |
| Arama / filtreleme | `getVisibleProjects` `js/projects.js` 39 |
| `classList` ile görünüm değiştirme | Karanlık mod `js/main.js` 205 civarı (`classList.toggle("dark")`), menü `js/main.js` 214, favori butonu, form hata sınıfları |

### JavaScript: veri
| Gereksinim | Konum |
|---|---|
| `fetch` + `async/await` | `fetchJson` `js/main.js` 56; `loadHomeContent` `js/home.js` 77; `loadProjects` `js/projects.js` 124; `loadGithubRepos` `js/projects.js` 186 |
| Yükleniyor ve hata durumları | `renderStatus` `js/main.js` 69 (spinner + hata mesajı + "Tekrar dene" butonu) |
| `localStorage` | Tema tercihi (`js/main.js` 205, `js/theme.js`), favoriler (`toggleFavorite` `js/main.js` 103), form taslağı (`saveDraft` `js/contact.js` 114, `restoreDraft` 130) |

### JavaScript: form (`js/contact.js`)
| Gereksinim | Satır |
|---|---|
| Gönderimde `preventDefault` ile doğrulama | `handleSubmit` 169–170 |
| Hata mesajı ilgili alanın yanında | `validateField` 63 (her alanın altındaki `<p class="field-error">`) |
| Başarılı gönderimde geri bildirim | 190 (yeşil başarı kutusu, kullanıcının adıyla) |

### Güvenli kodlama
- Kullanıcı girdisi ve API verisi her zaman `textContent` ile yazılır; projede **hiç `innerHTML` kullanılmaz** (`createElement` yardımcısı, `js/main.js` 33).
- Dış bağlantılar `isSafeUrl` (`js/main.js` 46) ile yalnızca `http/https` ise eklenir; `target="_blank"` bağlantılarda `rel="noopener noreferrer"` kullanılır.
- GitHub API **anahtarsız** kullanılır; depoda hiçbir gizli anahtar yoktur.

## Kullanılan API

**GitHub REST API** — `https://api.github.com/users/{kullanıcı}/repos?sort=updated&per_page=6`
Herkese açık ve anahtar gerektirmez (saatlik 60 istek sınırı vardır; aşılırsa ekranda uyarı gösterilir).
Kullanıcı adı `js/projects.js` 9. satırdaki `GITHUB_USERNAME` sabitinden değiştirilir.

Ayrıca proje ve yetenek verisi yerel `data/data.json` dosyasından `fetch` ile okunur.

## Yerelde çalıştırma

`fetch` ile `data.json` okunduğu için dosyayı doğrudan çift tıklayarak açmak yerine bir yerel sunucu kullanın:

- VS Code **Live Server** eklentisi ile `index.html` → "Open with Live Server", veya
- Terminalde: `python -m http.server 5500` → http://localhost:5500

## Ekran görüntüleri

| Sayfa | Masaüstü | Mobil |
|---|---|---|
| Ana Sayfa | ![Ana sayfa masaüstü](img/screenshots/index-masaustu.png) | ![Ana sayfa mobil](img/screenshots/index-mobil.png) |
| Projeler | ![Projeler masaüstü](img/screenshots/projects-masaustu.png) | ![Projeler mobil](img/screenshots/projects-mobil.png) |
| Hakkımda | ![Hakkımda masaüstü](img/screenshots/about-masaustu.png) | ![Hakkımda mobil](img/screenshots/about-mobil.png) |
| İletişim | ![İletişim masaüstü](img/screenshots/contact-masaustu.png) | ![İletişim mobil](img/screenshots/contact-mobil.png) |

## Yapay zekâ / kaynak kullanım beyanı

<!-- TODO: Kendi kullanımınıza göre düzenleyin. -->
Bu projenin ilk sürümü, **Claude Code (Anthropic) yapay zekâ asistanı** yardımıyla oluşturulmuştur:
sayfa iskeletleri, `css/style.css`, `js/` klasöründeki dosyalar, yer tutucu SVG görseller ve bu README taslağı
asistanla birlikte yazılmıştır. Konu, tasarım yönü (renkli tema), veri kaynağı seçimi (data.json + GitHub API)
ve içerik kararları tarafımdan verilmiş; kod satır satır incelenip test edilmiş ve kişisel bilgilerle güncellenmiştir.
Hazır şablon veya başka bir projenin kodu kopyalanmamıştır.
