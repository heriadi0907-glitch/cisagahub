import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildHeriadiConsultationMessage,
  buildHeriadiPackageOrderMessage,
  getConfiguredManagerWhatsApp,
  getHeriadiWhatsAppHref,
  HERIADI_CREATIVE_IDENTITY,
  HERIADI_ORDER_STEPS,
  HERIADI_ORDER_TERMS,
  HERIADI_SERVICE_TYPES,
  HERIADI_WEBSITE_PACKAGES,
} from './heriadiCreativeData.ts';

test('Heriadi Digital Creative brand identity and section copy match requirements', () => {
  assert.equal(HERIADI_CREATIVE_IDENTITY.brandName, 'HERIADI DIGITAL CREATIVE');
  assert.equal(HERIADI_CREATIVE_IDENTITY.tagline, 'Creative Ideas, Digital Solutions.');
  assert.equal(
    HERIADI_CREATIVE_IDENTITY.sectionTitle,
    'BUTUH WEBSITE PROFESIONAL UNTUK BISNIS ANDA?'
  );
  assert.equal(HERIADI_CREATIVE_IDENTITY.packagesTitle, 'PAKET PEMBUATAN WEBSITE');
  assert.equal(HERIADI_CREATIVE_IDENTITY.orderFlowTitle, 'BAGAIMANA CARA MEMESAN?');
});

test('Heriadi Digital Creative exposes strictly 7 service types, 4 pricing tiers, 7 order steps, and 6 terms', () => {
  assert.equal(HERIADI_SERVICE_TYPES.length, 7);
  assert.equal(HERIADI_WEBSITE_PACKAGES.length, 4);
  assert.equal(HERIADI_ORDER_STEPS.length, 7);
  assert.equal(HERIADI_ORDER_TERMS.length, 6);

  const [lite, basic, business, premium] = HERIADI_WEBSITE_PACKAGES;

  assert.equal(lite.name, 'Lite');
  assert.equal(lite.normalPrice, 199000);
  assert.equal(lite.promoPrice, 149000);
  assert.equal(lite.isPopular, false);

  assert.equal(basic.name, 'Basic');
  assert.equal(basic.normalPrice, 399000);
  assert.equal(basic.promoPrice, 299000);
  assert.equal(basic.isPopular, false);

  assert.equal(business.name, 'Business');
  assert.equal(business.normalPrice, 699000);
  assert.equal(business.promoPrice, 599000);
  assert.equal(business.isPopular, true);

  assert.equal(premium.name, 'Premium');
  assert.equal(premium.normalPrice, 999000);
  assert.equal(premium.promoPrice, 899000);
  assert.equal(premium.isPopular, false);
});

test('buildHeriadiPackageOrderMessage generates exact automated WhatsApp message per package', () => {
  const business = HERIADI_WEBSITE_PACKAGES.find((p) => p.id === 'business')!;
  assert.equal(
    buildHeriadiPackageOrderMessage(business),
    'Halo Heriadi Digital Creative, saya mengetahui layanan ini dari Cisaga Hub. Saya tertarik memesan Paket Business dengan harga Rp599.000. Saya ingin berkonsultasi lebih lanjut mengenai pembuatan website.'
  );

  const lite = HERIADI_WEBSITE_PACKAGES.find((p) => p.id === 'lite')!;
  assert.equal(
    buildHeriadiPackageOrderMessage(lite),
    'Halo Heriadi Digital Creative, saya mengetahui layanan ini dari Cisaga Hub. Saya tertarik memesan Paket Lite dengan harga Rp149.000. Saya ingin berkonsultasi lebih lanjut mengenai pembuatan website.'
  );

  assert.ok(buildHeriadiConsultationMessage().includes('Heriadi Digital Creative'));
});

test('WhatsApp configuration never fabricates fake numbers and formats valid configured numbers to wa.me URLs', () => {
  assert.equal(getConfiguredManagerWhatsApp(''), null);
  assert.equal(getConfiguredManagerWhatsApp(null), null);
  assert.equal(getConfiguredManagerWhatsApp('12345'), null);
  assert.equal(getHeriadiWhatsAppHref('Tes', ''), null);

  assert.equal(getConfiguredManagerWhatsApp('0812-3456-7890'), '081234567890');
  const business = HERIADI_WEBSITE_PACKAGES.find((p) => p.id === 'business')!;
  const waHref = getHeriadiWhatsAppHref(buildHeriadiPackageOrderMessage(business), '0812-3456-7890');
  assert.ok(waHref);
  assert.ok(waHref.startsWith('https://wa.me/6281234567890?text='));
  assert.ok(waHref.includes(encodeURIComponent('Paket Business dengan harga Rp599.000')));
});
