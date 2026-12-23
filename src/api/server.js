import http from 'node:http';
import { analyzeDataset } from '../analytics/cohorts.js';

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
