import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildAppPath,
  getRoutePageTitle,
  parseRouteFromHash,
  parseRouteFromLocation,
} from './appRoutes.ts';

test('parseRouteFromLocation resolves every dedicated section route cleanly', () => {
  assert.deepEqual(parseRouteFromLocation('/'), { page: 'beranda' });
  assert.deepEqual(parseRouteFromLocation('/umkm-premium'), { page: 'umkm-premium' });
  assert.deepEqual(parseRouteFromLocation('/katalog'), { page: 'katalog' });
  assert.deepEqual(parseRouteFromLocation('/direktori'), { page: 'direktori' });
  assert.deepEqual(parseRouteFromLocation('/jelajah'), { page: 'jelajah' });
  assert.deepEqual(parseRouteFromLocation('/tentang'), { page: 'tentang' });
  assert.deepEqual(parseRouteFromLocation('/testimoni'), { page: 'testimoni' });
  assert.deepEqual(parseRouteFromLocation('/daftar-mitra'), { page: 'daftar-mitra' });
  assert.deepEqual(parseRouteFromLocation('/layanan-website'), {
    page: 'layanan-website',
    sectionHash: undefined,
  });
  assert.deepEqual(parseRouteFromLocation('/hubungi'), { page: 'hubungi' });
  assert.deepEqual(parseRouteFromLocation('/tersimpan'), { page: 'tersimpan' });
  assert.deepEqual(parseRouteFromLocation('/admin'), { page: 'admin' });
});

test('parseRouteFromLocation resolves dedicated UMKM and Jelajah detail pages', () => {
  assert.deepEqual(parseRouteFromLocation('/umkm/kopi-cisaga-01'), {
    page: 'umkm-detail',
    listingId: 'kopi-cisaga-01',
  });
  assert.deepEqual(parseRouteFromLocation('/umkm/warung%20ibu%20sari/'), {
    page: 'umkm-detail',
    listingId: 'warung ibu sari',
  });
  assert.deepEqual(parseRouteFromLocation('/umkm/'), { page: 'katalog' });

  assert.deepEqual(parseRouteFromLocation('/jelajah/situ-wangunjaya'), {
    page: 'jelajah-detail',
    destinationId: 'situ-wangunjaya',
  });
  assert.deepEqual(parseRouteFromLocation('/jelajah/'), { page: 'jelajah' });
});

test('parseRouteFromHash maps legacy #hash links to dedicated pages', () => {
  assert.deepEqual(parseRouteFromHash('#katalog'), { page: 'katalog' });
  assert.deepEqual(parseRouteFromHash('#sebaran-desa'), { page: 'direktori' });
  assert.deepEqual(parseRouteFromHash('#jelajah-cisaga'), { page: 'jelajah' });
  assert.deepEqual(parseRouteFromHash('#daftar-mitra'), { page: 'daftar-mitra' });
  assert.deepEqual(parseRouteFromHash('#hubungi-kami'), { page: 'hubungi' });
  assert.deepEqual(parseRouteFromHash('#paket-website'), {
    page: 'layanan-website',
    sectionHash: 'paket-website',
  });
  assert.deepEqual(parseRouteFromLocation('/', '#umkm-premium'), { page: 'umkm-premium' });
});

test('buildAppPath encodes IDs and constructs canonical URLs', () => {
  assert.equal(buildAppPath({ page: 'beranda' }), '/');
  assert.equal(
    buildAppPath({ page: 'umkm-detail', listingId: 'umkm 01' }),
    '/umkm/umkm%2001'
  );
  assert.equal(
    buildAppPath({ page: 'jelajah-detail', destinationId: 'curug-cisaga' }),
    '/jelajah/curug-cisaga'
  );
  assert.equal(
    buildAppPath({ page: 'layanan-website', sectionHash: 'paket-website' }),
    '/layanan-website#paket-website'
  );
  assert.match(getRoutePageTitle({ page: 'tersimpan' }), /Daftar Minat UMKM/);
});
