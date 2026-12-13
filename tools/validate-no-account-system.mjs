import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const roots = ['src', 'public', '.github'];
const forbidden = [
  'AccountModal', 'EmailAuthSection', 'ProfileSection', 'firebase/auth',
  'initAuth', 'signInWithOAuth', 'admin-dashboard', 'account-modal-btn',
  'VITE_FIREBASE_', 'noor_active_user_uid', 'setActiveUser', 'clearActiveUserData',
  'claimLegacyUserData', 'getActiveUserId',
];
const files = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const stat = statSync(path);
    if (stat.isDirectory()) walk(path);
    else if (/\.(ts|tsx|js|mjs|json|yml|yaml|css|html)$/.test(name)) files.push(path);
  }
}
for (const root of roots) walk(root);
const violations = [];
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  for (const token of forbidden) if (text.includes(token)) violations.push(`${file}: ${token}`);
}
if (violations.length) {
  console.error(violations.join('\n'));
  process.exit(1);
}
console.log(`No-account-system check passed (${files.length} files scanned).`);
