# 📦 BEUShareBox

> Mini Sosyal Medya Ürün Paylaşım Platformu — Sınıf Projesi

---

## 📌 Proje Hakkında

**BEUShareBox**, kullanıcıların ürün paylaşabildiği, beğenebildiği, yorum yapabildiği ve filtreleyebildiği basit bir tek sayfalık web uygulamasıdır (SPA).

Proje yalnızca aşağıdaki teknolojilerle geliştirilmiştir:

- **HTML5** — Semantik yapı
- **CSS3** — Responsive modern tasarım
- **Vanilla JavaScript** — Framework veya kütüphane kullanılmamıştır

---

## 🚀 Nasıl Çalıştırılır?

Herhangi bir kurulum gerekmez. Sadece:

```
index.html dosyasını çift tıkla
```

Uygulama istediğin tarayıcıda (Chrome, Edge, Firefox) çalışır.

---

## ✅ Özellikler

| Özellik | Açıklama |
|---|---|
| ➕ Ürün Ekleme | Form ile başlık, açıklama, fiyat, kategori girişi |
| ❤️ Beğeni | Her ürünü bir kez beğenebilirsin |
| 💬 Yorum | Her ürüne yorum eklenebilir |
| 🏷️ Kategori Filtre | Kategori butonlarıyla `Array.filter()` ile filtreleme |
| 🔍 Arama | Başlık, açıklama ve kategoride anlık arama |
| 🗑️ Silme | `confirm()` onayıyla ürün silme |
| 💾 Kalıcılık | Veriler `localStorage` ile saklanır |
| 📭 Boş Durum | Ürün yoksa bilgilendirme mesajı gösterilir |
| 📊 İstatistik | Toplam ürün ve toplam beğeni sayısı |

---

## 📁 Dosya Yapısı

```
uygulama 2/
├── index.html   → HTML5 semantik yapı
├── style.css    → CSS3 responsive tasarım (dark mode)
├── app.js       → Vanilla JavaScript uygulama mantığı
└── README.md    → Bu dosya
```

---

## 💾 Veri Modeli

Her ürün aşağıdaki yapıda saklanır:

```javascript
{
  id:          string,      // Benzersiz ID
  title:       string,      // Ürün başlığı
  description: string,      // Açıklama
  price:       number,      // Fiyat (₺)
  category:    string,      // Kategori
  likes:       number,      // Beğeni sayısı
  likedByUser: boolean,     // Kullanıcı beğendi mi?
  comments:    Comment[],   // Yorum listesi
  createdAt:   string       // ISO tarih
}
```

---

## 🎨 Tasarım

- 🌙 Dark mode tema
- 🎨 CSS değişkenleri (`--clr-primary: #6c63ff`)
- 📐 CSS Grid responsive layout (mobil: 1 sütun, masaüstü: 3 sütun)
- ✨ Hover animasyonları

---

## 👨‍💻 Geliştirici

**Öğrenci Projesi** — BEU Frontend Geliştirme Dersi  
📅 2025
