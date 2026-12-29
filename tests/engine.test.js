import assert from 'node:assert/strict';
import test from 'node:test';
import { detectAnomalies, parseCsv, summarizeColumn } from '../src/analytics/engine.js';

test('parseCsv parses numeric and string columns cleanly', () => {
  const rows = parseCsv('region,latency_ms\nus-east,120\neu-west,140\nap-south,95');
  assert.equal(rows.length, 3);
  assert.deepEqual(rows[0], { region: 'us-east', latency_ms: 120 });
  assert.equal(parseCsv('only_header').length, 0);
});

test('summarizeColumn and detectAnomalies identify statistical outliers', () => {
  const rows = [
    { id: 1, ms: 10 },
    { id: 2, ms: 11 },
    { id: 3, ms: 10 },
    { id: 4, ms: 9 },
    { id: 5, ms: 10 },
    { id: 6, ms: 10 },
    { id: 7, ms: 11 },
    { id: 8, ms: 9 },
    { id: 9, ms: 10 },
    { id: 10, ms: 90 }
  ];

  const stats = summarizeColumn(rows, 'ms');
  assert.equal(stats.count, 10);
  assert.equal(stats.min, 9);
  assert.equal(stats.max, 90);
  assert.equal(stats.median, 10);
  assert.equal(stats.mean, 18);

  const outliers = detectAnomalies(rows, 'ms', 2);
  assert.equal(outliers.length, 1);
  assert.equal(outliers[0].value, 90);
});
