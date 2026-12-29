/**
 * Parse a simple CSV string with header row into typed record objects.
 *
 * @param {string} csvText
 * @returns {Array<Record<string, string | number>>}
 */
export function parseCsv(csvText) {
  const lines = String(csvText)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    return [];
  }
  const headers = lines[0].split(',').map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const cells = line.split(',').map((c) => c.trim());
    const row = {};
    headers.forEach((h, i) => {
      const raw = cells[i] ?? '';
      const num = Number(raw);
      row[h] = raw !== '' && Number.isFinite(num) ? num : raw;
    });
    return row;
  });
}

/**
 * Compute summary statistics (count, min, max, mean, stddev) for a numeric column.
 *
 * @param {Array<Record<string, unknown>>} rows
 * @param {string} field
 */
export function summarizeColumn(rows, field) {
  const values = rows
    .map((r) => r?.[field])
    .filter((v) => typeof v === 'number' && Number.isFinite(v));

  if (values.length === 0) {
    return { count: 0, min: null, max: null, mean: null, stddev: null };
  }

  const count = values.length;
  const sorted = [...values].sort((a, b) => a - b);
  const min = sorted[0];
  const max = sorted[count - 1];
  const mid = Math.floor(count / 2);
  const median = count % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const mean = values.reduce((acc, v) => acc + v, 0) / count;
  const variance = values.reduce((acc, v) => acc + (v - mean) ** 2, 0) / count;

  return {
    count,
    min: Number(min.toFixed(4)),
    max: Number(max.toFixed(4)),
    median: Number(median.toFixed(4)),
    mean: Number(mean.toFixed(4)),
    stddev: Number(Math.sqrt(variance).toFixed(4))
  };
}

/**
 * Detect rows whose numeric field exceeds a z-score threshold.
 *
 * @param {Array<Record<string, unknown>>} rows
 * @param {string} field
 * @param {number} [zThreshold=2]
 */
export function detectAnomalies(rows, field, zThreshold = 2) {
  const { mean, stddev } = summarizeColumn(rows, field);
  if (mean === null || !stddev) {
    return [];
  }
  return rows
    .map((row, index) => {
      const val = row?.[field];
      if (typeof val !== 'number' || !Number.isFinite(val)) {
        return null;
      }
      const zScore = Math.abs(val - mean) / stddev;
      if (zScore < zThreshold) {
        return null;
      }
      return { index, value: val, zScore: Number(zScore.toFixed(3)), row };
    })
    .filter(Boolean);
}
