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
      "image": "img/projects/kodmentor/vscode.webp",
      "imageAlt": "VS Code içinde solda bir C dosyası, sağda KodMentor eklentisinin başlangıç ekranı",
      "demoUrl": "",
      "repoUrl": "",
      "year": 2026,
      "start": "2026-10",
      "period": "Ekim 2026 – devam ediyor",
      "problem": "Yapay zekâya kod verince çoğu zaman düzeltilmiş hâli gelir. Öğrenci kopyalayıp geçer, hatanın nedenini öğrenmez.",
      "solution": "KodMentor, VS Code içinde kodun yanında durur. Sorunu ve nasıl kontrol edileceğini söyler; kodu çalıştırmaz, değiştirmez, düzeltmeyi öğrenciye bırakır.",
      "highlights": [
        "Tek kişiyle yapılan ilk denemede 20 sesli komutun 20'si doğru anlaşıldı",
        "KodMentor'un sunucusu yok: Öğrenci kendi ücretsiz Gemini anahtarını kullanır, anahtar VS Code'un gizli deposunda durur",
        "Cevaplar yapay zekâ önerisidir ve yanılabilir"
      ],
      "facts": [
        {
          "label": "Kullanılan modeller",
          "value": "Gemini 3.5 Flash-Lite, Gemini 3.8 Live"
        },
        {
          "label": "Destek",
          "value": "TÜBİTAK 2209-A, 2026"
        },
        {
          "label": "Durum",
          "value": "Araştırma prototipi, deneme aşamasında"
        }
      ],
      "languages": {
        "TypeScript": 2,
        "C": 1
      },
      "modelMap": {
        "text": "Bir işe dokun: hangi modelin çalıştığını ve neyin internete gittiğini gör. Bir modele dokunursan yaptığı işler görünür.",
        "models": [
          {
            "id": "flash",
            "name": "Gemini 3.5 Flash-Lite",
            "role": "Kodu inceler, soruları yanıtlar, sesli soruyu yazıya çevirir. Google'ın sunucusunda çalışır."
          },
          {
            "id": "live",
            "name": "Gemini 3.8 Live",
            "role": "Karşılıklı ve kesintisiz konuşmayı sağlar. Google'ın sunucusunda çalışır."
          },
          {
            "id": "ses",
            "name": "Windows Türkçe sesi",
            "role": "Açıklamayı okur. Bilgisayarda çalışır, internete bir şey göndermez."
          }
        ],
        "jobs": [
          {
            "name": "Kodu inceler",
            "models": [
              "flash"
            ],
            "text": "En önemli sorunu seçer; ne olduğunu, nedenini ve nasıl kontrol edileceğini söyler. İstersen yalnızca seçtiğin satırlara bakar.",
            "outside": "açık C dosyası"
          },
          {
            "name": "Yazılı soruyu yanıtlar",
            "models": [
              "flash"
            ],
            "text": "“Bu döngü neden bitmiyor?” diye sorabilirsin. Son dört konuşmayı hatırlar.",
            "outside": "soru ve açık C dosyası"
          },
          {
            "name": "Sesli soruyu dinler",
            "models": [
              "flash",
              "ses"
            ],
            "text": "Konuşman yazıya çevrilir. Sen metni onaylamadan işlenmez.",
            "outside": "ses kaydı ve açık C dosyası"
          },
          {
            "name": "Karşılıklı konuşur",
            "models": [
              "live"
            ],
            "text": "Canlı asistan, düğmeye basmadan konuşmanı sağlar; sözünü ettiği satırı kodda vurgular. Deneme aşamasında.",
            "outside": "dinlediği sürece mikrofon sesi ve açık C dosyası"
          },
          {
            "name": "Açıklamayı okur",
            "models": [
              "ses"
            ],
            "text": "C terimlerini doğru okumak için 270 girdilik telaffuz sözlüğü kullanır. Hızı 0,75 ile 1,5 kat arasında ayarlanır.",
            "outside": ""
          },
          {
            "name": "Kendiliğinden yardım eder",
            "models": [
              "flash",
              "live"
            ],
            "text": "Kaydedince ya da yazmaya ara verince koda bakar. Başlangıçta kapalıdır, istersen açarsın.",
            "outside": "açık C dosyası"
          }
        ]
      },
      "latest": {
        "version": "0.1.1",
        "date": "2026-12-25",
        "commits": 52,
        "added": [
          "Klavye kısayolları",
          "Deney kaydı"
        ]
      },
      "demos": [
        {
          "type": "mentor",
          "title": "Hatayı sen bul",
          "text": "Beş küçük C programının her birinde bir hata var. Kodu düzelt ve incelet. KodMentor gibi yalnızca sorunu, nedenini ve kontrol adımını söyler; çözümü sana bırakır.",
          "programs": [
            {
              "name": "dongu.c",
              "keep": [
                "while|for",
                "printf"
              ],
              "code": "#include <stdio.h>\n\nint main(void) {\n    int i = 0;\n    while (i < 5) {\n        printf(\"%d\\n\", i);\n    }\n    return 0;\n}"
            },
            {
              "name": "dizi.c",
              "keep": [
                "sayilar\\[i\\]",
                "while|for"
              ],
              "code": "#include <stdio.h>\n\nint main(void) {\n    int sayilar[5] = {1, 2, 3, 4, 5};\n    for (int i = 0; i <= 5; i++) {\n        printf(\"%d\\n\", sayilar[i]);\n    }\n    return 0;\n}"
            },
            {
              "name": "kosul.c",
              "keep": [
                "if",
                "x\\s*==\\s*5|5\\s*==\\s*x"
              ],
              "code": "#include <stdio.h>\n\nint main(void) {\n    int x = 3;\n    // Amaç: yalnızca x beş ise yazdırmak\n    if (x = 5) {\n        printf(\"Bes\\n\");\n    }\n    return 0;\n}"
            },
            {
              "name": "toplam.c",
              "keep": [
                "toplam\\s*(\\+=|=\\s*toplam)",
                "while|for"
              ],
              "code": "#include <stdio.h>\n\nint main(void) {\n    int toplam;\n    for (int i = 1; i <= 3; i++) {\n        toplam += i;\n    }\n    printf(\"%d\\n\", toplam);\n    return 0;\n}"
            },
            {
              "name": "selam.c",
              "keep": [
                "printf",
                "return"
              ],
              "code": "#include <stdio.h>\n\nint main(void) {\n    printf(\"Merhaba\\n\")\n    return 0;\n}"
            }
          ]
        }
      ],
      "gallery": [
        {
          "src": "img/projects/kodmentor/vscode.webp",
          "alt": "VS Code içinde solda bitmeyen döngülü bir C dosyası, sağda KodMentor eklentisinin başlangıç ekranı",
          "caption": "KodMentor, VS Code içinde: solda C dosyası, sağda eklentinin başlangıç ekranı.",
          "width": 1440,
          "height": 900
        }
      ],
      "stop": {
        "name": "KodMentor",
        "commits": 51,
        "x": 1,
        "y": 9,
        "spread": 8.5,
        "text": "C öğrenenler için Türkçe konuşan bir VS Code eklentisi. Hatayı düzeltmez, kendin bulmana yardım eder."
      }
    },
    {
      "id": "yerel-llm",
      "title": "Yerel LLM Asistanı",
      "description": "Kendi bilgisayarımda çalışan kişisel yapay zekâ asistanı. Belge okur, kaynak göstererek araştırır, sunum ve görsel hazırlar, kod yazar; telefondan sesle de çalışır.",
      "category": "Yapay Zekâ",
      "tags": [
        "Python",
        "Kotlin",
        "Ollama",
        "llama.cpp",
        "RAG"
      ],
      "image": "img/projects/yerel-llm/arastirma.webp",
      "imageAlt": "Yerel LLM Asistanı'nın bir soruya verdiği kaynaklı cevap",
      "demoUrl": "",
      "repoUrl": "",
      "year": 2026,
      "start": "2026-11",
      "period": "Kasım 2026 – devam ediyor",
      "problem": "Buluttaki bir asistana ders notu, e-posta ya da proje dosyası yüklemek, kişisel veriyi başka bir sunucuya göndermektir.",
      "solution": "Ana model kendi bilgisayarımda çalışır. Asistan isteğe bakar, gereken aracı ve modeli kendisi seçer. Aynı asistana tarayıcıdan, Telegram'dan ve kendi yazdığım Android uygulaması Mira'dan ulaşılır.",
      "highlights": [
        "Araç seçimini ve ajan döngüsünü düz Python ile yazdım; Kod bölümünde açık kaynaklı Pi ajanı çalışır",
        "Günlük model, kendi testlerimde 69 isteğin 68'inde doğru aracı seçti; 15 zor kod görevinin 14'ünü çözdü",
        "Sesli cevabın ilk sesini aynı soruda 17-28 saniyeden 4,4 saniyeye indirdim",
        "Her değişiklikten sonra çalışan 270'ten fazla otomatik test var"
      ],
      "facts": [
        {
          "label": "Günlük model",
          "value": "Qwen3.6 35B"
        },
        {
          "label": "Nereden kullanılır?",
          "value": "Tarayıcı, Android uygulaması, Telegram ve klavye kısayolu"
        },
        {
          "label": "Kaynaklar",
          "value": "Çevrimdışı Türkçe Vikipedi, internet araması ve kendi belgelerim"
        }
      ],
      "languages": {
        "Python": 2,
        "Kotlin": 1,
        "TypeScript": 1,
        "HTML/CSS": 1
      },
      "modelMap": {
        "text": "Tek model her işi yapmıyor. Bir işe dokun: hangi modellerin çalıştığını ve neyin internete gittiğini gör. Bir modele dokunursan yaptığı işler görünür.",
        "models": [
          {
            "id": "qwen36",
            "name": "Qwen3.6 35B",
            "role": "Günlük model. Sohbet eder, aracı seçer, belge ve kod yazar, fotoğrafı yorumlar."
          },
          {
            "id": "qwen4",
            "name": "Qwen4 35B",
            "role": "Ağır iş modeli. Daha yavaş ama daha dikkatli; uzun raporları yazar."
          },
          {
            "id": "kizagan",
            "name": "Kızagan E4B",
            "role": "Küçük Türkçe model. Ağır iş sürerken sohbet kapanmasın diye çalışır."
          },
          {
            "id": "gemma",
            "name": "Gemma 4 E2B",
            "role": "Telefonun içinde, internetsiz çalışır. Bilgisayar kapalıyken cevap verir."
          },
          {
            "id": "bge",
            "name": "bge-m3",
            "role": "Belgede anlamca yakın bölümleri bulur. Sonuçları bge-reranker yeniden sıralar."
          },
          {
            "id": "paddle",
            "name": "PaddleOCR-VL",
            "role": "Taranmış sayfadaki yazıyı okur."
          },
          {
            "id": "whisper",
            "name": "Whisper Large-v3",
            "role": "Konuşmayı yazıya çevirir."
          },
          {
            "id": "piper",
            "name": "Piper",
            "role": "Cevabı bilgisayarda, internetsiz seslendirir. İstenirse Edge ya da Pocket sesi seçilir."
          },
          {
            "id": "flux",
            "name": "FLUX 3 Klein",
            "role": "Görsel çizer ve var olan görseli düzenler."
          },
          {
            "id": "h3",
            "name": "MiniMax-H3",
            "role": "Bilgisayarda sesli kısa video üretir. Bulutta aynı işi LTX-2.5 yapar."
          },
          {
            "id": "nemotron",
            "name": "Nemotron 3.5 Super",
            "role": "İsteğe bağlı bulut modeli. Yalnızca ağır kod işinde elle seçilir."
          }
        ],
        "jobs": [
          {
            "name": "Ders çalıştırır",
            "models": [
              "qwen36",
              "bge",
              "paddle"
            ],
            "text": "PDF, Word ve fotoğraf okur; soruyu belgenin içinden yanıtlar. Bilgi kartı hazırlar, sözlü sınav yapar.",
            "outside": "",
            "try": "Kümelerden bilgi kartı hazırla"
          },
          {
            "name": "Araştırır",
            "models": [
              "qwen36",
              "qwen4",
              "bge"
            ],
            "text": "Kısa cevap ya da bölümlü uzun rapor yazar. Her bilginin yanında kaynak numarası durur.",
            "outside": "arama ifadesi",
            "try": "Kapadokya nedir?"
          },
          {
            "name": "Günü düzenler",
            "models": [
              "qwen36"
            ],
            "text": "Hava, kur, haber, deprem, takvim ve yapılacaklar. “Her sabah 8'de hava durumunu gönder” gibi kurallar da kurar.",
            "outside": "şehir ya da para birimi adı",
            "try": "Rize'de yarın hava nasıl?"
          },
          {
            "name": "Belge hazırlar",
            "models": [
              "qwen36",
              "flux"
            ],
            "text": "Sunum, PDF, Word, formüllü Excel ve grafik üretir. “3. slaytı kısalt” deyince yalnızca o slaydı düzeltir.",
            "outside": "konu internetten araştırılacaksa arama ifadesi",
            "try": "Güneş Sistemi için sunum hazırla"
          },
          {
            "name": "Görsel ve video üretir",
            "models": [
              "qwen36",
              "flux",
              "h3",
              "piper"
            ],
            "text": "Resim çizer, afişe Türkçe yazı yazar, telefona uygun seslendirmeli kısa video hazırlar.",
            "outside": "video bulutta üretilirse videonun tarifi",
            "try": "Kapadokya'da gün doğumunda balonlar çiz"
          },
          {
            "name": "Kod yazar",
            "models": [
              "qwen36",
              "nemotron"
            ],
            "text": "Klasörü okur, plan yapar, yazar ve test eder. Riskli adımdan önce onay ister, klasörün dışına çıkmaz.",
            "outside": "bulut modeli seçilirse proje dosyaları",
            "try": "Fibonacci programı yaz"
          },
          {
            "name": "Ağır işi üstlenir",
            "models": [
              "qwen4",
              "kizagan"
            ],
            "text": "Belgeyi baştan sona okuyup karşılaştırmalı rapor yazar. O sırada sohbete küçük model devam eder.",
            "outside": ""
          },
          {
            "name": "Dinler ve konuşur",
            "models": [
              "whisper",
              "qwen36",
              "piper"
            ],
            "text": "Ders kaydını nota çevirir. Canlı kipte sözünü keserek konuşabilir, kamerayı gösterip soru sorabilirsin.",
            "outside": ""
          },
          {
            "name": "Telefonda çalışır",
            "models": [
              "whisper",
              "qwen36",
              "gemma"
            ],
            "text": "Android uygulaması Mira adıyla uyanır. Bilgisayar açıksa şifreli bağlantıyla ona sorar, kapalıysa telefondaki model cevap verir.",
            "outside": "özel olmayan cevapların metni, seslendirme için"
          }
        ]
      },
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
        "version": "Mira 0.40.1",
        "date": "2026-12-26",
        "commits": 137
      },
      "demos": [
        {
          "type": "assistant",
          "title": "Asistana bir iş ver",
          "text": "Bir istek yaz ya da hazır olanlardan birini seç. Hangi aracın ve modelin çalışacağını, neyin internete gideceğini gör.",
          "examples": [
            "Rize'de yarın hava nasıl?",
            "100 euro kaç lira?",
            "Kapadokya nedir?",
            "2 üzeri 64 kaç?",
            "Lab raporunu bitir, listeme ekle",
            "Kümelerden bilgi kartı hazırla",
            "Güneş Sistemi için sunum hazırla",
            "Kapadokya'da gün doğumunda balonlar çiz",
            "Fibonacci programı yaz"
          ],
          "routes": [
            {
              "pattern": "sunum|slayt",
              "tool": "Sunum hazırlama",
              "models": "Qwen3.6 35B, FLUX 3 Klein",
              "outside": "Konu araştırılacaksa arama ifadesi",
              "text": "Asistanın gerçekten hazırladığı bir sunum. İstek tek cümleydi; planı, metni ve tasarımı kendisi yaptı.",
              "picture": {
                "src": "img/projects/yerel-llm/sunum.webp",
                "alt": "Asistanın hazırladığı Güneş Sistemi sunumundan dört slayt",
                "caption": "Tek cümlelik istekle hazırlanan sunum.",
                "width": 1204,
                "height": 692
              }
            },
            {
              "pattern": "video|shorts|reels",
              "tool": "Video üretimi",
              "models": "Qwen3.6 35B, MiniMax-H3 ya da bulutta LTX-2.5",
              "outside": "Bulutta üretilirse videonun tarifi",
              "text": "Asistan önce kısa bir senaryo yazar, sahneleri üretir, seslendirir ve altyazı ekler."
            },
            {
              "pattern": "resim|resmi|görsel|çiz|afiş|poster",
              "tool": "Görsel üretimi",
              "models": "Qwen3.6 35B, FLUX 3 Klein",
              "outside": "Hiçbir şey",
              "text": "Asistanın kendi bilgisayarımda çizdiği bir görsel. Bu örneği önceki çizim modeli Z-Image Turbo üretti; şimdi FLUX 3 Klein kullanılıyor.",
              "picture": {
                "src": "img/projects/yerel-llm/balonlar.webp",
                "alt": "Yapay zekâ çizimi: gün doğumunda peribacalarının üzerinde uçan sıcak hava balonları",
                "caption": "Asistanın çizdiği görsel: Kapadokya'da gün doğumunda balonlar.",
                "width": 720,
                "height": 1280
              }
            },
            {
              "pattern": "bilgi kart|kart hazırla|kartı|sınav|sözlü",
              "tool": "Bilgi kartları",
              "models": "Qwen3.6 35B, bge-m3",
              "outside": "Hiçbir şey",
              "text": "",
              "cards": [
                {
                  "question": "A ∩ B hangi elemanlardan oluşur?",
                  "answer": "Hem A'da hem B'de bulunan elemanlardan."
                },
                {
                  "question": "3 elemanlı bir kümenin kaç alt kümesi vardır?",
                  "answer": "2³ = 8. Boş küme ve kümenin kendisi de sayılır."
                },
                {
                  "question": "Boş kümenin kaç alt kümesi vardır?",
                  "answer": "Bir tane: yine boş küme."
                }
              ]
            },
            {
              "pattern": "kod yaz|kodu yaz|program|fonksiyon|python|uygulama yap|site yap",
              "tool": "Kod ajanı",
              "models": "Qwen3.6 35B",
              "outside": "Hiçbir şey",
              "text": "",
              "approval": {
                "plan": [
                  "fibonacci.py dosyasını yaz",
                  "test_fibonacci.py ile sına",
                  "Testler geçene kadar düzelt"
                ],
                "approved": "Dosyalar yazıldı, 21 testin tamamı geçti. Gerçek denemede bu iş 87 saniye sürdü.",
                "rejected": "Hiçbir dosya yazılmadı. Onay vermediğin adım çalışmaz."
              }
            },
            {
              "pattern": "pdf|word|excel|tablo|dilekçe|belge|grafik",
              "tool": "Belge hazırlama",
              "models": "Qwen3.6 35B",
              "outside": "Hiçbir şey",
              "text": "Asistan belgeyi hazırlar, eksik bölüm ve bozuk formül var mı diye kontrol eder, dosyayı indirmen için verir."
            },
            {
              "pattern": "ders kaydı|ses kaydı|seslendir|sesli|dinle",
              "tool": "Ses",
              "models": "Whisper Large-v3, Qwen3.6 35B, Piper",
              "outside": "Hiçbir şey",
              "text": "Asistan kaydı yazıya çevirir, ders notuna dönüştürür, istersen sesli özetini de hazırlar."
            },
            {
              "pattern": "haber|deprem|takvim|mail|e-posta|altın|bitcoin|kaç km",
              "tool": "Canlı bilgi",
              "models": "Qwen3.6 35B",
              "outside": "Yalnızca sorunun konusu; mail ve takvim yalnızca yerel modele gider",
              "text": "Asistan bunu haber kaynaklarından, AFAD'dan ya da takvimden alır. Bu sayfada yalnızca izleyeceği yolu görüyorsun."
            }
          ]
        },
        {
          "type": "writer",
          "title": "Model cümleyi nasıl kurar?",
          "text": "Her adımda tek soruyu yanıtlar: Sıradaki kelime ne? Buradaki küçük model 21 cümleden öğrendi. Kelimeyi sen seç ya da modele bırak."
        }
      ],
      "stop": {
        "name": "Yerel LLM",
        "commits": 133,
        "x": 18,
        "y": -9,
        "spread": 9.5,
        "text": "Kendi bilgisayarımda çalışan yapay zekâ asistanı. Belgelerimi okur, kaynak göstererek araştırır, telefondan sesle de çalışır."
      }
    },
    {
      "id": "web-portfolyo",
      "title": "Kişisel Portfolyo",
      "description": "Şu an gezdiğiniz site. Framework kullanmadan yazıldı; ana sayfasında projelerimden oluşan döndürülebilir bir ada, her projenin sayfasında çalışan küçük bir deneme var.",
      "category": "Web",
      "tags": [
        "HTML",
        "CSS",
        "JavaScript",
        "GitHub API"
      ],
      "image": "img/projects/web-portfolyo/ana-sayfa.webp",
      "imageAlt": "Sitenin ana sayfası: solda tanıtım ve proje kartı, sağda projelerden oluşan ada",
      "demoUrl": "https://muhammetak-ceng.github.io/web-portfolyo/",
      "repoUrl": "https://github.com/Muhammetak-ceng/web-portfolyo",
      "year": 2026,
      "start": "2026-12",
      "period": "Aralık 2026",
      "problem": "Projelerim farklı depolara dağılmıştı ve çoğu herkese açık değil. Ne yaptığımı tek yerden gösterebileceğim bir sayfaya ihtiyacım vardı.",
      "solution": "Bütün projeler tek bir JSON dosyasında duruyor. Ada, detay sayfaları, denemeler, dil matrisi, zaman çizelgesi ve terminal aynı veriden JavaScript ile oluşturuluyor; yeni proje eklemek için HTML yazmak gerekmiyor.",
      "highlights": [
        "Tepeleri commit sayısından doğan, sürükleyerek döndürülen proje adası",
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
      "demos": [
        {
          "type": "xray",
          "title": "Bu sitenin içini gör",
          "text": "Hazır kütüphane ya da şablon yok; yalnızca HTML, CSS ve JavaScript. Röntgeni aç, hangi kutunun hangi etiketle ve düzenle kurulduğunu sayfanın üstünde gör."
        }
      ],
      "stop": {
        "name": "Bu site",
        "commits": 68,
        "x": 34,
        "y": 10,
        "spread": 8.5,
        "text": "Buradasın. Bu site hazır kütüphane kullanılmadan yazıldı; içini röntgen moduyla görebilirsin."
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
      "demos": [
        {
          "type": "cipher",
          "title": "Bir harf değişir, hepsi değişir",
          "text": "Parolaları AES-256 ile saklayan bir Java uygulaması. Buradaki yazının tek harfini değiştir: Her şifrelemede yeni rastgele değerler kullanıldığı için sonucun tamamı değişir."
        }
      ],
      "stop": {
        "name": "Şifre Yöneticisi",
        "commits": 43,
        "x": -16,
        "y": -14,
        "spread": 8.5,
        "text": "Parolaları AES-256 ile şifreleyip saklayan bir Java uygulaması. Ekipçe geliştirdik."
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
      "demos": [
        {
          "type": "tree",
          "title": "Dolan düğüm ikiye bölünür",
          "text": "Bu ders projesinde hazır koleksiyonlar yasaktı; B+ ağacı dahil bütün veri yapılarını ekipçe kendimiz yazdık. Bir fiyat ekle, ağacın kendini nasıl dengelediğini izle."
        }
      ],
      "stop": {
        "name": "Tarif Maliyet",
        "commits": 56,
        "x": -33,
        "y": 9,
        "spread": 9,
        "text": "Tarif ve malzeme maliyetini hesaplayan uygulama. B+ ağacı dahil bütün veri yapılarını ekipçe kendimiz yazdık."
      }
    }
  ],
  "sentences": [
    "asistanım kendi bilgisayarımda çalışır.",
    "asistanım belgelerimi okur ve sorularımı yanıtlar.",
    "asistanım belgelerimi okur ve kaynağını gösterir.",
    "asistanım internette araştırma yapar ve kaynağını gösterir.",
    "asistanım internette araştırma yapar ve bana rapor yazar.",
    "asistanım tek cümleden sunum hazırlar.",
    "asistanım tek cümleden rapor hazırlar.",
    "asistanım riskli bir adımdan önce bana sorar.",
    "Mira adını duyunca uyanır ve sesli cevap verir.",
    "Mira adını duyunca uyanır ve beni dinler.",
    "Mira telefonumda çalışır ve sesli cevap verir.",
    "Mira soruyu bilgisayarıma iletir ve cevabı sesli okur.",
    "büyük model bilgisayarımda çalışır.",
    "büyük model yavaştır ama iyi anlar.",
    "küçük model telefonumda çalışır.",
    "küçük model hızlıdır ama bazen yanılır.",
    "dil modeli sıradaki kelimeyi tahmin eder.",
    "dil modeli cümleyi kelime kelime kurar.",
    "bu cümleyi birlikte kuruyoruz.",
    "bu cümleyi senin tarayıcın kuruyor.",
    "bu kelimeyi sen de seçebilirsin."
  ],
  "nextGoal": {
    "name": "Sırada: 2027 yazı, staj",
    "x": 60,
    "y": 21
  }
};
