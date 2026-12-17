import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { runFCFS } from '../src/algorithms/fcfs.js';
import { runSJF } from '../src/algorithms/sjf.js';
import { runPriority } from '../src/algorithms/priority.js';
import { runRoundRobin } from '../src/algorithms/round-robin.js';
import { runHRN } from '../src/algorithms/hrn.js';
import { InputValidation } from '../src/utils/validation.js';
import { MetricCalculations } from '../src/utils/calculations.js';
import { LearningProgress } from '../src/utils/learning-progress.js';
import { LearningMaterials } from '../src/data/learning-materials.js';
import { ComparisonChartComponent } from '../src/components/comparison-chart.js';
import { LearningHubComponent } from '../src/components/learning-hub.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

console.log('=== REGRESSION TEST SUITE (ES MODULES / VITE) ===\n');

// 1. Entry Points & HTML Check
{
  const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  assert(html.includes('href="/src/style.css"'), 'index.html harus merujuk /src/style.css');
  assert(html.includes('src="/src/main.js"'), 'index.html harus memuat type="module" src="/src/main.js"');
  assert(!html.includes('src="script.js"'), 'index.html tidak boleh lagi memuat script global script.js');
  assert(html.includes('data-view="learning"'), 'Navigasi Media Pembelajaran harus ada');
  assert(fs.existsSync(path.join(rootDir, 'src/main.js')), 'src/main.js harus tersedia');
  assert(fs.existsSync(path.join(rootDir, 'src/style.css')), 'src/style.css harus tersedia');
  console.log('✔ Test 1: Struktur Entry Point Vite (index.html, src/main.js, src/style.css) valid');
}

// 2. MetricCalculations & InputValidation
{
  assert.strictEqual(MetricCalculations.calculateTAT(12, 2), 10);
  assert.strictEqual(MetricCalculations.calculateWT(10, 4), 6);
  assert.strictEqual(MetricCalculations.calculateRT(8, 2), 6);
  assert.strictEqual(MetricCalculations.calculateAverage([0, 4, 6]), 3.33);

  const valid = InputValidation.validateProcesses(
    [{ pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 1 }],
    'priority',
    2
  );
  assert.strictEqual(valid.isValid, true);

  const invalidDup = InputValidation.validateProcesses(
    [
      { pid: 'P1', arrivalTime: 0, burstTime: 5 },
      { pid: 'p1', arrivalTime: 1, burstTime: 3 }
    ],
    'fcfs'
  );
  assert.strictEqual(invalidDup.isValid, false);
  console.log('✔ Test 2: Utilitas MetricCalculations & InputValidation valid');
}

// 3. FCFS (FIFO) Regression
{
  const res = runFCFS([
    { pid: 'P1', arrivalTime: 0, burstTime: 5 },
    { pid: 'P2', arrivalTime: 1, burstTime: 3 },
    { pid: 'P3', arrivalTime: 2, burstTime: 4 }
  ]);
  assert.deepStrictEqual(res.ganttChart.map(g => `${g.pid}(${g.start}-${g.end})`), ['P1(0-5)', 'P2(5-8)', 'P3(8-12)']);
  assert.strictEqual(res.averageWaitingTime, 3.33);
  assert.strictEqual(res.averageTurnaroundTime, 7.33);
  assert.strictEqual(res.averageResponseTime, 3.33);

  const idleRes = runFCFS([
    { pid: 'P1', arrivalTime: 2, burstTime: 3 },
    { pid: 'P2', arrivalTime: 8, burstTime: 2 }
  ]);
  assert.strictEqual(idleRes.ganttChart[0].pid, 'IDLE');
  assert.strictEqual(idleRes.ganttChart[2].pid, 'IDLE');
  console.log('✔ Test 3: Algoritma FCFS (FIFO) + CPU IDLE LULUS 100%');
}

// 4. SJF Non-Preemptive Regression
{
  const res = runSJF([
    { pid: 'P1', arrivalTime: 0, burstTime: 7 },
    { pid: 'P2', arrivalTime: 2, burstTime: 4 },
    { pid: 'P3', arrivalTime: 4, burstTime: 1 },
    { pid: 'P4', arrivalTime: 5, burstTime: 4 }
  ]);
  assert.deepStrictEqual(res.ganttChart.map(g => `${g.pid}(${g.start}-${g.end})`), ['P1(0-7)', 'P3(7-8)', 'P2(8-12)', 'P4(12-16)']);
  assert.strictEqual(res.averageWaitingTime, 4);
  assert.strictEqual(res.averageTurnaroundTime, 8);
  assert.strictEqual(res.averageResponseTime, 4);
  console.log('✔ Test 4: Algoritma SJF Non-Preemptive LULUS 100%');
}

// 5. Priority Non-Preemptive Regression
{
  const res = runPriority([
    { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 3 },
    { pid: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
    { pid: 'P3', arrivalTime: 2, burstTime: 4, priority: 2 },
    { pid: 'P4', arrivalTime: 3, burstTime: 2, priority: 4 }
  ]);
  assert.deepStrictEqual(res.ganttChart.map(g => `${g.pid}(${g.start}-${g.end})`), ['P1(0-5)', 'P2(5-8)', 'P3(8-12)', 'P4(12-14)']);
  assert.strictEqual(res.averageWaitingTime, 4.75);
  assert.strictEqual(res.averageTurnaroundTime, 8.25);
  assert.strictEqual(res.averageResponseTime, 4.75);
  console.log('✔ Test 5: Algoritma Priority Non-Preemptive LULUS 100%');
}

// 6. Round Robin Preemptive Regression
{
  const res = runRoundRobin([
    { pid: 'P1', arrivalTime: 0, burstTime: 5 },
    { pid: 'P2', arrivalTime: 1, burstTime: 3 },
    { pid: 'P3', arrivalTime: 2, burstTime: 4 }
  ], 2);
  assert.deepStrictEqual(
    res.ganttChart.map(g => `${g.pid}(${g.start}-${g.end})`),
    ['P1(0-2)', 'P2(2-4)', 'P3(4-6)', 'P1(6-8)', 'P2(8-9)', 'P3(9-11)', 'P1(11-12)']
  );
  assert.strictEqual(res.averageWaitingTime, 5.67);
  assert.strictEqual(res.averageTurnaroundTime, 9.67);
  assert.strictEqual(res.averageResponseTime, 1);
  console.log('✔ Test 6: Algoritma Round Robin (q=2) LULUS 100%');
}

// 7. HRN Regression
{
  const res = runHRN([
    { pid: 'P1', arrivalTime: 0, burstTime: 8 },
    { pid: 'P2', arrivalTime: 1, burstTime: 4 },
    { pid: 'P3', arrivalTime: 2, burstTime: 2 },
    { pid: 'P4', arrivalTime: 3, burstTime: 1 }
  ]);
  assert.deepStrictEqual(res.ganttChart.map(g => `${g.pid}(${g.start}-${g.end})`), ['P1(0-8)', 'P4(8-9)', 'P3(9-11)', 'P2(11-15)']);
  assert.strictEqual(res.averageWaitingTime, 5.5);
  assert.strictEqual(res.averageTurnaroundTime, 9.25);
  assert.strictEqual(res.averageResponseTime, 5.5);
  console.log('✔ Test 7: Algoritma HRN LULUS 100%');
}

// 8. Comparison Benchmark Engine
{
  const benchmarks = ComparisonChartComponent.runAllBenchmarks(ComparisonChartComponent.defaultBenchmarkData, 2);
  assert.strictEqual(benchmarks.length, 5);
  assert.deepStrictEqual(benchmarks.map(b => b.key), ['fcfs', 'sjf', 'priority', 'round-robin', 'hrn']);
  console.log('✔ Test 8: Comparison Benchmark 5 Algoritma LULUS 100%');
}

// 9. Media Pembelajaran & LocalStorage Progress
{
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v))
  };

  LearningProgress.resetProgress();
  LearningProgress.markModuleCompleted('fcfs');
  const stats = LearningProgress.getOverallStats(LearningMaterials.getAllModules().length);
  assert.strictEqual(stats.completedCount, 1);
  assert.strictEqual(stats.totalModules, 7);

  const fcfsMod = LearningMaterials.getModuleById('fcfs');
  assert(fcfsMod.isImplemented === true);
  const dashboardHtml = LearningHubComponent.renderDashboardView(
    LearningMaterials.getAllModules(),
    LearningProgress.getProgress(),
    stats
  );
  assert(dashboardHtml.includes('Progress Belajar Anda'));
  delete globalThis.localStorage;
  console.log('✔ Test 9: Media Pembelajaran & Progress LocalStorage LULUS 100%');
}

console.log('\nSEMUA REGRESSION TESTS BERHASIL LULUS 100%!');
