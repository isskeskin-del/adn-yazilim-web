// OTOMATİK ÜRETİLDİ: ERP deposu tools/site_lisans_katalogu.py (kaynak: erp_app/licensing/katalog.py). Elle düzenlemeyin.

export const SINIRSIZ_BITIS = "9999-12-31";

export type LisansModulu = { ad: string; bagimli: string[]; birlikte: string[] };
export const LISANS_MODULLERI: Record<string, LisansModulu> = {
  AUTOPILOT: { ad: "Autopilot", bagimli: [], birlikte: [] },
  BORDRO: { ad: "Bordro", bagimli: ["INSAN_KAYNAKLARI"], birlikte: [] },
  BUTCE_YONETIMI: { ad: "Bütçe Yönetimi", bagimli: ["GENEL_MUHASEBE"], birlikte: [] },
  CARI: { ad: "Cari Hesaplar", bagimli: [], birlikte: [] },
  CEK_SENET: { ad: "Çek ve Senet", bagimli: ["KASA_BANKA"], birlikte: [] },
  DEPO_YONETIMI: { ad: "Depo Yönetimi", bagimli: ["STOK_YONETIMI"], birlikte: [] },
  DIGITAL_TWIN: { ad: "Digital Twin", bagimli: [], birlikte: [] },
  E_DONUSUM: { ad: "E-Dönüşüm (e-Fatura/e-Arşiv/e-İrsaliye/e-Defter)", bagimli: [], birlikte: [] },
  FILO_YONETIMI: { ad: "Filo ve Makine", bagimli: [], birlikte: [] },
  GENEL_MUHASEBE: { ad: "Genel Muhasebe", bagimli: [], birlikte: [] },
  INSAN_KAYNAKLARI: { ad: "İnsan Kaynakları", bagimli: [], birlikte: [] },
  KALITE_KONTROL: { ad: "Kalite Kontrol", bagimli: ["URETIM_YONETIMI"], birlikte: [] },
  KASA_BANKA: { ad: "Kasa ve Banka", bagimli: [], birlikte: [] },
  LOJISTIK_SEVKIYAT: { ad: "Lojistik ve Sevkiyat", bagimli: ["DEPO_YONETIMI"], birlikte: [] },
  MALIYET_MUHASEBESI: { ad: "Maliyet Muhasebesi", bagimli: ["URETIM_YONETIMI", "STOK_YONETIMI"], birlikte: [] },
  MRP_PLANLAMA: { ad: "MRP / Üretim Planlama", bagimli: ["RECETE_BOM", "STOK_YONETIMI"], birlikte: [] },
  PROJE_YONETIMI: { ad: "Proje Yönetimi", bagimli: [], birlikte: [] },
  RAPORLAMA_ANALITIK: { ad: "Raporlama ve Analitik", bagimli: [], birlikte: [] },
  RECETE_BOM: { ad: "Reçete / BOM", bagimli: ["STOK_YONETIMI", "URETIM_YONETIMI"], birlikte: [] },
  SABIT_KIYMETLER: { ad: "Sabit Kıymetler", bagimli: ["GENEL_MUHASEBE"], birlikte: [] },
  SANTIYE_YONETIMI: { ad: "Şantiye Yönetimi", bagimli: ["PROJE_YONETIMI", "DEPO_YONETIMI"], birlikte: [] },
  SATINALMA: { ad: "Satın Alma", bagimli: ["CARI", "STOK_YONETIMI"], birlikte: [] },
  SATIS_FATURALAMA: { ad: "Satış ve Faturalama", bagimli: ["CARI", "STOK_YONETIMI"], birlikte: [] },
  STOK_YONETIMI: { ad: "Stok Yönetimi", bagimli: [], birlikte: [] },
  URETIM_YONETIMI: { ad: "Üretim Yönetimi", bagimli: ["STOK_YONETIMI"], birlikte: ["MALIYET_MUHASEBESI"] },
  YAPAY_ZEKA: { ad: "Yapay Zekâ Asistanı", bagimli: [], birlikte: [] },
};

export type LisansPaketi = { ad: string; surum: number; eskiSurumler: number[]; kullaniciUstSiniri: number; moduller: string[]; ekModuller: string[] };
export const LISANS_PAKETLERI: Record<string, LisansPaketi> = {
  BASLANGIC: { ad: "Başlangıç", surum: 6, eskiSurumler: [1, 2, 3, 4, 5], kullaniciUstSiniri: 5,
    moduller: ["BUTCE_YONETIMI", "CARI", "CEK_SENET", "DEPO_YONETIMI", "GENEL_MUHASEBE", "KASA_BANKA", "RAPORLAMA_ANALITIK", "SABIT_KIYMETLER", "SATINALMA", "SATIS_FATURALAMA", "STOK_YONETIMI"],
    ekModuller: ["AUTOPILOT", "BORDRO", "DIGITAL_TWIN", "E_DONUSUM", "FILO_YONETIMI", "INSAN_KAYNAKLARI", "KALITE_KONTROL", "LOJISTIK_SEVKIYAT", "MALIYET_MUHASEBESI", "MRP_PLANLAMA", "PROJE_YONETIMI", "RECETE_BOM", "SANTIYE_YONETIMI", "URETIM_YONETIMI", "YAPAY_ZEKA"] },
  PROFESYONEL: { ad: "Profesyonel", surum: 6, eskiSurumler: [1, 2, 3, 4, 5], kullaniciUstSiniri: 25,
    moduller: ["BORDRO", "BUTCE_YONETIMI", "CARI", "CEK_SENET", "DEPO_YONETIMI", "GENEL_MUHASEBE", "INSAN_KAYNAKLARI", "KALITE_KONTROL", "KASA_BANKA", "LOJISTIK_SEVKIYAT", "MALIYET_MUHASEBESI", "MRP_PLANLAMA", "PROJE_YONETIMI", "RAPORLAMA_ANALITIK", "RECETE_BOM", "SABIT_KIYMETLER", "SATINALMA", "SATIS_FATURALAMA", "STOK_YONETIMI", "URETIM_YONETIMI"],
    ekModuller: ["AUTOPILOT", "DIGITAL_TWIN", "E_DONUSUM", "FILO_YONETIMI", "SANTIYE_YONETIMI", "YAPAY_ZEKA"] },
  KURUMSAL: { ad: "Kurumsal", surum: 6, eskiSurumler: [1, 2, 3, 4, 5], kullaniciUstSiniri: 250,
    moduller: ["AUTOPILOT", "BORDRO", "BUTCE_YONETIMI", "CARI", "CEK_SENET", "DEPO_YONETIMI", "DIGITAL_TWIN", "E_DONUSUM", "FILO_YONETIMI", "GENEL_MUHASEBE", "INSAN_KAYNAKLARI", "KALITE_KONTROL", "KASA_BANKA", "LOJISTIK_SEVKIYAT", "MALIYET_MUHASEBESI", "MRP_PLANLAMA", "PROJE_YONETIMI", "RAPORLAMA_ANALITIK", "RECETE_BOM", "SABIT_KIYMETLER", "SANTIYE_YONETIMI", "SATINALMA", "SATIS_FATURALAMA", "STOK_YONETIMI", "URETIM_YONETIMI", "YAPAY_ZEKA"],
    ekModuller: [] },
};
