export function renderCaptumChart(canvasId, fData, mData) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  // High-DPI support
  const r = canvas.parentElement.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = r.width;
  const h = 240;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
  ctx.scale(dpr, dpr);
  
  const N = fData.length;
  const barWidth = Math.max(0.5, w / N);
  
  // Find max amplitude for normalization
  let maxAttr = 0;
  for (let i = 0; i < N; i++) {
    maxAttr = Math.max(maxAttr, Math.abs(fData[i]), Math.abs(mData[i]));
  }
  if (maxAttr === 0) maxAttr = 1;
  
  const midY = h / 2;
  const scaleY = (midY - 20) / maxAttr;
  
  ctx.clearRect(0, 0, w, h);
  
  // Draw center line
  ctx.beginPath();
  ctx.moveTo(0, midY);
  ctx.lineTo(w, midY);
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.stroke();
  
  // Draw target SNP highlight
  const cx = (N / 2) * barWidth;
  ctx.fillStyle = 'rgba(255, 209, 102, 0.15)'; // gold
  ctx.fillRect(cx - 10, 0, 20, h);
  ctx.fillStyle = '#ffd166';
  ctx.textAlign = 'center';
  ctx.font = '10px "IBM Plex Mono", monospace';
  ctx.fillText('Target SNP', cx, 15);
  
  ctx.globalCompositeOperation = 'screen';
  
  // Draw Father
  ctx.fillStyle = 'rgba(0, 240, 208, 0.7)'; // cyan
  for (let i = 0; i < N; i++) {
    const val = fData[i];
    const barH = Math.abs(val) * scaleY;
    const x = i * barWidth;
    if (val > 0) {
      ctx.fillRect(x, midY - barH, barWidth, barH);
    } else {
      ctx.fillRect(x, midY, barWidth, barH);
    }
  }
  
  // Draw Mother
  ctx.fillStyle = 'rgba(247, 37, 133, 0.7)'; // magenta
  for (let i = 0; i < N; i++) {
    const val = mData[i];
    const barH = Math.abs(val) * scaleY;
    const x = i * barWidth;
    // slightly offset mother so we can see both
    if (val > 0) {
      ctx.fillRect(x, midY - barH, barWidth, barH);
    } else {
      ctx.fillRect(x, midY, barWidth, barH);
    }
  }
}
