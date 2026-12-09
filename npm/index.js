'use strict';
/* @constructelligence/construction-data: general construction reference data as typed JSON, plus a few small helpers.
 * Nine datasets, loaded only when you touch them. The CSV files in the repository are the source of truth.
 */
const lazy = {};
const load = (key) => (lazy[key] = lazy[key] || require('./data/' + key + '.json'));
const norm = (s) => String(s == null ? '' : s).trim().toLowerCase();

const KEYS = ['csiDivisions', 'costCodes', 'glossary', 'earthworkVolumeFactors', 'unitConversions', 'wasteFactors', 'metricFormulas', 'typicalTradeSequence', 'payUnits'];
const api = {};
for (const k of KEYS) Object.defineProperty(api, k, { enumerable: true, get: () => load(k) });

api.info = {
  licence: 'CC-BY-4.0',
  attribution: 'Construction reference data by Constructelligence (constructelligence.co), CC BY 4.0: https://github.com/constructelligence-lab/construction-data',
  notice: 'Planning figures for early estimates and checking, not engineering or pricing advice. CSI division titles are reproduced for mapping only; the full MasterFormat numbering is licensed from CSI and is not included.',
};

/** Cost codes whose code, description or notes contain every word of `query`, optionally within one CSI division. */
api.findCostCodes = (query, options = {}) => {
  const words = norm(query).split(/\s+/).filter(Boolean);
  const division = options.division == null ? null : String(options.division).padStart(2, '0');
  const limit = options.limit == null ? 10 : options.limit;
  return load('costCodes')
    .filter((c) => (!division || c.csiDivision === division) && words.every((w) => norm(`${c.costCode} ${c.description} ${c.notes}`).includes(w)))
    .slice(0, limit);
};

/** The planning waste range for a material: an exact name first, then the first whose name contains the text. */
api.wasteFactor = (material) => {
  const m = norm(material);
  const rows = load('wasteFactors');
  return rows.find((r) => norm(r.material) === m) || rows.find((r) => norm(r.material).includes(m)) || undefined;
};

/**
 * Convert between two units listed in the dataset (a direct pair, such as FT to M or CY to CF).
 * Throws when the pair is not listed, and when the dataset marks it as not convertible without more information (LF to SF).
 */
api.convertUnits = (value, from, to) => {
  const row = load('unitConversions').find((r) => norm(r.fromUnit) === norm(from) && norm(r.toUnit) === norm(to));
  if (!row) throw new Error(`No conversion from ${from} to ${to} is listed in the dataset.`);
  if (row.factor === 0) throw new Error(`${row.fromUnit} to ${row.toUnit} cannot be converted without more information (${row.notes}).`);
  return { value: value * row.factor, factor: row.factor, category: row.category, notes: row.notes };
};

/** A glossary term: an exact name first, then the first that starts with the text. */
api.defineTerm = (term) => {
  const t = norm(term);
  const rows = load('glossary');
  return rows.find((r) => norm(r.term) === t) || rows.find((r) => norm(r.term).startsWith(t)) || undefined;
};

/** How scope items matching the text are usually measured for payment. */
api.payUnit = (query, options = {}) => {
  const words = norm(query).split(/\s+/).filter(Boolean);
  const limit = options.limit == null ? 10 : options.limit;
  return load('payUnits').filter((r) => words.every((w) => norm(`${r.scopeItem} ${r.trade}`).includes(w))).slice(0, limit);
};

/** A CSI division by number (3, "03" or "3"). */
api.csiDivision = (number) => load('csiDivisions').find((d) => d.division === String(number).padStart(2, '0'));

module.exports = api;
