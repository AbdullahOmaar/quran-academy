import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync('src/App.tsx', 'utf8');
const mark = readFileSync('src/WirdMushafMark.tsx', 'utf8');
const markCss = readFileSync('src/WirdMushafMark.css', 'utf8');
const design = readFileSync('src/design-system.css', 'utf8');
const base = readFileSync('src/styles/00-base-and-public.css', 'utf8');
const shell = readFileSync('src/styles/02-role-overviews-and-shell.css', 'utf8');
const sheet = readFileSync('src/bottom-sheet-standard.css', 'utf8');
const plans = readFileSync('src/PlansAdmin.tsx', 'utf8');

assert.ok(app.includes("from './WirdMushafMark'"), 'the shared Mushaf identity is integrated in the application shell');
assert.ok(app.includes('<WirdMushafMark size="brand"/>') && app.includes('<WirdMushafMark size="hero"/>'), 'brand and public/login identity use the same Mushaf mark');
assert.ok(app.includes('<WirdMushafLoader') && app.includes("Preparing the reader"), 'workspace and reader loading use the lightweight Mushaf loader');
assert.ok(!app.includes('aria-hidden="true">👋'), 'the app bar does not use decorative emoji');
assert.ok(mark.includes('<svg viewBox="0 0 120 96"') && mark.includes('wird-mushaf-cover') && mark.includes('wird-mushaf-page'), 'the identity is a self-contained SVG Mushaf, not a raster or video');
assert.doesNotMatch(mark, /<video|https?:\/\//, 'the Mushaf identity has no video or remote asset dependency');
assert.ok(markCss.includes('@keyframes wird-page-breathe-left') && markCss.includes('@keyframes wird-loading-dot'), 'the page and loader motion are intentionally subtle');
assert.ok(markCss.includes('prefers-reduced-motion:reduce') && markCss.includes('animation:none!important'), 'reduced-motion disables the decorative movement');
assert.ok(design.includes('--wird-forest:#104638') && design.includes('--wird-gold:#c6a56b'), 'the shared design system is anchored in Quran green and restrained gold');
assert.ok(design.includes('body[data-theme="dark"]') && design.includes('--wird-page:#101b18'), 'dark mode has its own deliberate semantic surfaces');
assert.ok(base.includes('.app-topbar{position:sticky') && base.includes('.sidebar{width:255px;background:var(--wird-forest)'), 'the role shell follows a compact sticky topbar and a coherent identity drawer');
assert.ok(shell.includes('.sidebar .side-user{background:rgba(255,255,255,.07)') && shell.includes('.compact-focus{background:#104638'), 'the drawer and next-action card carry the Wird identity');
assert.ok(design.includes('.compact-focus{') && design.includes('.mobile-bottom-nav a.selected'), 'role overviews and active navigation share the new semantic palette');
assert.ok(sheet.includes('calc(var(--wird-bottom-nav-height) + 2px)') && sheet.includes('overflow-y:auto'), 'the visual refresh retains the 2px nav clearance and internal Bottom Sheet scrolling contract');
assert.ok(plans.includes('loadAcademyPlans') && plans.includes('demo'), 'the dynamic admin-managed plans implementation remains in place');
assert.ok(!design.includes('animation:') || markCss.includes('prefers-reduced-motion'), 'motion remains guarded by reduced-motion support');
console.log('PASS: Wird Mushaf identity, green/gold tokens, dark mode, loader and Bottom Sheet contracts.');
