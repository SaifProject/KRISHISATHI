import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rulesSource = fs.readFileSync(new URL('./firestore.rules', import.meta.url), 'utf8');
const blueprint = JSON.parse(
  fs.readFileSync(new URL('./firebase-blueprint.json', import.meta.url), 'utf8')
);

test('firestore.rules enforces rules_version 2 and default-deny catch-all', () => {
  assert.match(rulesSource, /rules_version = '2';/);
  assert.match(rulesSource, /match \/\{document=\*\*\} \{\s*allow read, write: if false;\s*\}/);
});

test('every blueprint collection has an explicit match block in firestore.rules', () => {
  const paths = Object.keys(blueprint.firestore);
  for (const path of paths) {
    const collection = path.split('/').filter((s) => s && !s.startsWith('{')).pop();
    assert.ok(collection, `Expected collection segment in ${path}`);
    assert.ok(
      rulesSource.includes(`match /${collection}/`),
      `Missing match block for collection ${collection} (${path})`
    );
  }
});

test('rules enforce email_verified, Master Gate, isValidId, and terminal state lock', () => {
  assert.match(rulesSource, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesSource, /function parentFarmOwned\(\)/);
  assert.match(rulesSource, /function isValidId\(id\)/);
  assert.match(rulesSource, /existing\(\)\.status != 'resolved'/);
  assert.match(rulesSource, /allow list: if isVerifiedUser\(\)/);
  assert.doesNotMatch(rulesSource, /allow read: if isSignedIn\(\);/);
});
