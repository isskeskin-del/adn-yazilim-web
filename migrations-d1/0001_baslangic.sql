-- ADN Yazılım yönetim paneli — D1 (SQLite) başlangıç şeması.
-- Tekrar çalıştırılabilir (IF NOT EXISTS). Zamanlar ISO-8601 UTC metin.

PRAGMA foreign_keys = ON;

-- ---------- Kimlik ----------
CREATE TABLE IF NOT EXISTS kullanicilar (
  id TEXT PRIMARY KEY,
  kullanici_adi TEXT NOT NULL UNIQUE COLLATE NOCASE,
  ad TEXT NOT NULL,
  eposta TEXT UNIQUE COLLATE NOCASE,
  rol TEXT NOT NULL DEFAULT 'editor' CHECK (rol IN ('yonetici', 'editor')),
  parola_ozeti TEXT,                 -- pbkdf2-sha256$iterasyon$tuz$ozet (base64)
  etkin INTEGER NOT NULL DEFAULT 1,
  parola_degisim TEXT,
  son_giris TEXT,
  olusturma TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS oturumlar (
  ozet TEXT PRIMARY KEY,             -- SHA-256(oturum belirteci); belirtecin kendisi saklanmaz
  kullanici_id TEXT NOT NULL REFERENCES kullanicilar(id) ON DELETE CASCADE,
  olusturma TEXT NOT NULL,
  son_etkinlik TEXT NOT NULL,
  bitis TEXT NOT NULL,
  ip_ozet TEXT,
  tarayici TEXT
);
CREATE INDEX IF NOT EXISTS ix_oturum_kullanici ON oturumlar(kullanici_id);

CREATE TABLE IF NOT EXISTS giris_denemeleri (
  anahtar TEXT NOT NULL,             -- 'ip:<ozet>' ya da 'ad:<kullanici_adi>'
  zaman TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_giris_deneme ON giris_denemeleri(anahtar, zaman);

CREATE TABLE IF NOT EXISTS sifirlama_belirtecleri (
  ozet TEXT PRIMARY KEY,
  kullanici_id TEXT NOT NULL REFERENCES kullanicilar(id) ON DELETE CASCADE,
  olusturma TEXT NOT NULL,
  bitis TEXT NOT NULL,
  kullanildi TEXT
);

-- ---------- Denetim ----------
CREATE TABLE IF NOT EXISTS denetim (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  zaman TEXT NOT NULL,
  kullanici_id TEXT,
  kullanici_adi TEXT,
  islem TEXT NOT NULL,
  hedef_tur TEXT,
  hedef_id TEXT,
  ayrinti TEXT,                      -- JSON; parola/belirteç gibi hassas alan YAZILMAZ
  ip_ozet TEXT
);
CREATE INDEX IF NOT EXISTS ix_denetim_zaman ON denetim(zaman);

-- ---------- İçerik ----------
-- tur: 'sistem' (kodda tanımlı sayfanın düzenlenebilir alanları) | 'ozel' (panelden oluşturulan sayfa)
CREATE TABLE IF NOT EXISTS sayfalar (
  id TEXT PRIMARY KEY,
  tur TEXT NOT NULL CHECK (tur IN ('sistem', 'ozel')),
  yol TEXT NOT NULL,                 -- '/hakkimizda/' (özel sayfada '/<slug>/')
  baslik TEXT NOT NULL,
  durum TEXT NOT NULL DEFAULT 'taslak' CHECK (durum IN ('taslak', 'yayinda', 'yayindan-kaldirildi')),
  menude INTEGER NOT NULL DEFAULT 0,
  sira INTEGER NOT NULL DEFAULT 100,
  taslak TEXT NOT NULL DEFAULT '{}', -- JSON: düzenlenen sürüm
  yayindaki TEXT,                    -- JSON: yayındaki sürüm (yayınlanınca taslaktan kopyalanır)
  yayin_tarihi TEXT,
  olusturma TEXT NOT NULL,
  guncelleme TEXT NOT NULL,
  guncelleyen TEXT,
  silindi TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS ux_sayfa_yol ON sayfalar(yol) WHERE silindi IS NULL;

CREATE TABLE IF NOT EXISTS kategoriler (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  ad TEXT NOT NULL,
  aciklama TEXT,
  sira INTEGER NOT NULL DEFAULT 100
);

CREATE TABLE IF NOT EXISTS etiketler (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  ad TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS makaleler (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL,
  baslik TEXT NOT NULL,
  durum TEXT NOT NULL DEFAULT 'taslak' CHECK (durum IN ('taslak', 'yayinda', 'yayindan-kaldirildi')),
  kategori_id TEXT REFERENCES kategoriler(id) ON DELETE SET NULL,
  taslak TEXT NOT NULL DEFAULT '{}',
  yayindaki TEXT,
  yayin_tarihi TEXT,
  olusturma TEXT NOT NULL,
  guncelleme TEXT NOT NULL,
  guncelleyen TEXT,
  silindi TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS ux_makale_slug ON makaleler(slug) WHERE silindi IS NULL;


-- Her kaydetmede tam anlık görüntü: geçmiş ve geri alma
CREATE TABLE IF NOT EXISTS revizyonlar (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  varlik_tur TEXT NOT NULL,          -- 'sayfa' | 'makale' | 'ayar'
  varlik_id TEXT NOT NULL,
  islem TEXT NOT NULL,               -- 'kaydet' | 'yayinla' | 'geri-al' ...
  veri TEXT NOT NULL,
  zaman TEXT NOT NULL,
  kullanici_adi TEXT
);
CREATE INDEX IF NOT EXISTS ix_revizyon_varlik ON revizyonlar(varlik_tur, varlik_id, id);

CREATE TABLE IF NOT EXISTS yonlendirmeler (
  id TEXT PRIMARY KEY,
  kaynak TEXT NOT NULL UNIQUE,       -- '/eski-yol/'
  hedef TEXT NOT NULL,
  kod INTEGER NOT NULL DEFAULT 301 CHECK (kod IN (301, 302)),
  not_metni TEXT,
  otomatik INTEGER NOT NULL DEFAULT 0,
  olusturma TEXT NOT NULL
);

-- Anahtar/değer ayarlar (kurumsal, ana sayfa, genel SEO). deger = JSON.
CREATE TABLE IF NOT EXISTS ayarlar (
  anahtar TEXT PRIMARY KEY,
  taslak TEXT NOT NULL,
  yayindaki TEXT,
  guncelleme TEXT NOT NULL,
  guncelleyen TEXT
);

-- ---------- Medya ----------
CREATE TABLE IF NOT EXISTS medya (
  id TEXT PRIMARY KEY,
  anahtar TEXT NOT NULL UNIQUE,      -- R2 nesne anahtarı
  dosya_adi TEXT NOT NULL,
  tur TEXT NOT NULL,                 -- MIME
  boyut INTEGER NOT NULL,
  genislik INTEGER,
  yukseklik INTEGER,
  alt_metin TEXT NOT NULL DEFAULT '',
  aciklama TEXT NOT NULL DEFAULT '',
  yukleyen TEXT,
  olusturma TEXT NOT NULL,
  silindi TEXT
);

-- ---------- Başvurular ----------
CREATE TABLE IF NOT EXISTS basvurular (
  id TEXT PRIMARY KEY,
  kategori TEXT NOT NULL CHECK (kategori IN ('genel', 'proje', 'demo', 'isbirligi', 'entegrasyon', 'diger')),
  durum TEXT NOT NULL DEFAULT 'yeni' CHECK (durum IN ('yeni', 'inceleniyor', 'geri-donus-bekleniyor', 'tamamlandi', 'arsiv')),
  ad TEXT NOT NULL,
  sirket TEXT,
  eposta TEXT NOT NULL,
  telefon TEXT,
  konu TEXT,
  mesaj TEXT,
  ek TEXT,                           -- JSON: türe özel alanlar (hizmet, bütçe, sektör...)
  kvkk_onay INTEGER NOT NULL,
  kvkk_metin_surumu TEXT,
  pazarlama_izni INTEGER NOT NULL DEFAULT 0,
  kaynak_sayfa TEXT,
  ip_ozet TEXT,
  olusturma TEXT NOT NULL,
  guncelleme TEXT NOT NULL,
  bildirim_durumu TEXT NOT NULL DEFAULT 'beklemede', -- beklemede | gonderildi | basarisiz | yapilandirilmamis
  bildirim_hata TEXT,
  anonimlestirme TEXT                -- KVKK: kişisel veriler silindiğinde zaman
);
CREATE INDEX IF NOT EXISTS ix_basvuru_durum ON basvurular(durum, olusturma);
CREATE INDEX IF NOT EXISTS ix_basvuru_kategori ON basvurular(kategori, olusturma);

CREATE TABLE IF NOT EXISTS basvuru_notlari (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  basvuru_id TEXT NOT NULL REFERENCES basvurular(id) ON DELETE CASCADE,
  metin TEXT NOT NULL,
  kullanici_adi TEXT,
  zaman TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS form_sayaclari (
  anahtar TEXT NOT NULL,
  zaman TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_form_sayac ON form_sayaclari(anahtar, zaman);

-- ---------- ADN ERP demo sürümleri ----------
CREATE TABLE IF NOT EXISTS demo_surumleri (
  id TEXT PRIMARY KEY,
  surum TEXT NOT NULL UNIQUE,        -- 18.0.0
  surum_tarihi TEXT NOT NULL,
  aciklama TEXT NOT NULL DEFAULT '',
  degisiklik_notlari TEXT NOT NULL DEFAULT '',
  durum TEXT NOT NULL DEFAULT 'taslak' CHECK (durum IN ('taslak', 'yukleniyor', 'yuklendi', 'dogrulandi', 'yayinda', 'arsiv')),
  guncel INTEGER NOT NULL DEFAULT 0,
  dosya_anahtari TEXT,
  dosya_adi TEXT,
  boyut INTEGER,
  sha256_beyan TEXT,                 -- yükleyen tarayıcının hesapladığı
  sha256_dogrulanan TEXT,            -- R2'den bağımsız okunarak hesaplanan
  dogrulama_yontemi TEXT,            -- 'sunucu' | 'tarayici-geri-indirme'
  dogrulama_zamani TEXT,
  yukleme_kimligi TEXT,              -- R2 çok parçalı yükleme kimliği
  indirme_sayisi INTEGER NOT NULL DEFAULT 0,
  yayin_tarihi TEXT,
  olusturma TEXT NOT NULL,
  guncelleme TEXT NOT NULL,
  guncelleyen TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS ux_demo_guncel ON demo_surumleri(guncel) WHERE guncel = 1;

-- ---------- Yayın (statik site yeniden derleme) ----------
CREATE TABLE IF NOT EXISTS yayin_olaylari (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tur TEXT NOT NULL,                 -- 'degisiklik' | 'derleme-istegi' | 'paket-alindi'
  zaman TEXT NOT NULL,
  ayrinti TEXT
);
