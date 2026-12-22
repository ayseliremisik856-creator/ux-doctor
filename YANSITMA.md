# Yansıtma notu • UX Doctor

Bu projede ChatGPT (Codex) kodu yazdı, tarayıcı testlerini yürüttü ve sonuçları belgeledi. Yerel Gemma 3 ise her Norman ilkesi için önceden seçilmiş bir gözlemin risk düzeyini değerlendirdi. Bu ayrım, hangi kararın nasıl denetlenebileceğini belirledi.

En öğretici örnek Sağlık Bakanlığı ana sayfasıydı. Model üç kez 100 verdi. Aynı raporlarda 24 piksel eşiğinin altında 44 hedef vardı. İlk hedefin genişliği 210, yüksekliği 18 pikseldi. Sadece toplam puana bakmak küçük hedefleri gözden kaçırmaya yol açabilirdi. Öte yandan 44 hedefi kesin ihlal diye saymak da yanıltıcı olurdu. Yakındaki diğer bağlantıların mesafesi ve satır içi metin istisnası ayrıca incelenmeli.

D&R örneğinde model, adı bulunamayan bir bağlantıyı kritik saydı. Seçici sayfada gerçekten vardı. Bu bilgi kullanıcının alışverişi tamamlayamadığını kanıtlamıyor. Kritik etiketinin doğrulanması için bağlantının işlevini ve aynı hedefe başka yollardan ulaşılıp ulaşılamadığını sınamak gerekiyor.

Bir sonraki adım, e-Devlet arama alanına klavye ile giderken ekran okuyucunun tam olarak ne söylediğini kaydetmek. Erişilebilirlik ağacında görülen ad ile kullanıcıya sesli aktarılan bilgi ayrı kanıtlar. Bu çalışmada yalnızca ilki kontrol edildi.
