// AQL Sampling Plan based on GB/T 2828.1
// Supports inspection levels I, II, III

export interface AQLResult {
  codeLetter: string;
  sampleSize: number;
  acceptNum: number;
  rejectNum: number;
}

// GB/T 2828.1 Table I: Sample size code letters
const CODE_LETTER_TABLE: { min: number; max: number; levelI: string; levelII: string; levelIII: string }[] = [
  { min: 2, max: 8, levelI: 'A', levelII: 'A', levelIII: 'B' },
  { min: 9, max: 15, levelI: 'A', levelII: 'B', levelIII: 'C' },
  { min: 16, max: 25, levelI: 'B', levelII: 'C', levelIII: 'D' },
  { min: 26, max: 50, levelI: 'C', levelII: 'D', levelIII: 'E' },
  { min: 51, max: 90, levelI: 'C', levelII: 'E', levelIII: 'F' },
  { min: 91, max: 150, levelI: 'D', levelII: 'F', levelIII: 'G' },
  { min: 151, max: 280, levelI: 'E', levelII: 'G', levelIII: 'H' },
  { min: 281, max: 500, levelI: 'F', levelII: 'H', levelIII: 'J' },
  { min: 501, max: 1200, levelI: 'G', levelII: 'J', levelIII: 'K' },
  { min: 1201, max: 3200, levelI: 'H', levelII: 'K', levelIII: 'L' },
  { min: 3201, max: 10000, levelI: 'J', levelII: 'L', levelIII: 'M' },
  { min: 10001, max: 35000, levelI: 'K', levelII: 'M', levelIII: 'N' },
  { min: 35001, max: 150000, levelI: 'L', levelII: 'N', levelIII: 'P' },
  { min: 150001, max: 500000, levelI: 'M', levelII: 'P', levelIII: 'Q' },
  { min: 500001, max: 9999999, levelI: 'N', levelII: 'Q', levelIII: 'R' },
];

const SAMPLE_SIZE_MAP: Record<string, number> = {
  'A': 2, 'B': 3, 'C': 5, 'D': 8, 'E': 13, 'F': 20, 'G': 32,
  'H': 50, 'J': 80, 'K': 125, 'L': 200, 'M': 315, 'N': 500,
  'P': 800, 'Q': 1250, 'R': 2000, 'S': 3150,
};

const AQL_TABLE: Record<string, Record<string, { ac: number; re: number }>> = {
  '2':    { '0.065': { ac: 0, re: 1 }, '0.10': { ac: 0, re: 1 }, '0.15': { ac: 0, re: 1 }, '0.25': { ac: 0, re: 1 }, '0.40': { ac: 0, re: 1 }, '0.65': { ac: 0, re: 1 }, '1.0': { ac: 0, re: 1 }, '1.5': { ac: 0, re: 1 }, '2.5': { ac: 0, re: 1 }, '4.0': { ac: 0, re: 1 }, '6.5': { ac: 0, re: 1 } },
  '3':    { '0.065': { ac: 0, re: 1 }, '0.10': { ac: 0, re: 1 }, '0.15': { ac: 0, re: 1 }, '0.25': { ac: 0, re: 1 }, '0.40': { ac: 0, re: 1 }, '0.65': { ac: 0, re: 1 }, '1.0': { ac: 0, re: 1 }, '1.5': { ac: 0, re: 1 }, '2.5': { ac: 0, re: 1 }, '4.0': { ac: 0, re: 1 }, '6.5': { ac: 1, re: 2 } },
  '5':    { '0.065': { ac: 0, re: 1 }, '0.10': { ac: 0, re: 1 }, '0.15': { ac: 0, re: 1 }, '0.25': { ac: 0, re: 1 }, '0.40': { ac: 0, re: 1 }, '0.65': { ac: 0, re: 1 }, '1.0': { ac: 0, re: 1 }, '1.5': { ac: 0, re: 1 }, '2.5': { ac: 1, re: 2 }, '4.0': { ac: 1, re: 2 }, '6.5': { ac: 1, re: 2 } },
  '8':    { '0.065': { ac: 0, re: 1 }, '0.10': { ac: 0, re: 1 }, '0.15': { ac: 0, re: 1 }, '0.25': { ac: 0, re: 1 }, '0.40': { ac: 0, re: 1 }, '0.65': { ac: 0, re: 1 }, '1.0': { ac: 0, re: 1 }, '1.5': { ac: 1, re: 2 }, '2.5': { ac: 1, re: 2 }, '4.0': { ac: 1, re: 2 }, '6.5': { ac: 2, re: 3 } },
  '13':   { '0.065': { ac: 0, re: 1 }, '0.10': { ac: 0, re: 1 }, '0.15': { ac: 0, re: 1 }, '0.25': { ac: 0, re: 1 }, '0.40': { ac: 0, re: 1 }, '0.65': { ac: 0, re: 1 }, '1.0': { ac: 1, re: 2 }, '1.5': { ac: 1, re: 2 }, '2.5': { ac: 1, re: 2 }, '4.0': { ac: 2, re: 3 }, '6.5': { ac: 3, re: 4 } },
  '20':   { '0.065': { ac: 0, re: 1 }, '0.10': { ac: 0, re: 1 }, '0.15': { ac: 0, re: 1 }, '0.25': { ac: 0, re: 1 }, '0.40': { ac: 0, re: 1 }, '0.65': { ac: 1, re: 2 }, '1.0': { ac: 1, re: 2 }, '1.5': { ac: 1, re: 2 }, '2.5': { ac: 2, re: 3 }, '4.0': { ac: 3, re: 4 }, '6.5': { ac: 5, re: 6 } },
  '32':   { '0.065': { ac: 0, re: 1 }, '0.10': { ac: 0, re: 1 }, '0.15': { ac: 0, re: 1 }, '0.25': { ac: 0, re: 1 }, '0.40': { ac: 1, re: 2 }, '0.65': { ac: 1, re: 2 }, '1.0': { ac: 1, re: 2 }, '1.5': { ac: 2, re: 3 }, '2.5': { ac: 3, re: 4 }, '4.0': { ac: 5, re: 6 }, '6.5': { ac: 7, re: 8 } },
  '50':   { '0.065': { ac: 0, re: 1 }, '0.10': { ac: 0, re: 1 }, '0.15': { ac: 0, re: 1 }, '0.25': { ac: 1, re: 2 }, '0.40': { ac: 1, re: 2 }, '0.65': { ac: 1, re: 2 }, '1.0': { ac: 2, re: 3 }, '1.5': { ac: 3, re: 4 }, '2.5': { ac: 5, re: 6 }, '4.0': { ac: 7, re: 8 }, '6.5': { ac: 10, re: 11 } },
  '80':   { '0.065': { ac: 0, re: 1 }, '0.10': { ac: 0, re: 1 }, '0.15': { ac: 1, re: 2 }, '0.25': { ac: 1, re: 2 }, '0.40': { ac: 1, re: 2 }, '0.65': { ac: 2, re: 3 }, '1.0': { ac: 3, re: 4 }, '1.5': { ac: 5, re: 6 }, '2.5': { ac: 7, re: 8 }, '4.0': { ac: 10, re: 11 }, '6.5': { ac: 14, re: 15 } },
  '125':  { '0.065': { ac: 0, re: 1 }, '0.10': { ac: 1, re: 2 }, '0.15': { ac: 1, re: 2 }, '0.25': { ac: 1, re: 2 }, '0.40': { ac: 2, re: 3 }, '0.65': { ac: 3, re: 4 }, '1.0': { ac: 5, re: 6 }, '1.5': { ac: 7, re: 8 }, '2.5': { ac: 10, re: 11 }, '4.0': { ac: 14, re: 15 }, '6.5': { ac: 21, re: 22 } },
  '200':  { '0.065': { ac: 1, re: 2 }, '0.10': { ac: 1, re: 2 }, '0.15': { ac: 1, re: 2 }, '0.25': { ac: 2, re: 3 }, '0.40': { ac: 3, re: 4 }, '0.65': { ac: 5, re: 6 }, '1.0': { ac: 7, re: 8 }, '1.5': { ac: 10, re: 11 }, '2.5': { ac: 14, re: 15 }, '4.0': { ac: 21, re: 22 }, '6.5': { ac: 21, re: 22 } },
  '315':  { '0.065': { ac: 1, re: 2 }, '0.10': { ac: 1, re: 2 }, '0.15': { ac: 2, re: 3 }, '0.25': { ac: 3, re: 4 }, '0.40': { ac: 5, re: 6 }, '0.65': { ac: 7, re: 8 }, '1.0': { ac: 10, re: 11 }, '1.5': { ac: 14, re: 15 }, '2.5': { ac: 21, re: 22 }, '4.0': { ac: 21, re: 22 }, '6.5': { ac: 21, re: 22 } },
  '500':  { '0.065': { ac: 1, re: 2 }, '0.10': { ac: 2, re: 3 }, '0.15': { ac: 3, re: 4 }, '0.25': { ac: 5, re: 6 }, '0.40': { ac: 7, re: 8 }, '0.65': { ac: 10, re: 11 }, '1.0': { ac: 14, re: 15 }, '1.5': { ac: 21, re: 22 }, '2.5': { ac: 21, re: 22 }, '4.0': { ac: 21, re: 22 }, '6.5': { ac: 21, re: 22 } },
  '800':  { '0.065': { ac: 2, re: 3 }, '0.10': { ac: 3, re: 4 }, '0.15': { ac: 5, re: 6 }, '0.25': { ac: 7, re: 8 }, '0.40': { ac: 10, re: 11 }, '0.65': { ac: 14, re: 15 }, '1.0': { ac: 21, re: 22 }, '1.5': { ac: 21, re: 22 }, '2.5': { ac: 21, re: 22 }, '4.0': { ac: 21, re: 22 }, '6.5': { ac: 21, re: 22 } },
  '1250': { '0.065': { ac: 3, re: 4 }, '0.10': { ac: 5, re: 6 }, '0.15': { ac: 7, re: 8 }, '0.25': { ac: 10, re: 11 }, '0.40': { ac: 14, re: 15 }, '0.65': { ac: 21, re: 22 }, '1.0': { ac: 21, re: 22 }, '1.5': { ac: 21, re: 22 }, '2.5': { ac: 21, re: 22 }, '4.0': { ac: 21, re: 22 }, '6.5': { ac: 21, re: 22 } },
  '2000': { '0.065': { ac: 5, re: 6 }, '0.10': { ac: 7, re: 8 }, '0.15': { ac: 10, re: 11 }, '0.25': { ac: 14, re: 15 }, '0.40': { ac: 21, re: 22 }, '0.65': { ac: 21, re: 22 }, '1.0': { ac: 21, re: 22 }, '1.5': { ac: 21, re: 22 }, '2.5': { ac: 21, re: 22 }, '4.0': { ac: 21, re: 22 }, '6.5': { ac: 21, re: 22 } },
};

// [FIX #1] Normalize AQL key to match table format (e.g. "0.1" -> "0.10", "1" -> "1.0")
function normalizeAqlKey(aqlValue: number): string {
  // Known AQL keys in the table
  const validKeys = ['0.065', '0.10', '0.15', '0.25', '0.40', '0.65', '1.0', '1.5', '2.5', '4.0', '6.5'];
  const raw = String(aqlValue);
  // Try exact match first
  if (validKeys.includes(raw)) return raw;
  // Try matching by numeric equality
  for (const key of validKeys) {
    if (Number(key) === aqlValue) return key;
  }
  return raw;
}

export function calculateAQL(batchSize: number, aqlValue: number, level?: string): AQLResult | null {
  const aqlKey = normalizeAqlKey(aqlValue);
  const lvl = level || 'II';

  const range = CODE_LETTER_TABLE.find(function(r) { return batchSize >= r.min && batchSize <= r.max; });
  if (!range) return null;

  let codeLetter: string;
  if (lvl === 'I') codeLetter = range.levelI;
  else if (lvl === 'III') codeLetter = range.levelIII;
  else codeLetter = range.levelII;

  const sampleSize = SAMPLE_SIZE_MAP[codeLetter];
  if (!sampleSize) return null;

  const row = AQL_TABLE[String(sampleSize)];
  if (!row || !row[aqlKey]) return null;

  const cell = row[aqlKey];
  return {
    codeLetter: codeLetter,
    sampleSize: sampleSize,
    acceptNum: cell.ac,
    rejectNum: cell.re,
  };
}