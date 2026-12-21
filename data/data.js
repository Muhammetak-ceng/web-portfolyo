/*
 * data.js — data/data.json dosyasının birebir kopyası.
 * Site sunucusuz (index.html çift tıklanarak) açıldığında fetch çalışmadığı için yedek olarak kullanılır.
 * data.json değiştirildiğinde bu dosya da aynı şekilde güncellenmelidir.
 */
window.PORTFOLIO_DATA = {
  "skills": [
    {
      "name": "C",
      "note": "Veri yapıları ve algoritmalar",
      "projects": [
        "tarif-maliyet",
        "kodmentor"
      ]
    },
    {
      "name": "Java",
      "note": "Maven, JUnit, katmanlı mimari",
      "projects": [
        "sifre-yoneticisi",
        "tarif-maliyet"
      ]
    },
    {
      "name": "Python",
      "note": "Ajanlar, RAG, otomasyon",
      "projects": [
        "yerel-llm"
      ]
    },
    {
      "name": "TypeScript",
      "note": "VS Code eklenti geliştirme",
      "projects": [
        "kodmentor"
      ]
    },
    {
      "name": "HTML, CSS, JavaScript",
      "note": "Duyarlı arayüz ve etkileşim",
      "projects": [
        "web-portfolyo",
        "amigurumi-sergisi"
      ]
    },
    {
      "name": "SQL",
      "note": "SQLite ve MySQL",
      "projects": [
        "sifre-yoneticisi"
      ]
    }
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
      "featured": true,
      "problem": "C öğrenirken hazır çözümü kopyalamak kolay, hatanın nedenini anlamak zordur. Yapay zekâ araçları da çoğu zaman doğrudan düzeltilmiş kodu verir.",
      "solution": "KodMentor en önemli sorunu “Sorun, Nedeni, Kontrol adımı” biçiminde açıklar ve tam çözüm kodu vermez. Kodu çalıştırmaz, derlemez, değiştirmez. Öğrenci yazarak ya da konuşarak soru sorabilir.",
      "highlights": [
        "Yazılı ve sesli soru; algılanan metin öğrenci onaylamadan işlenmez",
        "Yanıtı Türkçe seslendirme ve C terimleri için 270 girdilik telaffuz sözlüğü",
        "Kaydedince veya yazmaya ara verince yardım öneren, isteğe bağlı proaktif mod",
        "API anahtarı yalnızca VS Code'un gizli bilgi deposunda tutulur"
      ],
      "facts": [
        {
          "label": "Kapsam",
          "value": "TÜBİTAK 2209-A araştırma projesi"
        },
        {
          "label": "Sürüm",
          "value": "0.1.0, araştırma prototipi"
        }
      ]
    },
    {
      "id": "yerel-llm",
      "title": "Yerel LLM Asistanı",
      "description": "Kendi bilgisayarımda çalışan kişisel yapay zekâ asistanı: sohbet, PDF üzerinde soru-cevap ve onayla çalışan kodlama ajanı.",
      "category": "Yapay Zekâ",
      "tags": [
        "Python",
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
      "featured": true,
      "problem": "Bulut tabanlı asistanlara ders notu, e-posta veya proje dosyası yüklemek, kişisel veriyi başka bir sunucuya göndermek demektir.",
      "solution": "Modeller Ollama ve llama.cpp ile dizüstü bilgisayarda çalışır. Ajan yalnızca seçilen klasörde dosya okuyup yazar, testlerini çalıştırır ve her değişiklikten önce onay ister. Ajan çerçevesi kullanmadan düz Python ile yazıldı.",
      "highlights": [
        "Uzun PDF'lerde anlam ve anahtar kelime aramasını birleştiren RAG",
        "Test başarısız olursa çıktıyı modele geri veren düzeltme döngüsü",
        "Kendi hazırladığım 15 görevlik temel sette 14, zor sette 10 başarılı sonuç",
        "Bir rol için QLoRA eğitimi denendi; temel modeli geçemediği için geri alındı"
      ],
      "facts": [
        {
          "label": "Donanım",
          "value": "RTX 4070 (8 GB), 32 GB RAM"
        },
        {
          "label": "Arayüz",
          "value": "Tarayıcı ve komut satırı"
        }
      ]
    },
    {
      "id": "web-portfolyo",
      "title": "Kişisel Portfolyo",
      "description": "Şu an gezdiğiniz site. Framework kullanmadan yazıldı; ana sayfasında komutla gezilebilen bir terminal var.",
      "category": "Web",
      "tags": [
        "HTML",
        "CSS",
        "JavaScript",
        "GitHub API"
      ],
      "image": "img/projects/web-portfolyo.svg",
      "imageAlt": "Terminal penceresi ve proje listesi bulunan portfolyo sayfasının çizimi",
      "demoUrl": "https://muhammetak-ceng.github.io/web-portfolyo/",
      "repoUrl": "https://github.com/Muhammetak-ceng/web-portfolyo",
      "year": 2026,
      "start": "2026-12",
      "period": "Aralık 2026",
      "featured": true,
      "problem": "Projelerim farklı depolara dağılmıştı ve çoğu herkese açık değil. Ne yaptığımı tek yerden gösterebileceğim bir sayfaya ihtiyacım vardı.",
      "solution": "Bütün projeler tek bir JSON dosyasında duruyor. Kartlar, detay sayfaları, zaman çizelgesi ve terminal aynı veriden JavaScript ile oluşturuluyor; yeni proje eklemek için HTML yazmak gerekmiyor.",
      "highlights": [
        "Geçmiş ve otomatik tamamlama destekli terminal",
        "Türkçe harflere duyarlı arama, kategori filtresi ve favoriler",
        "Açık ve koyu tema, klavye ile tam kullanım",
        "GitHub API'den canlı commit ve dil bilgisi"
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
      ]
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
      "featured": false,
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
      ]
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
      "featured": false,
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
        }
      ]
    },
    {
      "id": "amigurumi-sergisi",
      "title": "Amigurumi Sergisi",
      "description": "El örgüsü oyuncakları fotoğraflarıyla sergileyen, yayında olan tek sayfalık site.",
      "category": "Web",
      "tags": [
        "HTML",
        "JavaScript",
        "Tailwind CSS",
        "Netlify"
      ],
      "image": "img/projects/amigurumi-sergisi.svg",
      "imageAlt": "Yün yumağı ve örgü oyuncak fotoğraflarından oluşan galeri çizimi",
      "demoUrl": "https://kardelenamigurumi.netlify.app/",
      "repoUrl": "",
      "year": 2026,
      "start": "2026-02",
      "period": "Şubat 2026",
      "featured": false,
      "problem": "El yapımı ürünlerin sosyal medya dışında, tek bağlantıyla paylaşılabilecek bir vitrini yoktu.",
      "solution": "Ürün fotoğraflarını öne çıkaran tek sayfalık bir galeri hazırlandı ve Netlify üzerinden yayına alındı.",
      "highlights": [
        "Yirmiden fazla ürün fotoğrafından oluşan galeri",
        "Tıklama ve klavye ile kullanılabilen görsel gezinme",
        "Arama motorları için site haritası"
      ],
      "facts": [
        {
          "label": "Durum",
          "value": "Yayında"
        },
        {
          "label": "Barındırma",
          "value": "Netlify"
        }
      ]
    }
  ]
};
