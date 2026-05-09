/**
 * Performance View — Model comparison with clean, professional layout
 */
import { MODELS } from '../data/metrics.js';

function getColorForF1(f1) {
  if (f1 >= 0.82) return '#10b981';
  if (f1 >= 0.70) return '#06b6d4';
  if (f1 >= 0.50) return '#f59e0b';
  return '#ef4444';
}

function getConfusionColor(val, maxVal) {
  const intensity = maxVal > 0 ? val / maxVal : 0;
  if (intensity > 0.7) return `rgba(6, 182, 212, ${0.15 + intensity * 0.5})`;
  if (intensity > 0.3) return `rgba(245, 158, 11, ${0.1 + intensity * 0.3})`;
  if (intensity > 0) return `rgba(168, 85, 247, ${0.05 + intensity * 0.2})`;
  return 'rgba(255,255,255,0.02)';
}

function renderModelDetail(model) {
  let html = `
    <div class="detail-grid">
      <div class="detail-left">
        <div class="model-card">
          <div class="model-icon">${model.icon}</div>
          <h3 class="model-name">${model.name}</h3>
          <p class="model-desc">${model.desc}</p>
          
          <div class="specs-grid">
            ${Object.entries(model.specs).map(([k, v]) => `
              <div class="spec-item">
                <span class="spec-key">${k}</span>
                <span class="spec-val">${v}</span>
              </div>
            `).join('')}
          </div>
          
          <div class="score-display">
            <span class="score-label">Macro F1</span>
            <span class="score-value">${(model.macroF1 * 100).toFixed(2)}%</span>
          </div>
          ${model.note ? `<div class="model-warning">⚠ ${model.note}</div>` : ''}
        </div>
      </div>
      
      <div class="detail-right">
        <div class="insight-card">
          <h4>Analysis</h4>
          <p>${model.whyGood}</p>
        </div>
  `;

  if (model.classification) {
    html += `
        <div class="metrics-card">
          <h4>Per-Class Metrics</h4>
          <div class="metrics-table">
            <div class="metrics-header">
              <span>Class</span>
              <span>Precision</span>
              <span>Recall</span>
              <span>F1</span>
              <span>Support</span>
            </div>
            ${Object.entries(model.classification).map(([cls, m]) => `
              <div class="metrics-row">
                <span class="class-label"><span class="dot dot-${cls}"></span> ${cls === '0' ? 'Hom Ref (A/A)' : cls === '1' ? 'Het (A/T)' : 'Hom Alt (T/T)'}</span>
                <span style="color:${getColorForF1(m.precision)}">${(m.precision * 100).toFixed(1)}%</span>
                <span style="color:${getColorForF1(m.recall)}">${(m.recall * 100).toFixed(1)}%</span>
                <span style="color:${getColorForF1(m.f1)}">${(m.f1 * 100).toFixed(1)}%</span>
                <span>${m.support.toLocaleString()}</span>
              </div>
            `).join('')}
          </div>
        </div>
    `;
  }

  html += `</div></div>`;

  if (model.confusionMatrix) {
    const cm = model.confusionMatrix;
    const maxVal = Math.max(...cm.flat());
    const classLabels = ['Hom Ref (0)', 'Heterozygous (1)', 'Hom Alt (2)'];
    html += `
      <div class="confusion-card">
        <h4>Confusion Matrix</h4>
        <p class="matrix-note">Rows = True Class, Columns = Predicted Class. Hover to see exact counts.</p>
        <div class="confusion-wrapper">
          <div class="confusion-grid">
            <div class="cm-header"></div>
            <div class="cm-header">Pred 0</div>
            <div class="cm-header">Pred 1</div>
            <div class="cm-header">Pred 2</div>
            ${cm.map((row, r) => `
              <div class="cm-header row-header">${classLabels[r]}</div>
              ${row.map((val, c) => `
                <div class="cm-cell" style="background:${getConfusionColor(val, maxVal)}"
                     title="True ${classLabels[r]} → Predicted ${classLabels[c]}: ${val.toLocaleString()}">
                  <span class="cm-value">${val.toLocaleString()}</span>
                  <span class="cm-percent">${((val / maxVal) * 100).toFixed(1)}%</span>
                </div>
              `).join('')}
            `).join('')}
          </div>
          <div class="confusion-legend">
            <span class="legend-item"><span class="legend-dot" style="background:#06b6d4;"></span> High accuracy</span>
            <span class="legend-item"><span class="legend-dot" style="background:#f59e0b;"></span> Medium</span>
            <span class="legend-item"><span class="legend-dot" style="background:#a78bfa;"></span> Low</span>
          </div>
        </div>
      </div>
    `;
  }

  if (model.family === 'transformer') {
    html += `
      <div class="visualization-card attention-card">
        <h4>Transformer Self-Attention</h4>
        <p>How the model attends to neighboring SNPs. The center SNP dynamically attends to positions based on learned linkage patterns.</p>
        <div class="attention-viz" id="attention-viz">
          <div class="attention-inner">
            <svg class="attention-svg" id="attention-svg" preserveAspectRatio="xMidYMid meet"></svg>
            <div class="sequence-row" id="sequence-row"></div>
          </div>
        </div>
        <div class="att-legend">
          <span class="att-legend-item"><span class="att-center-dot"></span> Center SNP</span>
          <span class="att-legend-item"><span class="att-dot"></span> Neighboring SNPs</span>
          <span class="att-legend-item"><span class="att-line-sample"></span> Attention weights</span>
        </div>
      </div>
    `;
    
    if (model.id === 'transformer_fixedsplit') {
      html += `
        <div class="attribution-card">
          <div class="attribution-header">
            <h4>Attention Saliency Map</h4>
            <p>Gradient-based attribution highlighting which SNPs the model focuses on for prediction</p>
          </div>
          <div class="attribution-iframe-container">
            <iframe src="/attribution.html" width="100%" height="400"></iframe>
          </div>
        </div>
      `;
    }
  }

  if (model.id === 'mendelianssm_1') {
    html += `
      <div class="visualization-card">
        <h4>Bidirectional Sequence Scanning</h4>
        <p>Mamba scans the sequence in both directions. The selective mechanism decides which SNPs to remember or forget based on content.</p>
        <div class="scan-viz">
          <div class="scan-section">
            <div class="scan-header">
              <span class="scan-direction">Forward Scan</span>
              <span class="scan-desc">Captures paternal inheritance patterns (left → right)</span>
            </div>
            <div class="scan-track scan-forward">
              <div class="scan-glow"></div>
              <div class="scan-sequence">
                ${Array(15).fill(0).map((_, i) => `<span class="scan-snp ${i > 10 ? 'scanned' : ''}"></span>`).join('')}
              </div>
              <span class="scan-label">→</span>
            </div>
          </div>
          <div class="scan-section">
            <div class="scan-header">
              <span class="scan-direction">Backward Scan</span>
              <span class="scan-desc">Captures maternal inheritance patterns (right → left)</span>
            </div>
            <div class="scan-track scan-backward">
              <div class="scan-glow"></div>
              <div class="scan-sequence">
                ${Array(15).fill(0).map((_, i) => `<span class="scan-snp ${i < 4 ? 'scanned' : ''}"></span>`).join('')}
              </div>
              <span class="scan-label">←</span>
            </div>
          </div>
          <div class="scan-output">
            <span class="output-label">Selective State Updates</span>
            <div class="output-bars">
              <div class="output-row"><span>Channel 1</span><div class="output-bar" style="width:85%"></div></div>
              <div class="output-row"><span>Channel 2</span><div class="output-bar" style="width:72%"></div></div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  return html;
}

export function renderPerformance(root) {
  const sortedModels = [...MODELS].sort((a, b) => b.macroF1 - a.macroF1);

  root.innerHTML = `
    <div class="view">
      <div class="view-header">
        <h2>Model Performance</h2>
        <p>Training and evaluation metrics across all architectures.</p>
      </div>

      <div class="comparison-section">
        <h3>Model Comparison — Macro F1 Score</h3>
        <div class="comparison-chart">
          ${sortedModels.map(m => {
            const w = (m.macroF1 * 100).toFixed(2).replace(/\.?0+$/, '');
            const color = getColorForF1(m.macroF1);
            return `
              <div class="comparison-row">
                <span class="comparison-name">${m.icon} ${m.name}</span>
                <div class="comparison-bar">
                  <div class="comparison-fill" style="width:0%; background:linear-gradient(90deg, ${color}, ${color}88);" data-target="${w}"></div>
                </div>
                <span class="comparison-value" style="color:${color}">${w}%</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="model-tabs">
        ${MODELS.map((m, i) => `
          <button class="model-tab ${i === 0 ? 'active' : ''}" data-idx="${i}">
            ${m.icon} <span>${m.name}</span>
          </button>
        `).join('')}
      </div>

      <div id="model-detail" class="model-detail">
        ${renderModelDetail(MODELS[0])}
      </div>
    </div>
  `;

  requestAnimationFrame(() => {
    setTimeout(() => {
      document.querySelectorAll('.comparison-fill').forEach(el => {
        el.style.width = el.dataset.target + '%';
      });
    }, 100);
  });

  const tabs = document.querySelectorAll('.model-tab');
  const detail = document.getElementById('model-detail');
  
  function renderTab(idx) {
    const model = MODELS[idx];
    detail.innerHTML = renderModelDetail(model);
    
    if (model.family === 'transformer') {
      setTimeout(() => initAttentionViz(), 100);
    }
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderTab(parseInt(tab.dataset.idx));
    });
  });
  
  renderTab(0);
}

function initAttentionViz() {
  const container = document.getElementById('sequence-row');
  const svg = document.getElementById('attention-svg');
  
  if (!container || !svg) return;
  
  const numDots = 17;
  const centerIdx = 8;
  container.innerHTML = '';
  svg.innerHTML = '';
  
  // Create dots
  for (let i = 0; i < numDots; i++) {
    const dot = document.createElement('div');
    dot.className = 'att-seq-dot' + (i === centerIdx ? ' att-center-dot' : '');
    dot.dataset.idx = i;
    container.appendChild(dot);
  }
  
  // We need to wait a frame for the layout to settle before measuring
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      startAttentionAnimation(container, svg, numDots, centerIdx);
    });
  });
}

function startAttentionAnimation(container, svg, numDots, centerIdx) {
  let cancelled = false;
  
  function updateSVG() {
    if (cancelled || !document.getElementById('attention-viz')) return;
    
    svg.innerHTML = '';
    
    const dots = container.querySelectorAll('.att-seq-dot');
    if (!dots.length) return;
    
    const containerRect = container.getBoundingClientRect();
    const svgRect = svg.getBoundingClientRect();
    
    const svgWidth = containerRect.width;
    const svgHeight = 80;
    
    svg.style.width = svgWidth + 'px';
    svg.style.height = svgHeight + 'px';
    svg.setAttribute('viewBox', `0 0 ${svgWidth} ${svgHeight}`);
    
    // Get the actual position of each dot relative to the container
    const dotPositions = [];
    for (let i = 0; i < dots.length; i++) {
      const dotRect = dots[i].getBoundingClientRect();
      dotPositions.push({
        x: dotRect.left - containerRect.left + dotRect.width / 2,
        y: svgHeight - 8  // dots sit at the bottom of the SVG area
      });
    }
    
    const centerX = dotPositions[centerIdx].x;
    const centerY = dotPositions[centerIdx].y;
    
    const time = Date.now() / 1000;
    const phase = (time % 3.0) / 3.0;
    
    for (let i = 0; i < numDots; i++) {
      if (i === centerIdx) continue;
      
      const dotX = dotPositions[i].x;
      const dotY = dotPositions[i].y;
      const dist = Math.abs(i - centerIdx);
      const maxDist = centerIdx;
      
      const delay = (dist / maxDist) * 0.4;
      let progress = (phase - delay) / (1 - delay * 0.6);
      
      if (progress < 0 || progress > 1) continue;
      
      const intensity = Math.max(0.15, 1 - (dist / maxDist) * 0.75);
      
      // Arc height: closer dots have taller arcs
      const arcHeight = 20 + (1 - dist / maxDist) * 40;
      const ctrlY = centerY - arcHeight;
      
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const d = `M ${centerX} ${centerY} Q ${(centerX + dotX) / 2} ${ctrlY} ${dotX} ${dotY}`;
      path.setAttribute('d', d);
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke-linecap', 'round');
      
      // Gradient-like color based on intensity
      const alpha = intensity * 0.85;
      path.setAttribute('stroke', `rgba(167, 139, 250, ${alpha})`);
      path.setAttribute('stroke-width', (1.2 + intensity * 2).toFixed(1));
      
      const pathLength = Math.sqrt(Math.pow(dotX - centerX, 2) + Math.pow(arcHeight * 2, 2)) * 1.3;
      path.style.strokeDasharray = pathLength;
      path.style.strokeDashoffset = pathLength * (1 - progress);
      
      // Add glow effect for high-intensity connections
      if (intensity > 0.5) {
        const glowPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        glowPath.setAttribute('d', d);
        glowPath.setAttribute('fill', 'none');
        glowPath.setAttribute('stroke', `rgba(167, 139, 250, ${alpha * 0.3})`);
        glowPath.setAttribute('stroke-width', (3 + intensity * 4).toFixed(1));
        glowPath.setAttribute('stroke-linecap', 'round');
        glowPath.style.strokeDasharray = pathLength;
        glowPath.style.strokeDashoffset = pathLength * (1 - progress);
        glowPath.style.filter = 'blur(3px)';
        svg.appendChild(glowPath);
      }
      
      svg.appendChild(path);
    }
    
    requestAnimationFrame(updateSVG);
  }
  
  updateSVG();
}
