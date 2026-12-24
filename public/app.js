const SAMPLE_CSV = [
  'region,latency_ms',
  'us-east,11',
  'us-east,13',
  'us-east,12',
  'eu-west,19',
  'eu-west,21',
  'ap-south,28',
  'us-east,145'
].join('\n');

const el = (id) => document.getElementById(id);

function renderReport(report) {
  el('results').classList.remove('hidden');
  const { summary, cohorts, anomalies } = report;

  el('kpi-cards').innerHTML = [
    ['Rows', report.rowCount],
    ['Mean', summary.mean ?? '—'],
    ['StdDev', summary.stddev ?? '—'],
    ['Anomalies', anomalies.length]
  ]
    .map(([label, val]) => `<div class="kpi"><span>${label}</span><strong>${val}</strong></div>`)
    .join('');

  const maxMean = Math.max(1, ...cohorts.map((c) => c.mean || 0));
  el('cohort-bars').innerHTML = cohorts
    .map((c) => {
      const pct = Math.round(((c.mean || 0) / maxMean) * 100);
      return `<div class="bar-row"><span>${c.cohort}</span><div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div><strong>${c.mean}</strong></div>`;
    })
    .join('');

  el('anomaly-list').innerHTML = anomalies.length
    ? anomalies.map((a) => `<li>Row ${a.index + 1}: <strong>${a.value}</strong> (z=${a.zScore})</li>`).join('')
    : '<li>No anomalies detected</li>';
}

async function runAnalysis() {
  const res = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      csv: el('csv-input').value,
      metricField: el('metric-field').value.trim(),
      cohortField: el('cohort-field').value.trim() || undefined,
      zThreshold: Number(el('z-threshold').value) || 2
    })
  });
  if (res.ok) {
    renderReport(await res.json());
  }
}

el('load-sample').addEventListener('click', () => {
  el('csv-input').value = SAMPLE_CSV;
  runAnalysis();
});

el('analyze-form').addEventListener('submit', (e) => {
  e.preventDefault();
  runAnalysis();
});

el('csv-input').value = SAMPLE_CSV;
runAnalysis();
