# Proje Adası

- **Canlı site:** https://muhammetak-ceng.github.io/web-portfolyo/
- **GitHub deposu:** https://github.com/Muhammetak-ceng/web-portfolyo

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="img/screenshots/kapak-koyu.webp">
  <img src="img/screenshots/kapak-acik.webp" alt="Sitenin ana sayfası: solda tanıtım ve proje kartı, sağda projelerden oluşan ada">
</picture>

## Sitenin amacı

Merhaba, ben **Muhammet AK**. Recep Tayyip Erdoğan Üniversitesi'nde bilgisayar mühendisliği okuyorum. Burası projelerimi tanıttığım kişisel sitem.

Projelerimi alt alta sıralamak yerine onlardan bir **ada** kurdum. Adadaki her tepe bir proje, tepenin yüksekliği o projenin commit sayısı. Aralarındaki yol, hangisini ne zaman yaptığımı gösteriyor. Ada hazır bir resim değil; tarayıcı onu projelerin verisinden çiziyor.

Sitede şunları yapabilirsiniz:

- **Adayı gezin:** Sürükleyerek çevirin, bir durağa dokunun, projenin sayfasına geçin.
- **Projeleri deneyin:** Yerel LLM Asistanı'na bir istek yazıp hangi aracın ve modelin çalıştığını görün. KodMentor'da hatalı bir C programını düzeltip inceletin. Beş projenin her birinde çalışan bir deneme var.
- **Komut yazın:** Harita yerine ana sayfadaki terminalde `ls`, `cd` ve `cat` ile dolaşın.
- **İçine bakın:** Her sayfanın altındaki "Sayfanın röntgeni" butonu, sayfanın hangi etiketlerle ve düzenlerle kurulduğunu gösterir.
- **Arayın ve saklayın:** Projeleri filtreleyin, favorilere ekleyin, açık ya da koyu temayı seçin.

Site, **CEN303 Web Mobil Programlama** dersinin final projesi olarak hazırlandı.

## Sayfalar

| Sayfa | Dosya | İçerik |
|---|---|---|
| Ana sayfa | `index.html` | Projelerden oluşan etkileşimli ada, seçilen durağın kartı ve komutla gezilen terminal |
| Projeler | `projects.html` | Arama, kategori ve favori filtresi; GitHub API'den canlı depo listesi ve dil dağılımı |
| Proje detayı | `project.html?id=...` | Adresteki `id` değerine göre oluşturulan sayfa: projenin adadaki yeri, denemesi, hangi işi hangi yapay zekâ modelinin yaptığını gösteren harita (iki büyük projede), büyütülebilen ekran görüntüleri, kısa anlatım ve önceki / sonraki durak |
| Hakkımda | `about.html` | Eğitim bilgileri, çalışılan konular, projelerde kullanılan dilleri gösteren matris, yetkinlikler, eğitimler, hedefler ve adadaki yolla aynı sırada, verilerden oluşturulan zaman çizelgesi |
| İletişim | `contact.html` | Doğrulanan, taslağı saklanan ve mesajı doğrudan e-posta olarak gönderen form |
| Hata sayfası | `404.html` | Olmayan bir adrese gidilince GitHub Pages'in gösterdiği sayfa |

### Proje adası

Ada hazır bir resim değildir, `data/data.json` içindeki verilerden tarayıcıda çizilir (`js/terrain.js`, `js/island-map.js`).

1. Her proje, zaman sırasına göre soldan sağa yerleştirilmiş bir tepedir. Tepenin yüksekliği commit sayısına eşittir. KodMentor ve Yerel LLM'in sayısı otomatik güncellendiği için bu tepeler yeni commit atıldıkça büyür. Diğerlerinin sayısı elle yazılmıştır (24 Aralık 2026); takım projelerinde ekibin bütün commit'leri sayılır.
2. Arazinin yüksekliği bir ızgara üzerinde hesaplanır ve her 10 commit'te bir yatay kesilir. Kesimlerin sınırları (eş yükselti eğrileri) "marching squares" yöntemiyle bulunur.
3. Kesimler alttan üste, kâğıt katmanlar gibi `<canvas>` üzerine boyanır. Katmanlar yatay olduğu için adayı döndürürken eğriler yeniden hesaplanmaz, yalnızca çizim matrisi değişir.
4. Duraklar gerçek HTML butonlarıdır. Ada fareyle ya da parmakla sürüklenerek, butonlarla ve klavyeyle kullanılabilir; aynı projelere liste olarak da ulaşılır.

### Denemeler

Proje sayfaları uzun anlatım yerine denenerek gezilir. Hepsi JavaScript ile yazıldı, hazır kütüphane kullanılmadı.

| Deneme | Ne yapar? | Dosya |
|---|---|---|
| Yerel LLM Asistanı | Yazılan isteği uygun araca yollar; aracı, çalışan modeli ve internete giden bilgiyi gösterir. Hava, döviz ve Vikipedi cevapları canlı alınır; hesap ve yapılacaklar listesi tarayıcıda çalışır; sunum ve görsel isteğinde asistanın kendi çıktısı, bilgi kartı ve kod isteğinde denenebilir bir örnek açılır | `js/assistant-tools.js`, `js/demos/assistant.js` |
| Yerel LLM Asistanı (ikinci deneme) | Küçük bir dil modeli: `data.json`'daki cümlelerde hangi iki kelimeden sonra hangi kelimenin geldiğini sayar, sıradaki kelimelerin olasılığını hesaplar. Kelimenin genişliği ve kalınlığı olasılığını gösterir | `js/word-model.js`, `js/demos/writer.js` |
| KodMentor | Hatalı beş C programı düzenlenip inceletilir; ziyaretçi kendi kodunu da yapıştırabilir. Yedi kural sık yapılan hataları arar ve çözümü vermeden "Sorun, Nedeni, Kontrol adımı" yazar. Açıklama Türkçe dinlenebilir | `js/c-review.js`, `js/demos/mentor.js` |
| Yerel LLM Asistanı ve KodMentor | Model haritası: bir işe dokununca onu yapan modeller ve internete giden bilgi, bir modele dokununca yaptığı işler görünür | `js/model-map.js` |
| Tarif Maliyet Hesaplayıcı | Sayı eklenen, dolan düğümü bölünen ve içinde arama yapılan bir B+ ağacı | `js/demos/tree.js` |
| Şifre Yöneticisi | Yazıyı tarayıcının Web Crypto aracıyla AES-256-GCM kullanarak şifreler ve çözer. Örnekle açılır; "Sıfırla" kutuları boşaltır, ziyaretçi kendi yazısını ve parolasını dener | `js/demos/cipher.js` |
| Kişisel Portfolyo | Röntgen modu: sayfadaki anlamsal etiketleri, Grid ve Flexbox kutularını sayfanın üstüne çizer. Her sayfanın altındaki "Sayfanın röntgeni" butonuyla da açılır | `js/xray.js` |

Sitede bir yapay zekâ modeli çalışmaz. Asistan denemesi aracı kurallarla seçer, KodMentor denemesi kodu kurallarla inceler; ikisi de bunu sayfada belirtir. Projelerin kendisi, haritada adı geçen modelleri kullanır.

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

## Kullanılan yapılar

Hazır framework, kütüphane ya da şablon yok; site tarayıcının kendi özellikleriyle çalışır.

| Yapı | Nerede kullanıldı? |
|---|---|
| **HTML5** | Anlamsal etiketler, form doğrulama nitelikleri, `<dialog>` (büyüyen ekran görüntüleri), `<search>` |
| **CSS3** | Grid ve Flexbox, CSS değişkenleriyle açık / koyu tema, `clamp()` ile akıcı yazı boyutu, `color-mix()`, sayfa geçişleri (`@view-transition`) |
| **JavaScript (ES2022)** | `fetch` ve `async/await`, `createElement` ile içerik oluşturma, her biri tek işten sorumlu dosyalar |
| **Canvas** | Proje adasının çizimi ve döndürülmesi |
| **Web Crypto** | Şifre Yöneticisi denemesinde AES-256-GCM şifreleme |
| **Web Speech** | KodMentor denemesinde açıklamanın tarayıcının Türkçe sesiyle okunması |
| **SVG** | Model haritasındaki patikalar ve B+ ağacı |
| **localStorage** | Tema, favoriler, form taslağı ve GitHub yanıtlarının saklanması |
| **Herkese açık API'ler** | GitHub (depolar ve dil dağılımı), Open-Meteo (hava), Frankfurter (döviz), Vikipedi (özet), FormSubmit (iletişim formunu e-postaya iletme) |
| **GitHub Actions** | Proje sürümlerinin ve commit sayılarının her gün güncellenmesi |
| **GitHub Pages** | Ücretsiz yayın |
| **Yazı tipleri** | Google Fonts'taki açık lisanslı `Commissioner` (sitenin tamamı) ve `Anybody` (yalnızca dil modeli denemesi). Dosyaları `fonts/` klasöründedir; site internet olmadan da aynı görünür |

## Klasör yapısı

```text
web-portfolyo/
├── index.html, projects.html, project.html, about.html, contact.html
├── 404.html                 # Olmayan adreslerde gösterilir
├── css/
│   └── style.css            # Tek harici stil dosyası
├── js/
│   ├── theme.js             # Tema tercihini sayfa çizilmeden uygular
│   ├── main.js              # Ortak: menü, tema, veri çekme, durum kutuları, proje kartı, favoriler
│   ├── xray.js              # Röntgen modu
│   ├── word-model.js        # Küçük dil modeli: sayma ve olasılık hesabı
│   ├── terrain.js           # Proje adasının arazisi: yükseklik ve eş yükselti hesabı
│   ├── island-map.js        # Adanın çizimi, döndürülmesi ve duraklar
│   ├── home.js              # Ana sayfa: ada ve seçilen durağın kartı
│   ├── demos/               # Proje denemeleri: assistant, writer, mentor, tree, cipher ve listesi (index.js)
│   ├── assistant-tools.js   # Asistan denemesinin araçları: hava, döviz, Vikipedi, hesap, liste
│   ├── c-review.js          # KodMentor denemesinin kuralları: C kodunda sık yapılan yedi hata
│   ├── model-map.js         # Hangi işi hangi modelin yaptığını gösteren harita
│   ├── terminal.js          # Ana sayfadaki terminal
│   ├── projects.js          # Arama, filtreleme ve GitHub API
│   ├── project-detail.js    # Proje detay sayfası
│   ├── lightbox.js          # Ekran görüntüsünü sayfada büyütür; boşluğa tıklayınca kapanır
│   ├── about.js             # Zaman çizelgesi (adadaki yol)
│   ├── matrix.js            # Proje / dil matrisi
│   └── contact.js           # Form doğrulama ve taslak
├── data/
│   ├── data.json            # Projeler, adadaki yerleri, diller ve dil modelinin cümleleri (fetch ile okunur)
│   └── data.js              # data.json'ın kopyası; site sunucusuz açıldığında yedek olarak kullanılır
├── fonts/                   # Anybody ve Commissioner yazı tipleri ile lisansları (SIL Open Font License)
├── img/                     # Favicon, proje çizimleri, gerçek ekran görüntüleri ve paylaşım görseli; screenshots/ bu README içindir
├── scripts/
│   └── update-projects.mjs  # Projelerin güncel durumunu data.json'a aktarır (sitede çalışmaz)
└── .github/workflows/
    └── update-projects.yml  # Betiği günde bir kez çalıştırır
```

## Mimari: istemci ve sunucu

Site **statiktir**: sunucu yalnızca hazır dosyaları gönderir, sayfadaki bütün etkileşim ziyaretçinin tarayıcısında (istemcide) çalışır.

```mermaid
flowchart LR
  T["Tarayıcı (istemci)"] -->|"HTTPS GET: HTML, CSS, JS, data.json"| P["GitHub Pages (statik sunucu)"]
  T -->|"fetch: depolar ve diller (JSON)"| A["GitHub REST API"]
  T -->|"fetch: yalnızca istek yazılınca"| O["Open-Meteo, Frankfurter, Vikipedi"]
  T -->|"POST: iletişim formu gönderilince"| F["FormSubmit → e-posta"]
  G["GitHub Actions (günde bir)"] -->|"data.json güncellemesi"| P
```

1. Tarayıcı `muhammetak-ceng.github.io` adını DNS ile GitHub Pages sunucularının IP adresine çevirir.
2. HTTPS ile `index.html` istenir; ardından içindeki CSS, JavaScript ve görseller ayrı isteklerle gelir.
3. `js/main.js`, `data/data.json` dosyasını `fetch` ile ister ve gelen JSON'dan adayı, proje kartlarını ve sayfalarını oluşturur. Yanıt başarısızsa (`response.ok`) `data/data.js` içindeki yedek veri kullanılır; o da yoksa ya da içerik oluşturulamazsa sayfa dosyalarını bir kez kendiliğinden tazeler, sorun sürerse hata kutusu ve "Tekrar dene" butonu gösterilir.
4. Projeler sayfası ayrıca GitHub REST API'ye istek atar. Bu, sitenin sunucusundan bağımsız ikinci bir sunucudur. Asistan denemesindeki hava, döviz ve Vikipedi istekleri de aynı biçimde çalışır; yalnızca ziyaretçi böyle bir istek yazınca gönderilir.

Ayrı bir arka uç ve veritabanı yoktur: sitenin içeriği herkese açıktır ve kullanıcı hesabı gerektirmez. Kişisel tercihler (tema, favoriler, form taslağı) sunucuya gönderilmez, ziyaretçinin tarayıcısında kalır.

## Gereksinimlerin karşılandığı yerler

### HTML
| Gereksinim | Konum |
|---|---|
| En az 3 ayrı sayfa | 5 sayfa ve hata sayfası `404.html` (yukarıdaki tablo) |
| Ortak gezinme menüsü | Her sayfada `<nav class="main-nav">` (`index.html` 34) |
| Anlamsal etiketler | `header` (`index.html` 30), `nav` (34), `main` (52), `section` (54), `footer` (111); `article` (`about.html` 80); `search` (`projects.html` 62) |
| `meta viewport` | Her sayfada 5. satır |
| Doğrulama nitelikli form | `contact.html` 70: `required`, `type="email"`, `minlength`, `maxlength` |
| Anlamlı `alt` metni | `about.html` 81; proje görselleri için `data/data.json` içindeki `imageAlt` ve `alt` |

### CSS (`css/style.css`)
| Gereksinim | Satır |
|---|---|
| CSS değişkenleri | `:root` 51, koyu tema `html.dark` 102, proje tonları `.project-color` 822 |
| Flexbox | `.header-inner` 376, `.stop-actions` 693, `.candidates` 772, `.toolbar` 1663 |
| CSS Grid | `.hero-grid` 524, `.detail-top-grid` 1819, `.project-card` 1565, `.model-map` 1942, `.contact-grid` 2351 |
| Mobilde açılıp kapanan menü | `.main-nav` 402, `.main-nav.is-open` 414 |
| Medya sorguları | `640px` 2680, `768px` 2700, `1024px` 2783 |
| Geçiş ve animasyon | `transition` 315, `@view-transition` 2616, `@keyframes settle` 2621, `@keyframes spin` 2628, `@keyframes appear` 2634, `@keyframes pop` 2655, `@keyframes settle-in` 2641, `@keyframes walk` 2649; hareket azaltma tercihi `prefers-reduced-motion` 2662 |
| `:hover` ve `:focus` | `:focus-visible` 232, `.btn-primary:hover` 324, `.form-control:focus` 2411 |

### Duyarlı düzen

Stiller mobil öncelikli yazılmıştır: temel kurallar telefon içindir, medya sorguları geniş ekran için sütun ekler. Sayfalar 320, 360, 390, 640, 768, 1024 ve 1440 px genişlikte denendi; hiçbirinde yatay taşma yok.

| Genişlik | Düzen |
|---|---|
| 640 px altı | Tek sütun, hamburger menü; adada etiketler numaraya küçülür, model haritasının açıklaması ekranın altında sabit kalır, B+ ağacı kendi alanında yana kaydırılır |
| 640 px ve üzeri | Proje listesinde ve durak kartında görsel ile yazı yan yana; form ve şifreleme alanları iki sütun |
| 768 px ve üzeri | Yatay menü; denemelerde kod ve cevap, izlenen yol ve sonuç yan yana |
| 1024 px ve üzeri | Ana sayfada kart solda, ada sağda; terminal, proje detayı ve iletişim iki sütun |

### Erişilebilirlik

- **Yapı:** `lang="tr"`, her sayfada tek `h1`, sıralı başlıklar, etiketli bölgeler (`aria-labelledby`); kısa hata sayfası dışında her sayfada "İçeriğe geç" bağlantısı.
- **Klavye:** Adadaki duraklar dahil bütün işlemler klavyeyle yapılır, odak her zaman görünür (`:focus-visible`). Menü ve büyütülen ekran görüntüsü Escape ile kapanır, odak açıldığı yere döner. Hatalı formda odak ilk hatalı alana gider.
- **Ekran okuyucu:** Menü `aria-expanded`, filtreler ve favoriler `aria-pressed`, form hataları `aria-invalid` ve `aria-describedby`, denemelerin sonucu `role="status"` ile bildirilir.
- **Renk ve hareket:** Metin renklerinin sayfa zeminleriyle kontrastı iki temada da en az 5,4:1'dir. Hareket azaltma tercihi olan kullanıcıda animasyonlar kapanır, ada dönmeden doğrudan yeni açısına geçer.
- **Test:** axe-core 4.10 ile bütün sayfalar açık (1280 px) ve koyu (390 px) temada tarandı; ihlal kalmadı.

### JavaScript: DOM ve olaylar
| Gereksinim | Konum |
|---|---|
| Harici `.js`, satır içi olay yok | `js/` klasörü |
| 3+ farklı olay | `click` (`js/main.js` 336), `input` (`js/projects.js` 173), `change` (`js/projects.js` 189), `submit` (`js/contact.js` 332, `js/terminal.js` 323), `keydown` (`js/terminal.js` 329, `js/xray.js` 145), `focusout` (`js/contact.js` 346), `pagehide` (`js/demos/mentor.js` 67), `scroll` (`js/main.js` 381), `pointermove` (`js/island-map.js` 277) |
| JSON'dan `createElement` ile öğe oluşturma | `createElement` yardımcısı (`js/main.js` 46), `renderStop` (`js/home.js` 24), `createIslandMap` (`js/island-map.js` 68), `createProjectCard` (`js/main.js` 245), `renderProject` (`js/project-detail.js` 144), `createModelMap` (`js/model-map.js` 7), `renderLanguageMatrix` (`js/matrix.js` 62), `createTimelineItem` (`js/about.js` 6) |
| Arama ve filtreleme | `getVisibleProjects` (`js/projects.js` 48) |
| `classList` ile görünüm değiştirme | `toggleTheme` (`js/main.js` 295), `setupMobileNav` (`js/main.js` 325), `setActiveFilterButton` (`js/projects.js` 145), `toggleXray` (`js/xray.js` 87) |

### JavaScript: veri
| Gereksinim | Konum |
|---|---|
| `fetch` ve `async/await` | `fetchJson` (`js/main.js` 80), `loadPortfolioData` (`js/main.js` 104), `ask` (`js/demos/assistant.js` 181), `answerWeather` (`js/assistant-tools.js` 44), `loadGithubRepos` (`js/projects.js` 280), `loadSiteLanguages` (`js/projects.js` 323) |
| Yükleniyor ve hata durumları | `renderStatus` (`js/main.js` 117), "Tekrar dene" butonuyla birlikte; `showDataError` (`js/main.js` 148); asistan denemesinde `ask` (`js/demos/assistant.js` 181) |
| `localStorage` | Tema (`js/main.js` 299), favoriler (`toggleFavorite`, `js/main.js` 181), form taslağı (`saveDraft`, `js/contact.js` 177), GitHub yanıtları (`writeGithubCache`, `js/projects.js` 229) |

### JavaScript: form (`js/contact.js`)
| Gereksinim | Satır |
|---|---|
| `preventDefault` ile doğrulama | `handleSubmit` 291–292 |
| Hatanın alanın yanında gösterilmesi | `validateField` 110 |
| Başarılı gönderimde geri bildirim | `showFormAlert` çağrısı 310 |

Sitenin kendi sunucusu olmadığı için doğrulanan mesaj `sendMessage` (241) ile FormSubmit servisine gönderilir, servis onu e-posta olarak iletir. Gönderim sırasında buton kapanır, başarıda form temizlenir. Servis yavaşsa bir dakikaya kadar beklenir ve bu yazılır. Servis sonucu bildirmeden bağlantı koparsa mesajın büyük olasılıkla ulaştığı yazılır (`isResultUnknown` 265). Hata olursa nedeni söylenir (`getSendErrorMessage` 271), yazılanlar korunur ve mesajı ziyaretçinin e-posta uygulamasında hazır açan bağlantı çıkar (`createMailLink` 278). Görünmeyen `_honey` alanı otomatik form dolduran robotları yakalar.

### Güvenli kodlama
- Kullanıcı girdisi ve API verisi `textContent` ile yazılır; projede `innerHTML` kullanılmaz (`js/main.js` 46). Örneğin iletişim formunda ada yazılan `<b>` etiketi çalışmaz, düz metin olarak görünür.
- Dış bağlantılar `isSafeUrl` (`js/main.js` 66) ile denetlenir; yalnızca `http/https` adresleri eklenir.
- Ziyaretçinin yapıştırdığı C kodu çalıştırılmaz ve hiçbir yere gönderilmez; hesap makinesi `eval` kullanmaz, işlemi kendisi çözümler (`calculate`, `js/assistant-tools.js` 170).
- Sitenin kullandığı API'ler anahtar gerektirmez; depoda gizli bilgi yoktur.

### Kod yönetimi
- Kod, herkese açık GitHub deposundadır; `css/`, `js/`, `img/`, `data/` ve `fonts/` klasörlerine ayrılmıştır.
- Commit mesajları yapılan işin türüyle başlar: `feat` (yeni özellik), `fix` (düzeltme), `style` (görünüm), `refactor` (kod düzeni), `docs` (belge), `chore` (bakım ve otomatik güncelleme).
- Her JavaScript dosyası tek bir işten sorumludur ve başında ne yaptığını anlatan bir açıklama bulunur. Değişken ve fonksiyon adları yaptıkları işi söyler (`loadPortfolioData`, `renderStatus`, `getVisibleProjects`).

## Kullanılan API

**GitHub REST API** (herkese açık, anahtarsız, saatte 60 istek):

- `/users/Muhammetak-ceng/repos`: herkese açık depolar. Fork, şablon ve arşiv depoları `isOwnRepo` (`js/projects.js` 276) ile gizlenir.
- `/repos/Muhammetak-ceng/web-portfolyo/languages`: kodun dil dağılımı.

GitHub yanıtları `fetchGithub` (`js/projects.js` 239) ile bir saat tarayıcıda saklanır. Bağlantı yoksa veya istek sınırı dolmuşsa son kayıt gösterilir; kayıt yoksa açıklama ve "Tekrar dene" butonu çıkar.

Asistan denemesi üç anahtarsız servis daha kullanır (`js/assistant-tools.js`). İstekler yalnızca ziyaretçi sorunca gider; bağlantı hatasında açıklama ve "Tekrar dene" butonu çıkar.

| Servis | Ne alınır? | Ne gönderilir? | Konum |
|---|---|---|---|
| Open-Meteo | Şehrin bugünkü ve yarınki hava tahmini | Şehir adı | `answerWeather` 44 |
| Frankfurter | Avrupa Merkez Bankası döviz kuru | Para birimi | `answerCurrency` 91 |
| Vikipedi | Maddenin ilk iki cümlesi ve bağlantısı | Arama ifadesi | `answerFromWikipedia` 116 |

**FormSubmit** iletişim formundaki mesajı e-postaya iletir (`js/contact.js` 241). Hesap ya da anahtar gerektirmez, bu yüzden depoda gizli bilgi bulunmaz. Yalnızca ziyaretçinin yazdığı ad, e-posta, konu ve mesaj gider; kullanıldığı formda yazar.

## Projelerin otomatik güncellenmesi

KodMentor ve Yerel LLM Asistanı'nın depoları gizlidir; ziyaretçinin tarayıcısı bunları okuyamaz. Bu yüzden:

1. GitHub Actions günde bir kez `scripts/update-projects.mjs` betiğini çalıştırır.
2. Betik projelerin depolarından sürüm numarasını, son değişiklik tarihini, commit sayısını ve varsa `CHANGELOG.md` içindeki yeni özelliklerin başlıklarını okur. Kaynak kod ve commit mesajları siteye alınmaz.
3. Bilgiler `data/data.json` ile `data/data.js` dosyalarına `latest` alanı olarak yazılır. Değişiklik varsa kaydedilir ve site yeniden yayınlanır. Kartlarda "Son güncelleme", detay sayfasında "Güncel durum" bölümü bu veriden oluşur.

Kullanılan salt okunur anahtar yalnızca GitHub Secrets'ta durur; kodda ve sitede yer almaz. Site bu adım olmadan da çalışır. Canlı sitedeki `latest` bilgileri zip'teki kopyadan daha yeni olabilir.

## Yayına alma ve yerelde çalıştırma

Site statik dosyalardan oluşur ve **GitHub Pages** ile yayınlanır. Yayına alma adımları:

1. Herkese açık `web-portfolyo` deposu açıldı ve proje `main` dalına gönderildi (`git push`).
2. `Settings → Pages` bölümünde kaynak olarak **Deploy from a branch**, dal olarak `main`, klasör olarak `/ (root)` seçildi.
3. Bundan sonra `main` dalına her gönderimde GitHub siteyi kendiliğinden yeniden yayınlar.

| Yapılandırma | Değer |
|---|---|
| Barındırma | GitHub Pages; dosyalar CDN üzerinden dağıtılır |
| Alan adı | `muhammetak-ceng.github.io`: GitHub'ın hesaba verdiği ücretsiz alt alan adı. Site, depo adından gelen `/web-portfolyo/` yolunda durur |
| Göreli yollar | Dosyalar `css/style.css` gibi göreli adreslerle çağrılır; site alt yolda, yerel sunucuda ve zip'ten aynı şekilde açılır |
| HTTPS | Zorunlu (`Enforce HTTPS`): `http://` istekleri `301` ile `https://` adresine yönlenir |
| Önbellek | Sunucu dosyaları 10 dakika önbellekletir (`max-age=600`). `data.json` `no-cache` ile istendiği için her açılışta güncelliği sorulur. CSS ve JavaScript dosyaları sürüm numarasıyla çağrılır (`js/main.js?v=4`); bu dosyalar değişince numara artırılır ve tarayıcı eski kopyayı kullanmaz. Yine de uyumsuz bir dosya kalırsa `showDataError` (`js/main.js` 148) dosyaları tazeleyip sayfayı yeniler (`loadPortfolioData`, `js/main.js` 106) |
| Hata sayfası | Olmayan adreslerde `404` durum koduyla `404.html` gösterilir |
| Paylaşım önizlemesi | Bağlantı bir sohbette ya da sosyal medyada paylaşılınca başlık, açıklama ve ada görseli çıkar (Open Graph etiketleri, `img/onizleme.jpg`) |

Ayrı bir alan adı satın alınmadı. Alınırsa DNS'te GitHub Pages'e yönlendirilip `Settings → Pages → Custom domain` alanına yazılması yeterlidir; göreli yollar sayesinde kod değişmez, yalnızca `404.html` içindeki `<base>` adresi güncellenir.

Yerelde VS Code **Live Server** ile ya da `python -m http.server 5500` komutuyla açılabilir. `index.html` çift tıklanarak açıldığında tarayıcı yerel `fetch` isteğine izin vermez; bu durumda `loadPortfolioData` aynı verinin kopyası olan `data/data.js` dosyasını kullanır. GitHub bölümü internet bağlantısı gerektirir.

## Ekran görüntüleri

| Sayfa | Masaüstü (1280×800) | Mobil (390×844) |
|---|---|---|
| Ana sayfa | ![Ana sayfa masaüstü](img/screenshots/index-masaustu.png) | ![Ana sayfa mobil](img/screenshots/index-mobil.png) |
| Projeler | ![Projeler masaüstü](img/screenshots/projects-masaustu.png) | ![Projeler mobil](img/screenshots/projects-mobil.png) |
| Proje detayı | ![Proje detayı masaüstü](img/screenshots/project-masaustu.png) | ![Proje detayı mobil](img/screenshots/project-mobil.png) |
| Asistan denemesi | ![Asistan denemesi masaüstü](img/screenshots/asistan-masaustu.webp) | ![Asistan denemesi mobil](img/screenshots/asistan-mobil.webp) |
| Model haritası | ![Model haritası masaüstü](img/screenshots/harita-masaustu.webp) | ![Model haritası mobil](img/screenshots/harita-mobil.webp) |
| KodMentor denemesi | ![KodMentor denemesi masaüstü](img/screenshots/kodmentor-masaustu.webp) | ![KodMentor denemesi mobil](img/screenshots/kodmentor-mobil.webp) |
| Hakkımda | ![Hakkımda masaüstü](img/screenshots/about-masaustu.png) | ![Hakkımda mobil](img/screenshots/about-mobil.png) |
| İletişim | ![İletişim masaüstü](img/screenshots/contact-masaustu.png) | ![İletişim mobil](img/screenshots/contact-mobil.png) |

## Yapay zekâ / kaynak kullanım beyanı

- **Claude Code (Anthropic):** sitenin ilk sürümü ile yeniden tasarımlarının HTML, CSS ve JavaScript kodu, proje adası, proje denemeleri, dil modeli, terminal, proje / dil matrisi, proje detay sayfası, projelerin otomatik güncellenmesi, proje çizimleri, metin taslakları, hata sayfası, testler ve bu README. Tasarımda `frontend-design`, `frontend-ui-engineering` ve `modern-web-guidance` rehberlerinden yararlanıldı.
- **Google Antigravity:** ilk sürümün kod incelemesi, erişilebilirlik ve duyarlı düzen düzeltmeleri; sonraki bir sürümde hata taraması.
- **Örnek görsel:** Asistan denemesindeki balon görselini kendi asistanım Z-Image Turbo modeliyle üretti (`img/projects/yerel-llm/balonlar.webp`).
- **Yazı tipleri:** Google Fonts'taki `Commissioner` ve `Anybody` (SIL Open Font License; lisans metinleri `fonts/` klasöründe).

**Benim yaptıklarım ve kararlarım:**

- Konuyu ve sitenin terminal komutlarıyla (`cd`, `ls`, `cat`) gezilmesi fikrini ben belirledim.
- Hazır bir portfolyoya benzemesini istemedim; tasarımı bu nedenle birkaç kez baştan yaptırdım. Bir denemede girişi kalabalık, yazıları ve renkleri baskın buldum; sadeleştirttim ve gerçek ekran görüntüleri koydurdum. Sonra belli kalıplara benzemeyen, etkileşimli ama göz yormayan bir site istedim; proje adası bunun üzerine tasarlandı. Büyütülen görüntünün boşluğa tıklayınca kapanmasını da ben istedim.
- İki büyük projenin sayfasını uzun yazıyla değil, ziyaretçinin kendisinin deneyebileceği biçimde istedim. Kullanılan modelleri eklettim, işe yaramayan bellek hesabını ve bilgisayarımın donanım bilgisini kaldırttım.
- İletişim formundaki mesajın e-posta uygulaması açılmadan, doğrudan bana ulaşmasını istedim.
- Projeler sayfasının GitHub hesabıma bağlanmasını istedim: herkese açık depolarım ve kullanılan diller GitHub API'den canlı gelir. Commit listesi gibi gereksiz bulduğum kısımları çıkarttım.
- Tanıtılan projeleri, eğitim bilgilerimi ve Hakkımda sayfasının içeriğini ben sağladım.
- Ara sürümleri deneyip beğenmediğim yerleri (ilk terminal komutları, Hakkımda metni, logo) değiştirttim; telefonda fark ettiğim terminal kaydırma sorununu düzelttirdim.
- Siteyi GitHub Pages üzerinden kendi hesabımda yayınladım.

Tanıtılan projeler kendi çalışmalarım veya parçası olduğum takım projeleridir. Hazır şablon kullanılmamış, başka bir projenin kodu kopyalanmamıştır.
