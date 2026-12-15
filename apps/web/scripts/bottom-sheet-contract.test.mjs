import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const app = readFileSync('src/App.tsx', 'utf8');
const css = readFileSync('src/design-system.css', 'utf8');
const forms = app.match(/<details className="form-disclosure(?:\\s[^"]*)?"/g) || [];
assert.equal(forms.length, 13, 'all current form disclosures, including social-profile variants, are covered by the shared bottom-sheet style');
assert.match(css, /details\\.form-disclosure\\[open\\]\\s*\\{/);
assert.match(css, /width:100vw!important/);
assert.match(css, /justify-content:flex-end!important/);
assert.match(css, /academy-sheet-rise/);
assert.match(css, /env\\(safe-area-inset-bottom\\)/);
assert.match(css, /overscroll-behavior:contain/);
assert.match(css, /prefers-reduced-motion:reduce/);
console.log('PASS: all 13 form disclosures use the full-width animated bottom-sheet contract.');
