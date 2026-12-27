# Yol Üstü

**Ye. Gez. Dinlen.** Türkiye'de şehirler arası araba yolculuğunda nerede durulacağını gösteren mobil uygulama.

81 il arasındaki **6.480 rotanın** hepsi çalışır. Uygulama yolun geçtiği illeri bulur ve yol üstündeki en iyi 5 yemek, 5 gezi ve 5 konaklama yerini gösterir. Kullanıcı istediklerini planına ekler. iPhone ve Android aynı koddan çalışır (Expo / React Native).

| Açılış | En iyi 5 | Mekân | Plan |
|---|---|---|---|
| ![Açılış](acilis.png) | ![En iyi 5](rota.png) | ![Mekân](detay.png) | ![Plan](plan.png) |

## Telefonda çalıştırma

1. Bilgisayara [Node.js](https://nodejs.org) kur (22.18 veya üstü).
2. Telefona App Store ya da Google Play'den **Expo Go** uygulamasını kur.
3. Proje klasöründe terminal aç ve sırayla yaz:

   ```bash
   npm install
   npm start
   ```

4. Ekranda çıkan kare kodu telefonla okut. Telefon ve bilgisayar aynı Wi-Fi'da olmalı.

Tarayıcıda görmek için: `npm run web`

## Neyi nereden değiştiririm?

| Ne | Dosya |
|---|---|
| Yemek yerleri | `yemek.json` |
| Gezi yerleri | `gezi.json` |
| Oteller | `konak.json` |
| Puan, yorum sayısı, çalışma saatleri | `google-ornek.json` |
| İllerin meşhur lezzetleri | `iller.json` |
| Şehir seçiminde ilk görünen iller | `veri.ts` |
| "Buradan ne alınır?" ürünleri | `yoresel.json` |
| Bayram ve tatil günleri (her yıl güncelle) | `gun.ts` |
| İlk açılıştaki 3 sayfalık tanıtım | `TanitimEkrani.tsx` |
| Renkler | `tema.ts` |
| Açılış animasyonu ve süresi | `AcilisEkrani.tsx` |
| Rota bulma ve en iyi 5 seçimi | `rota.ts` |
| Plan, saatler ve "En iyi yol" | `plan.ts` |
| Ekranlar | `ekranlar/` |
| Uygulama adı ve ikon | `app.json`, `icon.png` |

Mekân eklemek ve sıralamayı değiştirmek için: [mekan-ekleme.md](mekan-ekleme.md)

## Nasıl çalışıyor?

1. **Yol:** İller arası karayolu mesafelerinden en kısa yol bulunur (`mesafeler.json`).
2. **Yerler:** Yolun geçtiği ve çok yakınındaki illerin yerleri alınır, her birinin yoldan kaç dakika saptırdığı hesaplanır.
3. **En iyi 5:** Yol beşe bölünür, her parçadan puanı en yüksek yer seçilir. Böylece öneriler tek şehre yığılmaz. Az yorumlu yüksek puanlar öne geçmesin diye puan, yorum sayısıyla dengelenir.
4. **En iyi yol:** Seçilen yerler en kısa sıraya dizilir. Düğmeye basınca kapalı yere denk gelmeyen, istenen saate en yakın kalkış bulunur (en fazla 6 saat kaydırır).
5. **Kapalı yerler:** Vardığında kapalı olacak yerler ayrı bölümde durur ve plana girse bile yola katılmaz. Planda yerine açık bir yer önerilir.
6. **Gün seçimi:** Açık ve kapalı yerler yola çıkılan günün saatlerine göre çıkar. Bayramlarda uyarı görünür.
7. **Dönüş:** Dönüş için ayrı gün ve plan yapılır, gidişte durulan yerler tekrar önerilmez.
8. **Yol havası:** Her ilin, oradan geçilecek saatteki tahmini gösterilir (en fazla 15 gün sonrası). İl merkezlerinin konumu Open-Meteo'ya gönderilir, kullanıcının konumu gönderilmez.
9. **Buradan ne alınır?** Yolun geçtiği illerin meşhur ürünleri.
10. **Acıktım:** Konuma ya da seçilen ile göre öndeki en yakın, o an açık yemek yerini bulur. Konum telefondan çıkmaz, hiçbir yere kaydedilmez.

## Kontrol

```bash
npm run kontrol   # kod hatası var mı
npm test          # 6.480 rota ve mekân verisi doğru mu
```


## Yayından önce yapılacaklar

- [ ] Mekân listelerini gözden geçir (725 yer, il il)
- [ ] `google-ornek.json` test içindir. Canlı Google Places verisine geç, Google'ın saklama ve gösterme kurallarını kontrol et. O zamana kadar bu depoyu **Private** tut.
- [ ] Süreleri ve sapmaları gerçek rota servisiyle hesapla (şu an tahmini)
- [ ] Gezi yerlerinin açık olduğunu doğrula, özellikle deprem bölgesindeki illerde
- [ ] "Yol Üstü" adını App Store, Google Play ve TÜRKPATENT'te kontrol et
- [ ] Yöresel ürün listesini gözden geçir (81 il)
- [ ] Hava servisi: Open-Meteo'nun ücretsiz hali ticari olmayan kullanım içindir. Uygulama para kazanacaksa ücretli plana geç
- [ ] Gizlilik politikası hazırla
- [ ] Apple Developer ve Google Play geliştirici hesaplarını aç

API anahtarlarını bu depoya **yükleme**. `.env.local` dosyasında tut, bu dosya GitHub'a gitmez.

## Veri kaynakları

- İller arası mesafeler: [turkish_cities](https://github.com/sarslanoglu/turkish_cities), MIT lisansı, © 2020 Semih Arslanoglu. Osmangazi Köprüsü sonrası kısalan yollar elle güncellendi. Lisans metni: `lisanslar.md`
- İl sınırları: [Natural Earth](https://www.naturalearthdata.com), kamu malı
- Hava tahmini: [Open-Meteo](https://open-meteo.com), CC BY 4.0
- Yazı tipi: Overpass, SIL Open Font License
