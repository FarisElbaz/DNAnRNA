/**
 * Testing View — Predict offspring genotypes with clean, professional UI
 */

function getApiBase() {
  const host = window.location.hostname;
  const isLocal = host === 'localhost' || host === '127.0.0.1' || host === '';
  return isLocal ? 'http://localhost:8000' : '';
}

function computeBasicMendelian(fatherGeno, motherGeno) {
  const fA = fatherGeno === 0 ? [0, 0] : fatherGeno === 1 ? [0, 1] : [1, 1];
  const mA = motherGeno === 0 ? [0, 0] : motherGeno === 1 ? [0, 1] : [1, 1];
  const outcomes = [0, 0, 0];
  for (const f of fA) for (const m of mA) outcomes[f + m]++;
  const total = outcomes.reduce((a, b) => a + b, 0);
  return outcomes.map(o => o / total);
}

function renderPredictionCard(probs, predicted, labels, isLive) {
  const accent = isLive ? '#10b981' : '#a78bfa';
  const badgeText = isLive ? 'Live API' : 'In-Browser';
  const title = isLive ? 'PyTorch Transformer' : 'Mendelian Prediction';

  const probDivs = probs.map((p, i) => `
    <div class="prob-item ${i === predicted ? 'prob-predicted' : ''}">
      <span class="dot dot-${i}"></span>
      <span class="prob-value" style="color:${i === predicted ? accent : 'var(--text-secondary)'}">${(p * 100).toFixed(1)}%</span>
      <span class="prob-label">${labels[i]}</span>
    </div>
  `).join('');

  return `
    <div class="prediction-result">
      <div class="result-header">
        <span class="result-title">${title}</span>
        <span class="backend-badge ${isLive ? 'backend-live' : 'backend-fallback'}">${badgeText}</span>
      </div>
      <div class="prob-display">${probDivs}</div>
      <div class="result-summary">
        Predicted: <strong style="color:${accent}">${labels[predicted]}</strong>
      </div>
    </div>
  `;
}

export function renderTesting(root) {
  let initialFather = 1;
  let initialMother = 0;

  const pendingTest = sessionStorage.getItem('pendingTestTrio');
  if (pendingTest) {
    try {
      const p = JSON.parse(pendingTest);
      initialFather = p.father;
      initialMother = p.mother;
      sessionStorage.removeItem('pendingTestTrio');
    } catch(e) {}
  }

  root.innerHTML = `
    <div class="view">
      <div class="view-header">
        <h2>Model Testing</h2>
        <p>Input parental genotypes to predict offspring probabilities via the Mendelian Transformer.</p>
      </div>

      <div class="info-alert" style="background: rgba(167, 139, 250, 0.1); border-left: 4px solid var(--accent-purple); padding: 16px; border-radius: 4px; margin-bottom: 24px;">
        <h4 style="color: var(--accent-magenta); margin-bottom: 8px; font-size: 1rem;">How to use the Testing Tab</h4>
        <ul style="margin-left: 20px; color: var(--text-secondary); font-size: 0.9rem; line-height: 1.6;">
          <li><strong>Single SNP:</strong> Select the genotype classes (0 = A/A, 1 = A/T, 2 = T/T) for the father and mother. Choose a model architecture, then click <strong>Run Inference</strong> to test live predictions against the backend API.</li>
          <li><strong>Batch Testing:</strong> Upload a CSV file containing <code>father_genotype</code> and <code>mother_genotype</code> columns to quickly evaluate multiple samples at once.</li>
          <li><em>Note:</em> If the backend API is unreachable, the system will gracefully fall back to in-browser Mendelian probability calculations.</li>
        </ul>
      </div>

      <div class="testing-layout">
        <div class="input-panel">
          <div class="panel-section">
            <h3>Single SNP Prediction</h3>
            <p>Enter genotypes for a single SNP position to get predicted child probabilities.</p>
            
            <div class="genotype-inputs">
              <div class="gen-input-group">
                <label>Father Genotype</label>
                <div class="gen-select" id="test-father">
                  <button class="gen-opt ${initialFather === 0 ? 'active' : ''}" data-val="0">A/A (0)</button>
                  <button class="gen-opt ${initialFather === 1 ? 'active' : ''}" data-val="1">A/T (1)</button>
                  <button class="gen-opt ${initialFather === 2 ? 'active' : ''}" data-val="2">T/T (2)</button>
                </div>
              </div>
              
              <div class="gen-input-group">
                <label>Mother Genotype</label>
                <div class="gen-select" id="test-mother">
                  <button class="gen-opt ${initialMother === 0 ? 'active' : ''}" data-val="0">A/A (0)</button>
                  <button class="gen-opt ${initialMother === 1 ? 'active' : ''}" data-val="1">A/T (1)</button>
                  <button class="gen-opt ${initialMother === 2 ? 'active' : ''}" data-val="2">T/T (2)</button>
                </div>
              </div>
            </div>
            
            <div class="model-select">
              <label>Model</label>
              <select id="test-model-select">
                <option value="transformer">Transformer (Retrained + Augmented) ★</option>
                <option value="transformer_optuna">Transformer (Optuna Best)</option>
                <option value="transformer_base">Transformer (Base)</option>
                <option value="transformer_fixedsplit">Transformer (Fixed Split)</option>
                <option value="ssm_parity">SSM — Parity</option>
                <option value="ssm_demo">SSM — Demo</option>
                <option value="cnn">MendelianCNN</option>
                <option value="unet">MendelianUNet</option>
                <option value="xgboost_1">XGBoost Model 1</option>
                <option value="xgboost_2">XGBoost Model 2</option>
                <option value="xgboost_3">XGBoost Model 3</option>
              </select>
            </div>
            
            <button class="btn btn-primary" id="test-run-single">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5,3 19,12 5,21"/></svg>
              Run Inference
            </button>
            
            <div id="test-single-result"></div>
          </div>
          
          <div class="panel-section">
            <h3>Batch Upload</h3>
            <p>Upload a CSV with <code>father_genotype</code> and <code>mother_genotype</code> columns.</p>
            
            <div class="upload-zone" id="upload-area">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"/>
              </svg>
              <span>Drop CSV file or click to browse</span>
              <span class="upload-hint">Columns: father_genotype, mother_genotype</span>
              <input type="file" id="test-file-input" accept=".csv" style="display:none;">
            </div>
            
            <div id="test-batch-result"></div>
          </div>
        </div>

        <div class="status-panel">
          <h3>Backend Status</h3>
          <div class="status-indicator" id="backend-status">
            <span class="status-dot"></span>
            <span class="status-text">Checking backend…</span>
          </div>
          <p class="status-note">On Hugging Face Spaces, requests go to the same origin. On localhost, uses port 8000. If unreachable, predictions fall back to in-browser Mendelian logic.</p>
        </div>
      </div>
    </div>
  `;

  const genOpts = document.querySelectorAll('.gen-opt');
  genOpts.forEach(opt => {
    opt.addEventListener('click', () => {
      const parent = opt.parentElement;
      parent.querySelectorAll('.gen-opt').forEach(o => o.classList.remove('active'));
      opt.classList.add('active');
    });
  });

  (async function checkBackend() {
    const statusEl = document.getElementById('backend-status');
    if (!statusEl) return;
    try {
      const r = await fetch(getApiBase() + '/health', { signal: AbortSignal.timeout(4000) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const data = await r.json();
      const loaded = Object.entries(data.models).filter(e => e[1]).length;
      const total = Object.keys(data.models).length;
      statusEl.innerHTML = `<span class="status-dot status-online"></span><span class="status-text">Backend online — ${loaded}/${total} models loaded</span>`;
    } catch(e) {
      statusEl.innerHTML = `<span class="status-dot status-offline"></span><span class="status-text">Using in-browser fallback</span>`;
    }
  })();

  document.getElementById('test-run-single').addEventListener('click', async function() {
    const father = parseInt(document.querySelector('#test-father .gen-opt.active').dataset.val);
    const mother = parseInt(document.querySelector('#test-mother .gen-opt.active').dataset.val);
    const modelKey = document.getElementById('test-model-select').value;
    const resDiv = document.getElementById('test-single-result');
    const labels = ['A/A (Hom Ref)', 'A/T (Het)', 'T/T (Hom Alt)'];

    resDiv.innerHTML = `<div class="loading-state"><span class="loading-spinner"></span>Running inference…</div>`;

    try {
      const response = await fetch(getApiBase() + '/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ father, mother, model: modelKey })
      });
      if (!response.ok) throw new Error('API returned ' + response.status);
      const data = await response.json();
      resDiv.innerHTML = renderPredictionCard(data.probabilities, data.predicted_class, labels, true);
    } catch (err) {
      const probs = computeBasicMendelian(father, mother);
      const predicted = probs.indexOf(Math.max(...probs));
      setTimeout(() => {
        resDiv.innerHTML = `<div class="fallback-notice">Using in-browser fallback</div>` + renderPredictionCard(probs, predicted, labels, false);
      }, 300);
    }
  });

  const uploadArea = document.getElementById('upload-area');
  const fileInput = document.getElementById('test-file-input');

  uploadArea.addEventListener('click', () => fileInput.click());
  uploadArea.addEventListener('dragover', (e) => { e.preventDefault(); uploadArea.classList.add('dragover'); });
  uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('dragover'));
  uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    if (e.dataTransfer.files.length) processFile(e.dataTransfer.files[0]);
  });
  fileInput.addEventListener('change', () => { if (fileInput.files.length) processFile(fileInput.files[0]); });

  function processFile(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
      const lines = e.target.result.trim().split('\n');
      const header = lines[0].toLowerCase().split(',');
      const fCol = header.findIndex(h => h.includes('father'));
      const mCol = header.findIndex(h => h.includes('mother'));
      if (fCol === -1 || mCol === -1) {
        document.getElementById('test-batch-result').innerHTML = `<p class="error-text">Error: CSV must have father_genotype and mother_genotype columns.</p>`;
        return;
      }

      const results = [];
      for (let i = 1; i < Math.min(lines.length, 101); i++) {
        const cols = lines[i].split(',');
        const f = parseInt(cols[fCol]);
        const m = parseInt(cols[mCol]);
        if (isNaN(f) || isNaN(m)) continue;
        const probs = computeBasicMendelian(f, m);
        const pred = probs.indexOf(Math.max(...probs));
        results.push({ row: i, father: f, mother: m, pred, probs });
      }

      const rows = results.slice(0, 20).map(r => `
        <tr>
          <td>${r.row}</td>
          <td>${r.father}</td>
          <td>${r.mother}</td>
          <td class="pred-cell">${r.pred}</td>
          <td>${r.probs.map(p => Math.round(p * 100) + '%').join(' / ')}</td>
        </tr>
      `).join('');

      const overflow = results.length > 20 ? `<p class="overflow-note">Showing first 20 of ${results.length} results</p>` : '';

      document.getElementById('test-batch-result').innerHTML = `
        <div class="batch-results">
          <h4>Batch Results — ${results.length} samples</h4>
          <table class="data-table">
            <thead><tr><th>#</th><th>Father</th><th>Mother</th><th>Pred</th><th>Probabilities</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
          ${overflow}
        </div>
      `;
    };
    reader.readAsText(file);
  }
}
