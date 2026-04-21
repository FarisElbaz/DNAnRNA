/**
 * Performance View
 */
import { MODELS } from '../data/metrics.js';


function getColorForF1(f1) {
  if (f1 >= 0.82) return 'var(--accent-green)';
  if (f1 >= 0.70) return 'var(--accent-cyan)';
  if (f1 >= 0.50) return 'var(--accent-gold)';
  return 'var(--accent-red)';
}

function getConfusionColor(val, maxVal) {
  const intensity = maxVal > 0 ? val / maxVal : 0;
  if (intensity > 0.7) return `rgba(0,240,208, ${0.15 + intensity * 0.5})`;
  if (intensity > 0.3) return `rgba(255,209,102, ${0.1 + intensity * 0.3})`;
  if (intensity > 0) return `rgba(247,37,133, ${0.05 + intensity * 0.2})`;
  return 'rgba(255,255,255,0.02)';
}

function renderModelDetail(model) {
  let html = `
    <div class="grid-2" style="margin-bottom:24px;">
      <div>
        <div class="model-arch-card">
          <div class="model-arch-icon">${model.icon}</div>
          <h3>${model.name}</h3>
          <div class="model-arch-desc">${model.desc}</div>
          <div class="model-specs">
            ${Object.entries(model.specs).map(([k, v]) => `
              <div class="spec"><span class="spec-key">${k}</span><span class="spec-val">${v}</span></div>
            `).join('')}
          </div>
          <div class="model-score-bar">
            <span class="score-label">Macro F1</span>
            <span class="score-value">${(model.macroF1 * 100).toFixed(2)}%</span>
          </div>
          ${model.note ? `<p style="font-size:0.75rem; color:var(--accent-gold); margin-top:10px;">⚠ ${model.note}</p>` : ''}
        </div>
      </div>
      <div>
        <div class="card">
          <h3>Why This Model Performs Well</h3>
          <p style="color:var(--text-secondary); font-size:0.88rem; line-height:1.7;">${model.whyGood}</p>
        </div>
  `;

  // Classification report
  if (model.classification) {
    html += `
        <div class="card" style="margin-top:16px;">
          <h3>Per-Class Metrics</h3>
          <table class="data-table">
            <thead><tr><th>Class</th><th>Precision</th><th>Recall</th><th>F1-Score</th><th>Support</th></tr></thead>
            <tbody>
              ${Object.entries(model.classification).map(([cls, m]) => `
                <tr>
                  <td><span class="dot dot-${cls}"></span> Class ${cls}</td>
                  <td style="color:${getColorForF1(m.precision)}">${(m.precision * 100).toFixed(1)}%</td>
                  <td style="color:${getColorForF1(m.recall)}">${(m.recall * 100).toFixed(1)}%</td>
                  <td style="color:${getColorForF1(m.f1)}">${(m.f1 * 100).toFixed(1)}%</td>
                  <td>${m.support.toLocaleString()}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
    `;
  }

  html += `</div></div>`;

  // Confusion matrix
  if (model.confusionMatrix) {
    const cm = model.confusionMatrix;
    const maxVal = Math.max(...cm.flat());
    html += `
      <div class="card" style="margin-bottom:24px;">
        <h3>Confusion Matrix</h3>
        <p style="font-size:0.78rem; color:var(--text-muted); margin-bottom:12px;">Rows = True Class, Columns = Predicted Class. Hover for details.</p>
        <div class="confusion-grid">
          <div class="confusion-header"></div>
          <div class="confusion-header">Pred 0</div>
          <div class="confusion-header">Pred 1</div>
          <div class="confusion-header">Pred 2</div>
          ${cm.map((row, r) => `
            <div class="confusion-header">True ${r}</div>
            ${row.map((val, c) => `
              <div class="confusion-cell" style="background:${getConfusionColor(val, maxVal)}; color:var(--text-primary);"
                   title="True ${r} → Predicted ${c}: ${val.toLocaleString()} samples">
                ${val.toLocaleString()}
              </div>
            `).join('')}
          `).join('')}
        </div>
      </div>
    `;
  }

  // Captum Attribution (Only for MendelianTransformer base)
  if (model.family === 'transformer') {
    html += `
      <div class="card" style="margin-bottom:24px; padding:20px;">
        <h3>Transformer Self-Attention</h3>
        <p style="font-size:0.78rem; color:var(--text-muted); margin-bottom:16px;">Visualizing how the prediction at the center attends to neighboring SNPs across the 1024-SNP window.</p>
        <div class="transformer-visual-container">
          <div class="transformer-sequence">
             <!-- Generating fake dots for a sequence -->
             ${Array(20).fill(0).map((_, i) => `<div class="seq-dot ${i===10 ? 'center-dot' : ''}"></div>`).join('')}
          </div>
          <svg class="attention-arcs" viewBox="0 0 1000 100" preserveAspectRatio="none">
             <path d="M500,80 Q250,-20 100,80" stroke="var(--accent-purple)" fill="none" stroke-width="2" opacity="0.4" class="arc-anim" style="animation-delay: 0s" />
             <path d="M500,80 Q350,10 200,80" stroke="var(--accent-purple)" fill="none" stroke-width="2" opacity="0.6" class="arc-anim" style="animation-delay: 0.5s" />
             <path d="M500,80 Q650,10 800,80" stroke="var(--accent-purple)" fill="none" stroke-width="2" opacity="0.6" class="arc-anim" style="animation-delay: 1s" />
             <path d="M500,80 Q750,-20 900,80" stroke="var(--accent-purple)" fill="none" stroke-width="2" opacity="0.4" class="arc-anim" style="animation-delay: 1.5s" />
          </svg>
        </div>
      </div>
    `;
    if (model.id === 'transformer_fixedsplit') {
        html += `
          <div class="card" style="margin-bottom:24px; border-color:#1e293b; background:#020617; padding:0; overflow:hidden;">
            <iframe src="/attribution.html" width="100%" height="450" style="border:none;"></iframe>
          </div>
        `;
    }
  }

  // Mamba SSM Bidirectional Scan Visual
  if (model.id === 'mendelianssm_1') {
    html += `
      <div class="card" style="margin-bottom:24px; padding:20px;">
        <h3>Bidirectional Sequence Scanning</h3>
        <p style="font-size:0.78rem; color:var(--text-muted); margin-bottom:16px;">Mamba scans the sequence continuously in both directions, filtering relevant causal SNPs without full O(N²) attention.</p>
        
        <div class="mamba-visual-container">
          <div class="mamba-track">
             <div class="mamba-scan-forward"></div>
             <span style="position:relative; z-index:2; color:var(--text-inverse); font-size:0.75rem; font-weight:bold; letter-spacing:2px; margin-left:10px;">FORWARD SCAN &rarr;</span>
          </div>
          <div style="height:10px;"></div>
          <div class="mamba-track mamba-track-reverse">
             <div class="mamba-scan-backward"></div>
             <span style="position:relative; z-index:2; color:var(--text-inverse); font-size:0.75rem; font-weight:bold; letter-spacing:2px; margin-right:10px;">&larr; BACKWARD SCAN</span>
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
        <p>Training and evaluation metrics for all model architectures.</p>
      </div>

      <!-- Comparison Bar Chart -->
      <div class="card" style="margin-bottom:24px;">
        <h3>Model Comparison — Macro F1 Score</h3>
        <div id="comp-chart" style="margin-top:16px;">
          ${sortedModels.map(m => {
            const w = (m.macroF1 * 100).toFixed(1);
            const isLow = m.macroF1 < 0.6;
            return `
              <div class="comp-item">
                <div class="comp-name">${m.icon} ${m.name}</div>
                <div class="comp-track">
                  <div class="comp-fill ${isLow ? 'comp-fill-low' : ''}" style="width:0%;" data-target="${w}">
                    <span>${w}%</span>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Model Tabs -->
      <div class="tab-bar" id="model-tabs">
        ${MODELS.map((m, i) => `
          <button class="tab-btn ${i === 0 ? 'active' : ''}" data-idx="${i}">${m.icon} ${m.name}</button>
        `).join('')}
      </div>

      <div id="model-detail">
        ${renderModelDetail(MODELS[0])}
      </div>
    </div>
  `;

  // Animate bars
  requestAnimationFrame(() => {
    setTimeout(() => {
      document.querySelectorAll('.comp-fill').forEach(el => {
        el.style.width = el.dataset.target + '%';
      });
    }, 200);
  });

  // Tab switching
  const tabs = document.querySelectorAll('#model-tabs .tab-btn');
  const detail = document.getElementById('model-detail');
  
  function renderTab(idx) {
    const model = MODELS[idx];
    detail.innerHTML = renderModelDetail(model);
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderTab(parseInt(tab.dataset.idx));
    });
  });
  
  // Render initial tab captum chart if needed
  renderTab(0);
}
