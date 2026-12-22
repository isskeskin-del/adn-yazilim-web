# FAZ 6 — Güvenlik ve KVKK

**Durum: KOŞULLU PASS** — teknik güvenlik tamam; hukuki metinler taslak, şirket bilgileri ve hukukçu incelemesi kullanıcıda.

## Teknik güvenlik
| Konu | Uygulama | Kanıt |
|---|---|---|
| CSP | Sayfa başına meta CSP: `script-src 'self'` + SHA-256 özetler (`unsafe-inline`/`unsafe-eval` YOK), `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-src 'none'` (Turnstile açılırsa yalnız Cloudflare) | site testi 43 sayfada denetliyor; tarayıcıda 0 ihlal |
| Başlıklar (`_headers`) | HSTS (1 yıl, preload yok), nosniff, `X-Frame-Options: DENY` + `frame-ancestors 'none'`, Referrer-Policy, Permissions-Policy, COOP | `curl -I` yerel önizlemede; iframe'e gömme denemesi engellendi |
| Form ucu | POST + JSON zorunlu, köken denetimi + `X-ADN-Talep` başlığı (CSRF), 16 KB gövde sınırı, alan bazlı doğrulama, seçim alanları beyaz liste, tek satır alanlarda CR/LF reddi (başlık enjeksiyonu), bal küpü + 3 sn alt sınır + 6 saat üst sınır, IP başına hız sınırı, isteğe bağlı Turnstile | 12 birim testi; uçtan uca deneme |
| Sırlar | Ön yüzde sır yok; yalnız `NEXT_PUBLIC_SITE_URL/TALEP_URL/TURNSTILE_SITE_KEY` (herkese açık). Sırlar barındırma panelinde | `.env*` git dışı, `.env.example` değersiz |
| Bağımlılıklar | Çalışma zamanı: next, react, react-dom, marked | `npm audit --omit=dev`: 0 |
| Dış kaynak | Üçüncü taraf betik, analitik, çerez, yazı tipi CDN'i YOK | site testi: dış `script src` yok |
| ERP ayrımı | Site ADN ERP veritabanına/sunucusuna hiçbir bağlantı kurmaz | kod incelemesi |

## KVKK
- Formlarda iki AYRI onay: KVKK aydınlatma (zorunlu, “okudum/anladım”) ve ticari ileti izni (isteğe bağlı, önceden işaretsiz, talebin yanıtlanmasına bağlı değil). Test denetliyor.
- Veri en aza indirme: telefon ve şirket isteğe bağlı (demo talebinde şirket/sektör/kullanıcı sayısı zorunlu, gerekçesi formda yazılı).
- Çerez: site çerez kullanmıyor; çerez politikası bunu ve ileride eklenebilecekleri açıklıyor. Çerez bandı gerekmiyor (izinsiz izleme yok).
- Hukuki sayfalar: “Taslak metin” bandı + noindex + sitemap dışı, `SIRKET` alanları dolana kadar. Metinler uyum iddiası taşımaz.

## Kullanıcıda kalanlar
Şirket unvanı/adresi/KVKK başvuru e-postası; veri işleyenler (barındırma, e-posta sağlayıcı) ve yurt dışı aktarım bölümü; saklama süresi; hukukçu incelemesi; VERBİS yükümlülüğünün değerlendirilmesi.
