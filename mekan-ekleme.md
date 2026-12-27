# Mekân ekleme ve değiştirme

Dosyalar ana klasörde: `yemek.json`, `gezi.json`, `konak.json`. GitHub'da dosyayı açıp kalem simgesine basarak tarayıcıdan düzenleyebilirsin. Her satır bir mekân:

```json
{"id": "manisa-can-kofte", "il": "manisa", "sira": 1, "ad": "Can Köfte", "ozet": "Akhisar", "enlem": 38.92068, "boylam": 27.8402, "googlePlaceId": "ChIJ..."}
```

| Alan | Anlamı |
|---|---|
| `id` | Benzersiz ad. Türkçe karakter ve boşluk kullanma. |
| `il` | `iller.json` içindeki il kimliği (`istanbul`, `sanliurfa` gibi) |
| `sira` | İl içindeki sırası. 1 olan önce önerilir. |
| `ozet` | Yemek ve otelde ilçe, gezide kısa açıklama |
| `enlem`, `boylam` | Google Haritalar'da yere sağ tıklayınca çıkan iki sayı |
| `googlePlaceId` | Gezi yerlerinde yok, gerekmiyor |
| `onem` | Sadece gezide. 3 mutlaka gör, 1 vaktin varsa. |
| `neden` | İsteğe bağlı. "Neden burada durmalı?" bölümüne kendi cümleni yazmak için. |

- **Sevdiğin bir yeri öne çıkarmak:** `sira` değerini 1 yap, eski birinciye 2 ver.
- **Yer silmek:** Satırını sil. Her ilde her kategoriden en az 2 yer kalmalı.
- **Yeni yemek yeri ya da otel eklemek:** Aynı `id` ile `google-ornek.json` dosyasına puanını da ekle. Örnek: `"manisa-can-kofte": {"puan": 4.5, "yorum": 5218, "saat": [630, 1230]}`. Saatler gece yarısından itibaren dakikadır, 630 = 10.30.
- Satır sonlarındaki virgüllere dikkat et: son satır hariç hepsinde virgül olmalı. Değişiklikten sonra `npm test` hatayı gösterir.
