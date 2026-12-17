import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { runFCFS } from '../src/algorithms/fcfs.js';
import { runSJF } from '../src/algorithms/sjf.js';
import { runSRTF } from '../src/algorithms/srtf.js';
import { runPriority } from '../src/algorithms/priority.js';
import { runPriorityPreemptive } from '../src/algorithms/priority-preemptive.js';
import { runRoundRobin } from '../src/algorithms/round-robin.js';
import { runHRN } from '../src/algorithms/hrn.js';
import { ALGORITHMS_META, runAlgorithmByKey } from '../src/data/algorithms-meta.js';
import { InputValidation } from '../src/utils/validation.js';
import { MetricCalculations } from '../src/utils/calculations.js';
import { CSVUtils } from '../src/utils/csv.js';
import { VisualExport } from '../src/utils/export-visual.js';
import { WorkspaceStorage } from '../src/utils/workspace-storage.js';
import { buildTimelineSnapshots, buildProcessSwimlanes } from '../src/utils/timeline-snapshots.js';
import { LearningProgress } from '../src/utils/learning-progress.js';
import { LearningMaterials } from '../src/data/learning-materials.js';
import { QUIZ_QUESTIONS } from '../src/data/quiz-questions.js';
import { escapeHtml, getProcessColor } from '../src/utils/helpers.js';
import { ComparisonChartComponent } from '../src/components/comparison-chart.js';
import { GanttChartComponent } from '../src/components/gantt-chart.js';
import { LearningHubComponent } from '../src/components/learning-hub.js';
import { ResultTableComponent } from '../src/components/result-table.js';
import { ProcessTableComponent } from '../src/components/process-table.js';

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

// 8. Comparison Benchmark Engine (7 Algoritma)
{
  const benchmarks = ComparisonChartComponent.runAllBenchmarks(ComparisonChartComponent.defaultBenchmarkData, 2);
  assert.strictEqual(benchmarks.length, 7);
  assert.deepStrictEqual(
    benchmarks.map(b => b.key),
    ['fcfs', 'sjf', 'srtf', 'priority', 'priority-preemptive', 'round-robin', 'hrn']
  );
  console.log('✔ Test 8: Comparison Benchmark 7 Algoritma LULUS 100%');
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

  const allModules = LearningMaterials.getAllModules();
  assert(allModules.every(m => m.isImplemented === true), 'Seluruh 7 modul (A-G) harus sudah terimplementasi');
  const dashboardHtml = LearningHubComponent.renderDashboardView(
    allModules,
    LearningProgress.getProgress(),
    stats
  );
  assert(dashboardHtml.includes('Progress Belajar Anda'));
  const tipsHtml = LearningHubComponent.renderTipsView();
  assert(tipsHtml.includes('Tips &amp; Trik Pengerjaan Soal CPU Scheduling'));
  LearningHubComponent.internalState.quizDifficulty = 'Lanjutan';
  const lanjutanQuiz = LearningHubComponent.getFilteredQuizQuestions();
  assert(lanjutanQuiz.length >= 2 && lanjutanQuiz.every(q => q.difficulty === 'Lanjutan'));
  LearningHubComponent.internalState.quizDifficulty = 'Semua';
  delete globalThis.localStorage;
  console.log('✔ Test 9: Media Pembelajaran (7 Modul A-G) & Progress LocalStorage LULUS 100%');
}

// 10. SRTF (SJF Preemptive) & Priority Preemptive Regression
{
  const srtfRes = runSRTF([
    { pid: 'P1', arrivalTime: 0, burstTime: 8 },
    { pid: 'P2', arrivalTime: 1, burstTime: 4 },
    { pid: 'P3', arrivalTime: 2, burstTime: 9 },
    { pid: 'P4', arrivalTime: 3, burstTime: 5 }
  ]);
  assert.deepStrictEqual(
    srtfRes.ganttChart.map(g => `${g.pid}(${g.start}-${g.end})`),
    ['P1(0-1)', 'P2(1-5)', 'P4(5-10)', 'P1(10-17)', 'P3(17-26)']
  );
  assert.strictEqual(srtfRes.averageWaitingTime, 6.5);
  assert.strictEqual(srtfRes.averageTurnaroundTime, 13);
  assert.strictEqual(srtfRes.averageResponseTime, 4.25);
  assert.strictEqual(srtfRes.systemMetrics.contextSwitches, 4);
  assert.strictEqual(srtfRes.systemMetrics.cpuUtilization, 100);

  // Tie-breaker: sisa sama tidak mempreempt proses berjalan
  const srtfTie = runSRTF([
    { pid: 'P1', arrivalTime: 0, burstTime: 4 },
    { pid: 'P2', arrivalTime: 2, burstTime: 2 }
  ]);
  assert.deepStrictEqual(srtfTie.ganttChart.map(g => `${g.pid}(${g.start}-${g.end})`), ['P1(0-4)', 'P2(4-6)']);

  const prioPRes = runPriorityPreemptive([
    { pid: 'P1', arrivalTime: 0, burstTime: 6, priority: 3 },
    { pid: 'P2', arrivalTime: 2, burstTime: 3, priority: 1 }
  ]);
  assert.deepStrictEqual(
    prioPRes.ganttChart.map(g => `${g.pid}(${g.start}-${g.end})`),
    ['P1(0-2)', 'P2(2-5)', 'P1(5-9)']
  );
  assert.strictEqual(prioPRes.processResults[0].completionTime, 9);
  assert.strictEqual(prioPRes.processResults[0].waitingTime, 3);
  assert.strictEqual(prioPRes.processResults[0].responseTime, 0);
  console.log('✔ Test 10: Algoritma SRTF & Priority Preemptive + System Metrics LULUS 100%');
}

// 11. System Metrics (IDLE), CSV Import/Export, & Timeline Snapshots
{
  const idleRes = runFCFS([
    { pid: 'P1', arrivalTime: 2, burstTime: 3 },
    { pid: 'P2', arrivalTime: 8, burstTime: 2 }
  ]);
  assert.strictEqual(idleRes.systemMetrics.totalBusyTime, 5);
  assert.strictEqual(idleRes.systemMetrics.totalIdleTime, 5);
  assert.strictEqual(idleRes.systemMetrics.cpuUtilization, 50);

  const okCsv = CSVUtils.parseProcessCSV('arrival,burst,priority\n0,5,2\n1,3,1\n', true);
  assert.strictEqual(okCsv.ok, true);
  assert.strictEqual(okCsv.processes.length, 2);
  assert.strictEqual(okCsv.processes[0].pid, 'P1');

  const badCsv = CSVUtils.parseProcessCSV('pid,arrival,burst\nP1,-1,5\n', false);
  assert.strictEqual(badCsv.ok, false);

  const dupCsv = CSVUtils.parseProcessCSV('pid,arrival,burst\nP1,0,5\nP1,1,3\n', false);
  assert.strictEqual(dupCsv.ok, false);

  const aiPromptPrio = CSVUtils.buildAIPrompt('Priority Scheduling (P)', true);
  assert(aiPromptPrio.includes('pid,arrival,burst,priority'));
  const aiPromptNoPrio = CSVUtils.buildAIPrompt('FCFS (FIFO)', false);
  assert(aiPromptNoPrio.includes('pid,arrival,burst'));
  assert(!aiPromptNoPrio.includes('pid,arrival,burst,priority'));

  const bench = ComparisonChartComponent.runAllBenchmarks(ComparisonChartComponent.defaultBenchmarkData, 2);
  const benchCsv = CSVUtils.benchmarkToCSV(bench, ComparisonChartComponent.defaultBenchmarkData, [{ quantum: 1, awt: 5, atat: 9, art: 1, contextSwitches: 8 }]);
  assert(benchCsv.includes('Algoritma,Tipe,Prinsip,Avg WT'));
  assert(benchCsv.includes('Round Robin Quantum,Avg WT'));

  const rrProcs = [
    { pid: 'P1', arrivalTime: 0, burstTime: 5 },
    { pid: 'P2', arrivalTime: 1, burstTime: 3 },
    { pid: 'P3', arrivalTime: 2, burstTime: 4 }
  ];
  const rrRes = runRoundRobin(rrProcs, 2);
  const snaps = buildTimelineSnapshots(rrProcs, rrRes);
  assert.strictEqual(snaps[0].time, 0);
  assert.strictEqual(snaps[0].ganttSegments.length, 0);
  assert.strictEqual(snaps[snaps.length - 1].status, 'completed');
  assert.strictEqual(snaps[snaps.length - 1].time, rrRes.totalExecutionTime);
  assert.strictEqual(snaps[snaps.length - 1].ganttSegments.length, rrRes.ganttChart.length);
  for (const s of snaps) {
    const totalTracked = (s.upcomingProcesses?.length || 0) + s.readyQueue.length + (s.activePid ? 1 : 0) + s.completedPids.length;
    assert.strictEqual(totalTracked, rrProcs.length, `Invarian 4-state snapshot #${s.index}`);
  }
  console.log('✔ Test 11: System Metrics (IDLE), CSV Strict Parser, & Timeline Snapshots LULUS 100%');
}

// 12. Verifikasi Matematis Bank Soal Kuis terhadap Engine Algoritma
{
  assert(QUIZ_QUESTIONS.length >= 30, `Minimal 30 soal kuis tersedia (saat ini: ${QUIZ_QUESTIONS.length})`);
  const seenIds = new Set();
  let verifiedCount = 0;
  for (const q of QUIZ_QUESTIONS) {
    assert(!seenIds.has(q.id), `Duplikat ID soal kuis: ${q.id}`);
    seenIds.add(q.id);
    assert(q.correctIndex >= 0 && q.correctIndex < q.options.length, `correctIndex valid untuk ${q.id}`);
    if (!q.verifyPreset) continue;
    verifiedCount++;
    const p = q.verifyPreset;
    const sim = runAlgorithmByKey(p.algorithm, p.processes, p.timeQuantum || 2, {
      priorityOrder: p.priorityOrder || 'asc'
    });
    if (p.expectedField) {
      assert.strictEqual(sim[p.expectedField], p.expectedValue, `Quiz ${q.id} field ${p.expectedField}`);
    }
    if (p.expectedSystemMetric) {
      assert.strictEqual(sim.systemMetrics[p.expectedSystemMetric], p.expectedValue, `Quiz ${q.id} systemMetrics.${p.expectedSystemMetric}`);
    }
    if (p.expectedOrder) {
      const order = sim.ganttChart.filter(g => !g.isIdle).map(g => g.pid);
      assert.deepStrictEqual(order, p.expectedOrder, `Quiz ${q.id} order`);
    }
    if (p.expectedProcessPid) {
      const proc = sim.processResults.find(r => r.pid === p.expectedProcessPid);
      assert.strictEqual(proc[p.expectedProcessField], p.expectedValue, `Quiz ${q.id} proc ${p.expectedProcessPid}`);
    }
  }
  assert(verifiedCount >= 22, `Minimal 22 soal perhitungan kuis terverifikasi engine (saat ini: ${verifiedCount})`);
  console.log(`✔ Test 12: Verifikasi ${verifiedCount} Soal Kuis (dari total ${QUIZ_QUESTIONS.length} soal) terhadap Engine Algoritma LULUS 100%`);
}

// 13. Visual Export SVG Generator
{
  const srtf = runSRTF([
    { pid: 'P1', arrivalTime: 0, burstTime: 5 },
    { pid: 'P2', arrivalTime: 2, burstTime: 2 }
  ]);
  const exported = VisualExport.generateGanttSVG(srtf.ganttChart, srtf.totalExecutionTime, {
    title: 'Test SRTF SVG'
  });
  assert(exported.svg.includes('<svg'));
  assert(exported.svg.includes('Test SRTF SVG'));
  assert(exported.svg.includes('P1'));
  assert(exported.svg.includes('P2'));
  assert(exported.width >= 480);
  console.log('✔ Test 13: Visual Export SVG Generator LULUS 100%');
}

// 14. Konvensi Skala Prioritas (Angka Kecil vs Angka Besar = Tinggi)
{
  const prioData = [
    { pid: 'P1', arrivalTime: 0, burstTime: 4, priority: 1 },
    { pid: 'P2', arrivalTime: 1, burstTime: 3, priority: 5 },
    { pid: 'P3', arrivalTime: 1, burstTime: 2, priority: 3 }
  ];
  const npDesc = runPriority(prioData, { priorityOrder: 'desc' });
  assert.deepStrictEqual(npDesc.ganttChart.map(g => g.pid), ['P1', 'P2', 'P3']);

  const pDesc = runPriorityPreemptive(prioData, { priorityOrder: 'desc' });
  assert.deepStrictEqual(
    pDesc.ganttChart.map(g => `${g.pid}(${g.start}-${g.end})`),
    ['P1(0-1)', 'P2(1-4)', 'P3(4-6)', 'P1(6-9)']
  );
  console.log('✔ Test 14: Konvensi Skala Prioritas (asc vs desc) LULUS 100%');
}

// 15. Round Robin Quantum Sensitivity Analyzer
{
  const qRows = ComparisonChartComponent.analyzeQuantumSensitivity(
    ComparisonChartComponent.defaultBenchmarkData,
    8
  );
  assert(qRows.length >= 6);
  assert.strictEqual(qRows[0].quantum, 1);
  // Quantum kecil (q=1) selalu punya context switch >= quantum besar
  assert(qRows[0].contextSwitches >= qRows[qRows.length - 1].contextSwitches);
  console.log('✔ Test 15: Quantum Sensitivity Analyzer LULUS 100%');
}

// 16. Workspace Persistence & Shareable URL (#sim=...)
{
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v))
  };

  const sampleState = {
    selectedAlgorithm: 'priority-preemptive',
    timeQuantum: 3,
    priorityOrder: 'desc',
    processes: [
      { pid: 'P1', arrivalTime: 0, burstTime: 6, priority: 2 },
      { pid: 'P2', arrivalTime: 1, burstTime: 4, priority: 5 }
    ]
  };
  assert.strictEqual(WorkspaceStorage.saveWorkspace(sampleState), true);
  const loaded = WorkspaceStorage.loadWorkspace();
  assert.strictEqual(loaded.selectedAlgorithm, 'priority-preemptive');
  assert.strictEqual(loaded.priorityOrder, 'desc');
  assert.strictEqual(loaded.processes.length, 2);

  const hash = WorkspaceStorage.encodeShareHash(sampleState);
  assert(hash.startsWith('#sim='));
  const decoded = WorkspaceStorage.decodeShareHash(hash);
  assert.strictEqual(decoded.selectedAlgorithm, 'priority-preemptive');
  assert.strictEqual(decoded.timeQuantum, 3);
  assert.strictEqual(decoded.priorityOrder, 'desc');
  assert.strictEqual(decoded.processes[1].priority, 5);
  assert.strictEqual(WorkspaceStorage.decodeShareHash('#invalid'), null);
  delete globalThis.localStorage;
  console.log('✔ Test 16: Workspace Persistence & Shareable URL LULUS 100%');
}

// 17. Evaluasi Mode Uji Hitungan Manual (ResultTableComponent)
{
  const fcfs = runFCFS([
    { pid: 'P1', arrivalTime: 0, burstTime: 5 },
    { pid: 'P2', arrivalTime: 1, burstTime: 3 }
  ]);
  // P1: CT=5, TAT=5, WT=0, RT=0 | P2: CT=8, TAT=7, WT=4, RT=4
  const perfect = ResultTableComponent.evaluateManualAnswers(fcfs, {
    '0:completionTime': '5', '0:turnaroundTime': '5', '0:waitingTime': '0', '0:responseTime': '0',
    '1:completionTime': '8', '1:turnaroundTime': '7', '1:waitingTime': '4', '1:responseTime': '4'
  });
  assert.strictEqual(perfect.totalCells, 8);
  assert.strictEqual(perfect.correctCells, 8);
  assert.strictEqual(perfect.scorePct, 100);

  const partial = ResultTableComponent.evaluateManualAnswers(fcfs, {
    '0:completionTime': '5', '0:turnaroundTime': '99'
  });
  assert.strictEqual(partial.correctCells, 1);
  assert.strictEqual(partial.details['0:turnaroundTime'].expected, 5);
  assert.strictEqual(partial.details['0:turnaroundTime'].isCorrect, false);
  console.log('✔ Test 17: Mode Uji Hitungan Manual LULUS 100%');
}

// 18. Konsistensi Warna PID Deterministik Lintas Komponen
{
  assert.strictEqual(getProcessColor('P1'), '#3B82F6');
  assert.strictEqual(getProcessColor('p2'), '#10B981');
  assert.strictEqual(getProcessColor('IDLE'), '#475569');
  assert.strictEqual(GanttChartComponent.getColor('P3'), getProcessColor('P3'));
  assert.strictEqual(getProcessColor('P12'), getProcessColor('p12'));
  assert(getProcessColor('CUSTOM_A').startsWith('#'));
  console.log('✔ Test 18: Konsistensi Warna PID Lintas Komponen LULUS 100%');
}

// 19. Ringkasan Segmen Eksekusi & Preemption per Proses
{
  const rr = runRoundRobin([
    { pid: 'P1', arrivalTime: 0, burstTime: 5 },
    { pid: 'P2', arrivalTime: 1, burstTime: 3 }
  ], 2);
  const summary = MetricCalculations.summarizeProcessExecutions(rr.ganttChart);
  // RR q=2: P1(0-2), P2(2-4), P1(4-6), P2(6-7), P1(7-8)
  assert.strictEqual(summary.P1.segmentCount, 3);
  assert.strictEqual(summary.P1.preemptions, 2);
  assert.strictEqual(summary.P1.firstStart, 0);
  assert.strictEqual(summary.P1.completion, 8);
  assert.strictEqual(summary.P1.intervalsText, '0–2, 4–6, 7–8');
  assert.strictEqual(summary.P2.segmentCount, 2);
  assert.strictEqual(summary.P2.preemptions, 1);
  console.log('✔ Test 19: Ringkasan Segmen Eksekusi & Preemption LULUS 100%');
}

// 20. Pengurutan Peringkat Benchmark Comparison
{
  const bench = ComparisonChartComponent.runAllBenchmarks(
    ComparisonChartComponent.defaultBenchmarkData,
    2
  );
  const byAwtAsc = ComparisonChartComponent.sortBenchmarkResults(bench, 'awt', 'asc');
  for (let i = 1; i < byAwtAsc.length; i++) {
    assert(byAwtAsc[i - 1].result.averageWaitingTime <= byAwtAsc[i].result.averageWaitingTime);
  }
  const byCsDesc = ComparisonChartComponent.sortBenchmarkResults(bench, 'cs', 'desc');
  for (let i = 1; i < byCsDesc.length; i++) {
    assert((byCsDesc[i - 1].result.systemMetrics?.contextSwitches ?? 0) >= (byCsDesc[i].result.systemMetrics?.contextSwitches ?? 0));
  }
  const def = ComparisonChartComponent.sortBenchmarkResults(bench, 'default', 'asc');
  assert.deepStrictEqual(def.map(b => b.key), bench.map(b => b.key));
  console.log('✔ Test 20: Pengurutan Peringkat Benchmark Comparison LULUS 100%');
}

// 21. Generasi PID Unik Saat Hapus/Tambah Proses
{
  assert.strictEqual(ProcessTableComponent.generateNextPID([]), 'P1');
  assert.strictEqual(ProcessTableComponent.generateNextPID([{ pid: 'P1' }, { pid: 'p3' }]), 'P2');
  assert.strictEqual(ProcessTableComponent.generateNextPID([{ pid: 'P1' }, { pid: 'P2' }, { pid: 'P3' }]), 'P4');
  console.log('✔ Test 21: Generasi PID Unik ProcessTableComponent LULUS 100%');
}

// 22. Diagnostik Simulasi Deterministik
{
  const rr = runRoundRobin([
    { pid: 'P1', arrivalTime: 2, burstTime: 5 },
    { pid: 'P2', arrivalTime: 3, burstTime: 3 }
  ], 2);
  const insights = MetricCalculations.analyzeSimulationDiagnostics(rr);
  assert.strictEqual(insights.length, 3);
  assert(insights.some(i => i.label === 'CPU IDLE' && i.detail.includes('2u')));
  assert(insights.some(i => i.label === 'Preemption'));
  console.log('✔ Test 22: Diagnostik Simulasi Deterministik LULUS 100%');
}

// 23. Transisi State Kuis Saat Mengubah Jawaban Setelah Submit
{
  const prevSubmitted = LearningHubComponent.internalState.quizSubmitted;
  const prevAnswers = { ...LearningHubComponent.internalState.quizAnswers };
  LearningHubComponent.internalState.quizSubmitted = true;
  LearningHubComponent.selectQuizAnswer('q1', '2');
  assert.strictEqual(LearningHubComponent.internalState.quizAnswers.q1, 2);
  assert.strictEqual(LearningHubComponent.internalState.quizSubmitted, false);
  LearningHubComponent.internalState.quizSubmitted = prevSubmitted;
  LearningHubComponent.internalState.quizAnswers = prevAnswers;
  console.log('✔ Test 23: Transisi State Jawaban Kuis LULUS 100%');
}

// 24. Sanitasi Escaping HTML & Pesan Validasi Prioritas Netral
{
  const unsafe = '<img src=x onerror="alert(1)"> & \'test\'';
  const safe = escapeHtml(unsafe);
  assert(!safe.includes('<') && !safe.includes('>') && !safe.includes('"') && !safe.includes("'"));
  assert(safe.includes('&lt;img') && safe.includes('&amp;'));

  const badPrio = InputValidation.validateProcesses(
    [{ pid: 'P1', arrivalTime: 0, burstTime: 3, priority: 0 }],
    'priority-preemptive'
  );
  assert.strictEqual(badPrio.isValid, false);
  assert(!badPrio.errors[0].includes('angka lebih kecil = prioritas lebih tinggi'));
  console.log('✔ Test 24: Sanitasi Escaping HTML & Pesan Validasi Prioritas LULUS 100%');
}

// 25. Invarian Formula Inspector & Metadata untuk Seluruh 7 Algoritma
{
  const sample = ComparisonChartComponent.defaultBenchmarkData;
  ALGORITHMS_META.forEach(meta => {
    const res = runAlgorithmByKey(meta.key, sample, 2, { priorityOrder: 'asc' });
    assert.strictEqual(res.processResults.length, sample.length);
    res.processResults.forEach((row, idx) => {
      assert(Number.isFinite(row.firstStartTime), `${meta.key} kehilangan firstStartTime pada ${row.pid}`);
      const tatInfo = ResultTableComponent.getFormulaInfo(res, idx, 'turnaroundTime');
      const wtInfo = ResultTableComponent.getFormulaInfo(res, idx, 'waitingTime');
      const rtInfo = ResultTableComponent.getFormulaInfo(res, idx, 'responseTime');
      assert(tatInfo && tatInfo.substitution.includes(`= ${row.turnaroundTime}`));
      assert(wtInfo && wtInfo.substitution.includes(`= ${row.waitingTime}`));
      assert(rtInfo && rtInfo.substitution.includes(`= ${row.responseTime}`));
    });
    const avgWt = ResultTableComponent.getFormulaInfo(res, 'avg', 'waitingTime');
    assert(avgWt && avgWt.substitution.includes(`= ${res.averageWaitingTime}`));
  });
  console.log('✔ Test 25: Invarian Formula Inspector 7 Algoritma LULUS 100%');
}

// 26. Struktur Landing Page Neubrutalism, Hamburger Menu Mobile & Output Tabs Simulator
{
  const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  assert(html.includes('id="top-navbar"'), 'Top navigation bar harus tersedia');
  assert(html.includes('id="mobile-menu-btn"'), 'Tombol hamburger menu mobile harus tersedia');
  assert(html.includes('id="mobile-nav-drawer"'), 'Drawer menu navigasi mobile harus tersedia');
  assert(html.includes('id="group-identity-section"'), 'Bagian identitas Kelompok 3 harus tersedia');
  assert(html.includes('4253250057') && html.includes('4253250001') && html.includes('4251250014') && html.includes('4253250029'));
  assert(html.includes('id="sim-output-tabs"'), 'Output sub-tabs simulasi harus tersedia');
  assert(html.includes('data-sim-tab="results"'));
  assert(html.includes('data-sim-tab="steps"'));
  assert(html.includes('data-sim-tab="guide"'));
  assert(html.includes('<main id="view-dashboard" class="view-panel flex-1'), 'Landing page (#view-dashboard) harus menjadi default view');
  console.log('✔ Test 26: Struktur Landing Neubrutalism, Hamburger Mobile & Output Tabs LULUS 100%');
}

// 27. Akurasi Teori Animasi Tick-by-Tick (RR Queue Ordering, SRTF Preempt, HRN Dynamic Aging)
{
  // A. Round Robin q=2: P3 tiba pada t=2 harus masuk antrean SEBELUM P1 yang habis quantum-nya
  const rrData = [
    { pid: 'P1', arrivalTime: 0, burstTime: 5 },
    { pid: 'P2', arrivalTime: 1, burstTime: 3 },
    { pid: 'P3', arrivalTime: 2, burstTime: 4 }
  ];
  const rrRes = runRoundRobin(rrData, 2);
  const rrSnaps = buildTimelineSnapshots(rrData, rrRes);
  assert.strictEqual(rrSnaps.length, rrRes.totalExecutionTime + 1);
  assert.strictEqual(rrSnaps[0].activePid, 'P1');
  assert.strictEqual(rrSnaps[1].remainingTimes.P1, 4);
  assert.deepStrictEqual(rrSnaps[1].readyQueue.map(q => q.pid), ['P2']);
  // Pada t=2, P2 masuk CPU, antrean siap urut: [P3 (baru tiba), P1 (preempted sisa 3)]
  assert.strictEqual(rrSnaps[2].activePid, 'P2');
  assert.deepStrictEqual(rrSnaps[2].readyQueue.map(q => q.pid), ['P3', 'P1']);
  assert.strictEqual(rrSnaps[2].remainingTimes.P1, 3);
  assert.strictEqual(rrSnaps[2].waitingTimes.P2, 1);

  // B. SRTF Preemption pada t=1
  const srtfData = [
    { pid: 'P1', arrivalTime: 0, burstTime: 8 },
    { pid: 'P2', arrivalTime: 1, burstTime: 4 }
  ];
  const srtfRes = runSRTF(srtfData);
  const srtfSnaps = buildTimelineSnapshots(srtfData, srtfRes);
  assert.strictEqual(srtfSnaps[0].activePid, 'P1');
  assert.strictEqual(srtfSnaps[1].activePid, 'P2');
  assert.strictEqual(srtfSnaps[1].remainingTimes.P1, 7);
  assert(srtfSnaps[1].events.some(e => e.kind === 'preempt'));

  // C. HRN Dynamic Response Ratio meningkat seiring waktu tunggu
  const hrnData = [
    { pid: 'P1', arrivalTime: 0, burstTime: 4 },
    { pid: 'P2', arrivalTime: 1, burstTime: 6 },
    { pid: 'P3', arrivalTime: 2, burstTime: 2 }
  ];
  const hrnRes = runHRN(hrnData);
  const hrnSnaps = buildTimelineSnapshots(hrnData, hrnRes);
  const p2AtT2 = hrnSnaps[2].readyQueue.find(q => q.pid === 'P2');
  const p2AtT3 = hrnSnaps[3].readyQueue.find(q => q.pid === 'P2');
  assert(p2AtT2 && p2AtT3 && p2AtT3.responseRatio > p2AtT2.responseRatio);

  console.log('✔ Test 27: Akurasi Teori Animasi Tick-by-Tick (RR, SRTF, HRN) LULUS 100%');
}

// 28. Visualisasi Swimlane & Pelacakan Proses Belum Selesai / Sudah Tiba saat Proses Lain Jalan
{
  // Kasus 1: FCFS — saat P1 berjalan [0..5], P2 tiba @1 harus tampil waiting_initial [1..5]
  const fcfsProcs = [
    { pid: 'P1', arrivalTime: 0, burstTime: 5 },
    { pid: 'P2', arrivalTime: 1, burstTime: 3 }
  ];
  const fcfsRes = runFCFS(fcfsProcs);
  const fcfsSnaps = buildTimelineSnapshots(fcfsProcs, fcfsRes);
  const p2StateAtT2 = fcfsSnaps[2].processStates.find(p => p.pid === 'P2');
  assert.strictEqual(p2StateAtT2.state, 'waiting');
  const fcfsLanesAtT3 = buildProcessSwimlanes(fcfsProcs, fcfsRes, 3);
  assert.deepStrictEqual(fcfsLanesAtT3[1].segments.map(s => `${s.state}:${s.start}-${s.end}`), ['not_arrived:0-1', 'waiting_initial:1-3']);

  // Kasus 2: SRTF — saat P2 dieksekusi [1..5], P1 belum selesai dan tampil preempted / Tertunda!
  const srtfProcs = [
    { pid: 'P1', arrivalTime: 0, burstTime: 8 },
    { pid: 'P2', arrivalTime: 1, burstTime: 4 }
  ];
  const srtfRes = runSRTF(srtfProcs);
  const srtfSnaps = buildTimelineSnapshots(srtfProcs, srtfRes);
  const p1AtT2 = srtfSnaps[2].processStates.find(p => p.pid === 'P1');
  assert.strictEqual(p1AtT2.state, 'preempted');
  assert.strictEqual(p1AtT2.remainingTime, 7);
  assert.strictEqual(srtfSnaps[2].readyQueue[0].isPreempted, true);

  const srtfLanesFull = buildProcessSwimlanes(srtfProcs, srtfRes);
  assert.deepStrictEqual(
    srtfLanesFull[0].segments.map(s => `${s.state}:${s.start}-${s.end}`),
    ['running:0-1', 'preempted_wait:1-5', 'running:5-12']
  );
  console.log('✔ Test 28: Jejak Swimlane & Status Proses Tertunda / Sudah Tiba LULUS 100%');
}

console.log('\nSEMUA REGRESSION TESTS BERHASIL LULUS 100%!');
