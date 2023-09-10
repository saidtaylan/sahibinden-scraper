## Sahibinden Scraper

Sahibinden platformundaki; Otombil ve SUV kategorisindeki araçları tarayıp aralarında bir skorlama yapıp en uygun olan aracı getirir.

Örneğin For Focus 1.5 TDCi, Titanium paketine dahil olan arabalardan en uygun olanı getirebilir ya da daha az ayrıntı vererek(Mesela sadece Renault Megane ara) daha genel bir arama yapmsını sağlayabilirsiniz.

### Bunu neden paylaşıyorum?
Uygulamayı, oldukça karmaşık gözüktüğü için kullanmasanız dahi emin olun, yaptıklarım size bir fikir verecektir.

### Sahibinden hangi güvenlik önemlerini uyguluyor?

Sahibinden Platformu Cloudflare güvenlik önemlerini kullanmaktadır. Bu sebeple Selenium gibi herhangi bir otomasyon aracını(headless browser dahil) çalıştırmak mümkün değildir.

### Önlemler nasıl aşılabilir?

Bunu aşmak için npm Axios paketi ile gönderdiğim istekleri, gerçek bir tarayıcıdan gönderirmiş gibi modelledim. Buna rağmen belirli bir sayının üzerinde istek attığınızda bunu anlamaktadır. Elimde herhangi bir sunucu olmadığı için bunu yapamamış olsam da Proxy sunucu kullanıp her 5 istekte gibi, kullanılan server'i değiştirirseniz ya da istekleri round robin ile balance ederseniz problem çözülecektir diye düşünüyorum.
Ama birazcık şans işi. Bazen 1000'lerce ilanı, proxy sunucu kullanmadan ve hiç güvenlik engeline takılmadan tek ip ile çekebildiğim de oldu.

### Server tarafında ne kullandım?

Sshibinden herhangi bir API sağlamadığı için verileri ham HTML formatında almak zorunda kaldım Axios ile istek atarak. Gelen ham HTML dosyasını işlemek için cheerio adlı kütüphaneyi kullandım.
Araçlardan ağır hasarlı olanları eleyip araçları KM, İlanNo, Fiyat ve Vites bilgileri ile birlikte ElasticSearch'e ekledim. ElasticSearch'te ilanlar arasında skorlama yaptırıp en uygun 50 sonucu döndürdüm.

### Düzeltilmesi gerekenler
ElasticSearch kullanımı çok sağlıklı değil. Uygulamada çok fazla asenkron işlem olduğu için sanırım ElasticSearch'e kaydetme esnasında race condition oluşuyor. Bu yüzden skorlama gibi bir işlem için ElastiSearch'e gerek yok. Gelen veriler bir dizide tutulup ilanlar bittikten sonra matemtiksel bir formülle skorlama işlemi yapılabilir. Uygulamayı geliştiremeyi bıraktığım için yapmadım.
Ben uygulamayı her ne kadar sadece otomil ve SUV için yazmış olsam da backend tarafına hiç dokunmaya gerek kalmadan sadece client tarafındaki birkaç küçük değişiklikle bunu yapabilirsiniz.

### Uygulamaya giriş yapma
Uygulama veritabanı olarak MongoDB kullanıyor. Bunu, kullanıcı bilgilerini ve yapılan aramaları görüntülemek için kullanıyor. Yani uygulamaya girmek için önce kayıt olmalısınız. Herhangi bir mail doğrulaması yok zaten.

### Arayüz neden kötü?
Uygulamayı yaparkenki ilk hedefim elbette serverin başarılı olmasıydı. Bu yüzden temel işlemlerimi halledecek ve çirkin görünmeyecek kadar arayüze sahip şuanda. Arayüzü muhtemelen kolayca ya da hiç anlayamaycaksınız. Sadece kendim kullandığım için, başkası için geliştirmedim. Kodları inceleyip mantık yürüterek anlayabilirsiniz ama.

### Ya Backend?
Backend'i OOP ile geliştirdim çünkü daha rahatıma geldi. Ama bir tık karışık olabilir. Sistemdeki verileri çekmek o kadar karmaşık ki mecburen karmaşık oldu. Bolca Promise.All kullanılmıştır. Çünkü uygulamanın hızlı çalışması açısından HTML sayfalarını çekmek için aynı anda örneğin 5 istek atıyor ve en son gelen cevaba göre harelet ediyordum. Böylece 5 kat hızlanabiliyordu. Ama bunu bir dezavantajı Cloudflare'ye yakalanabilmeniz. :)
Zaten yakalanırsanız client tarafında bunun uyarısını veriyorum

### Uygulama nasıl kullanılır?
Kayıt olduğ giriş yaptıktan sonra uygulama seçeneklerinden, Sahibinden hesabınıza(gerçek hesabınızı kullanmayın, banlanır falan :)) giriş yapıp sitedeki çerezlerinizi JSON formatında kopyalamalısınız. Bunu yapmak elbette zor. Bu yüzden Firefox için Cookie-Editor adlı bir eklenti var. Sitedeki çerezleri JSON olarak kopyalabilirsiniz. Chrome için de buna muadil şeyler elbette vardır. Kopyaladıktan sonra, uygulama ayarlarındaki çerezler kısmına yapıştırın ve kaydedin. Sonra uygulama anasayfasına gidip arama yapabilirsiniz.

Farkederseniz orada bir, Araç sorgula var. O seçenek, daha önceden elastic search veritabanına eklenen mevcut araçlardan arama yapmak için ama o seçenek kullanılmıyor, sadece ekranda kaldı. Çünkü aranan arabanın sonucı geldikten sonra veritabanından siliyorum aracı.

İyi eğlenceler :)