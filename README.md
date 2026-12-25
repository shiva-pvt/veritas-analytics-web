# Veritas Analytics Web

Standalone interactive web analytics app for dataset profiling, cohort grouping, and z-score anomaly detection.

## Architecture

```mermaid
flowchart LR
  UI["Interactive Dashboard (public/)"] -->|POST /api/analyze| API["HTTP Server (src/api/server.js)"]
  API --> Cohorts["Cohort Aggregator (src/analytics/cohorts.js)"]
  Cohorts --> Engine["CSV & Z-Score Engine (src/analytics/engine.js)"]
```

## Quickstart

```bash
npm test
node src/index.js
```
