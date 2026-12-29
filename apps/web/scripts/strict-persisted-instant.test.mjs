import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';
const source=readFileSync(new URL('../src/lib/timezone.ts',import.meta.url),'utf8').replace("import { readLanguage } from '../i18n'","const readLanguage=()=> 'ar'");
const compiled=ts.transpile(source,{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext});
const timezone=await import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'));
const parse=timezone.parseStrictPersistedInstant;
test('accepts explicit UTC, numeric-offset and fractional-second instants',()=>{
 assert.equal(parse('2026-12-29T09:00:00Z'),Date.parse('2026-12-29T09:00:00Z'));
 assert.equal(parse('2026-12-29T11:00:00+02:00'),Date.parse('2026-12-29T11:00:00+02:00'));
 assert.equal(parse('2026-12-29T09:00:00.123456Z'),Date.parse('2026-12-29T09:00:00.123456Z'));
});
test('equivalent explicit offsets resolve to the same instant',()=>assert.equal(parse('2026-12-29T11:00:00+02:00'),parse('2026-12-29T09:00:00Z')));
test('rejects impossible Gregorian dates rather than Date.parse normalization',()=>{
 for(const value of ['2026-02-30T09:00:00Z','2026-04-31T09:00:00Z','2025-02-29T09:00:00Z','2026-13-01T09:00:00Z','2026-00-01T09:00:00Z'])assert.equal(parse(value),null,value);
 assert.notEqual(parse('2024-02-29T09:00:00Z'),null);
});
test('rejects invalid clock values and leap seconds',()=>{
 for(const value of ['2026-12-29T24:00:00Z','2026-12-29T09:60:00Z','2026-12-29T09:00:60Z'])assert.equal(parse(value),null,value);
});
test('rejects malformed, out-of-range and unknown numeric offsets',()=>{
 for(const value of ['2026-12-29T09:00:00+25:00','2026-12-29T09:00:00+02:60','2026-12-29T09:00:00-00:00','2026-12-29T09:00:00+2:00','2026-12-29T09:00:00+0200'])assert.equal(parse(value),null,value);
});
test('rejects missing, non-string, malformed and timezone-less values',()=>{
 for(const value of [null,undefined,0,{},'','2026-12-29','2026-12-29T09:00:00','2026-12-29T09:00Z'])assert.equal(parse(value),null,String(value));
});
