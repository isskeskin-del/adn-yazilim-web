# Yönetim Paneli — Canlıya Geçiş Rehberi (adnyazilim.com)

> Bu rehber **hazırlıktır**. Bu adımların hiçbiri yapılmadı: Cloudflare hesabı, D1/R2 oluşturma, gizli değişkenler, DNS ve yayın kullanıcı kararıdır. Ücretsiz plan yeterlidir (bkz. `reports/PHASE_09_YONETIM_PANELI.md` §D); hiçbir adım ödeme gerektirmez.

## 0. Mimari, tek paragraf

Site statik kalır (Next.js `output: "export"` → `out/`). Panel `/admin/` altında aynı statik derlemenin parçasıdır; verisini yalnız `/api/yonetim/*` uçlarından alır. Bu uçlar Cloudflare Pages Functions (`functions/` → `sunucu/`) içinde çalışır, içerik **D1**'de, görseller **R2 `MEDYA`**'da, demo kurulum dosyaları **R2 `DEMO`**'da tutulur. Panelde "Siteyi güncelle" denince Pages **deploy hook** tetiklenir; derleme `scripts/icerik-cek.mjs` ile yayındaki içeriği çeker ve siteyi yeniden üretir. Yani ziyaretçi her zaman statik, hızlı sayfa görür; veritabanı ziyaretçi isteğinde çalışmaz (yalnız form, demo indirme ve medya sunumu Function'dır).

## 1. Cloudflare kaynakları (bir kez)

Komutlar `wrangler` ile yerelden ya da Cloudflare panelinden yapılabilir. Hesaba giriş: `npx wrangler login`.

```bash
npx wrangler d1 create adn-yazilim-yonetim          # çıktıdaki database_id → wrangler.toml
npx wrangler r2 bucket create adn-yazilim-medya
npx wrangler r2 bucket create adn-yazilim-demo
npx wrangler d1 migrations apply DB --remote         # 0001 şema + 0002 sistem sayfaları/kategori/makale tohumu
```

- `wrangler.toml` içindeki `database_id = "00000000-…"` yer tutucusunu gerçek kimlikle değiştirin (bu kimlik sır değildir).
- Pages projesi → Settings → Bindings: `DB` (D1), `MEDYA` ve `DEMO` (R2) bağlamalarının görüldüğünü doğrulayın. `wrangler.toml` `pages_build_output_dir` içerdiği için Pages bunu kendisi okur.
- **R2 kovaları herkese açık YAPILMAZ.** Görseller `/medya/*`, demo dosyaları `/api/demo/indir/*` üzerinden Function ile sunulur (sayaç, arşiv kontrolü, güvenli başlıklar için).

## 2. Ortam değişkenleri

Pages → Settings → Variables and Secrets. **Secret** olarak girilenler bir daha görüntülenemez; bir parola yöneticisinde saklayın. Değer üretmek için:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

| Değişken | Tür | Gerekli | Açıklama |
|---|---|---|---|
| `KURULUM_ANAHTARI` | Secret | İlk kurulumda | ≥24 karakter. İlk yönetici yalnız bununla açılır. Kurulumdan sonra silinebilir (kurulum zaten bir kez yapılır, ikinci deneme 409). |
| `YAYIN_OKUMA_ANAHTARI` | Secret + **derleme değişkeni** | Evet | ≥24. `/api/yayin/paket` yalnız bununla okunur. Aynı değer Build → Environment variables'a da girilir. |
| `ICERIK_KAYNAK_URL` | Derleme değişkeni | Evet | `https://adnyazilim.com` — derleme içeriği buradan çeker. **Çekme başarısız olursa derleme durur** (eski site yayında kalır, yarım site çıkmaz). |
| `YAYIN_TETIK_URL` | Secret | Evet | Pages → Settings → Builds → Deploy hooks → yeni kanca adresi. Panel bunu en sık 3 dakikada bir, günde en çok 15 kez çağırır. |
| `IP_TUZU` | Secret | Evet | Başvuru/denetim kayıtlarında IP yerine tuzlu özet saklanır. |
| `IKI_ADIM_ANAHTARI` | Secret | Lisanslar için | ≥32 karakter. Yöneticilerin iki adımlı doğrulama anahtarları veritabanında bununla şifrelenir. **Sonradan değiştirilirse kurulu doğrulamalar açılamaz.** |
| `LISANS_GENEL_ANAHTAR` | `wrangler.toml` (açık) | Lisanslar için | Lisans Stüdyosu'nun **AÇIK** anahtarı (`genel_anahtar.pem` içeriği). Özel anahtar siteye asla girilmez. Yoksa yalnız lisans kaydı çalışmaz (503). |
| `YEDEK_ANAHTARI` | Secret | İsteğe bağlı | `npm run yedek` betiği için salt okunur yedek ucu. |
| `IZINLI_KOKENLER` | Değişken | Evet | `https://adnyazilim.com,https://www.adnyazilim.com` |
| `SITE_URL` | Değişken | Evet | `https://adnyazilim.com` (`wrangler.toml`'da var) |
| `OTURUM_BOSTA_DK` / `OTURUM_AZAMI_SAAT` | Değişken | Hayır | Varsayılan 120 dk / 12 saat. |
| `RESEND_API_KEY`, `TALEP_ALICI`, `TALEP_GONDEREN` | Secret | İsteğe bağlı | Başvuru bildirimi + parola sıfırlama e-postası. Yoksa başvurular yine **kaydedilir**, yalnız e-posta gitmez; sıfırlama bağlantısını yönetici panelden üretir. |
| `TALEP_WEBHOOK_URL`, `TALEP_WEBHOOK_ANAHTAR` | Secret | İsteğe bağlı | E-posta yerine/yanında webhook bildirimi. |
| `TURNSTILE_SECRET` + `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Secret + derleme | İsteğe bağlı | Formda Cloudflare Turnstile (ücretsiz). |
| `SUNUCU_SHA_DOGRULA=1` | Değişken | Hayır | **Yalnız Workers Paid** (aylık 5 $) planda açın: demo SHA-256'sı sunucuda hesaplanır. Ücretsiz planda tarayıcı dosyayı geri indirip doğrular. |

Kodda hiçbir sır yoktur; `.env.example` ve `.dev.vars.example` yalnız adları listeler. Yerel geliştirmede `.dev.vars` (depoya girmez) kullanılır.

## 3. İlk yönetici (güvenli kurulum)

1. Değişkenler girildikten sonra bir derleme alın (Deployments → Retry ya da deploy hook).
2. `https://adnyazilim.com/admin/kurulum/` → kurulum anahtarı + kullanıcı adı + ad + e-posta + parola (≥12 karakter; yaygın parolalar ve kullanıcı adını içerenler reddedilir).
3. `admin`, `administrator`, `root` vb. tahmin edilebilir adlar **kabul edilmez**. Varsayılan hesap yoktur.
4. Giriş yapın → **Hesabım** ekranından oturumları görün. İsterseniz `KURULUM_ANAHTARI`'nı silin.
5. Ek kullanıcılar: **Kullanıcılar** → yeni kullanıcı (rol: Yönetici / Editör). Parola yöneticinin eline geçmez; tek kullanımlık, süreli bir "parola belirleme" bağlantısı üretilir ve kişiye güvenli kanaldan iletilir.

## 4. Cloudflare güvenlik ayarları (ücretsiz)

- **Rate limiting rule** (ücretsiz planda 1 kural): `/api/yonetim/giris` ve `/api/talep` POST için IP başına 10 sn'de 5 → Block. Uygulama içi sınırlar zaten var (giriş: kullanıcı başına 15 dk'da 5, IP başına 20; form: IP başına 10 dk'da 5) — bu kural kenarda ek katmandır.
- **Cloudflare Access (isteğe bağlı, 50 kullanıcıya kadar ücretsiz)**: `/admin/*` ve `/api/yonetim/*` önüne e-posta doğrulaması koymak ikinci bir kapı sağlar. Panelin kendi oturumu bundan bağımsız çalışır.
- "Always Use HTTPS" açık; `www` → çıplak alan adı yönlendirmesi (bkz. `docs/DEPLOYMENT_GUIDE.md` §3).

## 5. DNS

Pages projesine özel alan adı eklemek (Custom domains) ve alan adının Cloudflare'e taşınması **kullanıcı onayı** gerektirir. **Yapıldı (2026-12-23, onaylı):** ad sunucuları emily/lamar.ns.cloudflare.com, eski: cosmos/nova.dns-parking.com. Not: çıplak alan adı (`adnyazilim.com`) Pages'e yalnız alan adı Cloudflare bölgesi olunca (ad sunucuları Cloudflare'de) bağlanır; dışarıdaki DNS'te CNAME ile yalnız alt alan adı (`www.adnyazilim.com` → `<proje>.pages.dev`) bağlanabilir. Ad sunucusu taşınmadan önce kurumsal e-posta kayıtları (MX, SPF/TXT, DKIM, DMARC, autodiscover/autoconfig CNAME) yeni bölgede birebir olmalı; alan adı kayıt firmasında DNSSEC açıksa önce kapatılır.

## 6. Yayın akışı (günlük kullanım)

1. Panelde sayfa/makale düzenle → **Taslağı kaydet** (site değişmez).
2. **Önizleme** sekmesi sitedeki işleyiciyle aynı çıktıyı gösterir.
3. **Yayınla** → içerik "yayında" olur ama site henüz değişmedi; üstte "Siteyi güncelle (n)" sayacı belirir.
4. **Siteyi güncelle** → deploy hook → yaklaşık 1–3 dk sonra site güncellenir. **Yayın** ekranı son derlemeleri gösterir.
5. Bir yayın hatalıysa: içeriğin **Sürüm geçmişi**nden önceki sürümü geri alıp yeniden yayınlayın ya da Pages → Deployments → önceki derleme → **Rollback** (anında, derleme gerekmez).

Demo sürümleri derleme beklemez: yayınlanınca `/api/demo/guncel` ve indirme ucu hemen yeni sürümü verir. Sitedeki sürüm kartı ise bir sonraki derlemede güncellenir.

## 7. Geri dönüş planı

| Sorun | Hızlı çözüm |
|---|---|
| Yeni derleme bozuk | Pages → Deployments → önceki → Rollback |
| Yanlış içerik yayınlandı | Panel → içerik → Sürüm geçmişi → geri al → Yayınla → Siteyi güncelle |
| Veritabanı bozuldu / yanlış toplu işlem | D1 Time Travel (son 7 gün, ücretsiz): `npx wrangler d1 time-travel restore adn-yazilim-yonetim --timestamp=<ISO>`; ya da panel → Yedekleme → JSON yedekten geri yükle |
| Hatalı demo sürümü | Panel → ADN ERP demo → önceki sürüm → "Geri al ve güncel yap" |
| Panel tamamen erişilemez | Site statik olduğu için etkilenmez. `functions/admin/_middleware.ts` kapısı açık kalmaz: oturum doğrulanamazsa giriş sayfasına yönlendirir. |
| Panel geçici kapatılmalı | `KURULUM_ANAHTARI` zaten silinmişse, Pages → Functions → `DB` bağlamasını kaldırın: tüm yönetim uçları çalışmaz, statik site yayında kalır. |

## 7a. Lisanslar bölümünü canlıya alma (sıra önemli)

1. `npx wrangler d1 migrations apply DB --remote` → `0004_lisanslama.sql`. **Kod gönderilmeden ÖNCE uygulanır**: oturum denetimi `iki_adim` tablosunu okur, tablo yoksa kimse panele giremez.
2. Cloudflare'de `IKI_ADIM_ANAHTARI` girilir; `LISANS_GENEL_ANAHTAR` `wrangler.toml` içindedir (gizli değildir).
3. Kod gönderilir (main'e push → derleme).
4. Panel → **Hesabım** → iki adımlı doğrulama kurulur; 8 kurtarma kodu güvenli yere yazılır.
5. **Lisanslar** ekranının altındaki parmak izi, Lisans Stüdyosu'ndakiyle karşılaştırılır.

**Lisans Stüdyosu bağlantısı (L3):** `0005_studyo_baglantisi.sql` da kod gönderilmeden ÖNCE uygulanır. Sonra panel → Lisanslar → **Stüdyo bağlantısı** → anahtar oluşturulur, Stüdyo 2.2.0+ → **8 · Site Talepleri** → "Bağlantı anahtarını gir". Anahtar 365 gün geçerlidir; yalnız bekleyen talebi okur ve onun imzalı lisansını yazar. Bilgisayar kaybolursa aynı ekrandan **Kaldır**.

Telefon ve kurtarma kodları kaybolursa: iki adımlı doğrulaması açık başka bir yönetici Kullanıcılar ekranından sıfırlar. Başka yönetici yoksa son çare, Cloudflare hesabı sahibinin doğrulamayı veritabanından silmesidir (parola yine gerekir):

```bash
npx wrangler d1 execute DB --remote --command "DELETE FROM iki_adim WHERE kullanici_id = (SELECT id FROM kullanicilar WHERE kullanici_adi = 'KULLANICI-ADI')"
```

**30 günlük deneme (ADN_ERP_140):** sıra `0007_deneme.sql` (D1), Lisans Stüdyosu 2.5.0, sonra site kodu. Eski Stüdyo deneme talebini reddeder.

**Kodla etkinleştirme (L4):** `0006_etkinlestirme.sql` kod gönderilmeden ÖNCE uygulanır (panel özeti ve yedek yeni tabloları okur). Yeni gizli değer gerekmez. Müşteri tarafı 0191'i içeren ERP paketini ister.

Paneldeki "İptal et" tek başına programı durdurmaz: Stüdyo 2.3.0+ → 8 · Site Talepleri → "İptalleri imzala ve gönder" gerekir. Siteye bağlı program en geç bir haftada salt okunura döner; bağlı olmayan program etkilenmez.

## 8. Yayın öncesi denetim listesi

- [ ] `npm run verify` hatasız (tip, lint, birim, sunucu, derleme, site testleri)
- [ ] `npm run test:e2e` yerelde 21/21 (boş yerel veritabanıyla; bkz. dosya başı)
- [ ] `npm audit` 0 açık
- [ ] D1/R2 oluşturuldu, migration `--remote` uygulandı, `database_id` yazıldı
- [ ] Tüm Secret'lar girildi; `.dev.vars` depoda değil
- [ ] İlk yönetici kuruldu, `KURULUM_ANAHTARI` silindi
- [ ] Bir test yazısı yayınlanıp "Siteyi güncelle" ile sitede görüldü, sonra kaldırıldı
- [ ] Yedekleme ekranından bir JSON yedek indirildi ve güvenli yerde saklandı
