# FAZ 9 — Yönetim Paneli, CMS, SEO, Başvuru ve Demo Yönetimi (Final Rapor)

Tarih: 2026-12-22 · Klasör: `D:\ADN\adn-software-web` · Marka: **ADN Yazılım** (ürün markası ADN ERP)

> **Durum: KOŞULLU PASS.** Yerel Cloudflare emülasyonunda (wrangler/miniflare: gerçek D1-SQLite ve R2 davranışı) ve gerçek Chrome'da 21/21 kabul senaryosu geçti. Canlı Cloudflare hesabında hiçbir şey kurulmadı: deploy, DNS, alan adı ve ücretli hizmet kararları kullanıcıya ait (bkz. §F). Raporda gizli değer yoktur. Test verileri kurgusaldır.

---

## A. Mimari

```
Ziyaretçi ──► Cloudflare Pages (statik out/: 45 site sayfası + 22 panel ekranı, CSP'li)
                 │
                 ├─ /api/talep, /api/demo/*, /medya/*  ──► Pages Functions (sunucu/) ──► D1 · R2
                 ├─ /admin/*  ──► functions/admin/_middleware.ts (oturum yoksa 302 → giriş; fail-closed)
                 └─ /api/yonetim/*  ──► oturum + rol izni + CSRF ──► D1 (içerik) · R2 MEDYA · R2 DEMO

Panel "Siteyi güncelle" ──► Pages deploy hook ──► npm run build
                               └─ scripts/icerik-cek.mjs ── Bearer YAYIN_OKUMA_ANAHTARI ──► /api/yayin/paket (yalnız YAYINDAKİ içerik)
```

- **Yeni teknoloji yok:** Next.js 16 statik dışa aktarım korunuyor. Eklenenler aynı Cloudflare ailesinden: Pages Functions, D1 ve R2. Ziyaretçi her zaman statik sayfa görür, veritabanı sayfa isteğinde çalışmaz. Panel çökse bile site yayında kalır.
- **Taslak ve yayın ayrı tutulur:** her kayıtta `taslak` ve `yayindaki` JSON'ları ayrı saklanır. Her kayıt `revizyonlar` tablosuna sürüm yazar. Düzenlemede `surum` alanıyla iyimser kilit uygulanır; eşzamanlı ikinci kayıt 409 alır.
- **Paylaşılan doğrulama:** `src/lib/icerik-tipleri.ts` ve `src/lib/markdown.ts` hem panel önizlemesi hem site derlemesi hem de sunucu doğrulaması tarafından kullanılır. Önizleme, sitedekiyle aynı çıktıyı verir.
- **Kod büyüklüğü:**
  - Sunucu: `sunucu/` 2.036 satır, 89 rota.
  - Panel: `src/yonetim/` 1.010 satır, `src/app/admin/` 1.799 satır (22 ekran).
  - Testler: 1.484 satır (sunucu + e2e + birim).
- **İngilizceye hazırlık:** içerik tipleri dil alanı taşıyacak biçimde ayrık, site metinleri `src/lib/site.ts`/`src/content` içinde toplu. İngilizce sürüm **yapılmadı** (KISMEN, §E).

## B. Modüller (görev §4–§14)

| § | Modül | Panel ekranı | Ne yapılır |
|---|---|---|---|
| 4 | Genel bakış | `/admin/` | Yalnız gerçek sayılar: yayında/taslak sayfa ve makale, açık başvuru, demo talebi, güncel demo ve indirme sayısı, siteye aktarılmamış değişiklik, bildirim hatası uyarısı, son değişiklikler ve işlemler. Trafik ve sıralama **üretilmez**; Cloudflare Web Analytics, Search Console ve PageSpeed'e bağlantı verilir. |
| 5 | Kimlik doğrulama | `giris`, `kurulum`, `sifre-sifirla`, `hesabim`, `kullanicilar` | PBKDF2-SHA256 100 bin tur. Çerez `__Host-`, HttpOnly, Secure, SameSite=Strict. Oturum boşta 120 dk, en uzun 12 saat. Kaba kuvvet sınırı: kullanıcı başına 5, IP başına 20 deneme / 15 dk. İlk yönetici `KURULUM_ANAHTARI` ile açılır, `admin` benzeri adlar yasak. Sıfırlama bağlantısı tek kullanımlıktır ve adresin `#` kısmında taşınır. Kullanıcı oturumları görür ve kapatabilir. Roller: Yönetici / Editör. |
| 6 | Sayfalar | `sayfalar`, `sayfalar/duzenle` | 34 sistem sayfası (kodlu; SEO, başlık bölümü, kapak, ek bloklar ve menü düzenlenebilir, silinemez) + özel sayfalar. 7 blok türü var, **serbest HTML yok** (`html` bloğu 422 alır). Taslak, önizleme, yayın, sürüm geçmişi ve geri alma. Ayrılırken kaydedilmemiş değişiklik uyarısı çıkar. |
| 7 | Kaynak Merkezi | `makaleler`, `makaleler/duzenle`, `makaleler/kategoriler` | Kategori, etiket, kapak, yazar, özet, Markdown gövde, ilgili yazılar, canonical/OG. Adres değişince eski adres **otomatik 301** olur. Sitede kategori sayfaları vardır. |
| 8 | SEO | `seo` (genel / yönlendirmeler / site haritası ve robots) | Sayfa başına başlık, açıklama, robots, canonical, OG ve schema seçimi; arama sonucu (SERP) önizlemesi ve uzunluk sayaçları. Search Console, Bing ve GA kimlik alanları. 301/302 yönlendirme tablosu (döngü ve zincir denetimli). Sitemap noindex sayfaları çıkarır. **Sahte sıralama verisi yok.** |
| 9 | Medya | `medya` | R2'de tutulur. İçerik imzası doğrulanır (PNG/JPEG/WebP/AVIF/GIF/SVG/PDF), en fazla 10 MB. Büyük görseller tarayıcıda WebP'ye küçültülür. Betik ya da olay içeren SVG reddedilir. Sunum `CSP sandbox` ve `nosniff` ile yapılır. Her dosya için "nerede kullanılıyor" görünür; kullanımdaki dosya silinmez (409); kullanılmayanlar ayrı süzülür. Alt metin girilir. |
| 10 | Başvurular | `basvurular`, `basvurular/detay` | 6 kategori, 5 durum, iç notlar, arama ve süzgeç, CSV (formül enjeksiyonuna karşı korumalı). Kaynak sayfa kaydedilir. Spam koruması: bal küpü, en az 3 sn doldurma süresi, IP başına 10 dk'da 5, isteğe bağlı Turnstile. **Önce kayıt, sonra bildirim:** e-posta/webhook başarısız olsa da kayıt kalır; bildirim panelden yeniden denenir. KVKK için tek başvuru anonimleştirme ve saklama süresi dolanları (1–120 ay) toplu anonimleştirme. Hukuki uyum iddiası yok. |
| 11 | Demo sürümleri | `demo`, `demo/surum` | Sürüm, tarih, açıklama, changelog, dosya, boyut, SHA-256, indirme sayısı. Adımlar ayrı: oluştur → yükle (20 MB parçalı, en fazla 4 GiB, iptal edilebilir) → **doğrula** (tarayıcı SHA-256 = R2'den geri indirilen dosyanın SHA-256'sı) → yayınla. Doğrulanmamış sürüm yayınlanamaz (409). Arşivlenen sürüm indirilemez (404). Geri alma tek tıkla yapılır. **Tarayıcıya R2 anahtarı gitmez**; yükleme Function üzerinden R2 multipart ile yapılır. Site `/urunler/adn-erp/demo/` sayfasında sürümü, SHA-256'yı ve `certutil` ipucunu gösterir. |
| 12 | Ana sayfa / kurumsal | `ana-sayfa`, `kurumsal` | Ana sayfa bölümleri ve metinleri; marka adı, logo, favicon, iletişim, sosyal bağlantılar. Taslak → yayın akışı ve sürüm geçmişi var. Yalnız Yönetici kaydedebilir, Editör salt okur. |
| 13 | Tasarım | tümü | Yörünge kimliği (lacivert #0B1F44 / mavi #0066FF). Montserrat yalnız başlık ve logoda; tablo ve formlar sistem yazı tipinde (Segoe UI). Simgeli yan menü, kırıntı yolu, baş harfli kullanıcı rozeti, simgeli sayaç kartları, iki bölmeli giriş ekranı; işlem kayıtları okunur Türkçe adlarla. Mobilde 960 ve 560 px kırılımları, kayan menü ve yığılan tablolar. "Yapay zekâ paneli" görünümü yok. |
| 14 | Yedekleme | `yedek`, `denetim`, `yayin` | JSON yedek indirme ve geri yükleme (parola + "GERİ YÜKLE" onayı; önce mevcut durum R2'ye kopyalanır; tek işlemde uygulanır). `npm run yedek` ile zamanlanmış dışa yedek alınır. D1 Time Travel 7 gün geri dönüş sağlar. Denetim kaydı süzülebilir ve arşiv olarak yedeğe girer. Ayrıntı: `docs/YEDEKLEME_VE_GERI_YUKLEME.md`. |

## C. Güvenlik (§15)

| Konu | Uygulama | Kanıt |
|---|---|---|
| Kimlik / oturum | PBKDF2 100k; `__Host-` çerez; oturum DB'de SHA-256 özetiyle tutulur; boşta kalma ve en uzun süre sınırı | `tests/sunucu/kimlik.test.ts` 12 test, e2e S04 |
| RBAC | Her rota bir izin ister, izin rolden gelir, Yönetici-dışı ayar kaydı 403. Arayüz menüsü de izne göre süzülür ama **asıl koruma API'dedir** | e2e S16 (editör: 6 uçta 403) |
| Ekran gizleme | `/admin/*` ara katmanı oturumsuz isteği 302 ile yönlendirir; oturum doğrulanamazsa da yönlendirir (fail-closed) | e2e S01 |
| CSRF | Durum değiştiren her istek `x-adn-yonetim: 1` başlığı + `Origin` eşleşmesi ister; çerez SameSite=Strict | e2e S17 (başlıksız 403, yabancı köken 403) |
| XSS | Markdown'da ham HTML kaçırılır; bağlantı/görsel adresleri beyaz listeyle denetlenir (`javascript:`, `data:` ve `vbscript:` etkisiz). Serbest HTML bloğu yok. CSP her sayfada (satır içi betikler özetle; panelde dış kaynak yok) | `tests/unit/icerik-guvenligi.test.ts`, e2e S05 |
| SQLi | Tüm sorgular bağlı parametreyle (`?`); tablo ve sütun adları sabit listeden gelir | kod incelemesi + sunucu testleri |
| Hız sınırı | Giriş: kullanıcı başına 5, IP başına 20 / 15 dk (D1'de). Form: IP başına 5 / 10 dk. Yayın tetiği: 3 dk aralık, günde 15. Kenarda Cloudflare kuralı önerilir | e2e S17 (6. denemede 429) |
| Güvenli yükleme | İçerik imzası ile beyan edilen tür eşleşmeli (415); betikli SVG reddedilir (422); medya sunumu `sandbox` CSP'li; demo dosyası `attachment` ile sunulur | e2e S08 |
| Sırlar | Kodda sır yok. `.env.example` / `.dev.vars.example` yalnız adları içerir. Derlenmiş panel HTML'inde anahtar deseni olmadığı test edilir. IP'ler tuzlu özetle saklanır. Denetim kaydına parola veya belirteç yazılmaz | `tests/site/site.test.mjs` panel testi |
| Varsayılan hesap | Yok; admin/admin yok; `admin`, `root` gibi adlar 422 | e2e S03 |
| Bağımlılıklar | `npm audit`: **0 açık** (tüm bağımlılıklar dahil) | 2026-12-22 çıktısı |
| Gizlilik | Panel noindex, robots'ta kapalı, sitemap dışı; `x-robots-tag`, `X-Frame-Options: DENY`, `no-store` | site testi + e2e |

**Bilinen sınırlamalar:**
- Hız sınırı D1'dedir; dağıtık saldırıya karşı ek katman olarak Cloudflare Rate Limiting kuralı önerilir (ücretsiz, 1 kural).
- 2FA yok. İkinci kapı olarak Cloudflare Access (ücretsiz, 50 kullanıcı) önerilir.

## D. Maliyet (§16)

**Hedef ve sonuç:** aylık **0 TL**. Tüm bileşenler Cloudflare ücretsiz planında kalır.

| Kalem | Ücretsiz sınır (2026-12 Cloudflare belgeleri) | Bu sitenin tahmini kullanımı | Durum |
|---|---|---|---|
| Pages derleme | 500 derleme/ay | Panelin tavanı günde 15 → en kötü 450/ay; gerçekçi 20–60 | Uygun |
| Pages statik istek | Sınırsız, ücretsiz | Tüm site sayfaları | Uygun |
| Workers/Functions istek | 100.000/gün | Form + demo indirme + medya + panel: günde yüzler, birkaç bin | Uygun |
| Workers CPU | **10 ms/istek** (ara sıra aşıma esneklik var) | Çoğu uç < 3 ms. **Giriş (PBKDF2 100k) ölçümde ~17 ms** | **Risk — §E S04 notu** |
| D1 | Günde 5 milyon okuma, 100 bin yazma; 5 GB | Günde birkaç bin okuma, onlarca yazma; veri < 50 MB | Uygun |
| R2 | 10 GB depolama, ayda 1 milyon A, 10 milyon B işlem; **çıkış ücretsiz** | Görseller < 500 MB. Demo dosyası × arşivdeki sürüm sayısı (örn. 800 MB × 5 = 4 GB) | Uygun; eski sürümleri silmek alanı korur |
| Turnstile, Web Analytics, Access (≤50 kullanıcı) | Ücretsiz | İsteğe bağlı | Uygun |
| E-posta (Resend) | Ücretsiz katman var, koşulları değişebilir | İsteğe bağlı; yoksa sistem e-postasız çalışır | Kullanıcı kararı |

**Ücretli seçenek (yalnız gerekirse): Workers Paid, aylık 5 $.**
- CPU sınırını kaldırır; sunucu tarafı SHA-256 doğrulamasını (`SUNUCU_SHA_DOGRULA=1`) açar.
- Şunlarda düşünülmeli: girişte 1102 hatası görülürse ya da demo dosyaları çok büyürse.
- **Bu karar verilmedi; ödeme başlatılmadı.**

## E. Test sonuçları (§17)

### Otomatik paketler (2026-12-22, son çalıştırma)

| Paket | Sonuç |
|---|---|
| `tsc --noEmit` | Temiz |
| `eslint .` | 0 hata, 0 uyarı. Panel için 3 Next kuralı gerekçeyle kapalı: tam sayfa geçişi her sayfada oturum kapısını çalıştırsın diye bilinçli; görseller statik dışa aktarımda `<img>` |
| `npm test` (birim) | 16/16 |
| `npm run test:sunucu` (gerçek miniflare D1/R2) | 50/50 |
| `npm run build` | Başarılı: 67 sayfa CSP'li; paketsiz ve paketli derlemelerin ikisi de denendi |
| `npm run test:site` | 17/17. Panel sayfaları ayrı testle denetlenir (noindex, CSP, sitemap dışı, sır yok) |
| `npm audit` | 0 açık |
| `npm run test:e2e` (gerçek Chrome + `wrangler pages dev`, boş veritabanı) | **21/21**: `reports/kanit/faz09/sonuc.json` |

### Kabul senaryoları

Her senaryo gerçek tarayıcıda panel ekranından sürülür, sonuç API ile çapraz doğrulanır. Ekran görüntüleri: `reports/kanit/faz09/`.

| # | Senaryo | Sonuç | Kanıt |
|---|---|---|---|
| 1 | Yetkisiz kullanıcı panele giremez | **PASS** | `/admin/` → 302 giriş |
| 2 | Yönetim API'leri oturumsuz kapalı | **PASS** | 12 uç 401; yayın paketi anahtarsız 401 |
| 3 | Güvenli ilk yönetici kurulumu | **PASS** | yanlış anahtar 403, `admin` 422, ikinci kurulum 409 |
| 4 | Giriş + güvenli çerez | **KOŞULLU PASS** | Yerelde PASS (HttpOnly, Strict, Secure). Canlıda PBKDF2'nin 10 ms CPU sınırına takılmadığı ilk girişte doğrulanmalı; takılırsa Workers Paid |
| 5 | Sayfa oluşturma, taslak, SEO | **PASS** | `02-sayfa-onizleme.png`; `<script>` ve `javascript:` etkisiz |
| 6 | Sayfa yayınlama ve düzenleme | **PASS** | yayındaki içerik sabit kaldı, taslak ayrı düzenlendi, yeniden yayınlandı |
| 7 | Makale oluşturma ve yayınlama | **PASS** | `03-makale.png` |
| 8 | Görsel yükleme ve güvenlik | **PASS** | `04-medya.png`; kullanımdaki dosya 409, betikli SVG 422, sahte PNG 415 |
| 9 | İletişim formu → panel | **PASS** | `05-basvurular.png` |
| 10 | Başvuru durumu, not, CSV | **PASS** | `06-basvuru-detay.png` |
| 11 | Demo oluşturma ve parçalı yükleme | **PASS** | 25 MB, 2 parça |
| 12 | SHA-256 doğrulama | **PASS** | `07-demo-dogrulandi.png`; bağımsız Node özeti eşleşti; doğrulanmamış yayın 409 |
| 13 | Demo yayını, ziyaretçi indirmesi, sayaç | **PASS** | indirilen dosyanın özeti eşleşti, sayaç 1 |
| 14 | Arşivleme ve geri alma | **PASS** | `08-demo-liste.png`; arşiv 404, geri alma sonrası güncel 18.0.0 |
| 15 | Mobil görünüm | **PASS** | `09`–`11` (390 px): taşma yok, menü açılıyor. Uzun kullanıcı adının iki satıra kırılması görüldü, CSS ile düzeltildi |
| 16 | Rol yetkisi (editör) | **PASS** | 6 uçta 403; sıfırlama bağlantısı tek kullanımlık |
| 17 | CSRF ve kaba kuvvet | **PASS** | 403/403; 6. denemede 429 |
| 18 | Yedek ve geri yükleme | **PASS** | `12-yedek.png`; sonradan eklenen sayfa geri alındı |
| 19 | Hatalı işlemde veri kaybı yok | **PASS** | eşzamanlı kayıt 409, geçersiz blok 422; e-posta yokken başvuru kayıtlı |
| 20 | Yayın paketi yalnız yayındaki içeriği taşır | **PASS** | taslak pakette yok |
| 21 | Panelde konsol hatası yok | **PASS** | 0 |
| + | Panel → derleme → site zinciri | **PASS** | Paketli derlemede `/kabul-testi/`, makale ve demo 18.0.0 sitede ve sitemap'te; paketli site 17/17 |

### Doğrulanamayan kısımlar

| Alan | Durum | Neden |
|---|---|---|
| Gerçek e-posta gönderimi (Resend) ve sıfırlama e-postası | **KOŞULLU** | Ücretli/dış servis kullanılmadı. E-postasız yol (panelden bağlantı üretme) test edildi. |
| Turnstile | **KOŞULLU** | Kod hazır; site anahtarı yok. |
| Deploy hook gerçek tetiklenmesi | **KOŞULLU** | Sunucu testinde sahte uca istek ve sınırlar doğrulandı; gerçek Pages kancası yok. |
| Search Console / GA doğrulaması | **KOŞULLU** | Alanlar ve meta etiket üretimi hazır; canlı alan adı gerekir. |
| İngilizce sürüm | **KISMEN** | Yapı hazır, çeviri ve `/en/` rotaları yok. |
| Hukuki metinler ve şirket bilgisi | **KOŞULLU** (FAZ 8'den devreden) | `SIRKET` alanları kullanıcıda; metinler uyum iddiası taşımaz. |

**FAIL yok.**

## F. Canlıya geçiş

Adım adım rehber: **`docs/YONETIM_CANLIYA_GECIS.md`**. Özet:

1. **Cloudflare:** `wrangler d1 create`, iki R2 kovası, `d1 migrations apply --remote`, `wrangler.toml` `database_id`.
2. **Ortam değişkenleri:**
   - Secret olarak: `KURULUM_ANAHTARI`, `YAYIN_OKUMA_ANAHTARI`, `YAYIN_TETIK_URL`, `IP_TUZU`, isteğe bağlı `YEDEK_ANAHTARI`, `RESEND_*` ve `TURNSTILE_SECRET`.
   - Değişken olarak: `IZINLI_KOKENLER`, `SITE_URL`.
   - Derleme değişkeni olarak: `ICERIK_KAYNAK_URL`, `YAYIN_OKUMA_ANAHTARI`.
3. **DNS:** Pages özel alan adı / CNAME. **Kullanıcı onayı gerekir, yapılmadı.**
4. **İlk yönetici:** `/admin/kurulum/` + kurulum anahtarı. Ardından anahtar silinir.
5. **Yayın:** bir deneme içeriği yayınla → "Siteyi güncelle" → sitede gör → kaldır. İlk girişte Workers metriklerinde "Exceeded CPU" olmadığını kontrol et (S04 koşulu).
6. **Geri dönüş:**
   - Hatalı derleme: Pages Rollback.
   - Hatalı içerik: sürüm geçmişinden geri alma.
   - Veritabanı sorunu: D1 Time Travel (7 gün) ya da JSON yedekten geri yükleme.
   - Hatalı demo: "Geri al ve güncel yap".
   - Panel sorunu: site statik olduğu için etkilenmez.

### Yapılmayanlar (onay bekleyen)
- Deploy
- DNS ya da alan adı işlemleri
- Cloudflare hesabında kaynak oluşturma
- Ücretli plan
- Gerçek e-posta
- Git işlemleri

Bunların hiçbiri yapılmadı. Yerelde oluşturulan `.dev.vars` rastgele test sırları içerir, depoya girmez (`.gitignore`) ve canlıda **kullanılmamalıdır**.

### Bu fazda değişen / eklenen başlıca dosyalar
- **Sunucu:** `sunucu/*` (14 dosya), `functions/{api,medya,admin}`, `migrations-d1/0001–0002`, `wrangler.toml`.
- **Panel:** `src/yonetim/*` (10 dosya), `src/app/admin/**` (22 ekran).
- **Site:**
  - `src/lib/{kaynaklar,seo,sayfalar,markdown,icerik-tipleri,sistem-sayfalari}.ts`
  - kategori ve özel sayfa rotaları
  - `DemoSurumu.tsx`
  - logo ve favicon panelden okunuyor
- **Betikler:** `scripts/{icerik-cek,yonlendirme-yaz,d1-tohum,yedek-al,csp-ekle,rsc-duzle}.mjs`.
- **Testler:** `tests/sunucu/*`, `tests/unit/icerik-guvenligi.test.ts`, `tests/e2e/kabul.mjs`, `tests/site/site.test.mjs` (panel ayrımı + sistem sayfaları).
- **Dokümanlar:** `docs/YONETIM_CANLIYA_GECIS.md`, `docs/YEDEKLEME_VE_GERI_YUKLEME.md`, `.env.example`, `.dev.vars.example`.
- **Kaldırılan:** `/marka-secenekleri/` sayfası (seçenekler `docs/arsiv/`'de).
