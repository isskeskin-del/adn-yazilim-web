-- Lisans Stüdyosu bağlantısı (ADN_ERP_84 L3). Tekrar çalıştırılabilir; kod gönderilmeden ÖNCE uygulanır.
-- Anahtarın yalnız özeti saklanır. Bu anahtar panele giriş sağlamaz: bekleyen talebi okur, o talebin imzalı lisansını yazar.
CREATE TABLE IF NOT EXISTS studyo_baglantilari (
  id TEXT PRIMARY KEY,
  ad TEXT NOT NULL,
  ozet TEXT NOT NULL UNIQUE,               -- SHA-256
  kullanici_id TEXT NOT NULL REFERENCES kullanicilar(id) ON DELETE CASCADE,
  olusturma TEXT NOT NULL,
  bitis TEXT NOT NULL,
  son_kullanim TEXT,
  iptal TEXT
);
