import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const rulesSource = fs.readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf8');
const blueprint = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'firebase-blueprint.json'), 'utf8')
) as {
  entities: Record<string, { required?: string[]; properties: Record<string, unknown> }>;
  firestore: Record<string, unknown>;
};

test('firestore.rules includes default deny catch-all, strict ID checks, and zero open read/write', () => {
  assert.match(rulesSource, /rules_version = '2';/);
  assert.match(rulesSource, /match \/\{document=\*\*\} \{\s*allow read, write: if false;\s*\}/);
  assert.doesNotMatch(rulesSource, /allow\s+(read|write)\s*:\s*if\s+true\s*;/);
  assert.match(rulesSource, /email_verified == true/);
});

test('firestore.rules covers every collection declared in firebase-blueprint.json', () => {
  assert.ok(blueprint.firestore['/contacts/{contactId}']);
  assert.ok(blueprint.firestore['/umkm_listings/{listingId}']);
  assert.ok(blueprint.firestore['/admins/{userId}']);
  assert.ok(blueprint.firestore['/testimonials/{testimonialId}']);
  assert.ok(blueprint.firestore['/tourism_destinations/{destinationId}']);
  assert.ok(blueprint.firestore['/tourism_sync_logs/{syncId}']);

  assert.match(rulesSource, /match \/contacts\/\{contactId\}/);
  assert.match(rulesSource, /match \/umkm_listings\/\{listingId\}/);
  assert.match(rulesSource, /match \/admins\/\{userId\}/);
  assert.match(rulesSource, /match \/testimonials\/\{testimonialId\}/);
  assert.match(rulesSource, /match \/tourism_destinations\/\{destinationId\}/);
  assert.match(rulesSource, /match \/tourism_sync_logs\/\{syncId\}/);
});

test('firestore.rules enforces Dirty Dozen security invariants on contacts and umkm_listings', () => {
  // 1. Contacts reads restricted to admin only (no public PII leak)
  assert.match(rulesSource, /allow get:\s*if isValidId\(contactId\) && isAdmin\(\);/);
  assert.match(rulesSource, /allow list:\s*if isBootstrappedAdmin\(\);/);

  // 2. Contacts create enforces unread status and request.time
  assert.match(rulesSource, /data\.status == 'unread'/);
  assert.match(rulesSource, /data\.created_at == request\.time/);

  // 3. Contacts update restricts mutated fields to status only
  assert.match(rulesSource, /data\.diff\(prev\)\.affectedKeys\(\)\.hasOnly\(\['status'\]\)/);

  // 4. Public umkm_listings list enforces active status or bootstrapped admin without get()/exists()
  assert.match(rulesSource, /allow list:\s*if resource\.data\.status == 'Aktif' \|\| isBootstrappedAdmin\(\);/);

  // 5. Public umkm_listings create enforces reguler + Menunggu Verifikasi
  assert.match(
    rulesSource,
    /\(incoming\(\)\.tier == 'reguler' && incoming\(\)\.status == 'Menunggu Verifikasi'\)/
  );

  // 6. Strict allowlisted Google-account admin lock (no /admins delegation escalation)
  assert.match(rulesSource, /'herzz@smkn2banjar-jabar\.sch\.id'/);
  assert.match(rulesSource, /'heriadi0907@gmail\.com'/);
  assert.match(rulesSource, /function isAdmin\(\) \{\s*return isBootstrappedAdmin\(\);\s*\}/);
  assert.match(rulesSource, /match \/admins\/\{userId\} \{\s*allow read, write: if false;\s*\}/);

  // 7. Testimonials public list restricted to isPublished == true and admin-only writes
  assert.match(
    rulesSource,
    /allow list:\s*if resource\.data\.isPublished == true \|\| isBootstrappedAdmin\(\);/
  );
  assert.match(
    rulesSource,
    /allow create:\s*if isAdmin\(\) &&[\s\S]*isValidTestimonialCreate\(incoming\(\), testimonialId\);/
  );

  // 8. Optional whatsappAutoMessage & safe https/http socialLinks map validated on umkm_listings
  assert.match(rulesSource, /'whatsappAutoMessage'/);
  assert.match(rulesSource, /'socialLinks'/);
  assert.match(rulesSource, /function isValidSocialLinksMap\(links\)/);
  assert.match(rulesSource, /\^https\?:\/\/\[\^\\\\s<>\]\+\$/);

  // 9. Prices on umkm_listings allow free numeric entry >= 0 with no Rp1.000 min or max cap
  assert.match(rulesSource, /data\.price >= 0/);
  assert.match(rulesSource, /data\.variants\[0\]\.price >= 0/);
  assert.doesNotMatch(rulesSource, /price >= 1000/);
  assert.doesNotMatch(rulesSource, /price <= 100000000/);
});

test('firestore.rules enforces Jelajah Cisaga tourism_destinations and tourism_sync_logs invariants', () => {
  assert.match(
    rulesSource,
    /match \/tourism_destinations\/\{destinationId\}[\s\S]*allow get:\s*if isValidId\(destinationId\) && \(existing\(\)\.status == 'Aktif' \|\| isAdmin\(\)\);/
  );
  assert.match(
    rulesSource,
    /match \/tourism_destinations\/\{destinationId\}[\s\S]*allow list:\s*if resource\.data\.status == 'Aktif' \|\| isBootstrappedAdmin\(\);/
  );
  assert.match(
    rulesSource,
    /match \/tourism_destinations\/\{destinationId\}[\s\S]*allow create:\s*if isAdmin\(\) &&[\s\S]*isValidTourismDestinationCreate\(incoming\(\), destinationId\);/
  );
  assert.match(
    rulesSource,
    /match \/tourism_destinations\/\{destinationId\}[\s\S]*allow update:\s*if isAdmin\(\) &&[\s\S]*isValidTourismDestinationUpdate\(incoming\(\), existing\(\), destinationId\);/
  );
  assert.match(rulesSource, /function isValidTourismCategory\(category\)/);
  assert.match(rulesSource, /'Air Terjun dan Curug'/);
  assert.match(rulesSource, /'Wisata Situ dan Bendungan'/);
  assert.match(rulesSource, /'Destinasi Kuliner'/);
  assert.match(
    rulesSource,
    /match \/tourism_sync_logs\/\{syncId\}[\s\S]*allow list:\s*if isBootstrappedAdmin\(\);[\s\S]*allow update:\s*if false;/
  );
});


