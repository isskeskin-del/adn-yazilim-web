-- Kodla etkinleştirme, kurulumlar ve imzalı iptal listesi (ADN_ERP_84 L4). Tekrar çalıştırılabilir; kod gönderilmeden ÖNCE uygulanır.
CREATE TABLE IF NOT EXISTS etkinlestirme_kodlari (
  id TEXT PRIMARY KEY,
  musteri_id TEXT NOT NULL REFERENCES musteriler(id) ON DELETE CASCADE,
  ozet TEXT NOT NULL UNIQUE,               -- SHA-256; kodun kendisi saklanmaz
  ipucu TEXT NOT NULL,                     -- son 4 hane
  tur TEXT NOT NULL CHECK (tur IN ('yeni', 'baglanti')),
  firma_id TEXT,                           -- yalnız 'baglanti': lisansı olan firma
  paket_kodu TEXT,                         -- yalnız 'yeni': kod kullanılınca açılacak talebin içeriği
  moduller TEXT,
  max_kullanici INTEGER,
  bitis TEXT,
  aciklama TEXT,
  kullanici_id TEXT NOT NULL,
  olusturan TEXT NOT NULL,
  olusturma TEXT NOT NULL,
  son_kullanma TEXT NOT NULL,
  kullanildi TEXT,
  iptal TEXT
);
CREATE INDEX IF NOT EXISTS ix_etkinlestirme_musteri ON etkinlestirme_kodlari(musteri_id);

CREATE TABLE IF NOT EXISTS kurulumlar (
  id TEXT PRIMARY KEY,
  musteri_id TEXT NOT NULL REFERENCES musteriler(id) ON DELETE CASCADE,
  firma_id TEXT NOT NULL,
  kod_id TEXT NOT NULL UNIQUE,             -- bir kod bir kez kullanılır
  belirtec_ozet TEXT NOT NULL UNIQUE,      -- SHA-256; belirteci ERP üretir, yalnız kendi lisansını okur
  talep_lisans_id TEXT,
  unvan TEXT NOT NULL,
  surum TEXT NOT NULL,
  kullanici_sayisi INTEGER NOT NULL,
  yuklu_lisans_id TEXT,
  ilk TEXT NOT NULL,
  son TEXT NOT NULL,
  iptal TEXT
);
CREATE INDEX IF NOT EXISTS ix_kurulum_musteri ON kurulumlar(musteri_id);
CREATE INDEX IF NOT EXISTS ix_kurulum_firma ON kurulumlar(firma_id);

CREATE TABLE IF NOT EXISTS kurulum_bilgisayarlari (
  kurulum_id TEXT NOT NULL REFERENCES kurulumlar(id) ON DELETE CASCADE,
  makine TEXT NOT NULL,                    -- bilgisayarın tek yönlü özeti (ERP üretir)
  sunucu INTEGER NOT NULL,                 -- 1: veritabanı bu bilgisayarda
  ilk TEXT NOT NULL,
  son TEXT NOT NULL,
  PRIMARY KEY (kurulum_id, makine)
);

CREATE TABLE IF NOT EXISTS iptal_listesi (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  belge TEXT NOT NULL,                     -- Lisans Stüdyosu'nda imzalanmış liste
  imza_zamani TEXT NOT NULL,
  olusturma TEXT NOT NULL
);
