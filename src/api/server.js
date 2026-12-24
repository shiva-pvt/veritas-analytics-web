import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeDataset } from '../analytics/cohorts.js';

const PUBLIC_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../public');
const STATIC_FILES = new Map([
  ['/', { file: 'index.html', type: 'text/html; charset=utf-8' }],
  ['/app.js', { file: 'app.js', type: 'application/javascript; charset=utf-8' }],
  ['/styles.css', { file: 'styles.css', type: 'text/css; charset=utf-8' }]
]);

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? JSON.parse(raw) : {};
}

export function createAnalyticsServer() {
  return http.createServer(async (req, res) => {
    const method = req.method ?? 'GET';
    const urlPath = (req.url ?? '/').split('?')[0];

    try {
      if (method === 'GET' && STATIC_FILES.has(urlPath)) {
        const asset = STATIC_FILES.get(urlPath);
        const content = fs.readFileSync(path.join(PUBLIC_DIR, asset.file));
        res.writeHead(200, {
          'Content-Type': asset.type,
          'Content-Length': content.length
        });
        return res.end(content);
      }

      if (method === 'GET' && urlPath === '/health') {
        return sendJson(res, 200, { ok: true });
      }

      if (method === 'POST' && urlPath === '/api/analyze') {
        const body = await readJsonBody(req);
        if (!body.metricField || (!body.csv && !Array.isArray(body.rows))) {
          return sendJson(res, 400, { error: 'metricField and csv or rows are required' });
        }
        const report = analyzeDataset(body);
        return sendJson(res, 200, report);
      }

      return sendJson(res, 404, { error: 'Not found' });
    } catch {
      return sendJson(res, 400, { error: 'Invalid JSON payload' });
    }
  });
}
