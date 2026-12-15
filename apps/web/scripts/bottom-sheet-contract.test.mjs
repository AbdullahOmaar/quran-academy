import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const app = readFileSync('src/App.tsx', 'utf8');
const css = readFileSync('src/design-system.css', 'utf8');
const forms = app.split('<details className="form-disclosure').length - 1;
assert.equal(forms, 12, 'all 12 remaining form disclosures, including social-profile variants, are covered');
const profileSheetContract = app.includes('profile-edit-bottom-sheet') && app.includes('<AnimatePresence>{editing&&');
assert.ok(profileSheetContract, 'profile editor uses its own full-width Framer Motion bottom sheet');
assert.ok(css.includes('details.form-disclosure[open]'), 'shared open-disclosure sheet selector exists');
assert.ok(css.includes('width:100vw!important'), 'sheet uses full viewport width');
assert.ok(css.includes('justify-content:flex-end!important'), 'sheet is anchored to the viewport bottom');
assert.ok(css.includes('academy-sheet-rise'), 'sheet entrance animation exists');
assert.ok(css.includes('env(safe-area-inset-bottom)'), 'safe-area inset is respected');
assert.ok(css.includes('overscroll-behavior:contain'), 'sheet scroll is contained');
assert.ok(css.includes('prefers-reduced-motion:reduce'), 'reduced-motion preference is respected');
console.log('PASS: all 12 form disclosures and the profile editor use the animated bottom-sheet contract.');
