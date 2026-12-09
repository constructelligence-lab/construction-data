# @constructelligence/construction-data

**General construction reference data as typed JSON**, with a few small helpers: a starter cost code list, waste factors, earthwork swell and shrink, unit conversions, pay units, a typical trade sequence, metric formulas (CPI, SPI, EAC and more), a glossary and the CSI division titles. 441 rows in nine datasets, no dependencies, with TypeScript types.

It is the same data as the [construction-data](https://github.com/constructelligence-lab/construction-data) repository, which is the source of truth: this package is built from its CSV files, and a test fails if the two disagree.

```bash
npm install @constructelligence/construction-data
```

```js
import { findCostCodes, wasteFactor, convertUnits, defineTerm, payUnit, csiDivision } from '@constructelligence/construction-data';
// CommonJS works too: const data = require('@constructelligence/construction-data')
```

## Use it

```js
findCostCodes('slab on grade');
// [{ costCode: '03-100', description: 'Concrete slab on grade', csiDivision: '03', costType: 'Subcontract', unit: 'SF', notes: '…' }]
findCostCodes('concrete', { division: 3, limit: 5 });   // every word must match; optional CSI division

wasteFactor('gypsum');
// { material: 'Gypsum board', planningLowPercent: 10, planningHighPercent: 15, basis: 'boarded area', drivers: '…', notes: '…' }

convertUnits(100, 'FT', 'M');     // { value: 30.48, factor: 0.3048, category: 'Length', notes: 'Exact' }
convertUnits(1, 'LF', 'SF');      // throws: cannot be converted without more information (it needs a width)

defineTerm('retainage');          // { term: 'Retainage', category: 'Finance', definition: 'A percentage withheld from…', usedIn: '…' }
payUnit('clearing');              // [{ scopeItem: 'Clearing and grubbing', payUnit: 'ACRE', measureBasis: 'plan area', … }]
csiDivision(3);                   // { division: '03', title: 'Concrete', group: 'Structural' }
```

The raw datasets are arrays you can use directly, and each one loads only when you touch it:

| Export | Rows | What it is |
| --- | ---: | --- |
| `csiDivisions` | 34 | CSI division numbers and titles, the mapping key for the others |
| `costCodes` | 142 | A starter cost code list with its own numbering, mapped to CSI divisions |
| `glossary` | 87 | Construction terms with a plain definition |
| `earthworkVolumeFactors` | 7 | Planning swell and shrink ranges by material |
| `unitConversions` | 47 | Unit conversions (a factor of `0` means "not convertible without more information") |
| `wasteFactors` | 24 | Planning waste ranges by material |
| `metricFormulas` | 24 | Cost and schedule metrics with formula, interpretation and caveats |
| `typicalTradeSequence` | 30 | The usual order of trades on a building |
| `payUnits` | 46 | How scope items are usually measured for payment |

Column names are camelCase (`planningLowPercent`). Percentages, factors and step numbers are numbers; identifiers that look like numbers, such as the CSI division `"03"`, stay strings so leading zeros survive. `dataset-list.json` lists every dataset with its source file and row count.

## Read this before you use a number

- **These are planning figures.** Waste factors, swell and shrink ranges and the trade sequence are for early estimates and checking. They are not engineering, legal or pricing advice, and your own measured history and supplier data should replace them.
- **The cost codes are a starter list** with their own numbering, mapped to CSI **division titles only**. The full MasterFormat section numbering is licensed from CSI and is not included. Map the codes to your accounting system's.
- **Check a range's basis** (`basis`, `drivers`, `notes`) before applying it: the same material can have a different waste range for a small room than for an open floor.

## Licence

The data and documentation are **[CC BY 4.0](LICENSE)**: use, adapt and redistribute them, including commercially, provided you give credit, link to the licence and say if you changed them. A one-line credit is enough:

> Construction reference data by Constructelligence (constructelligence.co), CC BY 4.0.

`info.attribution` in the package is that line. The small loader code (`index.js`, the type definitions and the scripts) is [MIT](LICENSE-MIT). See [NOTICE.md](NOTICE.md) for the scope, third-party names and disclaimers.

## Related

Made by [Constructelligence](https://constructelligence.co). The same data is served to AI assistants by [construction-mcp](https://constructelligence.co/guides/construction-mcp-server/), an offline MCP server, and the repository's CSV files are the easiest place to suggest a correction: an issue with the row and where you checked it is the most useful thing you can send.
