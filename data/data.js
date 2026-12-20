/*
 * data.js — data/data.json dosyasının birebir kopyası.
 * Site sunucusuz (index.html çift tıklanarak) açıldığında fetch çalışmadığı için yedek olarak kullanılır.
 * data.json değiştirildiğinde bu dosya da aynı şekilde güncellenmelidir.
 */
window.PORTFOLIO_DATA = {
  "skills": [
    {
      "name": "HTML5",
      "level": 95,
      "category": "Frontend",
      "icon": "🧱"
    },
    {
      "name": "CSS3",
      "level": 90,
      "category": "Frontend",
      "icon": "🎨"
    },
    {
      "name": "JavaScript",
      "level": 85,
      "category": "Frontend",
      "icon": "⚡"
    },
    {
      "name": "Java",
      "level": 75,
      "category": "Backend",
      "icon": "☕"
    },
    {
      "name": "Python",
      "level": 70,
      "category": "Backend",
      "icon": "🐍"
    },
    {
      "name": "SQL",
      "level": 70,
      "category": "Backend",
      "icon": "🗄️"
    },
    {
      "name": "Git & GitHub",
      "level": 80,
      "category": "Araçlar",
      "icon": "🔀"
    },
    {
      "name": "Figma",
      "level": 60,
      "category": "Araçlar",
      "icon": "✏️"
    }
  ],
  "projects": [
    {
      "id": "web-portfolyo",
      "title": "Kişisel Portfolyo Sitesi",
      "description": "Hiçbir framework kullanmadan saf HTML, CSS ve JavaScript ile geliştirilmiş çok sayfalı, erişilebilir ve koyu temalı portfolyo.",
      "category": "Web",
      "tags": [
        "HTML5",
        "CSS Grid",
        "JavaScript",
        "GitHub API"
      ],
      "image": "img/projects/web-portfolyo.svg",
      "imageAlt": "Küre simgeli kişisel portfolyo web sitesi kapak görseli",
      "demoUrl": "https://muhammetak-ceng.github.io/web-portfolyo/",
      "repoUrl": "https://github.com/Muhammetak-ceng/web-portfolyo",
      "year": 2026,
      "featured": true
    },
    {
      "id": "kodmentor",
      "title": "KodMentor",
      "description": "C programlama öğrenen öğrencilere yapay zekâ destekli, sesli ve proaktif geri bildirim sunmayı amaçlayan VS Code eklentisi. TÜBİTAK 2209-A projesi.",
      "category": "Yapay Zekâ",
      "tags": [
        "VS Code Eklentisi",
        "Yapay Zekâ",
        "C",
        "TÜBİTAK 2209-A"
      ],
      "image": "img/projects/kodmentor.svg",
      "imageAlt": "Mezuniyet kepi simgeli KodMentor eklentisi kapak görseli",
      "demoUrl": "",
      "repoUrl": "",
      "year": 2026,
      "featured": true
    },
    {
      "id": "yerel-llm",
      "title": "Yerel LLM Asistanı",
      "description": "Tamamen bilgisayarda çalışan kişisel yapay zekâ asistanı: tarayıcı arayüzlü sohbet, PDF üzerinde RAG ile soru-cevap, sesli komut ve onaylı kodlama ajanı.",
      "category": "Yapay Zekâ",
      "tags": [
        "Python",
        "Ollama",
        "llama.cpp",
        "RAG"
      ],
      "image": "img/projects/yerel-llm.svg",
      "imageAlt": "Beyin simgeli yerel yapay zekâ asistanı kapak görseli",
      "demoUrl": "",
      "repoUrl": "",
      "year": 2026,
      "featured": true
    },
    {
      "id": "sifre-yoneticisi",
      "title": "Şifre Yöneticisi",
      "description": "Kullanıcı girişi, şifreli kasa, kategori ve güçlü şifre üretimi sunan; SQLite, MySQL ve ikili dosya depolamayı destekleyen konsol uygulaması (CEN206 ders projesi).",
      "category": "Ders Projesi",
      "tags": [
        "Java",
        "Maven",
        "SQLite",
        "Şifreleme"
      ],
      "image": "img/projects/sifre-yoneticisi.svg",
      "imageAlt": "Kilit simgeli şifre yöneticisi kapak görseli",
      "demoUrl": "",
      "repoUrl": "",
      "year": 2026,
      "featured": false
    },
    {
      "id": "tarif-maliyet",
      "title": "Tarif Maliyet Hesaplayıcı",
      "description": "Tarif ve malzeme maliyetlerini hesaplayan; B+ ağacı, graf, min-heap ve hash map gibi veri yapılarını sıfırdan uygulayan takım projesi. Java ve C sürümleri birim testleriyle (CEN207 ders projesi).",
      "category": "Ders Projesi",
      "tags": [
        "Java",
        "C",
        "Veri Yapıları",
        "JUnit"
      ],
      "image": "img/projects/tarif-maliyet.svg",
      "imageAlt": "Fiş simgeli tarif maliyet hesaplayıcı kapak görseli",
      "demoUrl": "",
      "repoUrl": "",
      "year": 2025,
      "featured": false
    },
    {
      "id": "amigurumi-sergisi",
      "title": "Amigurumi Sergisi",
      "description": "El örgüsü amigurumi oyuncakları fotoğraf galerisiyle tanıtan, Netlify üzerinde yayınlanan tek sayfalık web sitesi.",
      "category": "Web",
      "tags": [
        "HTML",
        "CSS",
        "Netlify"
      ],
      "image": "img/projects/amigurumi-sergisi.svg",
      "imageAlt": "Yün yumağı simgeli amigurumi sergisi kapak görseli",
      "demoUrl": "",
      "repoUrl": "",
      "year": 2026,
      "featured": false
    }
  ]
};
