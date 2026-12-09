/* The package as a consumer sees it, the CSV parser, and the promise that the JSON is exactly what the CSVs say. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import data, { wasteFactors, costCodes, findCostCodes, convertUnits, wasteFactor, defineTerm, payUnit, csiDivision, info } from '../index.mjs';
import { parseCsv } from '../scripts/csv.mjs';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));

test('ESM and CommonJS give the same data', () => {
  const cjs = require('../index.js');
  assert.equal(data.wasteFactors, cjs.wasteFactors);
  assert.equal(wasteFactors, cjs.wasteFactors);
  assert.equal(cjs.costCodes.length, costCodes.length);
});

test('every dataset has the rows its CSV has, with real numbers where the CSV has numbers', () => {
  const lines = (f) => readFileSync(join(here, '..', '..', 'data', f), 'utf8').trim().split(/\r?\n/).length - 1;
  const list = require('../dataset-list.json');
  assert.equal(list.length, 9);
  for (const d of list) assert.equal(d.rows, require('../index.js')[d.key].length, d.key);
  // line counts only equal row counts when no field has a line break inside quotes: check the ones that must
  for (const f of ['measures/waste-factors.csv', 'scope/pay-units.csv', 'cost-codes/starter-cost-code-taxonomy.csv']) {
    const key = list.find((d) => d.file === 'data/' + f).key;
    assert.equal(require('../index.js')[key].length, lines(f), f);
  }
  for (const w of wasteFactors) {
    assert.equal(typeof w.planningLowPercent, 'number');
    assert.ok(w.planningLowPercent <= w.planningHighPercent, w.material);
  }
  assert.ok(data.typicalTradeSequence.every((s, i) => s.step === i + 1), 'steps run 1..n');
});

test('identifiers that look like numbers stay strings (leading zeros matter)', () => {
  assert.equal(csiDivision(3).division, '03');
  assert.equal(csiDivision('03').title, 'Concrete');
  assert.ok(costCodes.every((c) => typeof c.csiDivision === 'string' && c.csiDivision.length === 2));
});

test('findCostCodes matches every word, can filter by division, and respects limit', () => {
  const r = findCostCodes('slab on grade');
  assert.equal(r[0].costCode, '03-100');
  assert.equal(findCostCodes('concrete', { limit: 2 }).length, 2);
  assert.ok(findCostCodes('concrete', { division: 3 }).every((c) => c.csiDivision === '03'));
  assert.deepEqual(findCostCodes('zzzzzz'), []);
});

test('wasteFactor, defineTerm, payUnit', () => {
  assert.equal(wasteFactor('gypsum board').planningHighPercent, 15);
  assert.equal(wasteFactor('Gypsum').material, 'Gypsum board');
  assert.equal(wasteFactor('unobtainium'), undefined);
  assert.equal(defineTerm('retainage').term, 'Retainage');
  assert.equal(defineTerm('nope-term'), undefined);
  assert.equal(payUnit('clearing')[0].payUnit, 'ACRE');
});

test('convertUnits converts listed pairs, and refuses what the dataset says cannot be converted', () => {
  const r = convertUnits(100, 'FT', 'M');
  assert.ok(Math.abs(r.value - 30.48) < 1e-9);
  assert.equal(convertUnits(2, 'cy', 'cf').value, 54);
  assert.throws(() => convertUnits(1, 'LF', 'SF'), /cannot be converted without more information/);
  assert.throws(() => convertUnits(1, 'FT', 'PARSEC'), /No conversion from FT to PARSEC/);
});

test('attribution travels with the package', () => {
  assert.equal(info.licence, 'CC-BY-4.0');
  assert.match(info.attribution, /Constructelligence/);
  assert.match(info.notice, /not engineering or pricing advice/);
});

test('the CSV parser handles quotes, commas, doubled quotes, line breaks, CRLF and a BOM', () => {
  assert.deepEqual(parseCsv('a,b\n1,2\n'), [['a', 'b'], ['1', '2']]);
  assert.deepEqual(parseCsv('a,b\r\n"x, y","say ""hi"""\r\n'), [['a', 'b'], ['x, y', 'say "hi"']]);
  assert.deepEqual(parseCsv('a,b\n"line\nbreak",2'), [['a', 'b'], ['line\nbreak', '2']]);
  assert.deepEqual(parseCsv('﻿a\n1'), [['a'], ['1']]);
  assert.deepEqual(parseCsv('a,b\n,\n'), [['a', 'b'], ['', '']]);
});
