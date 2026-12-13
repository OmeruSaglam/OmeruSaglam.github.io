# Ömer Sağlam · Aero

## Skill Tree

Üç ana dal ve 12 konu aynı haritada görünür. Konu küresine tıklayarak alt becerilerini aç veya kapat. Birden fazla konu aynı anda açık kalabilir. Life → Communication → Languages ile dört dili bulabilirsin. Bir başlığın kendi seviyesini değiştirmek için açılan gruptaki Rate seçeneğini kullan.

Haritayı sürükle, tekerlek veya iki parmakla yakınlaştır. Shift tuşuyla sürükleyerek bakış açısını değiştir. Fit all açık grupları ekrana sığdırır. Collapse all yalnızca başlıkları gösterir.

## Beceri haritası

Edit map içinde bir beceriye tıkla ve Add subskill ile alt beceri ekle. Örneğin English altında Writing oluştur, My level alanından seviyeyi belirle. Parent skill asıl bağlantıyı belirler. Diğer bağlantılar ek ilişkileri gösterir. Bir beceriyi taşırken alt becerileri de taşınır. Konulara odaklanmak için All topics menüsünü kullan. Done editing ile son düzenlenen beceriye dön. Export map ile progress.js dosyasını indir. Kişisel çalışma notları tarayıcıda kalır.

## Photos ve Mini Ömer editörleri

Photos bağımsız bir albümdür. Add photos veya Creator Mode → Photos ile birden fazla resim seçebilir, başlık ve açıklama yazabilir, sıralamayı değiştirebilirsin. Save album albümü bu tarayıcıda saklar. Export for GitHub ile fotoğraflar ve açıklamalar tek bir photos.js dosyasına kaydedilir. Resimler en fazla 1800 piksel olacak şekilde sıkıştırılır. Orijinalleri ayrıca sakla.

Creator Mode → Mini Ömer ile her sayfanın konuşmalarını ve otomatik deneylerin sıklığını ayarla. Save settings yerel ayarları saklar. Export for GitHub ile omer-settings.js dosyasını indir.

Yayınlamak için indirdiğin dosyayı site kökünde aynı isimli dosyanın yerine koy ve GitHub’a gönder. Yerel ayarları temizlemek için Use site settings veya Use site album düğmesini kullan. Önce yerel değişiklikleri dışa aktar.

## Mini Ömer

Karakteri tutup taşı, bırakınca yakındaki bir yüzeye iner. Deneyleri değiştirmek için tıkla veya dokun. Deney menüsü için basılı tutup bırak, sağ tıkla veya karakter odaktayken M tuşuna bas. Konuşma metinleri ve sahne süreleri companion.js içinde. Klavyeden ok tuşlarıyla taşıyabilirsin. Üstteki gülen yüz karakteri gizler veya gösterir. Tercih tarayıcıya kaydedilir. WebGL kullanılamadığında aynı modelden alınan animasyon kareleri kullanılır.

Gruplar kişisel portfolyoya uyarlanmıştır. Kaynaklar arasında [LifeComp](https://joint-research-centre.ec.europa.eu/scientific-activities/key-competences-lifelong-learning/lifecomp/lifecomp-conceptual-reference-model_en), [UEF Photonics](https://www.uef.fi/en/degree-programme/masters-degree-programme-in-photonics) ve [Stanford EE267](https://web.stanford.edu/class/ee267/index.html) yer alır.

### Creator Mode

Edit map, dallar arası bağlantıları ve tüm düğümleri düzenlemek için tam haritayı açar. Bir beceriye tıklayıp “Topic in the 3D view” seçeneğiyle konusunu değiştir. Alt becerilere sahip sabit başlıklar kendi konularında kalır. Yeni özel dallar doğrudan kendi becerilerini gösterir. Done editing ile üç boyutlu görünüme dön. Aşağıdaki harita kontrolleri düzenleme ekranı içindir.

- Skill Tree ekranında boş alanı sürükleyerek haritada gez. Fare tekerleği veya iki parmakla yakınlaştır. Dal merkezini seçerek o dala odaklan. Büyüteçle beceri ara. Fit düğmesi haritanın tamamını gösterir.
- Kilit → Skill tree editor veya Skill Tree → Edit map ile düzenlemeye başla. + Branch ile dal ekle, + Skill ile beceri oluştur. Bir simgeyi seçerek başlığı, simgeyi, açıklamayı, görevi, bağlantıyı ve dalı düzenle. Dal merkezini sürüklemek tüm dalı taşır. Bir beceriyi sürükleyerek konumunu değiştirebilirsin.
- Connect açıkken iki beceri seçmek aralarında bağlantı kurar. Aynı ikiliyi yeniden seçmek bağı kaldırır. Beceri formundaki Connected skills alanından da seçim yapabilirsin. Açık çizgiler dal üyeliğini, kesik çizgiler dallar arası bağları gösterir. Düzenlemeyi bitirmek için Done editing düğmesini kullan.
- Ok düğmeleri son harita değişikliklerini geri alır veya yineler. Geri alma geçmişi sayfa yenilendiğinde temizlenir. Yerel harita aynı adreste tarayıcıda saklanır ve yayınlanan sürümden önce yüklenir.
- Bir simgeye tıkla, seviyeyi seç, istersen not ekle ve Save progress düğmesine bas. Unrated henüz değerlendirilmemiş, Not learned henüz öğrenilmemiş anlamına gelir. 1–5 arası seviyelerde beceri renklenir. İki uçtaki beceri de etkinse bağlantı aydınlanır.
- Başlangıç seviyeleri CV’deki projelerden çıkarılmış önerilerdir. Yerel kayıtlar aynı tarayıcı ve site adresinde saklanır. Tarayıcı verileri silinirse notlar kaybolur.
- Yayınlamak için düzenleme ekranında Export map ile progress.js indir, site kökündeki aynı adlı dosyayı değiştir ve GitHub’a gönder. Dallar, simgeler, açıklamalar, görevler, konumlar, bağlantılar ve seviyeler aktarılır. Özel çalışma notları dosyaya eklenmez. Her ziyaretçi yalnızca kendi tarayıcısındaki kopyayı değiştirebilir.

Bu klasör doğrudan GitHub Pages üzerinde çalışır. Derleme gerekmez.

## Yayınlama

1. GitHub’da yeni bir depo aç veya portfolyo deponu seç.
2. Bu klasörün içeriğini main dalının köküne yükle. index.html ile assets aynı seviyede olmalı.
3. Settings → Pages → Deploy from a branch altında main ve /(root) seçip kaydet.
4. Pages adresini aç. CV indirmeyi, Skill Tree ve Journal sayfalarını kontrol et.

## Düzenleme

- data.js içinde kişisel bilgiler, yetenekler, deneyimler, projeler ve ilk üç İngilizce yazı bulunur. Yeni projeler için mevcut bir nesneyi kopyalayıp benzersiz bir id, media klasöründen bir görsel adı ve diğer alanları gir. Hazır modeller yalnızca relay ve ring için tanımlı. Başka projelerde demo alanını kaldır.
- CV değiştiğinde assets/cv.pdf ve ilk sayfanın görüntüsü olan assets/cv.webp dosyalarını birlikte güncelle. İletişim bilgilerini yayınlamadan önce kontrol et.
- Kilit simgesi veya Alt+S yerel editörü açar. Her ziyaretçi editörü kendi tarayıcısında kullanabilir. Site yazma yetkisi vermez. Taslaklar tarayıcı profiline özeldir. Ortak bilgisayarda hassas içerik kaydetme.
- Video Studio alanına MP4 veya WebM sürükle veya herkese açık YouTube, Vimeo veya HTTPS video bağlantısı gir. Yerel videoyu aracın gösterdiği adla assets/videos içine kopyala. Üretilen nesneyi data.js içindeki seçili projenin videos dizisine ekle. Önceki nesne varsa araya virgül koy. GitHub'a değişen dosyaları gönder. Harici video oynatma, sağlayıcının gömme iznine ve tarayıcı desteğine bağlıdır.
- Journal composer içinde Markdown yaz. Matematik için Unicode karakterleri ve ayrı satırda $$Q ≈ λ₀ / Δλ$$ kullan. Tam LaTeX derleyicisi yoktur. Optik diyagramları PNG veya WebP olarak ekleyebilirsin. Taslağın metni ve dosya yolları Save draft ile localStorage içine kaydedilir. Eklerin kendisi bilgisayarında kalır.
- En güncel yayınlanmış sitede Export Post for GitHub ile posts.json indir. Aynı başlık mevcutsa onayla güncellenir. Bu dosya tüm ek yazıları içerir. Depodaki posts.json ile birleştirmeden önce başka değişiklik olup olmadığını kontrol et. Dosyayı köke, ekleri listelenen adlarla assets/media veya assets/videos altına koyup aynı commit ile gönder.
- index.html dosyasını çift tıklamak hızlı önizleme içindir. file:// üzerinden mevcut posts.json okunmaz ve tarayıcı PDF’yi doğrudan açabilir. Tüm işlevleri denemek için Pages adresini kullan veya Python yüklüyse bu klasörde `python -m http.server 8000 --bind 127.0.0.1` çalıştırıp http://127.0.0.1:8000 adresini aç.
- Proje demoları sentetik ve idealize örneklerdir. Görseller yapay zekâ ile üretilmiştir.
- Markdown işleme için Marked yerel olarak paketlendi. Lisansı assets/marked-license.md dosyasındadır.
