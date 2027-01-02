// ADN ERP modül kataloğu — KAYNAK: ERP kodu erp_app/licensing/katalog.py (PAKETLER) + modul_kayit (manifestler), 2026-12-28 okundu (katalog sürümü 6); tests/unit/paketler.test.ts karşılaştırır.
// ekPaketler: modül pakete dahil değildir ama ayrıca satın alınıp eklenebilir.
// Sitede bir modül/özellik iddiası yalnız buradan gelir. Durum kodları: components/Durum.tsx.
import type { DurumKodu } from "@/components/Durum";

export type Paket = "Başlangıç" | "Profesyonel" | "Kurumsal";
export type Modul = { kod: string; ad: string; kategori: string; aciklama: string; paketler: Paket[]; ekPaketler?: Paket[]; durum: DurumKodu; not?: string };

const B: Paket[] = ["Başlangıç", "Profesyonel", "Kurumsal"];
const P: Paket[] = ["Profesyonel", "Kurumsal"];
const K: Paket[] = ["Kurumsal"];

export const MODULLER: Modul[] = [
  { kod: "GENEL_MUHASEBE", ad: "Genel Muhasebe", kategori: "Muhasebe", paketler: B, durum: "mevcut", aciklama: "Tekdüzen hesap planı, yevmiye, büyük defter ve mizan; muhasebe fişleri, mizan kontrolleri ve dönem kilidi." },
  { kod: "SABIT_KIYMETLER", ad: "Sabit Kıymetler", kategori: "Muhasebe", paketler: B, durum: "mevcut", aciklama: "Demirbaş kartları, amortisman, yeniden değerleme, zimmet, sayım, sigorta ve elden çıkarma." },
  { kod: "BUTCE_YONETIMI", ad: "Bütçe Yönetimi", kategori: "Muhasebe", paketler: B, durum: "mevcut", aciklama: "Dönem bütçeleri ve gerçekleşen ile karşılaştırma." },
  { kod: "CARI", ad: "Cari Hesaplar", kategori: "Finans", paketler: B, durum: "mevcut", aciklama: "Müşteri ve tedarikçi kartları, cari hareketler, vade ve yaşlandırma." },
  { kod: "KASA_BANKA", ad: "Kasa ve Banka", kategori: "Finans", paketler: B, durum: "mevcut", aciklama: "Kasa ve banka hesapları, tahsilat-ödeme, banka hareket dosyaları ve krediler.", not: "Bankalarla canlı bağlantı yoktur; hareketler dosyayla alınır." },
  { kod: "CEK_SENET", ad: "Çek ve Senet", kategori: "Finans", paketler: B, durum: "mevcut", aciklama: "Alınan ve verilen çek/senet takibi, portföy ve vade." },
  { kod: "STOK_YONETIMI", ad: "Stok Yönetimi", kategori: "Stok ve Depo", paketler: B, durum: "mevcut", aciklama: "Ürün kartları, stok hareketleri, ambar fişleri, sayım ve birim setleri." },
  { kod: "DEPO_YONETIMI", ad: "Depo Yönetimi", kategori: "Stok ve Depo", paketler: B, durum: "mevcut", aciklama: "Depo lokasyonları, depolar arası transfer, toplama, paketleme ve sevk hazırlığı." },
  { kod: "SATINALMA", ad: "Satın Alma", kategori: "Satın Alma", paketler: B, durum: "mevcut", aciklama: "Talep, teklif karşılaştırma, mal kabul ve alış fişleri." },
  { kod: "SATIS_FATURALAMA", ad: "Satış ve Faturalama", kategori: "Satış", paketler: B, durum: "mevcut", aciklama: "Satış fişleri ve faturalama, satış fırsatları (CRM), müşteri siparişleri ve özel fiyatlar." },
  { kod: "RAPORLAMA_ANALITIK", ad: "Raporlama ve Analitik", kategori: "Raporlama", paketler: B, durum: "mevcut", aciklama: "Rapor merkezi, yönetici özeti, zamanlanmış raporlar, gelir-gider sınıflaması ve fiyat analizi." },
  { kod: "URETIM_YONETIMI", ad: "Üretim Yönetimi", kategori: "Üretim ve Maliyet", paketler: P, ekPaketler: ["Başlangıç"], durum: "mevcut", aciklama: "Üretim emirleri, tüketim, fire, makine saati ve işçilik kayıtları." },
  { kod: "RECETE_BOM", ad: "Reçete / BOM", kategori: "Üretim ve Maliyet", paketler: P, ekPaketler: ["Başlangıç"], durum: "mevcut", aciklama: "Ürün reçeteleri ve malzeme listeleri; ölçüye bağlı malzeme hesabı, ölçü merkezi ve revizyon." },
  { kod: "MRP_PLANLAMA", ad: "MRP / Üretim Planlama", kategori: "Üretim ve Maliyet", paketler: P, ekPaketler: ["Başlangıç"], durum: "mevcut", aciklama: "Ana üretim planı, malzeme ihtiyaç planlaması; üretim, satın alma ve transfer önerileri." },
  { kod: "MALIYET_MUHASEBESI", ad: "Maliyet Muhasebesi", kategori: "Üretim ve Maliyet", paketler: P, ekPaketler: ["Başlangıç"], durum: "mevcut", aciklama: "Maliyet merkezleri, dönem dağıtımları ve maliyet hesabı." },
  { kod: "KALITE_KONTROL", ad: "Kalite Kontrol", kategori: "Üretim ve Maliyet", paketler: P, ekPaketler: ["Başlangıç"], durum: "mevcut", aciklama: "Kontrol planları, girdi/operasyon/son ürün kontrolü, uygunsuzluk ve düzeltici faaliyet." },
  { kod: "INSAN_KAYNAKLARI", ad: "İnsan Kaynakları", kategori: "İnsan Kaynakları", paketler: P, ekPaketler: ["Başlangıç"], durum: "mevcut", aciklama: "Personel ve özlük, izin, puantaj ve PDKS, avans, işten çıkış. İşe alım: pozisyon, aday havuzu, görüşme ve değerlendirme." },
  { kod: "BORDRO", ad: "Bordro", kategori: "İnsan Kaynakları", paketler: P, ekPaketler: ["Başlangıç"], durum: "mevcut", aciklama: "Bordro dönemleri, hesaplama, kazanç/kesinti ve ödeme listeleri. SGK teşvikleri: çalışan bazında uygunluk, eksik bilgi, kalan süre ve tahmini kazanç.", not: "Mevzuat parametreleri dönemsel olarak güncellenmelidir. Teşvik hakkı ve tutarı SGK'daki tanımlamaya bağlıdır; SGK/GİB'e doğrudan gönderim yoktur." },
  { kod: "PROJE_YONETIMI", ad: "Proje Yönetimi", kategori: "Proje ve Şantiye", paketler: P, ekPaketler: ["Başlangıç"], durum: "mevcut", aciklama: "Proje bazlı iş ve maliyet takibi; proje sonucu, genel gider dağıtımı ve proje nakit akışı." },
  { kod: "LOJISTIK_SEVKIYAT", ad: "Lojistik ve Sevkiyat", kategori: "Lojistik", paketler: P, ekPaketler: ["Başlangıç"], durum: "mevcut", aciklama: "Sevkiyat, araç ve nakliye takibi." },
  { kod: "FILO_YONETIMI", ad: "Filo ve Makine Yönetimi", kategori: "Lojistik", paketler: K, ekPaketler: ["Başlangıç", "Profesyonel"], durum: "mevcut", aciklama: "Araç ve iş makinesi kartı, zimmet, yakıt, bakım ve arıza, lastik, ceza, evrak takvimi, puantaj, kira hakedişi ve makine bazında kârlılık." },
  { kod: "SANTIYE_YONETIMI", ad: "Şantiye Yönetimi", kategori: "Proje ve Şantiye", paketler: K, ekPaketler: ["Başlangıç", "Profesyonel"], durum: "mevcut", aciklama: "Hakediş, şantiye günlüğü, puantaj, yakıt, nakliye ve şantiye maliyeti; geciken işler için uyarılar." },
  { kod: "E_DONUSUM", ad: "e-Dönüşüm", kategori: "Mevzuat", paketler: K, ekPaketler: ["Başlangıç", "Profesyonel"], durum: "dis", aciklama: "e-Fatura, e-Arşiv, e-İrsaliye ve e-Beyanname belge kayıtları (UBL-TR), gelen ve giden kutuları, durum takibi; e-Defter hazırlık taslağı.", not: "Canlı gönderim için yetkili bir özel entegratörle sözleşme ve kurulumda bağlantı doğrulaması gerekir." },
  { kod: "YAPAY_ZEKA", ad: "Yapay Zekâ Asistanı", kategori: "Akıllı araçlar", paketler: K, ekPaketler: ["Başlangıç", "Profesyonel"], durum: "mevcut", aciklama: "ERP verisi üzerinde, yetkiye göre filtrelenmiş araçlarla soru-cevap ve özet.", not: "Varsayılan yerel model (Ollama); bulut sağlayıcı yalnız firma onayıyla." },
  { kod: "AUTOPILOT", ad: "Autopilot", kategori: "Akıllı araçlar", paketler: K, ekPaketler: ["Başlangıç", "Profesyonel"], durum: "mevcut", aciklama: "Kural tabanlı öneri ve aksiyonlar; geçmişiyle birlikte izlenir." },
  { kod: "DIGITAL_TWIN", ad: "Digital Twin", kategori: "Akıllı araçlar", paketler: K, ekPaketler: ["Başlangıç", "Profesyonel"], durum: "mevcut", aciklama: "İşletme verisi üzerinde senaryo ve anlık görüntü (ne olur?) analizleri." },
];

/** Son sürümle gelen, modüllerin içinde öne çıkan yetenekler (Filo ayrı modüldür; bkz. MODULLER). */
export const ONE_CIKAN_YETENEKLER: { ad: string; aciklama: string }[] = [
  { ad: "Filo ve Makine Yönetimi", aciklama: "Araç ve iş makinesi kartı, zimmet, yakıt ve yakıt incelemesi, bakım ve arıza, lastik, ceza, evrak takvimi, puantaj, kira hakedişi ve makine bazında kârlılık." },
  { ad: "Reçete Stüdyosu", aciklama: "Yüzdeyle reçete yazma, ölçüden ağırlık hesabı, fiyat ve fire denemesi, verilen sınırlar içinde en uygun karışım ve alerjen beyanı." },
  { ad: "Sektöre göre üretim ekranları", aciklama: "Gıda, içecek, plastik, metal, mobilya, kâğıt, kimya, tekstil ve toplu yemekte ekran adları, alanlar ve sekmeler sektöre göre değişir." },
  { ad: "Tebligat Takip Merkezi", aciklama: "GİB, SGK ve UETS kutusu program içinde açılır; girişi siz yaparsınız, liste okunur ve yeni tebligat kayda alınır. Süre, sorumlu ve görev takibi; e-posta uyarısı isteğe bağlıdır." },
];

export const PAKET_ACIKLAMA: Record<Paket, string> = {
  Başlangıç: "Muhasebe, cari, kasa-banka, çek/senet, stok, depo, satın alma, satış, raporlama, sabit kıymet ve bütçe: ticari işletmenin çekirdeği. Diğer modüller ihtiyaca göre tek tek eklenebilir.",
  Profesyonel: "Başlangıç'a ek olarak üretim, reçete, MRP, maliyet, kalite, insan kaynakları, bordro, proje ve lojistik. Şantiye yönetimi, filo ve makine yönetimi, yapay zekâ asistanı ve e-Dönüşüm ayrıca eklenebilir.",
  Kurumsal: "Profesyonel'e ek olarak e-Dönüşüm, yapay zekâ asistanı, Autopilot, Digital Twin, şantiye yönetimi ile filo ve makine yönetimi.",
};

export const ERP_OZELLIKLER: { baslik: string; metin: string }[] = [
  { baslik: "Çok firmalı, veritabanı düzeyinde ayrım", metin: "Her firmanın verisi PostgreSQL satır düzeyi güvenliğiyle (RLS) ayrılır; ayrım uygulama ekranına değil veritabanına dayanır." },
  { baslik: "Hazır roller, işlem bazlı yetki", metin: "Yönetici, Muhasebe, Depo, Satın Alma, Satış, Üretim Planlamacı, İK, Şantiye Şefi, İnşaat Mühendisi ve Mali Müşavir rolleri; kullanıcıya özel yetki ve limit, kritik işlemlerde dört göz onayı." },
  { baslik: "Denetim izi", metin: "Kim, ne zaman, neyi değiştirdi: önemli işlemler kayıt altındadır. Onaylı fişler silinmez, düzeltme kaydıyla netlenir." },
  { baslik: "Kontrollü güncelleme", metin: "Veritabanı değişiklikleri sürümlü geçişlerle yapılır; güncelleme öncesi yedek alınır, yönetici onayı olmadan uygulanmaz." },
  { baslik: "Yerel çalışma", metin: "Windows masaüstü uygulaması; veritabanı sizin sunucunuzda ya da bilgisayarınızda. İnternet kesintisinde iş durmaz." },
  { baslik: "Veri aktarımı", metin: "Excel şablonlarıyla cari, stok ve açılış bakiyesi aktarımı; hata satır satır raporlanır." },
  { baslik: "Aday havuzu ve değerlendirme", metin: "Özgeçmişler tek yerde toplanır, adaylar aşama panosunda ilerler. Uygunluk puanının nedeni yazılıdır; program kendiliğinden hiçbir adayı elemez." },
  { baslik: "SGK teşvik takibi", metin: "Hangi çalışan hangi teşvike uygun, hangi bilgi eksik, kaç ay kaldı: tek ekranda. Teşvik, siz onaylayınca bordroya yansır." },
  { baslik: "Açık, koyu ve sakin temalar", metin: "Açık, Koyu, Lacivert, Adaçayı ve Yüksek Kontrast görünümleri; sıkı ya da rahat satır düzeni. Aynı ekran küçük dizüstünde de geniş monitörde de okunur." },
];

export const ERP_SSS: { soru: string; cevap: string }[] = [
  { soru: "ADN ERP bulutta mı çalışıyor?", cevap: "Hayır. ADN ERP bir Windows masaüstü uygulamasıdır; veritabanı (PostgreSQL) işletmenizin bilgisayarında ya da sunucusunda kurulur. Şubeler arası kullanım güvenli ağ bağlantısıyla yapılır." },
  { soru: "e-Fatura kesebilir miyim?", cevap: "e-Dönüşüm modülü belgeleri UBL-TR biçiminde hazırlar ve durumlarını izler. Canlı gönderim için yetkili bir özel entegratörle sözleşmeniz olmalıdır; bağlantı kurulumda o entegratöre göre yapılandırılıp gerçek hesapla doğrulanır." },
  { soru: "Fiyatlar nasıl belirleniyor?", cevap: "ADN ERP tek seferlik satın almayla, ömür boyu kullanım hakkıyla sunulur. Fiyat; paket (Başlangıç, Profesyonel, Kurumsal), kullanıcı sayısı ve kurulum/aktarım kapsamına göre teklifle belirlenir. Lansman döneminde paketinizin kapsamındaki 1 yıllık güncelleme ve geliştirmeler ücretsizdir." },
  { soru: "Mevcut programımdan geçiş yapılabilir mi?", cevap: "Cari, stok ve açılış bakiyeleri Excel şablonlarıyla aktarılır; mutabakat yapılmadan geçiş günü ilan edilmez. Ayrıntılar veri aktarımı hizmet sayfasında." },
  { soru: "Demo nasıl oluyor?", cevap: "Demo verisiyle kurulmuş bir ortamda, sizin sektörünüzdeki akışlar üzerinden canlı gösterim yaparız. Demo için gerçek verinizi paylaşmanız gerekmez." },
  { soru: "Program adayları kendiliğinden eler mi?", cevap: "Hayır. ADN ERP özgeçmişteki bilgileri pozisyonun aradığı niteliklerle karşılaştırır ve puanın nedenini yazar; yaş, cinsiyet ve medeni durum puana girmez. Kararı her zaman sizin ekibiniz verir." },
  { soru: "SGK teşviklerini program mı uygular?", cevap: "Program uygun görünen teşvikleri, eksik bilgileri ve kalan süreyi gösterir; siz işyeri şartlarını doğrulayıp onaylayınca seçilen aydan başlayarak bordroya yansıtır. Teşvik hakkı ve tutarı SGK sistemindeki tanımlamaya bağlıdır." },
];
