// Satış koşulları — TEK KAYNAK (fiyat sayfası, ana sayfa bandı, ürün ve demo sayfaları). Koşul değişince yalnız burası değişir.
// Kaynak: kullanıcı kararı, 2026-12-23. Tutar ve kampanya bitiş tarihi bilinmiyor; sitede uydurulmaz, teklifte yazılır.
import type { SoruCevap } from "@/components/Sss";

export const FIYAT_YOLU = "/fiyat-teklifi/";
export const TEKLIF_CTA = { ad: "Fiyat teklifi alın", yol: FIYAT_YOLU } as const;

export const KOSULLAR: { ust: string; baslik: string; metin: string }[] = [
  { ust: "Lisans", baslik: "Bir kez alırsınız, süresiz kullanırsınız", metin: "ADN ERP tek seferlik satın almayla sunulur. Aldığınız paketi ömür boyu kullanırsınız; aylık ya da yıllık kullanım ücreti yoktur." },
  { ust: "Lansmana özel", baslik: "1 yıl güncelleme ve geliştirme ücretsiz", metin: "Satın alma tarihinden itibaren 1 yıl içinde yayınlanan güncelleme ve geliştirmeler, aldığınız paketin kapsamındaysa ek ücret ödemeden size sunulur." },
  { ust: "Lansmana özel", baslik: "Ek taleplerde lansman fiyatı", metin: "Size özel modül, rapor, ekran ya da entegrasyon isterseniz önce kapsamı ve fiyatı yazılı paylaşırız. Siz onaylamadan iş ve ücret başlamaz." },
];

export const DAHIL = ["Seçtiğiniz paketteki modüllerin süresiz kullanım hakkı", "Paketinizdeki modüller için 1 yıl boyunca güncellemeler", "Aynı süre içinde paketinizin kapsamında yayınlanan yeni geliştirmeler"];
export const AYRI = ["Size özel modül, rapor ve ekran geliştirme", "Üst pakete geçiş ve paket dışındaki modüller", "Eski programdan veri aktarımı ve özel entegrasyonlar", "e-Fatura özel entegratörü, sunucu ve donanım gibi üçüncü taraf giderleri"];

export const FIYAT_SSS: SoruCevap[] = [
  { soru: "1 yılın sonunda program çalışmayı durdurur mu?", cevap: "Hayır. Kullanım hakkınız süresizdir; program elinizdeki sürümle çalışmaya devam eder. Sonraki dönemde güncelleme almak isterseniz koşulları, satın almadan önce teklifinizde yazılı olarak görürsünüz." },
  { soru: "Hangi güncellemeler ücretsiz?", cevap: "Lansman koşuluyla alınan lisanslarda, satın alma tarihinden itibaren 1 yıl içinde yayınlanan ve paketinizdeki modülleri ilgilendiren güncelleme ve geliştirmeler ücretsizdir. Üst paketin modülleri ve yalnız sizin için yapılan geliştirmeler bu kapsamda değildir." },
  { soru: "Bize özel bir modül yaptırabilir miyiz?", cevap: "Evet. İhtiyacınızı dinler, kapsamı, süreyi ve lansmana özel fiyatı yazılı olarak sunarız. Çalışma siz onayladıktan sonra başlar." },
  { soru: "Neden liste fiyatı yok?", cevap: "Fiyatı seçtiğiniz paket, kullanıcı sayısı ve kurulum ya da veri aktarımı kapsamı belirler. Tek bir rakam yazmak yanıltıcı olur; formu doldurduğunuzda size özel teklif hazırlarız." },
  { soru: "Teklif almak bir yükümlülük getirir mi?", cevap: "Hayır. Teklif ve ön görüşme ücretsizdir, satın alma taahhüdü doğurmaz. Lansman koşulları teklifinizde yazan geçerlilik tarihine kadar geçerlidir." },
];
