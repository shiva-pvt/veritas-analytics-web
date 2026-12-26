import { detectAnomalies, parseCsv, summarizeColumn } from '../analytics/engine.js';

/**
 * Group rows by a categorical field and compute summary stats for a numeric metric.
 *
 * @param {Array<Record<string, unknown>>} rows
 * @param {string} cohortField
 * @param {string} metricField
 */
export function groupByCohort(rows, cohortField, metricField) {
  const buckets = new Map();
  for (const row of rows) {
    const key = String(row?.[cohortField] ?? 'unknown');
    if (!buckets.has(key)) {
      buckets.set(key, []);
    }
    buckets.get(key).push(row);
  }
  const cohorts = [];
  for (const [cohort, items] of buckets.entries()) {
    cohorts.push({ cohort, ...summarizeColumn(items, metricField) });
  }
  cohorts.sort((a, b) => (b.mean ?? 0) - (a.mean ?? 0));
  return cohorts;
}

/**
 * Run full dataset analysis from CSV or row array.
 */
export function analyzeDataset({ csv, rows, metricField, cohortField, zThreshold = 2, minValue, maxValue }) {
  let parsedRows = Array.isArray(rows) ? rows : parseCsv(csv || '');
  if (typeof minValue === 'number' || typeof maxValue === 'number') {
    parsedRows = parsedRows.filter((r) => {
      const val = r?.[metricField];
      if (typeof val !== 'number') return false;
      if (typeof minValue === 'number' && val < minValue) return false;
      if (typeof maxValue === 'number' && val > maxValue) return false;
      return true;
    });
  }
  const summary = summarizeColumn(parsedRows, metricField);
  const anomalies = detectAnomalies(parsedRows, metricField, zThreshold);
  const cohorts = cohortField ? groupByCohort(parsedRows, cohortField, metricField) : [];
  return { rowCount: parsedRows.length, summary, anomalies, cohorts };
}
