# PawCard Android

PawCard'ın Android paketi (Capacitor 9). Web kaynağı `../pawcard/` klasöründen kopyalanır; bu klasör GitHub Pages uygulamasında kullanılmaz.

Android'de ek olarak:
- **Kapalıyken hatırlatma:** mama, su, yürüyüş, tuvalet, ilaç ve özel görevler için önümüzdeki 7 günün bildirimleri telefona kurulur (en çok 240). Aşı ve parazit tarihleri için 7 gün önce ve günü saat 10:00'da bildirim gelir. Uygulama her açıldığında ve her kayıtta yeniden kurulur; o gün yapılmış görevin bildirimi gelmez. Telefon yeniden başlasa da kalır.
- **Kesin saat:** Android 12+ "Alarmlar ve hatırlatıcılar" izni verilmezse bildirimler birkaç dakika gecikebilir. Ayarlar'daki 🔔 düğmesi bu izni ister.
- **Yedek ve görsel paylaşımı:** Android paylaşım menüsü ile.

## Derleme

Gerekenler: Node 24+, JDK 21, Android SDK (platform 37, build-tools 37).

```
npm install
npm run apk        # android/app/build/outputs/apk/debug/app-debug.apk
python3 scripts/make-icons.py   # simgeleri ../pawcard/icons'tan yeniden üretmek için
```

Güncellemenin eski kurulumun üstüne kurulabilmesi için hep aynı imza anahtarıyla derlenmelidir. Play Store için imzalı AAB ayrıca üretilecek; imza anahtarı repoya konmaz.
