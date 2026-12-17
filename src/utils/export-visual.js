/**
 * Visual Export Utility (SVG & PNG)
 * Menghasilkan SVG mandiri berkualitas tinggi untuk Gantt Chart
 * serta mendukung konversi ke PNG melalui Canvas API tanpa library tambahan.
 */

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export const VisualExport = {
  /**
   * Membangun dokumen SVG lengkap untuk Gantt Chart
   * @param {Array} ganttData
   * @param {number} totalTime
   * @param {Object} options - { title, getColor }
   * @returns {{ svg: string, width: number, height: number }}
   */
  generateGanttSVG(ganttData = [], totalTime = 0, options = {}) {
    const title = options.title || 'CPU Scheduling — Gantt Chart';
    const getColor = typeof options.getColor === 'function' ? options.getColor : () => '#3B82F6';
    const safeTotal = Math.max(1, Number(totalTime) || 1);
    const pxPerUnit = Math.max(24, Math.min(54, Math.floor(680 / safeTotal)));

    const blocks = ganttData.map(seg => {
      const dur = Number(seg.duration ?? (seg.end - seg.start)) || 1;
      const w = Math.max(Math.round(dur * pxPerUnit), 42);
      return { ...seg, duration: dur, widthPx: w };
    });

    const padX = 28;
    const trackWidth = Math.max(480, blocks.reduce((acc, b) => acc + b.widthPx, 0));
    const width = trackWidth + padX * 2;
    const height = 175;
    const barY = 66;
    const barH = 54;

    let cursorX = padX;
    const blockElements = [];
    const markerElements = [];

    blocks.forEach((b, idx) => {
      const x = cursorX;
      const w = b.widthPx;
      const color = getColor(b.pid);

      if (b.isIdle || b.pid === 'IDLE') {
        blockElements.push(
          `<rect x="${x}" y="${barY}" width="${w}" height="${barH}" fill="url(#idlePattern)" stroke="#09090B" stroke-width="2"/>` +
          `<text x="${x + w / 2}" y="${barY + 24}" text-anchor="middle" fill="#09090B" font-family="monospace" font-size="12" font-weight="700">IDLE</text>` +
          `<text x="${x + w / 2}" y="${barY + 40}" text-anchor="middle" fill="#3F3F46" font-family="monospace" font-size="10">${b.duration}u</text>`
        );
      } else {
        blockElements.push(
          `<rect x="${x}" y="${barY}" width="${w}" height="${barH}" fill="${escapeXml(color)}" stroke="#09090B" stroke-width="2"/>` +
          `<text x="${x + w / 2}" y="${barY + 24}" text-anchor="middle" fill="#FFFFFF" font-family="monospace" font-size="13" font-weight="700">${escapeXml(b.pid)}</text>` +
          `<text x="${x + w / 2}" y="${barY + 40}" text-anchor="middle" fill="#F8FAFC" font-family="monospace" font-size="10">${b.duration}u</text>`
        );
      }

      markerElements.push(
        `<line x1="${x}" y1="${barY + barH}" x2="${x}" y2="${barY + barH + 6}" stroke="#09090B" stroke-width="2"/>` +
        `<text x="${x}" y="${barY + barH + 20}" text-anchor="middle" fill="#09090B" font-family="monospace" font-size="11" font-weight="700">${b.start}</text>`
      );

      if (idx === blocks.length - 1) {
        const endX = x + w;
        markerElements.push(
          `<line x1="${endX}" y1="${barY + barH}" x2="${endX}" y2="${barY + barH + 6}" stroke="#09090B" stroke-width="2"/>` +
          `<text x="${endX}" y="${barY + barH + 20}" text-anchor="middle" fill="#09090B" font-family="monospace" font-size="11" font-weight="800">${b.end}</text>`
        );
      }

      cursorX += w;
    });

    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <pattern id="idlePattern" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="10" height="10" fill="#F4F4F5"/>
      <line x1="0" y1="0" x2="0" y2="10" stroke="#D4D4D8" stroke-width="4"/>
    </pattern>
  </defs>
  <rect width="${width}" height="${height}" rx="10" fill="#FAF7F0" stroke="#09090B" stroke-width="3"/>
  <text x="${padX}" y="30" fill="#09090B" font-family="sans-serif" font-size="15" font-weight="800">${escapeXml(title)}</text>
  <text x="${padX}" y="48" fill="#3F3F46" font-family="monospace" font-size="11">Total Waktu Eksekusi: ${safeTotal} unit</text>
  <g>${blockElements.join('')}</g>
  <g>${markerElements.join('')}</g>
</svg>`;

    return { svg, width, height };
  },

  downloadSVG(filename, svgString) {
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  downloadPNGFromSVG(filename, svgString, width, height) {
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const scale = 2; // Retina crispness
      const canvas = document.createElement('canvas');
      canvas.width = width * scale;
      canvas.height = height * scale;
      const ctx = canvas.getContext('2d');
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);

      canvas.toBlob((pngBlob) => {
        if (!pngBlob) return;
        const pngUrl = URL.createObjectURL(pngBlob);
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(pngUrl);
      }, 'image/png');
    };
    img.src = url;
  },

  downloadCanvasPNG(filename, canvasEl) {
    if (!canvasEl || typeof canvasEl.toDataURL !== 'function') return;
    const url = canvasEl.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }
};

export default VisualExport;
