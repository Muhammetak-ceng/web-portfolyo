/*
 * data.js — data/data.json dosyasının birebir kopyası.
 * Site sunucusuz (index.html çift tıklanarak) açıldığında fetch çalışmadığı için yedek olarak kullanılır.
 * data.json değiştirildiğinde bu dosya da aynı şekilde güncellenmelidir.
 */
window.PORTFOLIO_DATA = {
  "languages": [
    "C",
    "Java",
    "Kotlin",
    "Python",
    "TypeScript",
    "JavaScript",
    "HTML/CSS",
    "SQL"
  ],
  "projects": [
    {
      "id": "kodmentor",
      "title": "KodMentor",
      "description": "C öğrenen öğrenciler için Türkçe ve sesli bir VS Code eklentisi. Kodu düzeltmez; hatanın ne olduğunu ve nasıl kontrol edileceğini anlatır.",
      "category": "Yapay Zekâ",
      "tags": [
        "TypeScript",
        "VS Code",
        "Gemini",
        "C"
      ],
      "image": "img/projects/kodmentor.svg",
      "imageAlt": "Bir C döngüsünün hatalı satırını işaretleyen ve yanında sorunu açıklayan KodMentor çizimi",
      "demoUrl": "",
      "repoUrl": "",
      "year": 2026,
      "start": "2026-10",
      "period": "Ekim 2026 – devam ediyor",
      "problem": "C öğrenirken hazır çözümü kopyalamak kolay, hatanın nedenini anlamak zordur. Yapay zekâ araçları da çoğu zaman doğrudan düzeltilmiş kodu verir.",
      "solution": "KodMentor en önemli sorunu “Sorun, Nedeni, Kontrol adımı” biçiminde açıklar ve tam çözüm kodu vermez. Kodu çalıştırmaz, derlemez, değiştirmez. Öğrenci yazarak ya da konuşarak soru sorabilir.",
      "highlights": [
        "Yazılı ve sesli soru; algılanan metin öğrenci onaylamadan işlenmez",
        "Yanıtı Türkçe seslendirme ve C terimleri için 270 girdilik telaffuz sözlüğü",
        "Kaydedince veya yazmaya ara verince yardım öneren, isteğe bağlı proaktif mod",
        "Öğrenci kendi API anahtarını girer; anahtar yalnızca VS Code'un gizli deposunda (SecretStorage) tutulur"
      ],
      "facts": [
        {
          "label": "Destek",
          "value": "TÜBİTAK 2209-A, 2026"
        },
        {
          "label": "Durum",
          "value": "Araştırma prototipi"
        }
      ],
      "languages": {
        "TypeScript": 2,
        "C": 1
      },
      "latest": {
        "version": "0.1.1",
        "date": "2026-12-22",
        "commits": 51,
        "added": [
          "Klavye kısayolları",
          "Deney kaydı"
        ]
      },
      "demo": {
        "order": 2,
        "title": "Bu döngü neden bitmiyor?",
        "text": "KodMentor, C öğrenenler için Türkçe konuşan bir VS Code eklentisi. Hatayı düzeltmez; sorunu, nedenini ve nasıl kontrol edileceğini söyler. Programı çalıştır, aynı biçimde cevap versin."
      }
    },
    {
      "id": "yerel-llm",
      "title": "Yerel LLM Asistanı",
      "description": "Kendi bilgisayarımda çalışan kişisel yapay zekâ asistanı: ders belgeleri üzerinde soru-cevap, kaynaklı araştırma, onayla çalışan kodlama ajanı ve telefondan sesli kullanım.",
      "category": "Yapay Zekâ",
      "tags": [
        "Python",
        "Kotlin",
        "Ollama",
        "llama.cpp",
        "RAG"
      ],
      "image": "img/projects/yerel-llm.svg",
      "imageAlt": "Dizüstü bilgisayarın içinde dönen planla, kodla, test et döngüsünün çizimi",
      "demoUrl": "",
      "repoUrl": "",
      "year": 2026,
      "start": "2026-11",
      "period": "Kasım 2026 – devam ediyor",
      "problem": "Bulut tabanlı asistanlara ders notu, e-posta veya proje dosyası yüklemek, kişisel veriyi başka bir sunucuya göndermek demektir.",
      "solution": "Modeller Ollama ve llama.cpp ile dizüstü bilgisayarda çalışır; belgeler ve notlar yerel modelle işlenir. Tarayıcıdaki arayüzde sohbet, araştırma ve kod bölümleri bulunur. Kodlama ajanı yalnızca seçilen klasörde çalışır ve riskli adımlardan önce onay ister. Telefondaki Android uygulaması Mira, adıyla çağrılınca soruyu şifreli bağlantıyla bilgisayara iletir ve cevabı sesli okur. Bilgisayar kapalıysa telefondaki küçük model devreye girer.",
      "highlights": [
        "Uzun PDF'lerde anlam ve anahtar kelime aramasını birleştiren RAG, taranmış sayfalarda OCR",
        "Asistanın araç seçimi ve ajan döngüsü düz Python ile yazıldı; Kod bölümü açık kaynaklı Pi ajanını kullanır",
        "35 milyar parametreli model, 8 GB ekran kartlı dizüstünde saniyede yaklaşık 40 token hızla yazar",
        "Yavaşlığın nedenini bulup giderdim: aynı deneme sorusunda ilk ses 17-28 saniye yerine 4,4 saniyede geldi",
        "Kendi hazırladığım 15 görevlik zor kod setinde başarı, model ve ajan değişiklikleriyle 10'dan 14'e çıktı",
        "Her değişiklikten sonra çalışan 250'den fazla otomatik test"
      ],
      "facts": [
        {
          "label": "Donanım",
          "value": "RTX 4070 (8 GB), 32 GB RAM"
        },
        {
          "label": "Günlük model",
          "value": "Qwen3.6 35B"
        },
        {
          "label": "Arayüz",
          "value": "Tarayıcı, Android uygulaması, Telegram ve komut satırı"
        }
      ],
      "languages": {
        "Python": 2,
        "Kotlin": 1,
        "TypeScript": 1,
        "HTML/CSS": 1
      },
      "capabilities": [
        {
          "title": "Araştırır",
          "text": "İnternette ve çevrimdışı Türkçe Vikipedi'de arar, cevabı kaynak numarasıyla verir, uzun rapor yazar."
        },
        {
          "title": "Ders çalıştırır",
          "text": "Ders belgelerinden soru cevaplar, bilgi kartı hazırlar, aralıklı tekrar ve sesli sözlü yaptırır."
        },
        {
          "title": "Belge hazırlar",
          "text": "Tek cümlelik istekten sunum, PDF, Word, formüllü Excel ve grafik üretir."
        },
        {
          "title": "Görsel ve ses üretir",
          "text": "Görsel oluşturur ve düzenler, metni seslendirir, ders kaydını nota çevirir."
        },
        {
          "title": "Günü düzenler",
          "text": "Yapılacaklar, takvim, hava, kur ve deprem bilgisi; her gün Telegram'a kısa özet."
        },
        {
          "title": "Kod yazar",
          "text": "Seçilen klasörde önce plan yapar, sonra yazar ve test eder; riskli adımda onay bekler."
        },
        {
          "title": "Telefondan çalışır",
          "text": "Android uygulaması Mira adıyla uyanır ve sesli cevap verir; Telegram'dan da komut alır."
        },
        {
          "title": "Gizliliği gözetir",
          "text": "Ana model bilgisayarda çalışır. İnternet araması, Telegram ve isteğe bağlı bulut servisleri dışarı bağlanır."
        }
      ],
      "gallery": [
        {
          "src": "img/projects/yerel-llm/arastirma.webp",
          "alt": "Asistanın James Webb teleskobu sorusuna verdiği üç maddelik cevap ve altındaki dört kaynak",
          "caption": "Kaynaklı cevap: soru internette doğrulanır, her bilginin yanında kaynak numarası durur.",
          "width": 1264,
          "height": 800
        },
        {
          "src": "img/projects/yerel-llm/canli.webp",
          "alt": "Canlı sesli asistanın telefondaki ekranı: mikrofon, kamera ve ekran paylaşma düğmeleri",
          "caption": "Canlı kipi: telefondan sesle konuşma.",
          "width": 384,
          "height": 820
        },
        {
          "src": "img/projects/yerel-llm/sunum.webp",
          "alt": "Asistanın hazırladığı Güneş Sistemi sunumundan dört slayt",
          "caption": "Tek cümlelik istekle hazırlanan sunum.",
          "width": 1204,
          "height": 692
        },
        {
          "src": "img/projects/yerel-llm/kod.webp",
          "alt": "Kod bölümü: proje klasörü, model ve onay kipi seçimi",
          "caption": "Kod bölümü: silme, indirme ve proje dışı işler onay ister.",
          "width": 1264,
          "height": 800
        }
      ],
      "latest": {
        "version": "Mira 0.39.3",
        "date": "2026-12-24",
        "commits": 130
      },
      "demo": {
        "order": 1,
        "title": "35 milyar parametre bir dizüstüne sığar mı?",
        "text": "Asistanım internetteki bir sunucuda değil, 8 GB ekran kartlı kendi bilgisayarımda çalışıyor. Bunu mümkün kılan şey sayıları daha az bitle saklamak. Kendin dene."
      }
    },
    {
      "id": "web-portfolyo",
      "title": "Kişisel Portfolyo",
      "description": "Şu an gezdiğiniz site. Framework kullanmadan yazıldı; projeleri yalnızca anlatmaz, her birinin küçük bir denemesini sayfada çalıştırır.",
      "category": "Web",
      "tags": [
        "HTML",
        "CSS",
        "JavaScript",
        "GitHub API"
      ],
      "image": "img/projects/web-portfolyo.svg",
      "imageAlt": "Renkli bölümlerden oluşan portfolyo sayfasının çizimi",
      "demoUrl": "https://muhammetak-ceng.github.io/web-portfolyo/",
      "repoUrl": "https://github.com/Muhammetak-ceng/web-portfolyo",
      "year": 2026,
      "start": "2026-12",
      "period": "Aralık 2026",
      "problem": "Projelerim farklı depolara dağılmıştı ve çoğu herkese açık değil. Ne yaptığımı tek yerden gösterebileceğim bir sayfaya ihtiyacım vardı.",
      "solution": "Bütün projeler tek bir JSON dosyasında duruyor. Kartlar, detay sayfaları, denemeler, dil matrisi, zaman çizelgesi ve terminal aynı veriden JavaScript ile oluşturuluyor; yeni proje eklemek için HTML yazmak gerekmiyor.",
      "highlights": [
        "Tarayıcıda çalışan ve cümleyi kelime kelime tamamlayan küçük dil modeli",
        "Beş projenin her biri için sayfada çalışan bir deneme",
        "Sayfanın etiketlerini, Grid ve Flexbox kutularını gösteren röntgen modu",
        "Klasörler arasında gezilen, geçmiş ve Tab tamamlama destekli terminal",
        "Türkçe harflere duyarlı arama, kategori filtresi ve favoriler",
        "Açık ve koyu tema, klavye ile tam kullanım, GitHub API'den canlı bilgi"
      ],
      "facts": [
        {
          "label": "Kapsam",
          "value": "CEN303 final projesi"
        },
        {
          "label": "Kütüphane",
          "value": "Yok"
        }
      ],
      "languages": {
        "JavaScript": 2,
        "HTML/CSS": 2
      },
      "demo": {
        "order": 5,
        "title": "Bu sitenin içini gör",
        "text": "Hazır kütüphane ya da şablon yok; yalnızca HTML, CSS ve JavaScript. Röntgeni aç, hangi kutunun hangi etiketle ve düzenle kurulduğunu sayfanın üstünde gör."
      }
    },
    {
      "id": "sifre-yoneticisi",
      "title": "Şifre Yöneticisi",
      "description": "Parolaları AES-256 ile şifreleyip saklayan konsol uygulaması. Veriyi SQLite, MySQL veya ikili dosyada tutabilir.",
      "category": "Ders Projesi",
      "tags": [
        "Java",
        "Maven",
        "SQLite",
        "MySQL"
      ],
      "image": "img/projects/sifre-yoneticisi.svg",
      "imageAlt": "Gizlenmiş parola satırları ve bağlı üç farklı veri deposunun çizimi",
      "demoUrl": "",
      "repoUrl": "",
      "year": 2026,
      "start": "2026-03",
      "period": "Mart 2026",
      "problem": "Uygulamanın, saklama yöntemi değiştiğinde iş kurallarına dokunmadan üç farklı depoyla çalışabilmesi gerekiyordu.",
      "solution": "Depolama tek bir arayüzün arkasına alındı. Hangi deponun kullanılacağı yapılandırma dosyasından seçiliyor; giriş, kasa ve şifreleme kodu bu seçimden etkilenmiyor.",
      "highlights": [
        "AES-256 ile veri şifreleme",
        "Özelleştirilebilir güçlü parola üretici",
        "Ok tuşları ve sekme tamamlamayla gezilen konsol arayüzü",
        "JUnit testleri ve kod kapsamı raporu"
      ],
      "facts": [
        {
          "label": "Kapsam",
          "value": "CEN206 dersi"
        },
        {
          "label": "Çalışma",
          "value": "Takım projesi"
        }
      ],
      "languages": {
        "Java": 2,
        "SQL": 1
      },
      "demo": {
        "order": 4,
        "title": "Bir harf değişir, hepsi değişir",
        "text": "Parolaları AES-256 ile saklayan bir Java uygulaması. Buradaki yazının tek harfini değiştir: Her şifrelemede yeni rastgele değerler kullanıldığı için sonucun tamamı değişir."
      }
    },
    {
      "id": "tarif-maliyet",
      "title": "Tarif Maliyet Hesaplayıcı",
      "description": "Tarif ve malzeme maliyetini hesaplayan konsol uygulaması. Bütün veri yapıları hazır koleksiyonlar kullanılmadan yazıldı.",
      "category": "Ders Projesi",
      "tags": [
        "Java",
        "C",
        "Veri Yapıları",
        "JUnit"
      ],
      "image": "img/projects/tarif-maliyet.svg",
      "imageAlt": "Tarif fiyatlarını tutan üç seviyeli bir B+ ağacının çizimi",
      "demoUrl": "",
      "repoUrl": "",
      "year": 2025,
      "start": "2025-12",
      "period": "Aralık 2025 – Ocak 2026",
      "problem": "Java'nın hazır ArrayList veya HashMap sınıflarını kullanmak yasaktı; gereken her yapının sıfırdan yazılması ve gerçek bir işe yaraması gerekiyordu.",
      "solution": "B+ ağacı, graf, min-heap, hash tablosu, yığın, kuyruk ve seyrek matris ayrı sınıflar olarak yazıldı ve her biri kendi testleriyle denendi. Uygulamanın bir de C sürümü var.",
      "highlights": [
        "Tarifleri en düşük maliyete göre sıralayan min-heap",
        "Malzemelerin besin tablosu için seyrek matris",
        "Tarif geçmişinde gezinmek için çift yönlü bağlı liste",
        "Her veri yapısı için ayrı JUnit testi"
      ],
      "facts": [
        {
          "label": "Kapsam",
          "value": "CEN207 dersi"
        },
        {
          "label": "Çalışma",
          "value": "Takım projesi"
        },
        {
          "label": "Yazılan yapılar",
          "value": "9 veri yapısı, KMP arama, Huffman sıkıştırma"
        }
      ],
      "languages": {
        "Java": 2,
        "C": 2
      },
      "demo": {
        "order": 3,
        "title": "Dolan düğüm ikiye bölünür",
        "text": "Bu ders projesinde hazır koleksiyonlar yasaktı; B+ ağacı dahil bütün veri yapılarını ekipçe kendimiz yazdık. Bir fiyat ekle, ağacın kendini nasıl dengelediğini izle."
      }
    }
  ],
  "sentences": [
    "yapay zekâ ile öğrenciler için araçlar geliştiriyorum.",
    "yapay zekâ ile kendi asistanımı geliştiriyorum.",
    "yapay zekâ üzerine çalışıyorum ve öğrendiklerimi projeye çeviriyorum.",
    "yapay zekâ modellerini kendi bilgisayarımda çalıştırıyorum.",
    "yapay zekâ modellerini kendi görevlerimle ölçüyorum.",
    "bilgisayar mühendisliği okuyorum ve üçüncü sınıftayım.",
    "bilgisayar mühendisliği okuyorum ve yapay zekâ üzerine çalışıyorum.",
    "kendi bilgisayarımda çalışan bir asistan geliştiriyorum.",
    "kendi bilgisayarımda büyük modeller çalıştırıyorum.",
    "kendi asistanımı telefondan da kullanıyorum.",
    "kendi görevlerimle modelleri ölçüyorum.",
    "C öğrenen öğrenciler için bir eklenti geliştiriyorum.",
    "C öğrenen öğrenciler hatanın nedenini anlasın istiyorum.",
    "C ile veri yapıları yazdık.",
    "C ve Java ile bir ağaç yazdık.",
    "Java ile parolaları şifreleyen bir uygulama yazdık.",
    "Java ile veri yapıları yazdık ve hazır sınıf kullanmadık.",
    "KodMentor hatanın nedenini anlatıyor ama hazır çözümü vermiyor.",
    "KodMentor koda bakıyor ama hazır çözümü vermiyor.",
    "KodMentor Türkçe konuşuyor ve sesli soru alıyor.",
    "KodMentor TÜBİTAK desteği aldı.",
    "Mira adını söyleyince dinliyor ve sesli cevap veriyor.",
    "Mira telefonda çalışıyor ve sesli cevap veriyor.",
    "asistanım belgelerimi okuyor ve sorularımı yanıtlıyor.",
    "asistanım kaynak göstererek araştırma yapıyor.",
    "asistanım riskli adımlardan önce onayımı istiyor.",
    "bir konuyu en iyi onunla bir şey yaparken öğreniyorum.",
    "bir uygulama yazarken yeni bir konu öğreniyorum.",
    "bir yarışmaya katılmak istiyorum.",
    "bir web ürünü yayınlamak istiyorum.",
    "merak ettiğim konuları çalışan bir projeye çeviriyorum.",
    "derste gördüğüm konuları çalışan bir projeye çeviriyorum.",
    "siber güvenlik eğitimi aldım ve ağ güvenliğinin temellerini öğrendim.",
    "siber savunma topluluğunun yönetim ekibindeyim.",
    "bu site kütüphane kullanmadan yazıldı.",
    "bu site kendi röntgenini çekebiliyor.",
    "bu cümleyi küçük bir dil modeli yazıyor.",
    "bu cümleyi sen de tamamlayabilirsin.",
    "bu modeli senin tarayıcın çalıştırıyor.",
    "küçük bir dil modeli sıradaki kelimeyi tahmin ediyor.",
    "küçük modeller telefonda çalışıyor.",
    "büyük modeller de sıradaki kelimeyi tahmin ediyor.",
    "büyük modeller kendi bilgisayarımda çalışıyor.",
    "staj için bana yazabilirsin.",
    "proje için bana yazabilirsin.",
    "öğrenciler için bir eklenti geliştiriyorum ve adını KodMentor koydum.",
    "telefonum için bir uygulama geliştiriyorum ve adını Mira koydum.",
    "öğrenciler hazır çözümü kopyalamasın istiyorum."
  ]
};
