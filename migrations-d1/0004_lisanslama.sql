-- Lisanslama (müşteri, talep, imzalı lisans, olay) ve panel hesapları için iki adımlı doğrulama (2026-12-23, ADN_ERP_84 L2).
-- Tekrar çalıştırılabilir. CANLIDA KOD GÖNDERİLMEDEN ÖNCE uygulanır: oturum denetimi iki_adim tablosunu okur.
-- Site lisans İMZALAMAZ; burada yalnız Lisans Stüdyosu'nda imzalanmış ve imzası doğrulanmış belgeler tutulur.

CREATE TABLE IF NOT EXISTS iki_adim (
  kullanici_id TEXT PRIMARY KEY REFERENCES kullanicilar(id) ON DELETE CASCADE,
  gizli TEXT NOT NULL,                     -- AES-GCM ile şifreli (IKI_ADIM_ANAHTARI); düz metin yazılmaz
  etkin TEXT,                              -- NULL: kurulum başladı, kodla doğrulanmadı
  son_adim INTEGER NOT NULL DEFAULT 0,     -- son kullanılan zaman adımı: aynı kod ikinci kez kabul edilmez
  olusturma TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS iki_adim_kurtarma (
  ozet TEXT PRIMARY KEY,                   -- SHA-256; kodun kendisi saklanmaz
  kullanici_id TEXT NOT NULL REFERENCES kullanicilar(id) ON DELETE CASCADE,
  kullanildi TEXT
);
CREATE INDEX IF NOT EXISTS ix_iki_adim_kurtarma ON iki_adim_kurtarma(kullanici_id);

CREATE TABLE IF NOT EXISTS musteriler (
  id TEXT PRIMARY KEY,
  unvan TEXT NOT NULL,
  yetkili TEXT,
  eposta TEXT,
  telefon TEXT,
  vergi_no TEXT,
  sehir TEXT,
  notlar TEXT,
  durum TEXT NOT NULL DEFAULT 'aday' CHECK (durum IN ('aday', 'aktif', 'pasif')),
  basvuru_id TEXT,                         -- bilerek yabancı anahtar değil: başvuru yedekten geri yüklenirken bağ kopmasın
  arama TEXT NOT NULL DEFAULT '',          -- Türkçe küçük harfli arama metni
  olusturma TEXT NOT NULL,
  guncelleme TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS ux_musteri_basvuru ON musteriler(basvuru_id) WHERE basvuru_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS lisanslar (
  id TEXT PRIMARY KEY,                     -- imzalı belgedeki lisans_id
  musteri_id TEXT NOT NULL REFERENCES musteriler(id),
  firma_id TEXT NOT NULL,                  -- müşterinin ERP'sindeki firma kimliği
  unvan TEXT NOT NULL,
  tur TEXT NOT NULL,
  paket_kodu TEXT NOT NULL,
  paket_surumu INTEGER NOT NULL,
  moduller TEXT NOT NULL,                  -- JSON dizi
  max_kullanici INTEGER NOT NULL,
  baslangic TEXT NOT NULL,
  bitis TEXT NOT NULL,                     -- 9999-12-31: ömür boyu
  guncelleme_bitis TEXT,
  imza_zamani TEXT NOT NULL,
  belge TEXT NOT NULL,                     -- imzalı belge (yük + imza)
  durum TEXT NOT NULL DEFAULT 'aktif' CHECK (durum IN ('aktif', 'degistirildi', 'iptal')),
  iptal_nedeni TEXT,
  yukleyen TEXT,
  olusturma TEXT NOT NULL,
  guncelleme TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS ux_lisans_aktif_firma ON lisanslar(firma_id) WHERE durum = 'aktif';
CREATE INDEX IF NOT EXISTS ix_lisans_musteri ON lisanslar(musteri_id);

CREATE TABLE IF NOT EXISTS lisans_talepleri (
  id TEXT PRIMARY KEY,
  lisans_id TEXT NOT NULL UNIQUE,
  musteri_id TEXT NOT NULL REFERENCES musteriler(id),
  firma_id TEXT NOT NULL,
  unvan TEXT NOT NULL,
  tur TEXT NOT NULL,
  paket_kodu TEXT NOT NULL,
  moduller TEXT NOT NULL,
  max_kullanici INTEGER NOT NULL,
  baslangic TEXT NOT NULL,
  bitis TEXT NOT NULL,
  guncelleme_bitis TEXT,
  kaynak TEXT NOT NULL CHECK (kaynak IN ('panel', 'dosya')),
  durum TEXT NOT NULL DEFAULT 'bekliyor' CHECK (durum IN ('bekliyor', 'tamamlandi', 'iptal')),
  aciklama TEXT,
  olusturan TEXT,
  olusturma TEXT NOT NULL,
  guncelleme TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS ux_talep_bekleyen_firma ON lisans_talepleri(firma_id) WHERE durum = 'bekliyor';
CREATE INDEX IF NOT EXISTS ix_talep_musteri ON lisans_talepleri(musteri_id);

CREATE TABLE IF NOT EXISTS lisans_olaylari (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  musteri_id TEXT NOT NULL REFERENCES musteriler(id) ON DELETE CASCADE,
  lisans_id TEXT,
  olay TEXT NOT NULL,
  kullanici_adi TEXT,
  zaman TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_lisans_olay_musteri ON lisans_olaylari(musteri_id, id);
