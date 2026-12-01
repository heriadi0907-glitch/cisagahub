import assert from 'node:assert/strict';
import test from 'node:test';
import { createAdminListingEntry } from './umkmLogic';
import { buildUmkmHeroSlides, getNextSlideIndex } from './umkmHeroSlides';

test('buildUmkmHeroSlides returns clean fallback slide when no active UMKM exist', () => {
  const pending = createAdminListingEntry({
    businessName: 'Warung Pending',
    ownerName: 'Ibu Ani',
    productName: 'Nasi Liwet',
    category: 'Kuliner',
    village: 'Desa Cisaga',
    whatsapp: '081200001111',
    tier: 'reguler',
    status: 'Menunggu Verifikasi',
    price: '15000',
    unitLabel: 'Porsi',
    shortDescription: 'Belum diverifikasi admin.',
    image: '',
  });

  const inactive = createAdminListingEntry({
    businessName: 'Toko Nonaktif',
    ownerName: 'Pak Budi',
    productName: 'Kopi Tubruk',
    category: 'Kuliner',
    village: 'Desa Kepel',
    whatsapp: '081200002222',
    tier: 'premium',
    status: 'Nonaktif',
    price: '12000',
    unitLabel: 'Bungkus',
    shortDescription: 'Sedang libur.',
    image: '',
  });

  const slides = buildUmkmHeroSlides([pending, inactive]);
  assert.equal(slides.length, 1);
  assert.equal(slides[0].id, 'umkm-hero-empty');
  assert.equal(slides[0].listing, null);
  assert.equal(slides[0].indexLabel, '01');
});

test('buildUmkmHeroSlides includes ALL active UMKM (both Premium and Reguler) without truncation', () => {
  const entries = Array.from({ length: 18 }, (_, index) => {
    const number = index + 1;
    const isPremium = number % 4 === 0;
    const entry = createAdminListingEntry({
      businessName: `UMKM Usaha ${number}`,
      ownerName: `Pemilik ${number}`,
      productName: `Produk Unggulan ${number}`,
      category: 'Kuliner',
      village: 'Desa Cisaga',
      whatsapp: `08120000${String(number).padStart(4, '0')}`,
      tier: isPremium ? 'premium' : 'reguler',
      status: 'Aktif',
      price: index === 0 ? '' : String(number * 5000),
      unitLabel: 'Porsi',
      shortDescription: `Deskripsi produk UMKM ke-${number} di Kecamatan Cisaga.`,
      image: '',
    });
    return {
      ...entry,
      id: `umkm-test-${number}`,
    };
  });

  const pendingExcluded = createAdminListingEntry({
    businessName: 'Belum Tayang',
    ownerName: 'Calon Mitra',
    productName: 'Keripik',
    category: 'Kuliner',
    village: 'Desa Danasari',
    whatsapp: '081299990000',
    tier: 'reguler',
    status: 'Menunggu Verifikasi',
    price: '10000',
    unitLabel: 'Bungkus',
    shortDescription: 'Menunggu verifikasi.',
    image: '',
  });

  const slides = buildUmkmHeroSlides([...entries, pendingExcluded]);

  // Seluruh 18 UMKM aktif wajib masuk tanpa batasan jumlah, yang pending tidak masuk
  assert.equal(slides.length, 18);
  assert.ok(slides.every((s) => s.listing !== null && s.listing.status === 'Aktif'));
  assert.ok(!slides.some((s) => s.shortLabel === 'Belum Tayang'));

  // Mitra premium ditempatkan lebih awal, tapi semua reguler juga tetap tampil
  const premiumSlides = slides.filter((s) => s.listing?.tier === 'premium');
  const regulerSlides = slides.filter((s) => s.listing?.tier === 'reguler');
  assert.equal(premiumSlides.length, 4);
  assert.equal(regulerSlides.length, 14);
  assert.equal(slides[0].listing?.tier, 'premium');
  assert.equal(slides[slides.length - 1].listing?.tier, 'reguler');

  // Harga opsional kosong ditangani rapi
  const noPriceSlide = slides.find((s) => s.shortLabel === 'UMKM Usaha 1');
  assert.ok(noPriceSlide);
  assert.equal(noPriceSlide.priceText, 'Harga Menyesuaikan');

  // Iterasi next slide menjangkau seluruh 18 UMKM lalu kembali ke awal
  let cursor = 0;
  const visitedIds = new Set<string>();
  for (let i = 0; i < slides.length; i += 1) {
    visitedIds.add(slides[cursor].id);
    cursor = getNextSlideIndex(cursor, 'next', slides.length);
  }
  assert.equal(visitedIds.size, 18);
  assert.equal(cursor, 0);
});

test('getNextSlideIndex wraps cleanly in both directions', () => {
  assert.equal(getNextSlideIndex(0, 'prev', 18), 17);
  assert.equal(getNextSlideIndex(17, 'next', 18), 0);
  assert.equal(getNextSlideIndex(5, 'next', 18), 6);
  assert.equal(getNextSlideIndex(5, 'prev', 18), 4);
  assert.equal(getNextSlideIndex(0, 'next', 0), 0);
});
