import fs from 'fs';
import path from 'path';

const en = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'client/src/i18n/en.json'), 'utf8'));
const hi = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'client/src/i18n/hi.json'), 'utf8'));

function flattenKeys(obj, prefix = '') {
  let keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys = keys.concat(flattenKeys(v, full));
    } else {
      keys.push(full);
    }
  }
  return keys;
}

const enKeys = new Set(flattenKeys(en));
const hiKeys = new Set(flattenKeys(hi));

const missingInHi = [...enKeys].filter((k) => !hiKeys.has(k));
const missingInEn = [...hiKeys].filter((k) => !enKeys.has(k));

if (missingInHi.length || missingInEn.length) {
  console.error('i18n key mismatch!', { missingInHi, missingInEn });
  process.exit(1);
}

console.log(`i18n:check PASS (${enKeys.size} keys matched between en.json and hi.json)`);
