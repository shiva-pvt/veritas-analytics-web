import { createAnalyticsServer } from './api/server.js';

const port = Number(process.env.PORT ?? 4200);
createAnalyticsServer().listen(port, () => {
  console.log(`Veritas Analytics listening on http://localhost:${port}`);
});
