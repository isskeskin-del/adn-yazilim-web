-- ADN ERP / ADN İK parola kurtarma (ADN_ERP_185). Tekrar çalıştırılabilir; kod gönderilmeden ÖNCE uygulanır.
-- Kurtarma kodları PAROLA_ANAHTARI ile şifreli; e-posta ve belirteçler yalnız özet olarak durur. Parola bu siteye hiç gelmez.
CREATE TABLE IF NOT EXISTS parola_kayitlari (
  kayit_no TEXT PRIMARY KEY,
  eposta_ozet TEXT NOT NULL,
  kodlar TEXT NOT NULL,
  silme_ozet TEXT NOT NULL,
  urun TEXT NOT NULL,
  onay_ozet TEXT,
  onay_denemesi INTEGER NOT NULL DEFAULT 0,
  olusturma TEXT NOT NULL,
  onay TEXT
);
CREATE TABLE IF NOT EXISTS parola_istekleri (
  ozet TEXT PRIMARY KEY,
  kayit_no TEXT NOT NULL REFERENCES parola_kayitlari(kayit_no) ON DELETE CASCADE,
  sira INTEGER NOT NULL,
  bitis TEXT NOT NULL,
  kullanildi TEXT
);
CREATE INDEX IF NOT EXISTS ix_parola_istekleri_kayit ON parola_istekleri (kayit_no);
