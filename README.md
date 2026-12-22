# UX Doctor · Ödev 2

Chrome Manifest V3 eklentisi. Altı DOM kontrolünün sonuçlarını, yerel Gemma 3 değerlendirmesini ve bulguların sayfadaki yerini gösterir.

[3 dakika 12 saniyelik altyazılı demo](demo.mp4) · [Raporlar](reports/) · [Yansıtma notu](YANSITMA.md)

## Kurulum

1. Node.js 24 ve Chrome kullanın. Gemma 3 1B modelini Ollama ile indirin (`ollama pull gemma3:1b`). Alternatif olarak GEMMA_GGUF ortam değişkenine Gemma 3 1B Instruct GGUF dosyasının mutlak yolunu verin. Test modeli Q4_K_M. Model dosyası depoya dahil değildir.
2. Depoyu indirin. Kök klasörde `npm ci`, ardından `node bridge.cjs` çalıştırın. İlk kurulumda platform paketleri için boş disk alanı gerekir. Sunucu açık kalmalı. Ollama sunucusuna gerek yoktur.
3. chrome://extensions sayfasında geliştirici modunu açın. **Paketlenmemiş öğe yükle** ile yalnızca **extension** klasörünü seçin.
4. Oturum açılmamış, herkese açık ve özel veri içermeyen bir sayfada eklenti simgesine basın. Açılan panelde onay verip **Analiz et** seçeneğini kullanın. İlk analiz model yüklenirken zaman alabilir.
5. Bulguyu genişletin. **Sayfada göster** beş saniye kırmızı çerçeve çizer. **JSON indir** ile raporu kaydedin. Yerel model çalışmazsa yalnız DOM sonucu alınır, toplam hesaplanmaz. Sayfa değişince yeniden analiz edin.
6. Kayıtlı sonuçları doğrulamak için `node test.cjs` çalıştırın. Bu test canlı sitelere bağlanmaz.

## Mimari ve veri sınırı

```text
Eklenti simgesi → activeTab → yeni panel → açık onay
                                      ↓
                              audit.js → DOM puanı
                                      ↓
                    Altı sabit gözlem veya ölçü
                                      ↓
        127.0.0.1:17831 → node-llama-cpp → Gemma 3
                                      ↓
     Seçiciyi canlı DOM'da doğrula → panel → JSON
```

Panel onayı her analizde sıfırlanır. Hassas sayfaları otomatik sınıflandırmaz. Özel sayfalarda onay vermeyin. Eklenti alan değerlerini, tuşları, çerezleri veya ekran görüntülerini kaydetmez. Ad kontrolleri sayfa içinde yapılır. Modele sayfa metni, URL, seçici veya form içeriği gitmez. JSON, site kökeni ve yapısal seçiciler içerir. Anahtar gerekmez. Yerel servis sadece geri döngü adresinde eklenti kökenlerini kabul eder. Kullanım sonunda Ctrl+C ile kapatın.

## Puanlama

DOM kategorileri sayfa dili, görsel alternatifi, alan etiketi, hedef boyutu, bağlantı adı ve düğme adıdır. Boyutu olan, gizli veya inert üst öğeleri dışlanan adaylar incelenir. Hedef ölçümü bağlantı ve düğmelerle sınırlıdır. Ad denetimi erişilebilir ad algoritmasının tamamını uygulamaz.

Norman katmanı her ilke için ilk uygun kanıtı kullanır. Görünürlük için adı olmayan bağlantı veya görsel, geri bildirim için ilişkilendirilmemiş durum, kısıtlar için boş hedef ya da odak dışı özel düğme, eşleme için etiketsiz alan veya adsız bağlantı, tutarlılık için aynı metinde farklı sekme davranışı, sağlarlık için küçük hedef veya adsız düğme aranır. Model şiddeti ya da bulgu yok kararını verir. Öneriler ve seçiciler koddan gelir. Sıcaklık 0, tohum 42. Ham yanıt p0–p5 yukarıdaki sırayı izler. Kanıtsız kararlar ve tek öğeye çözümlenmeyen seçiciler puana girmez.

- Alt puan = max(0, 100 − 40 × kritik − 25 × yüksek − 12 × orta − 5 × düşük).
- Katman puanı = altı alt puanın en yakın tam sayıya yuvarlanmış ortalaması.
- Toplam = yuvarla(0,65 × DOM + 0,35 × Norman). Örneğin D&R için 29 ve 86 puan, 49 verir.

Kesintiler, görevi engelleyen bulguların görsel sürtünmeden daha baskın olması için seçildi. Kodla tekrarlanabilen ölçümlerin ağırlığı daha büyük. Bunlar kalibre edilmiş kullanıcı başarı yüzdeleri değildir. Kanıt yoksa kesinti sıfırdır. Kalabalık sayfalarda aynı türden çok sayıda bulgu kategori puanını hızla sıfıra indirebilir.

## Doğrulama

Temiz Chromium, 1280 × 800. Test kopyasında üç ana sayfa için geçici alan izni verildi ve panel doğrudan açıldı. Dağıtım sürümü activeTab kullanır. Site üzerinde form gönderilmedi. Test otomasyonu paneli kullandı. İçerik sonradan değişebilir.

| Ana sayfa | DOM bulgusu | DOM | Norman | Toplam | Eşleşmeyen / LLM bulgusu |
|---|---:|---:|---:|---:|---:|
| [Sağlık Bakanlığı](reports/saglik.json) |44|83|100|89|0/0|
| [D&R](reports/ticaret.json) |265|29|86|49|0/4|
| [e-Devlet](reports/kamu.json) |43|83|100|89|0/0|

**Tutarlılık.** Sağlık ana sayfasında aynı sekmede üç bağımsız model çağrısı yapıldı. [İlk](reports/saglik.json), [ikinci](reports/saglik1.json) ve [üçüncü](reports/saglik2.json) sonuç 100, 100, 100. Açıklık ve standart sapma 0 puan. Model üçünde de bulgu üretmedi. Bu sonuç farklı girdilerde kararlılığı kanıtlamaz.

**Halüsinasyon.** D&R’da negatif tabIndex, adsız bağlantı, farklı target ve 211,4 × 14 px hedef için dört seçici de aynı sekmede tam bir öğeye çözüldü. Var olmayan öğe oranı 0/4 (%0). Diğer sitelerde payda sıfır olduğundan oran tanımsız. Bu kontrol şiddetin doğruluğunu ölçmez. Örneğin adsız bağlantı için kritik kararı, görev testiyle doğrulanmadı.

**Klavye karşılaştırması — kısmi.** e-Devlet ana sayfasında arama alanını bulma görevi için sekiz Tab adımı ve Chromium erişilebilirlik ağacı incelendi. Beşinci odak “Aranan Terim” birleşik giriş kutusu, altıncı “Ara” düğmesi oldu. Sesli ekran okuyucu ile insan testi yapılmadı.

| Durum | Gözlem | Yorum |
|---|---|---|
| Yakaladı | Hızlı Çözüm bağlantısı 98,4 × 19,9 px. Vurgu doğru bağlantıya döndü. | Hedef yüksekliği 24 px altında. |
| Kaçırdı | İkinci odak olan Hızlı Çözüm adının başında özel simge karakteri vardı. | Adın dolu olması simgenin nasıl okunacağını açıklamıyor. |
| Olası yanlış alarm | Hızlı Çözüm ikinci Tab ile erişilebildi. | Boyut uyarısı klavye engeli sayılmamalı. Aralık istisnası ayrıca ölçülmeden kesin yanlış alarm denemez. |

Eksik manuel adım için Narrator veya NVDA açıkken sayfayı yenileyin. Fare kullanmadan Tab ile aramaya gidin. İkinci, beşinci ve altıncı adımlarda duyulan adı ve rolü not edip tabloyla karşılaştırın. Kişisel bilgi yazmayın.

**Büyükanne testi.** Randevu ararken ana ekranda MHRS kısaltması görünüyor. Araç küçük hedefleri işaretledi ama kısaltmanın randevu anlamına geldiğinin anlaşılmasını sınamadı. “Randevu al (MHRS)” metniyle kullanıcı testi önerilir.

**Gece 3 acil durum testi.** İlk ekranda “Acil Sağlık” bağlantısı görüldü. Bu görünümde 112 numarasının kolay bulunup bulunmadığını tarama ölçmedi. 89 puan acil durumda başarı garantisi vermez. İki senaryo da ekran incelemesidir, katılımcı testi yapılmadı.

## Sınırlar

Dinamik içerik, iframe ve kapalı Shadow DOM sonuçları değiştirebilir. DOM sırası değişirse aynı seçici başka öğeye denk gelebilir. Hedef aralığı ve satır içi istisnaları değerlendirilmez. Sayfanın zoom düzeyi ve ekran boyutu ölçümleri etkiler. Tam WCAG uygunluk belgesi değildir. Demo gerçek tarama görüntülerinden hazırlanmış sessiz, açıklamalı bir kayıttır.
