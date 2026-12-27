import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { acikMi, enIyiYol, enKisaSira, gunSaati, kapaliDuraklar, kapalilariAyir, planYap, saatYaz, sureYaz, yerineOner } from './plan.ts';
import { ayGunleri, gunEkle, gunYaz, haftaGunu, tatil } from './gun.ts';
import { gecisDakikasi, gosterilecek, havaYorumla, saattekiHava } from './hava.ts';
import { enIyiSec, rotaYap } from './rota.ts';

const oku = (ad) => JSON.parse(readFileSync(new URL(`./${ad}.json`, import.meta.url), 'utf8'));
const iller = oku('iller');
const mesafeler = oku('mesafeler');
const google = oku('google-ornek').yerler;
const yerler = ['yemek', 'gezi', 'konak'].flatMap((k) => oku(`${k}`).map((y) => ({ ...y, kategori: k })));
const puanla = (y) => (y.kategori === 'gezi' ? 3.6 + y.onem * 0.4 : (google[y.id].puan * google[y.id].yorum + 2400) / (google[y.id].yorum + 600));
const veri = { iller, mesafeler, yerler, yolNoktalari: oku('yol-noktalari'), puanla };

test('81 il var, mesafe tablosu tam', () => {
  assert.equal(iller.length, 81);
  assert.equal(mesafeler.flat().length, 3240);
});

test('mekân verisi düzgün', () => {
  const idler = yerler.map((y) => y.id);
  assert.equal(new Set(idler).size, idler.length, 'aynı id iki kez kullanılmış');
  for (const y of yerler) {
    assert.ok(iller.some((i) => i.id === y.il), `${y.id}: il bulunamadı`);
    assert.ok(y.enlem > 35 && y.enlem < 43 && y.boylam > 25 && y.boylam < 45, `${y.id}: konum Türkiye dışında`);
    if (y.kategori !== 'gezi') assert.ok(google[y.id], `${y.id}: google-ornek.json içinde kaydı yok`);
  }
  for (const i of iller) for (const k of ['yemek', 'gezi', 'konak']) {
    assert.ok(yerler.filter((y) => y.il === i.id && y.kategori === k).length >= 2, `${i.ad}: ${k} eksik`);
  }
});

test('6.480 rotanın hepsinde her kategoride 5 öneri çıkar', () => {
  let sayi = 0;
  for (const a of iller) for (const b of iller) {
    if (a === b) continue;
    sayi++;
    const r = rotaYap(veri, a.id, b.id);
    assert.ok(r.km > 0 && r.sureDk > 0 && Number.isFinite(r.sureDk), `${a.ad}-${b.ad}`);
    for (const k of ['yemek', 'gezi', 'konak']) {
      const bes = enIyiSec(r, k, puanla);
      assert.equal(new Set(bes.map((y) => y.id)).size, 5, `${a.ad}-${b.ad}: ${k}`);
    }
  }
  assert.equal(sayi, 6480);
});

test('bilinen yollar doğru illerden geçer', () => {
  const yol = (a, b) => rotaYap(veri, a, b).iller.map((d) => d.il.ad).join(' ');
  assert.equal(yol('istanbul', 'ankara'), 'İstanbul Kocaeli Sakarya Düzce Bolu Ankara');
  assert.equal(yol('istanbul', 'izmir'), 'İstanbul Yalova Bursa Balıkesir Manisa İzmir');
  assert.match(yol('ankara', 'izmir'), /Afyonkarahisar Uşak/);
  assert.ok(rotaYap(veri, 'ankara', 'izmir').yerler.some((y) => y.id === 'manisa-sardes-antik-kenti'));
});

test('plan en kısa sıraya dizilir, konaklamada ertesi gün 09.00 çıkılır', () => {
  const r = rotaYap(veri, 'istanbul', 'izmir');
  const bul = (...id) => id.map((x) => r.yerler.find((y) => y.id === x));
  const sira = enKisaSira(r, bul('manisa-can-kofte', 'bursa-iskender-efendi-konagi', 'bursa-golyazi'));
  assert.deepEqual(sira.map((y) => y.id), ['bursa-iskender-efendi-konagi', 'bursa-golyazi', 'manisa-can-kofte']);
  assert.equal(planYap(r, [], 600).toplamDk, r.sureDk);
  const otel = r.yerler.find((y) => y.kategori === 'konak' && y.il === 'balikesir');
  const g = planYap(r, [otel], 645);
  assert.equal(saatYaz(g.duraklar[0].ayrilis), '09:00');
  assert.equal(g.gunFarki, 1);
});

test('en iyi yol, kapalı yere denk gelmeyen kalkış saatini bulur', () => {
  const r = rotaYap(veri, 'istanbul', 'izmir');
  const yer = r.yerler.filter((y) => y.id === 'bursa-tarihi-bursa-carsi-kebapcisi');
  const saatBul = (id, gun) => gunSaati(google[id], gun);
  assert.equal(kapaliDuraklar(planYap(r, yer, 540).duraklar, saatBul).length, 1);
  const e = enIyiYol(r, yer, 540, saatBul);
  assert.equal(e.kapali, 0);
  assert.equal(saatYaz(e.kalkis), '09:30');
});

test('kapalı yer yoldan çıkar, yerine açık bir yer önerilir', () => {
  const r = rotaYap(veri, 'istanbul', 'ordu');
  // Pazar günü
  const saatBul = (id, gun) => gunSaati(google[id], 6 + gun);
  const sec = ['kocaeli-meshur-kofteci-ibrahim-usta', 'duzce-duzce-koftecisi', 'samsun-yildizlar-terme-pidesi'];
  const yerler = r.yerler.filter((y) => sec.includes(y.id));
  const a = kapalilariAyir(r, yerler, 480, saatBul);
  assert.deepEqual(a.kapali.map((y) => y.id), ['duzce-duzce-koftecisi']);
  const o = yerineOner(r, a.kapali[0], a.acik, sec, 480, saatBul, (y) => puanla(y) - y.sapmaDk / 60);
  assert.ok(o && !sec.includes(o.yer.id) && o.yer.kategori === 'yemek');
  assert.equal(acikMi(o.varis, saatBul(o.yer.id, 0)) === 'erken', false);
});

test('saat hesapları', () => {
  assert.equal(saatYaz(1500), '01:00');
  assert.equal(sureYaz(59.7), '1 sa');
  assert.equal(acikMi(600, [720, 1290]), 'erken');
  assert.equal(acikMi(800, [720, 1290]), 'acik');
  assert.equal(acikMi(1280, [720, 1290]), 'gec');
  assert.equal(acikMi(1470, [480, 1560]), 'acik');
  assert.equal(acikMi(600, null), 'kapali');
  assert.equal(gunSaati({ puan: 4, yorum: 1, saat: [null, [600, 900], null, null, null, null, null] }, 1)[0], 600);
});

test('takvim hesapları', () => {
  assert.equal(haftaGunu('2026-12-27'), 6);
  assert.equal(gunEkle('2026-12-31', 1), '2027-01-01');
  assert.equal(gunYaz('2026-12-28', '2026-12-27'), 'Yarın');
  assert.equal(gunYaz('2026-12-29', '2026-12-27'), '29 Ara Sal');
  assert.equal(gunYaz('2026-12-29', ''), '29 Ara Sal');
  assert.equal(ayGunleri('2027-02-01').length, 28);
  assert.equal(ayGunleri('2028-02-01').filter(Boolean).length, 29);
  assert.equal(tatil('2027-03-10'), 'Ramazan Bayramı');
  assert.equal(tatil('2027-03-12'), null);
});

test('her ilin yöresel ürünü var', () => {
  const urun = oku('yoresel');
  for (const i of iller) assert.ok(urun[i.id]?.length >= 2, i.ad);
});

test('hava, geçiş saatine göre ve kötü olanı seçilerek okunur', () => {
  const time = Array.from({ length: 48 }, (_, h) => `${gunEkle('2026-12-28', Math.floor(h / 24))}T${String(h % 24).padStart(2, '0')}:00`);
  const kodlar = time.map((_, h) => (h === 13 ? 73 : h === 30 ? 45 : 0));
  const t = { time, weather_code: kodlar, temperature_2m: time.map(() => -2.4), wind_gusts_10m: time.map(() => 10) };
  assert.equal(saattekiHava(t, '2026-12-28', 12 * 60 + 20)?.ad, 'kar');
  assert.equal(saattekiHava(t, '2026-12-28', 10 * 60)?.tur, 'acik');
  assert.equal(saattekiHava(t, '2026-12-28', 30 * 60)?.tur, 'sis');
  assert.equal(saattekiHava(t, '2026-12-28', 60 * 60), null);
  for (const k of [0, 1, 2, 3, 45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77, 80, 81, 82, 85, 86, 95, 96, 97, 99]) assert.ok(havaYorumla(k, 5, 0).ad);
  assert.equal(havaYorumla(81, 5, 0).tur, 'yagmur');
  const r = rotaYap(veri, 'istanbul', 'ordu');
  const durak = planYap(r, [r.yerler.find((y) => y.id === 'kocaeli-meshur-kofteci-ibrahim-usta')], 480).duraklar;
  const bolu = r.iller.find((i) => i.il.id === 'bolu');
  assert.ok(gecisDakikasi(bolu.dk, 480, durak) >= 480 + bolu.dk + 45);
  const n = r.iller.map(({ il }, i) => ({ il, dakika: i, hava: havaYorumla(il.id === 'bolu' ? 73 : 0, 1, 0) }));
  assert.ok(gosterilecek(n, 4).some((x) => x.il.id === 'bolu'));
  assert.equal(gosterilecek(n, 4).length, Math.min(4, n.length));
});
