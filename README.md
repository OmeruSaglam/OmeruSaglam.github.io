# Ömer Sağlam · Aero

Bu klasör doğrudan GitHub Pages üzerinde çalışır. Derleme gerekmez.

## Yayınlama

1. GitHub’da yeni bir depo aç veya portfolyo deponu seç.
2. Bu klasörün içeriğini main dalının köküne yükle. index.html ile assets aynı seviyede olmalı.
3. Settings → Pages → Deploy from a branch altında main ve /(root) seçip kaydet.
4. Pages adresini aç. CV indirmeyi, Optical Lab ve Journal sayfalarını kontrol et.

## Düzenleme

- data.js içinde kişisel bilgiler, yetenekler, deneyimler, projeler ve ilk üç İngilizce yazı bulunur. Yeni projeler için mevcut bir nesneyi kopyalayıp benzersiz bir id, media klasöründen bir görsel adı ve diğer alanları gir. Hazır modeller yalnızca relay ve ring için tanımlı. Başka projelerde demo alanını kaldır.
- CV değiştiğinde assets/cv.pdf ve ilk sayfanın görüntüsü olan assets/cv.webp dosyalarını birlikte güncelle. İletişim bilgilerini yayınlamadan önce kontrol et.
- Kilit simgesi veya Alt+S yerel editörü açar. Her ziyaretçi editörü kendi tarayıcısında kullanabilir. Site yazma yetkisi vermez. Taslaklar tarayıcı profiline özeldir. Ortak bilgisayarda hassas içerik kaydetme.
- Video Studio alanına MP4 veya WebM sürükle veya herkese açık YouTube, Vimeo veya HTTPS video bağlantısı gir. Yerel videoyu aracın gösterdiği adla assets/videos içine kopyala. Üretilen nesneyi data.js içindeki seçili projenin videos dizisine ekle. Önceki nesne varsa araya virgül koy. GitHub'a değişen dosyaları gönder. Harici video oynatma, sağlayıcının gömme iznine ve tarayıcı desteğine bağlıdır.
- Journal composer içinde Markdown yaz. Matematik için Unicode karakterleri ve ayrı satırda $$Q ≈ λ₀ / Δλ$$ kullan. Tam LaTeX derleyicisi yoktur. Optik diyagramları PNG veya WebP olarak ekleyebilirsin. Taslağın metni ve dosya yolları Save draft ile localStorage içine kaydedilir. Eklerin kendisi bilgisayarında kalır.
- En güncel yayınlanmış sitede Export Post for GitHub ile posts.json indir. Aynı başlık mevcutsa onayla güncellenir. Bu dosya tüm ek yazıları içerir. Depodaki posts.json ile birleştirmeden önce başka değişiklik olup olmadığını kontrol et. Dosyayı köke, ekleri listelenen adlarla assets/media veya assets/videos altına koyup aynı commit ile gönder.
- index.html dosyasını çift tıklamak hızlı önizleme içindir. file:// üzerinden mevcut posts.json okunmaz ve tarayıcı PDF’yi doğrudan açabilir. Tüm işlevleri denemek için Pages adresini kullan veya Python yüklüyse bu klasörde `python -m http.server 8000 --bind 127.0.0.1` çalıştırıp http://127.0.0.1:8000 adresini aç.
- XR düğmesi dekoratif ışın katmanını açar. Kartlardaki indis ve dalga boyu temsili değerlerdir. Optical Lab düz sınır için Snell yasasını hesaplar. Proje demoları sentetik ve idealize örneklerdir. Görseller yapay zekâ ile üretilmiştir.
- Markdown işleme için Marked yerel olarak paketlendi. Lisansı assets/marked-license.md dosyasındadır.
