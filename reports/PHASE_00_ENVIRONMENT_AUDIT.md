# FAZ 0 — Çalışma Ortamı ve Proje Keşfi

Tarih: 2026-12-22 · Durum: **PASS**

## 1. Ortam

| Konu | Bulgu | Kanıt |
|---|---|---|
| İşletim sistemi | Windows 11 Pro | oturum bilgisi |
| Node.js / npm | v24.18.0 / 11.16.0 | `node -v`, `npm -v` |
| npm kayıt deposu | https://registry.npmjs.org/ (erişilebilir, `next` 16.5.3) | `npm view next version` |
| Git | 2.54.0 (web klasörü git deposu DEĞİL; ERP deposuna dokunulmadı) | `git --version` |
| Tarayıcı (ekran testi için) | Chrome, Edge kurulu | dosya yolları |
| Disk | D: 312 GB boş | `df -h` |

## 2. Mevcut web çalışmaları

| Kaynak | İçerik | Değerlendirme |
|---|---|---|
| ERP deposu `docs/ticari/web/` (8 HTML, 2 Aralık) | ADN ERP ürün odaklı statik taslak (index, modüller, sektörler, paketler, güvenlik, SSS, destek, iletişim) | Yalnız ADN ERP'yi anlatıyor; yeni marka mimarisine (ADN Software çatı marka) uymuyor. İçerik kaynağı olarak okundu, KOPYALANMADI. |
| `docs/ADN_ERP_COMMERCIALIZATION_BLUEPRINT.md` §4 | Site bilgi mimarisi önerisi + dürüstlük kuralı | Yeni bilgi mimarisi bunu kapsıyor; dürüstlük kuralı (yalnız çalışan özellik "var") korunuyor. |
| Faz 21 kararı K6 | "Mevcut değil" olanlar "planlı" etiketlenir | Bağlayıcı kabul edildi. |
| Önceki geniş web sitesi konuşması | Bu bilgisayardaki Claude Code kayıtlarında yok (claude.ai/Desktop'ta yapılmış olmalı) | Bu talimat (`docs/MASTER_PROMPT.md`) esas alındı. |

Önceki bir web projesi (Next.js vb.) YOK; sıfırdan kurulum.

## 3. Marka dosyaları

- `assets/marka/` (ERP deposu): **ADN ERP ürün logosu** (halkalı "A", degrade). Ürün kimliğidir; ADN Software çatı markası için talimat "sıfırdan özgün logo" istediğinden yeni kimlik tasarlanacak. ADN ERP ürün logosunun yeni çatı kimliğe uyarlanması ayrı bir kullanıcı kararıdır (FAZ 1 raporunda öneri).
- İletişim bilgileri (`VIDEO_YAYIN_2026_12/iletisim.json`): web, e-posta, telefon BOŞ → sitede uydurulmayacak; yayın öncesi doldurulacak alanlar olarak işaretlenecek.

## 4. Gerçek ürün ekranları

| Kaynak | Adet | Durum |
|---|---|---|
| `D:\ADN\tanitim\demo_turu\sahne_temiz` | 15 (1920×1080) | Gerçek uygulama, **uydurma demo verisi** ("Demo Gıda Ticaret A.Ş."); gerçek müşteri verisi yok (incelendi). Kullanılabilir. |
| ERP deposu `docs/*ekran*` | ~158 | Test/kanıt ekranları; seçici kullanım. |
| `VIDEO_YAYIN_2026_12/_kaynak/*_kapak_kare.png` | 15 | Modül videolarının kareleri (demo verisi). |

## 5. ADN ERP özellik doğruluk kaynakları

- `docs/ticari/modul_katalogu.md` (v18.0, koddan üretilmiş, 25 lisanslanabilir modül).
- `docs/ticari/sektor_*.md` (sektör bazında Mevcut / Planlı / Dış entegrasyon gerekir).
- `docs/ticari/guvenlik_ve_mimari.md` ("Açıkça belirtilen sınırlar": resmî e-Dönüşüm entegratör bağlantısı ve ödeme kuruluşu bağlantısı yok; KVKK uygunluğu ilan edilmez; paketli kurulum temiz makinede sınanmadı).
- v18.0 sonrası geliştirilen ama canlıya alınmamış işler (ör. ADN 60–79: akıllı üretim/ölçü, şantiye fazları, ayrıntılı yetkilendirme, e-Arşiv kutuları) → sitede "geliştirildi, yayına hazırlanıyor" düzeyinde, abartısız.

## 6. Kararlar (geri alınabilir)

1. Proje klasörü: `D:\ADN\adn-software-web` (ERP kodundan tamamen ayrı).
2. Yığın: Next.js (App Router) + TypeScript, **statik üretim (SSG/export)** → düşük maliyetli statik barındırma (Cloudflare Pages önerisi). Form uç noktası ayrı bir Cloudflare Pages Function (sunucu tarafı doğrulama). Gerekçe: FAZ 4 raporu.
3. ERP veritabanına hiçbir bağlantı yok; site ERP'den bağımsız.
4. Git: kullanıcı onayı olmadan depo oluşturulmaz/commit yapılmaz.

## 7. Kullanıcı kararı gerekenler (yayın öncesi)

- Şirket unvanı/vergi bilgisi, adres, e-posta, telefon (hukuki sayfalar ve iletişim).
- Domain satın alma/kontrol, hosting hesabı, e-posta sağlayıcısı.
- Marka tescil araştırması (TÜRKPATENT) — kontrol edilmedi.
