// Kodda tanımlı (sistem) sayfalar. Panelde bunların SEO alanları, başlık bölümü, kapak görseli, ek içerik blokları,
// menü görünürlüğü ve sırası düzenlenebilir; sayfanın kendisi silinemez. Liste bağımlılıksızdır (sunucu da kullanır).
// tests/unit/icerik-guvenligi.test.ts (tohumla) ve tests/site/site.test.mjs (derlenen sayfalarla) bu listeyi denetler.

export type SistemSayfasi = { yol: string; baslik: string; menu?: { ad: string; sira: number } };

const HIZMET = [
  ["ozel-yazilim-gelistirme", "Özel yazılım geliştirme"], ["masaustu-yazilim-gelistirme", "Masaüstü yazılım"], ["web-uygulama-gelistirme", "Web uygulamaları"],
  ["yazilim-entegrasyonu", "Yazılım entegrasyonu"], ["veri-aktarimi", "Veri aktarımı"], ["is-surecleri-otomasyonu", "İş süreçleri otomasyonu"],
  ["veri-analitigi", "Veri analitiği"], ["yapay-zeka-cozumleri", "Yapay zekâ çözümleri"],
] as const;
const SEKTOR = [["uretim", "Üretim"], ["gida-uretim", "Gıda üretimi"], ["toptan-ticaret", "Toptan ticaret"], ["perakende", "Perakende"], ["insaat", "İnşaat"], ["filo-is-makinesi", "Filo ve iş makinesi"], ["hizmet-isletmeleri", "Hizmet işletmeleri"]] as const;

export const SISTEM_SAYFALARI: SistemSayfasi[] = [
  { yol: "/", baslik: "Ana sayfa" },
  { yol: "/urunler/", baslik: "Ürünler", menu: { ad: "Ürünler", sira: 10 } },
  { yol: "/urunler/adn-erp/", baslik: "ADN ERP" },
  { yol: "/urunler/adn-erp/moduller/", baslik: "ADN ERP modülleri" },
  { yol: "/urunler/adn-erp/sektorel-cozumler/", baslik: "ADN ERP sektörel çözümler" },
  { yol: "/urunler/adn-erp/demo/", baslik: "ADN ERP demo" },
  { yol: "/hizmetler/", baslik: "Hizmetler", menu: { ad: "Hizmetler", sira: 20 } },
  ...HIZMET.map(([s, b]) => ({ yol: `/hizmetler/${s}/`, baslik: b })),
  { yol: "/sektorler/", baslik: "Sektör çözümleri", menu: { ad: "Sektörler", sira: 30 } },
  ...SEKTOR.map(([s, b]) => ({ yol: `/sektorler/${s}/`, baslik: b })),
  { yol: "/fiyat-teklifi/", baslik: "Fiyat ve teklif", menu: { ad: "Fiyatlar", sira: 35 } },
  { yol: "/teknoloji/", baslik: "Teknoloji", menu: { ad: "Teknoloji", sira: 40 } },
  { yol: "/kaynaklar/", baslik: "Kaynak Merkezi", menu: { ad: "Kaynak Merkezi", sira: 50 } },
  { yol: "/kaynaklar/sozluk/", baslik: "Sözlük" },
  { yol: "/hakkimizda/", baslik: "Hakkımızda", menu: { ad: "Hakkımızda", sira: 60 } },
  { yol: "/calisma-yaklasimimiz/", baslik: "Çalışma yaklaşımımız" },
  { yol: "/iletisim/", baslik: "İletişim", menu: { ad: "İletişim", sira: 70 } },
  { yol: "/proje-talebi/", baslik: "Proje talebi" },
  { yol: "/adn-erp-demo/", baslik: "ADN ERP demo talebi" },
  { yol: "/gizlilik-politikasi/", baslik: "Gizlilik politikası" },
  { yol: "/kvkk-aydinlatma-metni/", baslik: "KVKK aydınlatma metni" },
  { yol: "/cerez-politikasi/", baslik: "Çerez politikası" },
  { yol: "/kullanim-sartlari/", baslik: "Kullanım şartları" },
];

export const SISTEM_YOLLARI = SISTEM_SAYFALARI.map((s) => s.yol);
/** Özel sayfalar için ayrılmış önekler: makaleler ve kategori sayfaları. */
export const SISTEM_ONEKLERI = ["/kaynaklar/", "/hizmetler/", "/sektorler/", "/urunler/"];
