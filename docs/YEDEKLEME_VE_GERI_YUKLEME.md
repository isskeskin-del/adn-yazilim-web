# Yedekleme ve Geri Yükleme — ADN Yazılım web sitesi yönetim paneli

> Kapsam: panel içeriği (D1), görseller (R2 `MEDYA`), demo kurulum dosyaları (R2 `DEMO`). Site kodu ayrıca kendi deposunda/klasöründe yedeklenir. ADN ERP veritabanıyla hiçbir bağı yoktur.

## 1. Ne, nerede, nasıl yedeklenir

| Veri | Nerede | Yedek yöntemi | Geri yükleme |
|---|---|---|---|
| Sayfalar, makaleler, kategoriler, etiketler, ayarlar, yönlendirmeler, medya kayıtları, başvurular ve notları, demo sürüm kayıtları, içerik geçmişi | D1 | (a) **D1 Time Travel**: Cloudflare 7 gün boyunca dakika hassasiyetinde otomatik tutar (ücretsiz plan). (b) **Panel → Yedekleme → Yedeği indir** (JSON). (c) `npm run yedek` (zamanlanmış dışa yedek). | (a) `wrangler d1 time-travel restore` (b) Panel → Yedekleme → Yedekten geri yükle |
| Denetim kaydı (işlem günlüğü) | D1 `denetim` | JSON yedeğin `denetim` alanında **arşiv olarak** (en yeni 50.000 satır) + D1 Time Travel | JSON'dan **geri yüklenmez** (günlük değiştirilemez kalmalı); yalnız Time Travel tüm veritabanıyla birlikte döndürür |
| Her içeriğin önceki sürümleri | D1 `revizyonlar` | Her kayıtta/yayında otomatik | İçerik ekranı → **Sürüm geçmişi** → Geri al |
| Görseller | R2 `MEDYA` | `npm run yedek` yayındaki/kayıtlı medyayı `yedekler/<zaman>/medya/` altına indirir | Panel → Medya → yeniden yükle (ya da `wrangler r2 object put`) |
| Demo kurulum dosyaları | R2 `DEMO` | **İndirilmez** (büyük). `demo-dosyalari.tsv` anahtar + boyut + SHA-256 listeler. Özgün kurulum dosyalarını kendi arşivinizde saklayın. | Panel → ADN ERP demo → sürüm → Dosyayı değiştir (SHA-256 aynı olmalı) |
| Kullanıcı hesapları ve parolalar | D1 (PBKDF2 özeti) | JSON yedekte **yoktur** (yalnız Time Travel). Oturumlar, sıfırlama belirteçleri ve hız sınırı sayaçları da yedeğe girmez. | Geri yüklemede mevcut kullanıcılar korunur |

## 2. Panelden yedek ve geri yükleme

**Yedek al:** Panel → Yedekleme → *Yedeği indir*. Dosya `adn-yazilim-yedek-<tarih>.json`. Yalnız **Yönetici** rolü görebilir. İşlem denetim kaydına yazılır.

**Geri yükle:**
1. Panel → Yedekleme → *Yedekten geri yükle* → JSON dosyasını seçin. Dosya önce tarayıcıda okunur: yedek tarihi ve tablo başına satır sayısı gösterilir.
2. Parolanızı yeniden girin ve onay kutusuna `GERİ YÜKLE` yazın.
3. Sunucu **önce mevcut durumu** R2'ye `_yedek/geri-yukleme-oncesi-<zaman>.json` adıyla kaydeder. Bu önek herkese açık sunulmaz. Ardından yedeği tek işlemde (D1 batch) uygular; yarıda kalmaz.
4. Ekrandaki "Önceki durum yedekleri" listesi bu güvenlik kopyalarını gösterir. Yanlış dosya yüklediyseniz oradan indirip aynı yolla geri dönebilirsiniz.
5. Ardından **Siteyi güncelle** ile siteyi yeni içerikle derleyin.

Geri yüklemeden **etkilenmeyenler:** kullanıcı hesapları ve parolaları, aktif oturumlar, denetim kaydı, R2 dosyaları. Medya kaydı yedekte olup dosyası R2'de olmayan görseller panelde "dosya eksik" görünür.

## 3. Zamanlanmış dışa yedek (`npm run yedek`)

D1 Time Travel 7 günle sınırlıdır ve Cloudflare hesabının içindedir. Hesaptan bağımsız bir kopya için:

```bash
# Ortam değişkenleri (gerçek değerleri komut geçmişine yazmamak için bir .env dosyasından ya da görev zamanlayıcının gizli alanından verin)
YEDEK_KAYNAK_URL=https://adnyazilim.com
YEDEK_ANAHTARI=<sunucudaki YEDEK_ANAHTARI>
YEDEK_KLASORU=D:/Yedekler/adn-site     # varsayılan ./yedekler (depoya girmez)
npm run yedek
```

Çıktı: `<klasör>/<zaman>/icerik.json` (panel yedeğiyle aynı biçim), `medya/…`, `demo-dosyalari.tsv`. `YEDEK_ANAHTARI` yalnız `/api/yedek/betik` ucunu açar; panele giriş sağlamaz, yazma yetkisi yoktur. Windows Görev Zamanlayıcı ile günlük çalıştırılması ve klasörün ayrıca (harici disk/bulut) kopyalanması önerilir. Eski yedeklerin silinmesi kullanıcı kararıdır.

## 4. D1 Time Travel (hesap içi, 7 gün)

```bash
npx wrangler d1 time-travel info adn-yazilim-yonetim                                 # geçerli yer imi
npx wrangler d1 time-travel restore adn-yazilim-yonetim --timestamp=2026-12-22T10:00:00Z
```

Geri yükleme tüm veritabanını o ana döndürür: sonrasında gelen başvurular da gider. Öncesinde panelden bir JSON yedek alın.

## 5. Geri yükleme testi (düzenli yapılmalı)

Bir yedek ancak geri yüklenebildiği kanıtlanınca yedektir. Otomatik kanıtlar:

- `npm run test:sunucu` → `tests/sunucu/basvuru-demo-yedek.test.ts`: yedek al → veriyi değiştir → geri yükle → ilk duruma dönüldüğünü ve önceki durum yedeğinin R2'ye yazıldığını doğrular. Ayrıca yanlış parola, eksik onay ve bozuk dosyanın reddini de denetler.
- `npm run test:e2e` → S18: aynı akış gerçek tarayıcıda, panel ekranından.

Elle tatbikat (üç ayda bir önerilir): yerelde boş bir ortam kurun (`npx wrangler d1 migrations apply DB --local`, `npx wrangler pages dev out`), ilk yöneticiyi oluşturun, canlıdan indirdiğiniz JSON yedeği panelden geri yükleyin, sayfa ve makale sayılarının canlıyla aynı olduğunu kontrol edin. Gerçek başvuru verisi içerdiği için bu yerel kopyayı iş bitince silin (KVKK).

## 6. KVKK notu

Yedekler başvuru sahiplerinin kişisel verilerini içerir. Yedek klasörüne erişimi sınırlayın; saklama süresi dolan başvuruları panelden anonimleştirmeniz, eski yedeklerdeki kopyaları ortadan kaldırmaz. Yedek saklama süresini aydınlatma metnindeki süreyle uyumlu belirleyin (hukukçu görüşüyle). Bu doküman hukuki uyum iddiası taşımaz.
