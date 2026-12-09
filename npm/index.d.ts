import type { CsiDivision, CostCode, GlossaryTerm, EarthworkFactor, UnitConversion, WasteFactor, MetricFormula, TradeStep, PayUnit } from './index.data';
export type { CsiDivision, CostCode, GlossaryTerm, EarthworkFactor, UnitConversion, WasteFactor, MetricFormula, TradeStep, PayUnit };

export const csiDivisions: CsiDivision[];
export const costCodes: CostCode[];
export const glossary: GlossaryTerm[];
export const earthworkVolumeFactors: EarthworkFactor[];
export const unitConversions: UnitConversion[];
export const wasteFactors: WasteFactor[];
export const metricFormulas: MetricFormula[];
export const typicalTradeSequence: TradeStep[];
export const payUnits: PayUnit[];

export const info: { licence: 'CC-BY-4.0'; attribution: string; notice: string };

/** Cost codes whose code, description or notes contain every word of `query`, optionally within one CSI division (3 or "03"). */
export function findCostCodes(query: string, options?: { division?: string | number; limit?: number }): CostCode[];
/** The planning waste range for a material: an exact name first, then the first name containing the text. */
export function wasteFactor(material: string): WasteFactor | undefined;
/** Convert between two units listed in the dataset. Throws when the pair is not listed or is not convertible without more information. */
export function convertUnits(value: number, from: string, to: string): { value: number; factor: number; category: string; notes: string };
export function defineTerm(term: string): GlossaryTerm | undefined;
export function payUnit(query: string, options?: { limit?: number }): PayUnit[];
export function csiDivision(number: string | number): CsiDivision | undefined;

declare const data: {
  csiDivisions: CsiDivision[]; costCodes: CostCode[]; glossary: GlossaryTerm[]; earthworkVolumeFactors: EarthworkFactor[];
  unitConversions: UnitConversion[]; wasteFactors: WasteFactor[]; metricFormulas: MetricFormula[]; typicalTradeSequence: TradeStep[]; payUnits: PayUnit[];
  info: typeof info; findCostCodes: typeof findCostCodes; wasteFactor: typeof wasteFactor; convertUnits: typeof convertUnits;
  defineTerm: typeof defineTerm; payUnit: typeof payUnit; csiDivision: typeof csiDivision;
};
export default data;
