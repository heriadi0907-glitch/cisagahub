import assert from 'node:assert/strict';
import test from 'node:test';
import { TOURISM_CATEGORIES, type TourismDestination } from '../types/tourism.ts';
import {
  buildTourismContactAction,
  buildTourismMapsUrl,
  CISAGA_VILLAGE_NAMES,
  detectCisagaVillageAndScope,
  filterTourismDestinations,
  getNewestTourismDestinations,
  getPopularTourismDestinations,
  getTourismVillageCounts,
  mapGooglePlaceToTourismCategory,
  validateTourismDestinationForm,
} from './tourismLogic.ts';

function makeDestination(overrides: Partial<TourismDestination> = {}): TourismDestination {
  return {
    id: 'tour-1',
    name: 'Curug Leuwi Asih',
    category: 'Air Terjun dan Curug',
    village: 'Desa Bangunharja',
    description: 'Air terjun alami di kawasan perbukitan Desa Bangunharja.',
    address: 'Dusun Sukamaju, Desa Bangunharja, Kec. Cisaga, Kab. Ciamis',
    officialPhotos: [],
    openingHours: ['Senin - Minggu: 08.00 - 17.00'],
    facilities: ['Area Parkir', 'Mushola'],
    source: 'manual',
    status: 'Aktif',
    latitude: -7.3122,
    longitude: 108.5186,
    rating: 4.6,
    userRatingCount: 45,
    createdAt: '2026-10-01',
    ...overrides,
  };
}

test('covers all 11 villages of Kecamatan Cisaga', () => {
  assert.equal(CISAGA_VILLAGE_NAMES.length, 11);
  assert.deepEqual(CISAGA_VILLAGE_NAMES, [
    'Desa Cisaga',
    'Desa Mekarmukti',
    'Desa Karyamulya',
    'Desa Sidamulya',
    'Desa Kepel',
    'Desa Wangunjaya',
    'Desa Sukahurip',
    'Desa Bangunharja',
    'Desa Tanjungjaya',
    'Desa Danasari',
    'Desa Girimukti',
  ]);
});

test('detectCisagaVillageAndScope identifies Cisaga villages and rejects outside districts', () => {
  const inside = detectCisagaVillageAndScope({
    formattedAddress: 'Jl. Dusun Kepel, Desa Kepel, Kec. Cisaga, Kabupaten Ciamis, Jawa Barat',
    name: 'Situ Kepel',
  });
  assert.equal(inside.isInCisaga, true);
  assert.equal(inside.village, 'Desa Kepel');

  const outside = detectCisagaVillageAndScope({
    formattedAddress: 'Jl. Raya Banjar, Kec. Kota Banjar, Jawa Barat',
    name: 'Taman Kota Banjar',
  });
  assert.equal(outside.isInCisaga, false);
  assert.equal(outside.village, null);
});

test('mapGooglePlaceToTourismCategory covers all 10 required categories', () => {
  assert.equal(TOURISM_CATEGORIES.length, 10);
  assert.equal(mapGooglePlaceToTourismCategory({ name: 'Curug Cimahi Cisaga' }), 'Air Terjun dan Curug');
  assert.equal(mapGooglePlaceToTourismCategory({ name: 'Wisata Sungai Citanduy' }), 'Wisata Sungai');
  assert.equal(mapGooglePlaceToTourismCategory({ name: 'Situ Lengkong Cisaga' }), 'Wisata Situ dan Bendungan');
  assert.equal(mapGooglePlaceToTourismCategory({ name: 'Bumi Perkemahan Girimukti' }), 'Tempat Camping');
  assert.equal(mapGooglePlaceToTourismCategory({ name: 'Situs Sejarah Galuh Cisaga' }), 'Wisata Sejarah');
  assert.equal(mapGooglePlaceToTourismCategory({ name: 'Sanggar Budaya Mekarmukti' }), 'Wisata Budaya');
  assert.equal(mapGooglePlaceToTourismCategory({ name: 'Saung Kuliner Tanjungjaya' }), 'Destinasi Kuliner');
  assert.equal(mapGooglePlaceToTourismCategory({ name: 'Kampung Wisata Desa Sukahurip' }), 'Wisata Desa');
  assert.equal(mapGooglePlaceToTourismCategory({ name: 'Taman Rekreasi Keluarga Sidamulya' }), 'Rekreasi Keluarga');
  assert.equal(mapGooglePlaceToTourismCategory({ name: 'Bukit Hijau Danasari' }), 'Wisata Alam');
});

test('filterTourismDestinations hides unverified destinations from public catalog and filters accurately', () => {
  const items = [
    makeDestination({ id: 'a1', name: 'Curug Bangunharja', village: 'Desa Bangunharja', status: 'Aktif' }),
    makeDestination({ id: 'a2', name: 'Situ Kepel', category: 'Wisata Situ dan Bendungan', village: 'Desa Kepel', status: 'Menunggu Verifikasi' }),
    makeDestination({ id: 'a3', name: 'Saung Cisaga', category: 'Destinasi Kuliner', village: 'Desa Cisaga', status: 'Aktif' }),
  ];

  const publicAll = filterTourismDestinations(items, {
    query: '',
    village: 'Semua Desa',
    category: 'Semua',
  });
  assert.deepEqual(
    publicAll.map((i) => i.id),
    ['a1', 'a3']
  );

  const villageFiltered = filterTourismDestinations(items, {
    query: '',
    village: 'Desa Cisaga',
    category: 'Semua',
  });
  assert.deepEqual(
    villageFiltered.map((i) => i.id),
    ['a3']
  );

  const counts = getTourismVillageCounts(items, true);
  assert.equal(counts['Desa Bangunharja'], 1);
  assert.equal(counts['Desa Cisaga'], 1);
  assert.equal(counts['Desa Kepel'], 0);
});

test('popular and newest selectors rank active destinations accurately', () => {
  const items = [
    makeDestination({ id: 'd1', rating: 4.2, userRatingCount: 10, verifiedAt: '2026-10-01' }),
    makeDestination({ id: 'd2', rating: 4.9, userRatingCount: 250, verifiedAt: '2026-11-10' }),
    makeDestination({ id: 'd3', rating: 5.0, userRatingCount: 999, status: 'Menunggu Verifikasi', verifiedAt: '2026-11-20' }),
  ];

  assert.deepEqual(
    getPopularTourismDestinations(items, 5).map((d) => d.id),
    ['d2', 'd1']
  );
  assert.deepEqual(
    getNewestTourismDestinations(items, 5).map((d) => d.id),
    ['d2', 'd1']
  );
});

test('contact and maps URL builders return null cleanly when verified data is missing', () => {
  assert.equal(buildTourismContactAction(undefined), null);
  assert.equal(buildTourismContactAction(''), null);
  assert.equal(buildTourismContactAction('123'), null);

  const wa = buildTourismContactAction('0812-3456-7890');
  assert.equal(wa?.type, 'whatsapp');
  assert.match(wa?.href ?? '', /^https:\/\/wa\.me\/6281234567890/);

  assert.equal(buildTourismMapsUrl({}), null);
  assert.match(
    buildTourismMapsUrl({ latitude: -7.3335, longitude: 108.5065 }) ?? '',
    /query=-7\.3335,108\.5065/
  );
});

test('validateTourismDestinationForm rejects invalid village or coordinates', () => {
  const errors = validateTourismDestinationForm({
    name: 'A',
    category: 'Wisata Alam',
    village: 'Desa Luar Cisaga',
    description: '',
    address: '',
    officialPhotos: [],
    openingHoursText: '',
    facilitiesText: '',
    status: 'Aktif',
    placeId: 'bad',
    latitude: '120',
    longitude: '108.5',
    rating: '6',
    userRatingCount: '-1',
    ticketPrice: '',
    phone: '',
    website: 'ftp://invalid.com',
    googleMapsUri: '',
    operationalStatus: '',
  });

  assert.ok(errors.name);
  assert.ok(errors.village);
  assert.ok(errors.latitude);
  assert.ok(errors.rating);
  assert.ok(errors.userRatingCount);
  assert.ok(errors.placeId);
  assert.ok(errors.website);
});
