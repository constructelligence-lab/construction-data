import { createRequire } from 'node:module';
const data = createRequire(import.meta.url)('./index.js');

export const { csiDivisions, costCodes, glossary, earthworkVolumeFactors, unitConversions, wasteFactors, metricFormulas, typicalTradeSequence, payUnits } = data;
export const { info, findCostCodes, wasteFactor, convertUnits, defineTerm, payUnit, csiDivision } = data;
export default data;
