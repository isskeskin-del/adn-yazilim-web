-- Süreli deneme lisansı (ADN_ERP_140). Tekrar çalıştırılabilir; kod gönderilmeden ÖNCE uygulanır.
-- Kaydı olmayan kod ve talep standart lisanstır: eski satırlara dokunulmaz.
CREATE TABLE IF NOT EXISTS lisans_denemeleri (
  nesne_id TEXT PRIMARY KEY,               -- etkinleştirme kodunun ya da talebin kimliği
  gun INTEGER NOT NULL CHECK (gun > 0)     -- lisansın başladığı günden sayılır
);
