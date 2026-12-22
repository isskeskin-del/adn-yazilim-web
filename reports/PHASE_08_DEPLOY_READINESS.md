# FAZ 8 — Yayın Hazırlığı

**Durum: KOŞULLU PASS** — kod ve altyapı yayına hazır; 2 engel kullanıcı bilgisi/kararı bekliyor. **Yayın yapılmadı** (alan adı, DNS, barındırma, ücretli hizmet: kullanıcı kararı).

## `npm run yayin-kontrol` çıktısı (2026-12-22)
```
ENGEL  SIRKET alanları boş (src/lib/site.ts): unvan, vergiDairesiNo, mersis, adres, il, eposta, telefon, kvkkBasvuruEposta
ENGEL  src/app/marka-secenekleri/ (karar kaydı) yayından önce silinmeli.
UYARI  NEXT_PUBLIC_SITE_URL tanımsız → varsayılan https://adnyazilim.com
UYARI  Form teslimi için TALEP_WEBHOOK_URL ya da RESEND_* gerekli; yoksa form 503
UYARI  KVKK metnindeki sağlayıcılar/yurt dışı aktarım ve saklama süresi doldurulmalı; hukukçu incelemesi
UYARI  Marka tescil (TÜRKPATENT) benzerlik araştırması yapılmadı
2 engel, 4 uyarı.
```

## Hazır olanlar
- `docs/DEPLOYMENT_GUIDE.md` (Cloudflare Pages adımları, ortam değişkenleri, www/https yönlendirmesi, hız sınırı kuralı, Turnstile, yayın sonrası kontrol listesi), `.env.example`, `README.md`.
- `npm run verify` tek komutla tüm denetimler; `npm run onizleme` ile yayına benzer yerel deneme.
- Çıktı: `out/` 8.3 MB (ekran görüntüleri dahil), 43 HTML.

## Yayına giden yol (kullanıcı adımları)
1. `SIRKET` bilgilerini verin → hukuki metinler tamamlanır.
2. Marka seçenekleri sayfasını silme onayı.
3. Alan adı/barındırma hesabı ve form teslim yöntemi kararı (webhook mı e-posta mı).
4. Hukukçu incelemesi.
