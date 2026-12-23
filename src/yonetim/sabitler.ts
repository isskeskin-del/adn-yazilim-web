// Panel sabitleri (sayfa dosyaları default dışında dışa aktarım yapamadığı için burada).
export const BASVURU_DURUMLARI = [
  { deger: "yeni", ad: "Yeni" }, { deger: "inceleniyor", ad: "İnceleniyor" }, { deger: "geri-donus-bekleniyor", ad: "Geri dönüş bekleniyor" },
  { deger: "tamamlandi", ad: "Tamamlandı" }, { deger: "arsiv", ad: "Arşivlendi" },
];

export type DemoSurum = {
  id: string; surum: string; surum_tarihi: string; aciklama: string; degisiklik_notlari: string; durum: string; guncel: number;
  dosya_adi: string | null; boyut: number | null; sha256_beyan: string | null; sha256_dogrulanan: string | null; dogrulama_yontemi: string | null; dogrulama_zamani: string | null;
  indirme_sayisi: number; yayin_tarihi: string | null; olusturma: string; guncelleme: string; guncelleyen: string | null;
};

/** Denetim kaydındaki işlem kodlarının okunur adı. Bilinmeyen kod olduğu gibi gösterilir (kod da ayrıca görünür kalır). */
const ISLEM_ADLARI: Record<string, string> = {
  giris: "Giriş yaptı", "giris.basarisiz": "Başarısız giriş denemesi", cikis: "Çıkış yaptı", "kurulum.ilk-yonetici": "İlk yönetici hesabı oluşturuldu",
  "parola.degisti": "Parolasını değiştirdi", "parola.sifirlama-iste": "Parola sıfırlama istendi", "parola.sifirlandi": "Parola sıfırlandı", "oturum.digerlerini-kapat": "Diğer oturumlarını kapattı",
  "kullanici.ekle": "Kullanıcı ekledi", "kullanici.guncelle": "Kullanıcıyı güncelledi", "kullanici.oturumlari-kapat": "Kullanıcının oturumlarını kapattı", "kullanici.sifirlama-baglantisi": "Parola belirleme bağlantısı üretti",
  "sayfa.olustur": "Sayfa oluşturdu", "sayfa.kaydet": "Sayfa taslağını kaydetti", "sayfa.yayinla": "Sayfa yayınladı", "sayfa.yayindan-kaldir": "Sayfayı yayından kaldırdı", "sayfa.sil": "Sayfayı çöpe taşıdı", "sayfa.geri-yukle": "Sayfayı geri yükledi", "sayfa.kalici-sil": "Sayfayı kalıcı sildi",
  "makale.olustur": "Makale oluşturdu", "makale.kaydet": "Makale taslağını kaydetti", "makale.yayinla": "Makale yayınladı", "makale.yayindan-kaldir": "Makaleyi yayından kaldırdı", "makale.sil": "Makaleyi çöpe taşıdı", "makale.geri-yukle": "Makaleyi geri yükledi", "makale.kalici-sil": "Makaleyi kalıcı sildi",
  "medya.yukle": "Dosya yükledi", "medya.guncelle": "Dosya bilgisini güncelledi", "medya.cop": "Dosyayı çöpe taşıdı", "medya.geri-yukle": "Dosyayı geri yükledi", "medya.kalici-sil": "Dosyayı kalıcı sildi",
  "ayar.kaydet": "Ayar taslağını kaydetti", "ayar.yayinla": "Ayarları yayınladı", "yonlendirme.kaydet": "Yönlendirme kaydetti", "yonlendirme.sil": "Yönlendirme sildi", "yayin.tetikle": "Site güncellemesini başlattı",
  "basvuru.goruntule": "Başvuruyu görüntüledi", "basvuru.durum": "Başvuru durumunu değiştirdi", "basvuru.not": "Başvuruya not ekledi", "basvuru.csv": "Başvuruları CSV indirdi", "basvuru.anonimlestir": "Başvuruyu anonimleştirdi", "basvuru.saklama-temizle": "Süresi dolan başvuruları anonimleştirdi", "basvuru.bildirim-yeniden": "Bildirimi yeniden gönderdi", "demo-baglanti.olustur": "Demo indirme bağlantısı üretti", "demo-baglanti.iptal": "Demo indirme bağlantısını iptal etti",
  "demo.olustur": "Demo sürümü oluşturdu", "demo.bilgi": "Demo sürüm bilgisini güncelledi", "demo.yukleme-baslat": "Demo dosyası yüklemeye başladı", "demo.yukleme-tamam": "Demo dosyasını yükledi", "demo.yukleme-iptal": "Demo yüklemesini iptal etti",
  "demo.dogrulandi": "Demo dosyası SHA-256 doğrulandı", "demo.dogrulama-basarisiz": "Demo doğrulaması başarısız", "demo.yayinla": "Demo sürümü yayınladı", "demo.guncel": "Güncel demo sürümünü değiştirdi", "demo.arsivle": "Demo sürümünü arşivledi", "demo.geri-al": "Demo sürümünü geri aldı", "demo.sil": "Demo sürümünü sildi",
  "giris.kod-hatali": "Hatalı doğrulama kodu girdi", "iki-adim.ac": "İki adımlı doğrulamayı açtı", "iki-adim.kapat": "İki adımlı doğrulamayı kapattı", "iki-adim.sifirla": "Kullanıcının iki adımlı doğrulamasını sıfırladı",
  "musteri.ekle": "Müşteri ekledi", "musteri.goruntule": "Müşteriyi görüntüledi", "musteri.guncelle": "Müşteri bilgilerini güncelledi", "musteri.sil": "Müşteriyi sildi",
  "lisans-talep.ekle": "Lisans talebi ekledi", "lisans-talep.indir": "İmza dosyasını indirdi", "lisans-talep.iptal": "Lisans talebini iptal etti", "lisans.kaydet": "İmzalı lisans kaydetti", "lisans.indir": "Lisans dosyasını indirdi", "lisans.iptal": "Lisansı iptal etti", "studyo.baglanti-ac": "Stüdyo bağlantısı oluşturdu", "studyo.baglanti-kaldir": "Stüdyo bağlantısını kaldırdı",
  "yedek.indir": "Yedek indirdi", "yedek.betik": "Otomatik yedek alındı", "yedek.geri-yukle": "Yedekten geri yükledi",
};
export const islemAdi = (kod: string) => ISLEM_ADLARI[kod] ?? kod;
