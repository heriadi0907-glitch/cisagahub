import assert from 'node:assert/strict';
import test from 'node:test';
import { splitHeadingWords } from './headingAnimation';

test('splitHeadingWords splits standard Indonesian heading into words without stray spaces', () => {
  assert.deepEqual(
    splitHeadingWords('Pusat Penghubung Potensi & Pelaku UMKM Kecamatan Cisaga'),
    ['Pusat', 'Penghubung', 'Potensi', '&', 'Pelaku', 'UMKM', 'Kecamatan', 'Cisaga']
  );
});

test('splitHeadingWords keeps punctuation attached to each word', () => {
  assert.deepEqual(splitHeadingWords('BUTUH WEBSITE PROFESIONAL UNTUK BISNIS ANDA?'), [
    'BUTUH',
    'WEBSITE',
    'PROFESIONAL',
    'UNTUK',
    'BISNIS',
    'ANDA?',
  ]);
  assert.deepEqual(splitHeadingWords('Connecting Local Business, Growing Together.'), [
    'Connecting',
    'Local',
    'Business,',
    'Growing',
    'Together.',
  ]);
});

test('splitHeadingWords collapses leading, trailing, and repeated whitespace', () => {
  assert.deepEqual(splitHeadingWords('   DI   BALIK\n\tCISAGA   HUB  '), [
    'DI',
    'BALIK',
    'CISAGA',
    'HUB',
  ]);
});

test('splitHeadingWords returns empty array for empty or whitespace-only text', () => {
  assert.deepEqual(splitHeadingWords(''), []);
  assert.deepEqual(splitHeadingWords('   \n\t  '), []);
});
