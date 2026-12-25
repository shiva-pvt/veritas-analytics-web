import assert from 'node:assert/strict';
import test from 'node:test';
import { createAnalyticsServer } from '../src/api/server.js';

test('Veritas E2E serves static dashboard assets and rejects invalid analyze payloads', async (t) => {
  const server = createAnalyticsServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  const appJs = await fetch(`${base}/app.js`);
  assert.equal(appJs.status, 200);
  assert.match(appJs.headers.get('content-type') ?? '', /javascript/);

  const css = await fetch(`${base}/styles.css`);
  assert.equal(css.status, 200);
  assert.match(css.headers.get('content-type') ?? '', /text\/css/);

  const badReq = await fetch(`${base}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({})
  });
  assert.equal(badReq.status, 400);
});
