import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { acikMi, enIyiYol, enKisaSira, gunSaati, kapaliDuraklar, planYap, saatYaz, sureYaz } from './plan.ts';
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
