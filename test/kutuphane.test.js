'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const depo = require('../src/depo');
const { kitapEkle, kitaplariListele } = require('../src/kitap');
const { oduncVer } = require('../src/odunc');
const { iadeAl } = require('../src/iade');
const { stokGetir } = require('../src/stok');

test.beforeEach(() => {
  depo.depoyuSifirla();
});

test('kitap eklendiğinde listede görünür ve stoğu adet kadar olur', () => {
  const kitap = kitapEkle('Simyacı', 'Paulo Coelho', 3);
  assert.equal(kitaplariListele().length, 1);
  assert.equal(kitap.toplamStok, 3);
  assert.equal(kitap.mevcutStok, 3);
});

test('başlıksız kitap eklenemez', () => {
  assert.throws(() => kitapEkle('   ', 'Yazar', 2), /boş olamaz/);
});

test('kitap ödünç verildiğinde stok bir azalır', () => {
  const kitap = kitapEkle('1984', 'George Orwell', 2);
  oduncVer(kitap.id, 'Ahmet');
  assert.equal(stokGetir(kitap.id), 1);
});

test('stoğu biten kitap ödünç verilemez', () => {
  const kitap = kitapEkle('Körlük', 'Jose Saramago', 1);
  oduncVer(kitap.id, 'Ahmet');
  assert.throws(() => oduncVer(kitap.id, 'Mehmet'), /kalmadı/);
});

test('kitap iade edildiğinde ödünç kaydı kapanır', () => {
  const kitap = kitapEkle('Suç ve Ceza', 'Dostoyevski', 2);
  const kayit = oduncVer(kitap.id, 'Ahmet');
  const guncelKayit = iadeAl(kayit.id);
  assert.ok(guncelKayit.iadeTarihi, 'iade tarihi dolu olmalı');
});

test('zaten iade edilmiş bir kayıt tekrar iade edilemez', () => {
  const kitap = kitapEkle('Fareler ve İnsanlar', 'John Steinbeck', 1);
  const kayit = oduncVer(kitap.id, 'Ahmet');
  iadeAl(kayit.id);
  assert.throws(() => iadeAl(kayit.id), /zaten iade edilmiş/);
});

// Reprodüksiyon: "Bir kitap iade edildiğinde stok sayısı bazen ikiye katlanıyor."
test('kitap iade edildiğinde stok yalnızca bir artar (ödünç öncesi değere döner)', () => {
  const kitap = kitapEkle('Kürk Mantolu Madonna', 'Sabahattin Ali', 3);
  const kayit = oduncVer(kitap.id, 'Ahmet');
  assert.equal(stokGetir(kitap.id), 2);

  iadeAl(kayit.id);
  assert.equal(stokGetir(kitap.id), 3);
});

test('birden fazla ödünç/iade sonrası stok toplam kopya sayısını aşmaz', () => {
  const kitap = kitapEkle('Tutunamayanlar', 'Oğuz Atay', 2);
  const k1 = oduncVer(kitap.id, 'Ahmet');
  const k2 = oduncVer(kitap.id, 'Mehmet');
  assert.equal(stokGetir(kitap.id), 0);

  iadeAl(k1.id);
  iadeAl(k2.id);
  assert.equal(stokGetir(kitap.id), kitap.toplamStok);
});

test('stok toplam kopya sayısının üzerine çıkarılamaz', () => {
  const kitap = kitapEkle('Saatleri Ayarlama Enstitüsü', 'Ahmet Hamdi Tanpınar', 1);
  assert.throws(() => depo.stokArtir(kitap.id, 1), /aşamaz/);
  assert.equal(stokGetir(kitap.id), 1);
});

