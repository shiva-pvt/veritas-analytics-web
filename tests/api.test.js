import assert from 'node:assert/strict';
import test from 'node:test';
import { createAnalyticsServer } from '../src/api/server.js';

test('Analytics API analyzes CSV datasets with cohorts and anomalies', async (t) => {
  const server = createAnalyticsServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  const health = await fetch(`${base}/health`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { ok: true });

  const uiRes = await fetch(`${base}/`);
  assert.equal(uiRes.status, 200);
  assert.match(await uiRes.text(), /Veritas Analytics/);

  const csv = [
    'region,latency_ms',
    'us-east,10',
    'us-east,12',
    'eu-west,11',
    'eu-west,10',
    'us-east,11',
    'eu-west,10',
    'us-east,120'
  ].join('\n');

  const res = await fetch(`${base}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ csv, metricField: 'latency_ms', cohortField: 'region', zThreshold: 2 })
  });
  assert.equal(res.status, 200);
  const report = await res.json();
  assert.equal(report.rowCount, 7);
  assert.equal(report.anomalies.length, 1);
  assert.equal(report.cohorts[0].cohort, 'us-east');

  const filteredRes = await fetch(`${base}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ csv, metricField: 'latency_ms', maxValue: 50 })
  });
  assert.equal(filteredRes.status, 200);
  const filtered = await filteredRes.json();
  assert.equal(filtered.rowCount, 6);
});
