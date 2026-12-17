/**
 * CSV Import & Export Utility untuk Data Proses & Hasil Simulasi
 * Mendukung header:
 * - arrival,burst (atau arrival,burst,priority)
 * - pid,arrival,burst (atau pid,arrival,burst,priority)
 * Validasi bersifat all-or-nothing: satu baris tidak valid menolak seluruh impor.
 */

export const CSVUtils = {
  /**
   * Menghasilkan contoh template CSV
   */
  getTemplateCSV(includePriority = false) {
    if (includePriority) {
      return 'pid,arrival,burst,priority\nP1,0,5,2\nP2,1,3,1\nP3,2,4,3\n';
    }
    return 'pid,arrival,burst\nP1,0,5\nP2,1,3\nP3,2,4\n';
  },

  /**
   * Mengonversi daftar proses saat ini menjadi string CSV
   */
  processesToCSV(processes = [], includePriority = true) {
    const header = includePriority ? 'pid,arrival,burst,priority' : 'pid,arrival,burst';
    const lines = processes.map(p => {
      const base = `${String(p.pid || '').trim()},${p.arrivalTime},${p.burstTime}`;
      return includePriority ? `${base},${p.priority ?? 1}` : base;
    });
    return [header, ...lines].join('\n') + '\n';
  },

  /**
   * Mengonversi hasil simulasi lengkap (AT, BT, CT, TAT, WT, RT) menjadi string CSV
   */
  resultsToCSV(result) {
    if (!result || !Array.isArray(result.processResults)) return '';
    const hasPriority = result.processResults.some(r => r.priority !== null && r.priority !== undefined);
    const header = hasPriority
      ? 'PID,Arrival,Burst,Priority,FirstStart,Completion,Turnaround,Waiting,Response'
      : 'PID,Arrival,Burst,FirstStart,Completion,Turnaround,Waiting,Response';

    const rows = result.processResults.map(r => {
      if (hasPriority) {
        return `${r.pid},${r.arrivalTime},${r.burstTime},${r.priority ?? ''},${r.firstStartTime},${r.completionTime},${r.turnaroundTime},${r.waitingTime},${r.responseTime}`;
      }
      return `${r.pid},${r.arrivalTime},${r.burstTime},${r.firstStartTime},${r.completionTime},${r.turnaroundTime},${r.waitingTime},${r.responseTime}`;
    });

    rows.push('');
    rows.push(`Algoritma,${result.algorithmName}`);
    rows.push(`Average Waiting Time,${result.averageWaitingTime}`);
    rows.push(`Average Turnaround Time,${result.averageTurnaroundTime}`);
    rows.push(`Average Response Time,${result.averageResponseTime}`);
    if (result.systemMetrics) {
      rows.push(`CPU Utilization (%),${result.systemMetrics.cpuUtilization}`);
      rows.push(`Throughput,${result.systemMetrics.throughput}`);
      rows.push(`Context Switches,${result.systemMetrics.contextSwitches}`);
    }
    return [header, ...rows].join('\n') + '\n';
  },

  /**
   * Mengonversi hasil benchmark 7 algoritma & sensitivitas quantum menjadi string CSV
   */
  benchmarkToCSV(benchmarkResults = [], processes = [], quantumRows = []) {
    const lines = ['Algoritma,Tipe,Prinsip,Avg WT,Avg TAT,Avg RT,CPU Util (%),Throughput,Context Switches,Total Durasi'];
    benchmarkResults.forEach(b => {
      const m = b.result.systemMetrics || {};
      lines.push(
        `"${b.name}","${b.type}","${b.special}",${b.result.averageWaitingTime},${b.result.averageTurnaroundTime},${b.result.averageResponseTime},${m.cpuUtilization ?? ''},${m.throughput ?? ''},${m.contextSwitches ?? 0},${b.result.totalExecutionTime}`
      );
    });

    if (processes.length > 0) {
      lines.push('');
      lines.push('Dataset Proses,Arrival,Burst,Priority');
      processes.forEach(p => {
        lines.push(`${p.pid},${p.arrivalTime},${p.burstTime},${p.priority ?? 1}`);
      });
    }

    if (quantumRows.length > 0) {
      lines.push('');
      lines.push('Round Robin Quantum,Avg WT,Avg TAT,Avg RT,Context Switches');
      quantumRows.forEach(r => {
        lines.push(`q=${r.quantum},${r.awt},${r.atat},${r.art},${r.contextSwitches}`);
      });
    }

    return lines.join('\n') + '\n';
  },

  /**
   * Mem-parse teks CSV menjadi daftar proses tervalidasi
   * @param {string} rawText
   * @param {boolean} requirePriority
   * @returns {{ ok: boolean, processes?: Array, error?: string }}
   */
  parseProcessCSV(rawText, requirePriority = false) {
    if (!rawText || !String(rawText).trim()) {
      return { ok: false, error: 'Teks CSV kosong. Tempel data CSV atau pilih file terlebih dahulu.' };
    }

    const lines = String(rawText)
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .split('\n')
      .map(l => l.trim())
      .filter(l => l.length > 0);

    if (lines.length < 2) {
      return { ok: false, error: 'CSV harus memiliki baris header dan minimal 1 baris data proses.' };
    }

    const delimiter = lines[0].includes(';') && !lines[0].includes(',') ? ';' : ',';
    const headers = lines[0].split(delimiter).map(h => h.trim().toLowerCase());

    const hasPidCol = headers.includes('pid');
    const atIdx = headers.indexOf('arrival');
    const btIdx = headers.indexOf('burst');
    const pidIdx = headers.indexOf('pid');
    const prioIdx = headers.indexOf('priority');

    if (atIdx === -1 || btIdx === -1) {
      return {
        ok: false,
        error: 'Header tidak valid. Kolom wajib: arrival,burst (opsional: pid, priority).'
      };
    }

    if (requirePriority && prioIdx === -1) {
      return {
        ok: false,
        error: 'Algoritma Priority membutuhkan kolom "priority" pada header CSV.'
      };
    }

    const expectedLen = headers.length;
    const parsed = [];
    const seenPids = new Set();
    const maxRows = 50;

    if (lines.length - 1 > maxRows) {
      return {
        ok: false,
        error: `Maksimal ${maxRows} baris proses yang diizinkan per impor (ditemukan ${lines.length - 1}).`
      };
    }

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(delimiter).map(c => c.trim());
      if (cols.length !== expectedLen) {
        return {
          ok: false,
          error: `Baris ${i + 1}: jumlah kolom tidak cocok (ditemukan ${cols.length}, diharapkan ${expectedLen}). Data lama dipertahankan.`
        };
      }

      const pid = hasPidCol ? cols[pidIdx].toUpperCase() : `P${i}`;
      if (!pid) {
        return { ok: false, error: `Baris ${i + 1}: PID tidak boleh kosong. Data lama dipertahankan.` };
      }
      if (seenPids.has(pid.toLowerCase())) {
        return { ok: false, error: `Baris ${i + 1}: PID "${pid}" duplikat. Data lama dipertahankan.` };
      }
      seenPids.add(pid.toLowerCase());

      const at = Number(cols[atIdx]);
      const bt = Number(cols[btIdx]);
      if (cols[atIdx] === '' || !Number.isInteger(at) || at < 0) {
        return { ok: false, error: `Baris ${i + 1}: arrival harus bilangan bulat >= 0. Data lama dipertahankan.` };
      }
      if (cols[btIdx] === '' || !Number.isInteger(bt) || bt <= 0) {
        return { ok: false, error: `Baris ${i + 1}: burst harus bilangan bulat > 0. Data lama dipertahankan.` };
      }

      let priority = i;
      if (prioIdx !== -1) {
        const pr = Number(cols[prioIdx]);
        if (cols[prioIdx] === '' || !Number.isInteger(pr) || pr < 1) {
          return { ok: false, error: `Baris ${i + 1}: priority harus bilangan bulat >= 1. Data lama dipertahankan.` };
        }
        priority = pr;
      }

      parsed.push({ pid, arrivalTime: at, burstTime: bt, priority });
    }

    return { ok: true, processes: parsed };
  },

  /**
   * Menghasilkan prompt siap pakai bagi pengguna untuk meminta AI mengonversi tabel soal (PDF/gambar/teks) menjadi CSV
   */
  buildAIPrompt(algorithmName = 'CPU Scheduling', includePriority = false) {
    const example = this.getTemplateCSV(includePriority).trim();
    const cols = includePriority ? 'pid,arrival,burst,priority' : 'pid,arrival,burst';
    const prioNote = includePriority
      ? '\n- priority: bilangan bulat >= 1 (angka lebih kecil = prioritas lebih tinggi)'
      : '\nJangan sertakan kolom priority karena algoritma ini tidak menggunakan prioritas.';

    return `Ubah data proses yang saya berikan menjadi tabel CSV untuk CPU Scheduling Simulator.\n` +
      `Algoritma yang dipilih: ${algorithmName}.\n` +
      `Gunakan kolom persis: ${cols}\n` +
      `- pid: nama proses unik (misal P1, P2, P3)\n` +
      `- arrival: waktu kedatangan (bilangan bulat >= 0)\n` +
      `- burst: lama eksekusi CPU (bilangan bulat > 0)${prioNote}\n` +
      `Contoh format:\n${example}\n\n` +
      `Keluarkan hanya teks CSV murni tanpa penjelasan dan tanpa blok markdown.`;
  },

  /**
   * Memicu unduhan file CSV di browser
   */
  downloadCSV(filename, content) {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
};

export default CSVUtils;
