# Kişisel Portfolyo — CEN303 Web Mobil Programlama Final Projesi

- **Canlı site:** https://muhammetak-ceng.github.io/web-portfolyo/
- **GitHub deposu:** https://github.com/Muhammetak-ceng/web-portfolyo

Çerçeve (framework) veya kütüphane kullanmadan, yalnızca **HTML, CSS ve JavaScript** ile geliştirilmiş çok sayfalı, duyarlı ve etkileşimli portfolyo sitesi.
Dışarıdan yalnızca Google Fonts web fontları (`Martian Mono`, `Commissioner`) kullanılır.

## Sitenin amacı

Bilgisayar mühendisliği öğrencisi **Muhammet AK**'ın projelerini tek yerden tanıtmak. Ziyaretçi projeleri arayıp filtreleyebilir, favorilere ekleyebilir, her projenin ayrıntısını okuyabilir, siteyi terminalden komutla gezebilir ve iletişim formuyla mesaj hazırlayabilir.

## Sayfalar

| Sayfa | Dosya | İçerik |
|---|---|---|
| Ana sayfa | `index.html` | Kısa tanıtım, projelerde kullanılan dilleri gösteren etkileşimli matris, komutla gezilen terminal, öne çıkan projeler |
| Projeler | `projects.html` | Arama, kategori ve favori filtresi; GitHub API'den canlı depo listesi ve dil dağılımı |
| Proje detayı | `project.html?id=...` | Adresteki `id` değerine göre oluşturulan sorun, çözüm ve özellik anlatımı; önceki / sonraki proje |
| Hakkımda | `about.html` | Eğitim bilgileri, çalışılan konular, yetkinlikler, eğitimler, hedefler ve verilerden oluşturulan proje zaman çizelgesi |
| İletişim | `contact.html` | Doğrulanan, taslağı saklanan ve mesajı e-posta uygulamasında hazır açan form |

### Terminal komutları

Terminal, siteyi küçük bir dosya sistemi gibi gezdirir. Klasörler `data/data.json` içindeki projelerden oluşur.

| Komut | Görevi |
|---|---|
| `ls [yol]` | Klasörün içini listeler |
| `cd [yol]` | Klasöre girer (`cd ..` üst klasör, `cd` ev dizini) |
| `cat <dosya>` | Dosyayı okur (`cat hakkimda.txt`) |
| `open <yol>` | İlgili sayfayı açar (`open projeler/kodmentor`) |
| `pwd`, `whoami`, `theme`, `clear`, `help` | Bulunulan klasör, kullanıcı, tema değiştirme, ekranı temizleme, komut listesi |

Yukarı / aşağı ok komut geçmişinde gezer, Tab yazılan adı tamamlar.

## Klasör yapısı

```text
web-portfolyo/
├── index.html, projects.html, project.html, about.html, contact.html
├── css/
│   └── style.css            # Tek harici stil dosyası
├── js/
│   ├── theme.js             # Tema tercihini sayfa çizilmeden uygular
│   ├── main.js              # Ortak: menü, tema, veri çekme, durum kutuları, proje kartı, favoriler
│   ├── terminal.js          # Ana sayfadaki terminal
│   ├── home.js              # Öne çıkan projeler ve proje / dil matrisi
│   ├── projects.js          # Arama, filtreleme ve GitHub API
│   ├── project-detail.js    # Proje detay sayfası
│   ├── about.js             # Zaman çizelgesi
│   └── contact.js           # Form doğrulama ve taslak
├── data/
│   ├── data.json            # Proje ve dil verisi (fetch ile okunur)
│   └── data.js              # data.json'ın kopyası; site sunucusuz açıldığında yedek olarak kullanılır
├── img/                     # Favicon, proje çizimleri ve ekran görüntüleri
├── scripts/
│   └── update-projects.mjs  # Projelerin güncel durumunu data.json'a aktarır (sitede çalışmaz)
└── .github/workflows/
    └── update-projects.yml  # Betiği günde bir kez çalıştırır
```

## Gereksinimlerin karşılandığı yerler

### HTML
| Gereksinim | Konum |
|---|---|
| En az 3 ayrı sayfa | 5 HTML dosyası (yukarıdaki tablo) |
| Ortak gezinme menüsü | Her sayfada `<nav class="main-nav">` (`index.html` 28) |
| Anlamsal etiketler | `header` (`index.html` 24), `nav` (28), `main` (46), `section` (47), `footer` (113); `article` (`about.html` 75); `search` (`projects.html` 58) |
| `meta viewport` | Her sayfada 5. satır |
| Doğrulama nitelikli form | `contact.html` 66: `required`, `type="email"`, `minlength`, `maxlength` |
| Anlamlı `alt` metni | `about.html` 76; proje görselleri için `data/data.json` içindeki `imageAlt` |

### CSS (`css/style.css`)
| Gereksinim | Satır |
|---|---|
| CSS değişkenleri | `:root` 23, koyu tema `html.dark` 70 |
| Flexbox | `.header-inner` 321, `.toolbar` 823 |
| CSS Grid | `.intro-grid` 470, `.card-grid` 708, `.detail-top` 983, `.contact-grid` 1248 |
| Mobilde açılıp kapanan menü | `.main-nav` 350, `.main-nav.is-open` 362 |
| Medya sorguları | `640px` 1444, `768px` 1459, `1024px` 1523 |
| Geçiş ve animasyon | `@view-transition` 1404, `@keyframes spin` 1408, `@keyframes heat-in` 1414, `@keyframes pop` 1420; hareket azaltma tercihi `prefers-reduced-motion` 1427 |
| `:hover` ve `:focus` | `:focus-visible` 190, `.btn-primary:hover` 283, `.form-control:focus` 1307 |

### JavaScript: DOM ve olaylar
| Gereksinim | Konum |
|---|---|
| Harici `.js`, satır içi olay yok | `js/` klasörü |
| 3+ farklı olay | `click` (`js/main.js` 299), `input` (`js/projects.js` 173), `change` (`js/projects.js` 189), `submit` (`js/contact.js` 258, `js/terminal.js` 323), `keydown` (`js/terminal.js` 329), `focusout` (`js/contact.js` 272), `scroll` (`js/main.js` 344) |
| JSON'dan `createElement` ile öğe oluşturma | `createElement` yardımcısı (`js/main.js` 43), `createProjectCard` (`js/main.js` 208), `renderProject` (`js/project-detail.js` 128), `renderLanguageMatrix` (`js/home.js` 78), `createTimelineItem` (`js/about.js` 6) |
| Arama ve filtreleme | `getVisibleProjects` (`js/projects.js` 48) |
| `classList` ile görünüm değiştirme | `toggleTheme` (`js/main.js` 258), `setupMobileNav` (`js/main.js` 288), `setActiveFilterButton` (`js/projects.js` 145) |

### JavaScript: veri
| Gereksinim | Konum |
|---|---|
| `fetch` ve `async/await` | `fetchJson` (`js/main.js` 70), `loadPortfolioData` (`js/main.js` 94), `loadGithubRepos` (`js/projects.js` 280), `loadSiteLanguages` (`js/projects.js` 323) |
| Yükleniyor ve hata durumları | `renderStatus` (`js/main.js` 107), "Tekrar dene" butonuyla birlikte |
| `localStorage` | Tema (`js/main.js` 262), favoriler (`toggleFavorite`, `js/main.js` 144), form taslağı (`saveDraft`, `js/contact.js` 172), GitHub yanıtları (`writeGithubCache`, `js/projects.js` 229) |

### JavaScript: form (`js/contact.js`)
| Gereksinim | Satır |
|---|---|
| `preventDefault` ile doğrulama | `handleSubmit` 231–232 |
| Hatanın alanın yanında gösterilmesi | `validateField` 105 |
| Başarılı gönderimde geri bildirim | `showFormAlert` çağrısı 245 |

Site statik olduğu için mesajı alan bir sunucu yoktur. Doğrulanan mesaj, `buildMailtoUrl` (224) ile ziyaretçinin kendi e-posta uygulamasında doldurulmuş olarak açılır.

### Güvenli kodlama
- Kullanıcı girdisi ve API verisi `textContent` ile yazılır; projede `innerHTML` kullanılmaz (`js/main.js` 43).
- Dış bağlantılar `isSafeUrl` (`js/main.js` 56) ile denetlenir; yalnızca `http/https` adresleri eklenir.
- Sitenin kullandığı API anahtar gerektirmez; depoda gizli bilgi yoktur.

## Kullanılan API

**GitHub REST API** (herkese açık, anahtarsız, saatte 60 istek):

- `/users/Muhammetak-ceng/repos`: herkese açık depolar. Fork, şablon ve arşiv depoları `isOwnRepo` (`js/projects.js` 276) ile gizlenir.
- `/repos/Muhammetak-ceng/web-portfolyo/languages`: kodun dil dağılımı.

Yanıtlar `fetchGithub` (`js/projects.js` 239) ile bir saat tarayıcıda saklanır. Bağlantı yoksa veya istek sınırı dolmuşsa son kayıt gösterilir; kayıt yoksa açıklama ve "Tekrar dene" butonu çıkar.

## Projelerin otomatik güncellenmesi

KodMentor ve Yerel LLM Asistanı'nın depoları gizlidir; ziyaretçinin tarayıcısı bunları okuyamaz. Bu yüzden:

1. GitHub Actions günde bir kez `scripts/update-projects.mjs` betiğini çalıştırır.
2. Betik projelerin depolarından sürüm numarasını, son değişiklik tarihini, commit sayısını ve varsa `CHANGELOG.md` içindeki yeni özelliklerin başlıklarını okur. Kaynak kod ve commit mesajları siteye alınmaz.
3. Bilgiler `data/data.json` ile `data/data.js` dosyalarına `latest` alanı olarak yazılır. Değişiklik varsa kaydedilir ve site yeniden yayınlanır. Kartlarda "Son güncelleme", detay sayfasında "Güncel durum" bölümü bu veriden oluşur.

Kullanılan salt okunur anahtar yalnızca GitHub Secrets'ta durur; kodda ve sitede yer almaz. Site bu adım olmadan da çalışır. Canlı sitedeki `latest` bilgileri zip'teki kopyadan daha yeni olabilir.

## Yayına alma ve yerelde çalıştırma

Site statik dosyalardan oluşur ve **GitHub Pages** ile `main` dalından yayınlanır (`Settings → Pages → Deploy from a branch → main / (root)`).

Yerelde VS Code **Live Server** ile ya da `python -m http.server 5500` komutuyla açılabilir. `index.html` çift tıklanarak açıldığında tarayıcı yerel `fetch` isteğine izin vermez; bu durumda `loadPortfolioData` aynı verinin kopyası olan `data/data.js` dosyasını kullanır. GitHub bölümü internet bağlantısı gerektirir.

## Ekran görüntüleri

| Sayfa | Masaüstü (1280×800) | Mobil (390×844) |
|---|---|---|
| Ana sayfa | ![Ana sayfa masaüstü](img/screenshots/index-masaustu.png) | ![Ana sayfa mobil](img/screenshots/index-mobil.png) |
| Projeler | ![Projeler masaüstü](img/screenshots/projects-masaustu.png) | ![Projeler mobil](img/screenshots/projects-mobil.png) |
| Proje detayı | ![Proje detayı masaüstü](img/screenshots/project-masaustu.png) | ![Proje detayı mobil](img/screenshots/project-mobil.png) |
| Hakkımda | ![Hakkımda masaüstü](img/screenshots/about-masaustu.png) | ![Hakkımda mobil](img/screenshots/about-mobil.png) |
| İletişim | ![İletişim masaüstü](img/screenshots/contact-masaustu.png) | ![İletişim mobil](img/screenshots/contact-mobil.png) |

## Yapay zekâ / kaynak kullanım beyanı

- **Claude Code (Anthropic):** sitenin ilk sürümü ile yeniden tasarımının HTML, CSS ve JavaScript kodu, terminal, proje / dil matrisi, proje detay sayfası, projelerin otomatik güncellenmesi, proje çizimleri, metin taslakları, testler ve bu README.
- **Google Antigravity:** ilk sürümün kod incelemesi, erişilebilirlik ve duyarlı düzen düzeltmeleri.

**Benim yaptıklarım ve kararlarım:**

- Konuyu, renk ve yazı tipi yönünü ve sitenin terminal komutlarıyla (`cd`, `ls`, `cat`) gezilmesi fikrini ben belirledim.
- Projeler sayfasının GitHub hesabıma bağlanmasını istedim: herkese açık depolarım ve kullanılan diller GitHub API'den canlı gelir. Commit listesi gibi gereksiz bulduğum kısımları çıkarttım.
- Tanıtılan projeleri, eğitim bilgilerimi ve Hakkımda sayfasının içeriğini ben sağladım.
- Ara sürümleri deneyip beğenmediğim yerleri (ilk terminal komutları, Hakkımda metni, logo) değiştirttim; telefonda fark ettiğim terminal kaydırma sorununu düzelttirdim.
- Siteyi GitHub Pages üzerinden kendi hesabımda yayınladım.

Tanıtılan projeler kendi çalışmalarım veya parçası olduğum takım projeleridir. Hazır şablon kullanılmamış, başka bir projenin kodu kopyalanmamıştır.
