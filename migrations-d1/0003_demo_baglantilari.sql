-- Kişiye özel, süreli ADN ERP demo indirme bağlantıları (2026-12-22).
-- Belirtecin kendisi SAKLANMAZ: yalnız SHA-256 özeti. Bağlantı yalnız oluşturulduğu anda (form sonucu / panel / e-posta) görülür.
-- Tekrar çalıştırılabilir.
CREATE TABLE IF NOT EXISTS demo_baglantilari (
  id TEXT PRIMARY KEY,
  belirtec_ozet TEXT NOT NULL UNIQUE,
  basvuru_id TEXT NOT NULL REFERENCES basvurular(id) ON DELETE CASCADE,
  olusturan TEXT NOT NULL,                 -- 'form' ya da paneldeki kullanıcı adı
  olusturma TEXT NOT NULL,
  son_gecerlilik TEXT NOT NULL,
  azami_indirme INTEGER NOT NULL DEFAULT 5,
  indirme_sayisi INTEGER NOT NULL DEFAULT 0,
  ilk_indirme TEXT,
  son_indirme TEXT,
  iptal TEXT,                              -- iptal / KVKK silme zamanı
  eposta_durumu TEXT NOT NULL DEFAULT 'gonderilmedi', -- gonderilmedi | gonderildi | basarisiz | yapilandirilmamis
  eposta_hata TEXT,
  eposta_zamani TEXT
);
CREATE INDEX IF NOT EXISTS ix_demo_baglanti_basvuru ON demo_baglantilari(basvuru_id, olusturma);
