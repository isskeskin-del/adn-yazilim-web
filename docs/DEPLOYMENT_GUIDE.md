# Yayına Alma Rehberi — adnyazilim.com

> Bu rehber yalnız **hazırlıktır**. Yayın, alan adı, DNS, barındırma hesabı ve ücretli hizmetler kullanıcı kararıdır; hiçbiri yapılmadı.

## 0. Yayın öncesi zorunlu adımlar (`npm run yayin-kontrol` engel listesi)

1. `src/lib/site.ts` → `SIRKET` alanlarını doldurun (unvan, adres, KVKK başvuru e-postası en az). Dolunca hukuki sayfalar dizinlenebilir olur ve taslak uyarısı kalkar.
2. Hukuki metinleri (gizlilik, KVKK aydınlatma, çerez, kullanım şartları) bir hukukçuya inceletin. Metinler uyum **iddiası taşımaz**; taslaktır.
3. (Tamamlandı 2026-12-22) Marka seçenekleri sayfası kaldırıldı; seçenek dosyaları `docs/arsiv/marka-secenekleri/` altında, yayına çıkmaz.
4. `npm run verify` (tip, lint, birim test, derleme, site testleri) hatasız bitmeli.

## 1. Önerilen barındırma: Cloudflare Pages (statik + tek fonksiyon)

- Derleme komutu: `npm run build` · Çıktı klasörü: `out` · Node 24.
- `functions/` klasörü Pages Functions olarak otomatik algılanır → `/api/talep`.
- `public/_headers` (güvenlik başlıkları, önbellek) ve `public/_redirects` (301'ler) `out/`a kopyalanır ve Pages tarafından uygulanır.
- Alternatifler: herhangi bir statik barındırma + ayrı form ucu (`NEXT_PUBLIC_TALEP_URL`). Bu durumda `_headers` karşılığı barındırmanın kendi ayarına taşınmalıdır.

## 2. Ortam değişkenleri

`.env.example` dosyasına bakın. Kural: `NEXT_PUBLIC_` ile başlayanlar tarayıcıya gömülür, **sır olamaz**. Sırlar yalnız barındırma panelinde şifreli değişken olarak tutulur; depoya yazılmaz.

Form teslimi için ikisinden biri gerekir; ikisi de yoksa form 503 döner ve kullanıcıya “şu an gönderilemedi” der (veri kaybolmaz, gönderilmez):

| Yöntem | Değişkenler | Not |
|---|---|---|
| Webhook | `TALEP_WEBHOOK_URL`, `TALEP_WEBHOOK_ANAHTAR` | Kendi CRM/otomasyon ucunuz. Bearer anahtarı ile. |
| E-posta (Resend) | `RESEND_API_KEY`, `TALEP_ALICI`, `TALEP_GONDEREN` | Gönderen alan adı doğrulaması gerekir. Ücret planı kullanıcı kararı. |

## 3. Alan adı ve yönlendirmeler

- Kanonik adres: `https://adnyazilim.com/` (sonda eğik çizgi). Değişirse `NEXT_PUBLIC_SITE_URL` ile derleyin.
- `www` → çıplak alan adı ve `http` → `https`: Cloudflare panelinde (Bulk Redirects / “Always Use HTTPS”) yapılır.
- HSTS `_headers` içinde 1 yıl, `preload` YOK. preload listesine başvuru ayrı ve geri alınması zor bir karardır.

## 4. Kötüye kullanım koruması

Uygulamada: bal küpü alanı, en az 3 sn doldurma süresi, köken + özel başlık denetimi (CSRF), 16 KB gövde sınırı, alan doğrulama, örnek başına bellek içi hız sınırı (IP başına 10 dk'da 5).
Bellek içi sınır örnekler arasında paylaşılmaz; yayında ek olarak:
- Cloudflare **Rate Limiting rule**: `/api/talep` POST, IP başına 10 dk'da 10 istek → Block.
- İsteğe bağlı **Turnstile**: `NEXT_PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET`. Site anahtarı verilince CSP derlemede otomatik genişler.

## 5. Yayın sonrası kontrol listesi

- [ ] `https://adnyazilim.com/` 200, `http://` ve `www.` 301 ile kanoniğe gidiyor.
- [ ] `curl -I` ile güvenlik başlıkları görünüyor (`X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`).
- [ ] `/sitemap.xml`, `/robots.txt` erişilebilir; Google Search Console ve Bing Webmaster'a sitemap bildirildi (kullanıcı hesabıyla).
- [ ] Formdan bir deneme talebi gönderildi ve hedefe (webhook/e-posta) ulaştı.
- [ ] Var olmayan bir adres 404 sayfası döndürüyor.
- [ ] PageSpeed Insights (mobil) ana sayfa ve ADN ERP sayfasında ölçüldü.

## 6. Yerel önizleme (yayına benzer)

```
npm run build
npm run onizleme        # http://127.0.0.1:4173 — _headers, 308 sonda-eğik-çizgi, 404, brotli, /api/talep taklidi
```
Yerel `/api/talep` aynı doğrulama kodunu kullanır, talepleri `.data/talepler.jsonl` dosyasına yazar (git dışı). Gerçek e-posta göndermez.
