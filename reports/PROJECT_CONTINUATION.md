# Devam Dosyası — ADN Software web sitesi

Yeni oturumda önce bunu oku, sonra `docs/MASTER_PROMPT.md` (tam talimat).

## Durum (2026-12-22)

| Faz | Durum | Rapor |
|---|---|---|
| 0 Ortam | PASS | PHASE_00 |
| 1 Marka | KOŞULLU PASS — **Seçenek A “Yörünge” seçildi (2026-12-22)**, uygulandı; tescil araştırması kullanıcıda | PHASE_01 §6 |
| 2 SEO mimarisi | KOŞULLU PASS (arama hacmi verisi yok) | PHASE_02 |
| 3 UI/UX | PASS | PHASE_03 |
| 4 Geliştirme | PASS (43 sayfa, test 12+15) | PHASE_04 |
| 5 Teknik SEO | KOŞULLU PASS (Search Console yayına bağlı) | PHASE_05 |
| 6 Güvenlik/KVKK | KOŞULLU PASS (hukuki metin + şirket bilgisi kullanıcıda) | PHASE_06 |
| 7 Performans/Erişilebilirlik | PASS (Lighthouse mobil 98–99/100/100/100) | PHASE_07 |
| 8 Yayın hazırlığı | KOŞULLU PASS — engel: SIRKET boş (marka-secenekleri 2026-12-22 silindi); yayın YAPILMADI | PHASE_08 |
| 9 Yönetim paneli / CMS / başvuru / demo | KOŞULLU PASS — e2e 21/21, sunucu 50, birim 16, site 17; canlı Cloudflare kurulmadı | PHASE_09 |

## Son değişiklik (2026-12-22, akşam)

- Kurucu (İsmail Keskin, 13 yıl) ana sayfa bandı + Hakkımızda + yeni makale `muhasebe-masasindan-erpye`; kurucu verisi `src/lib/site.ts` → `KURUCU`.
- `SIRKET`: geçici unvan, telefon, WhatsApp girildi. Hâlâ boş: e-posta, adres, il, vergi, MERSİS, KVKK başvuru e-postası → hukuki sayfalar taslak/noindex kalır.
- Ekranlar okunur kırpımla gösterilir (`yakin`/`dar`, `scripts/images/build-images.mjs` → `KIRPIM`); yalnız kırpım üretmek için `node scripts/images/build-images.mjs --yalniz-kirpim`.
- Bekleyen: ERP demo verisi altı aya doldurulup ekranlar yeniden çekilmeli (Genel Bakış grafiğinde üç ay var; şimdilik kırpım dışında).

- **Canlı önizleme:** https://adn-yazilim-web.pages.dev (içerik panelden/D1’den gelir). Depoya eklenen yeni makale canlı D1’e kendiliğinden girmez; bu makale için `scripts/d1/kurucu-makalesi.sql` push’tan ÖNCE `wrangler d1 execute ... --remote --file` ile çalıştırılır.
- **Alan adı:** adnyazilim.com (kayıt: Hostinger, DNS: Cloudflare, 2026-12-23). Site bu adrese göre derlenir; `VARSAYILAN_URL` `src/lib/site.ts` içindedir. pages.dev adresi `public/_headers` ile arama motorlarına kapalıdır, öyle kalmalı. E-posta kayıtları (DKIM, autoconfig, autodiscover) Cloudflare’de "DNS only" kalmalı. Resend alan adı doğrulandı (eu-west-1; `send`, `rsend`, `resend._domainkey`): gönderen bildirim@adnyazilim.com, talep bildirimi info@adnyazilim.com. Resend’in "receiving" MX @ kaydı EKLENMEZ (Hostinger postasını keser).

- **SEO turu (2026-12-23):** başlık/açıklamalar anahtar kelime haritasına göre yenilendi; sektör sayfalarında `h1` ve `okumalar` alanı; `OkumaListesi` iç bağlantıları; Organization `founder`. Üç yeni makale canlı D1'e `scripts/d1/seo-makaleleri.sql` ile, push'tan ÖNCE eklenir.

- **Fiyat/teklif (2026-12-23):** satış koşullarının tek kaynağı `src/content/fiyat.ts`; sayfa `/fiyat-teklifi/`, form türü `teklif` (D1'de `genel` + konu öneki). Büyüteç `Buyutec.tsx` (`data-buyut`), geri dönüş `GeriCubugu.tsx`, sektör çizimleri `public/images/sektor/`. Panelde düzenlenebilsin diye `scripts/d1/fiyat-sayfasi.sql`.

- **Lisanslar (L2, 2026-12-23) — CANLIDA (966f84f, D1 0004 uygulandı; IKI_ADIM_ANAHTARI girildi, bir daha değiştirilmez):** `sunucu/{iki-adim,lisans-belge,lisans}.ts`, `src/app/admin/lisanslar/`, `src/yonetim/{lisans.tsx,karekod.ts}`, D1 `0004`. Site lisans ÜRETMEZ, Stüdyo'nun imzaladığını açık anahtarla doğrulayıp kaydeder; bölüm yalnız iki adımlı doğrulaması açık yöneticiye açık. Canlıya alma sırası: docs/YONETIM_CANLIYA_GECIS.md §7a (0004 push'tan ÖNCE). `src/lib/lisans-katalogu.ts` elle değiştirilmez: ERP deposunda `tools/site_lisans_katalogu.py` üretir. Test örneği `tests/sunucu/erp-lisans-ornegi.json` gerçek ERP aracıyla, saklanmayan tek kullanımlık anahtarla üretildi.

- **Stüdyo bağlantısı (L3, 2026-12-23) — CANLIDA, D1 0005 uygulandı:** `sunucu/studyo.ts`, `src/yonetim/studyo.tsx`, D1 `0005` (push'tan ÖNCE uygulanır), uçlar `/api/studyo/{talepler,lisans}`. Stüdyo tarafı ERP deposunda `tools/lisans_studyosu/site_baglanti.py` (2.2.0).

- **Kodla etkinleştirme (L4, 2026-12-23) — CANLIDA, D1 0006 uygulandı:** `sunucu/etkinlestirme.ts`, `src/yonetim/etkinlestirme.tsx`, D1 `0006` (push'tan ÖNCE), uçlar `/api/erp/{etkinlestir,durum}` ve `/api/studyo/{iptaller,iptal-listesi}`, test `tests/sunucu/etkinlestirme.test.ts`. ERP tarafı `erp_app/licensing/etkinlestirme.py` (yeni ERP paketi gerekir). KVKK metnine bölüm eklendi.

- **Ürün kataloğu + paket tablosu (2026-12-24):** PDF `public/belgeler/adn-erp-urun-katalogu.pdf`, bant `src/components/KatalogBandi.tsx` (ürün ve fiyat sayfası, alt bilgide bağlantı). Kaynak `D:\ADN\KATALOG_2026_12` (HAFİF sürüm); yenilenince aynı adla değiştir, kapak görselini ve bant bilgisini güncelle. Paketler ERP kataloğu sürüm 5 ile eşitlendi (Çek/Senet Başlangıç'ta, `ekPaketler` ayrıca alınabilen modüller); `tests/unit/paketler.test.ts` ayrışmayı yakalar.
- **Katalog yenilendi (2026-12-28):** 36 sayfa (Reçete Stüdyosu, Filo, İşe Alım ve SGK teşvikleri, Tebligat; 26 modül). Kaynak `D:\ADN\KATALOG_2026_12_28`; kapak dosyası tarihli adla (`katalog-kapak-2026-12-28.webp`).

- **ADN ERP 130 sürümü (2026-12-28):** yeni yetenekler "Mevcut"; Filo ve iş makinesi sektör sayfası (`scripts/d1/filo-sayfasi.sql`, push'tan ÖNCE D1'e); Filo ayrı modül (26 modül, katalog sürümü 6); ekranlar yenilendi, sonradan çekilenler `scripts/images/ek-ekranlar.mjs`. Demolar `18.0.4-gida` (güncel) ve `18.0.2-demo`; dosyalar 245 MB (gömülü tarayıcı). Katalog PDF'i 24.12 sürümüdür, yenilenmedi.
- **Demolar yenilendi (2027-01-02):** `18.0.4-demo` (güncel) ve `18.0.6-gida`; öncekiler arşivde. ERP şeması 296.
- **Demolar yenilendi (2026-12-29):** `18.0.5-gida` (güncel) ve `18.0.3-demo`; öncekiler arşivde. ERP şeması 283.
- **30 günlük deneme (ADN_ERP_140, 2026-12-29):** etkinleştirme kodunda "Kullanım süresi"; D1 `0007_deneme.sql` uygulandı. Lisans Stüdyosu 2.5.0 gerekir (2.4.0 deneme talebini reddeder). Yerel zincir denemesi: `tests/e2e/lisans-sunucusu.ts`.

## Bilinmesi gerekenler

- **Kimlik = Seçenek A** (lacivert #0B1F44, mavi #0066FF, turkuaz #00B4DB, Montserrat, hap düğmeler). Kaynak: docs/BRAND_GUIDELINES.md §0. B arşivi public/brand/secenekler/b ve scripts/brand/arsiv (çalıştırma, birincil dosyaları ezer).
- Önizleme: geliştirme `npm run dev`; yayına benzer `npm run build && npm run onizleme` (4173). 390 px kontrolü CDP `Emulation.setDeviceMetricsOverride` ile (iframe yöntemi X-Frame-Options DENY yüzünden önizleme sunucusunda çalışmaz; headless Chrome pencere min 500 px).
- Yazı tipi: `src/fonts/` alt kümelenmiş değişken Montserrat (latin + yalnız Ğ ğ İ ı Ş ş). Yeni Türkçe dışı harf gerekirse README'deki pyftsubset komutuyla yeniden üret. Yedek yazı tipi ölçüleri globals.css başında.
- `npm run build` = `icerik-cek.mjs` (panel paketi; ICERIK_KAYNAK_URL yoksa depo içeriği, varsa ve hata olursa derleme DURUR) + next build + `rsc-duzle.mjs` + `yonlendirme-yaz.mjs` + `csp-ekle.mjs`. Bu adımları atlama.
- Tuzak: `.icerik/paket.json` yerelde kalırsa kaynak tanımsız derleme onu kullanır (test içeriği sızar) → yerel denemeden sonra `.icerik/` silinmeli.
- Panel: `sunucu/` (Pages Functions), `src/yonetim/`, `src/app/admin/`. Yerel deneme: `npx wrangler d1 migrations apply DB --local` + `npx wrangler pages dev out --port 8788` + `.dev.vars` (`.dev.vars.example`). E2E boş veritabanı ister (`.wrangler/state/v3/{d1,r2}` silinir).
- Panel gezinmesi bilerek tam sayfa (`<a>`, `location.href`): her /admin isteği `functions/admin/_middleware.ts` kapısından geçsin. ?id= parametreleri `useSorgu` (useSyncExternalStore) ile okunur.

- Klasör `D:\ADN\adn-software-web`. Git deposu değil; commit/deploy/domain/DNS kullanıcı onaysız YOK.
- Yığın: Next.js 16 (App Router, `output: "export"`), TypeScript 6.0.3 (eslint-config-next 16.5.3 TS <6.1 istiyor), fontlar @fontsource (OFL), `marked`, `sharp` + `opentype.js` (marka betiği).
- Marka varlıkları `npm run brand` ile `scripts/brand/` kaynağından yeniden üretilir; `src/lib/brand-geometry.json` React logosunu besler.
- ADN ERP özellik kaynağı: ERP deposu `docs/ticari/modul_katalogu.md`, `sektor_*.md`, `guvenlik_ve_mimari.md` → sitede `src/content/erp.ts`.
- Ekran görüntüsü kaynağı: `D:\ADN\tanitim\demo_turu\sahne_temiz\*.png` (demo verisi) → `npm run images` ile `public/images/urun/`.

## Sıradaki adımlar (kullanıcıya bağlı)

1. SIRKET bilgileri (src/lib/site.ts) → hukuki metinleri tamamla, hukukçuya ver.
2. Yönetim paneli canlıya geçişi: docs/YONETIM_CANLIYA_GECIS.md (Cloudflare D1/R2, Secret'lar, ilk yönetici) — kullanıcı onayıyla.
3. Alan adı / barındırma / form teslim yöntemi kararı → docs/DEPLOYMENT_GUIDE.md.
4. İsteğe bağlı: İngilizce sürüm (site.ts diller), daha fazla makale, NVDA ile elle erişilebilirlik turu.

- **Program parolası sıfırlama (ADN_ERP_185, 2027-01-02):** `sunucu/parola.ts`, sayfa `/parola/` (noindex), D1 `0008` (push'tan ÖNCE), gizli değişken `PAROLA_ANAHTARI` (değiştirilmez: değişirse kullanıcılar kurtarma e-postasını yeniden bağlar), uçlar `/api/parola/{kayit,kayit-onay,kaldir,iste,goster}`. Site parola görmez. ERP tarafı `erp_app/parola_kurtarma.py` (yeni paket gerekir).
