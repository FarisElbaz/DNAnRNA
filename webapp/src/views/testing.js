/**
 * Testing View — Sample testing interface (placeholder for future backend)
 */

function computeBasicMendelian(fatherGeno, motherGeno) {
  const fA = fatherGeno === 0 ? [0, 0] : fatherGeno === 1 ? [0, 1] : [1, 1];
  const mA = motherGeno === 0 ? [0, 0] : motherGeno === 1 ? [0, 1] : [1, 1];
  const outcomes = [0, 0, 0];
  for (const f of fA) for (const m of mA) outcomes[f + m]++;
  const total = outcomes.reduce((a, b) => a + b, 0);
  return outcomes.map(o => o / total);
}

export function renderTesting(root) {
  root.innerHTML = `
    <div class="view">
      <div class="view-header">
        <h2>Sample Testing</h2>
        <p>Upload or input parental genotype data to predict offspring genotypes using Mendelian probability.</p>
      </div>

      <div class="grid-2">
        <!-- Manual Input -->
        <div class="card">
          <h3>Quick Test — Single SNP</h3>
          <p style="color:var(--text-secondary); font-size:0.85rem; margin-bottom:16px;">Enter the father and mother genotype (0, 1, or 2) for a single position to see predicted child probabilities.</p>
          <div class="grid-2" style="margin-bottom:16px;">
            <div class="form-group">
              <label class="form-label">Father Genotype</label>
              <select class="form-input" id="test-father">
                <option value="0">0 — Hom Ref (A/A)</option>
                <option value="1" selected>1 — Het (A/T)</option>
                <option value="2">2 — Hom Alt (T/T)</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Mother Genotype</label>
              <select class="form-input" id="test-mother">
                <option value="0" selected>0 — Hom Ref (A/A)</option>
                <option value="1">1 — Het (A/T)</option>
                <option value="2">2 — Hom Alt (T/T)</option>
              </select>
            </div>
          </div>
          <button class="btn btn-primary" id="test-run-single">Predict</button>
          <div id="test-single-result" style="margin-top:16px;"></div>
        </div>

        <!-- Batch Upload -->
        <div class="card">
          <h3>Batch Upload</h3>
          <p style="color:var(--text-secondary); font-size:0.85rem; margin-bottom:16px;">Upload a CSV file with columns: <code style="color:var(--accent-cyan);">father_genotype</code>, <code style="color:var(--accent-magenta);">mother_genotype</code></p>
          <div class="upload-area" id="upload-area">
            <div class="upload-icon">📁</div>
            <div class="upload-text">Drop CSV file here or click to browse</div>
            <div class="upload-sub">Supported: .csv with columns father_genotype, mother_genotype</div>
            <input type="file" id="test-file-input" accept=".csv" style="display:none;">
          </div>
          <div id="test-batch-result" style="margin-top:16px;"></div>
        </div>
      </div>

      <!-- Model Backend Placeholder -->
      <div class="placeholder-box" style="margin-top:24px;">
        <div class="placeholder-icon">🔌</div>
        <div class="placeholder-title">ML Model Backend</div>
        <div class="placeholder-desc">
          Deep learning inference requires a Python backend (Flask/FastAPI) with CUDA support.
          The current predictions use Mendelian probability calculations. To connect a trained model,
          configure an API endpoint below.
        </div>
        <div style="margin-top:20px; max-width:400px; margin-left:auto; margin-right:auto;">
          <div class="form-group">
            <label class="form-label">API Endpoint (coming soon)</label>
            <input class="form-input" type="text" placeholder="http://localhost:8000/predict" disabled>
          </div>
          <button class="btn btn-secondary" disabled>Connect Model</button>
        </div>
      </div>
    </div>
  `;

  // Single SNP prediction
  document.getElementById('test-run-single').addEventListener('click', () => {
    const f = parseInt(document.getElementById('test-father').value);
    const m = parseInt(document.getElementById('test-mother').value);
    const probs = computeBasicMendelian(f, m);
    const predicted = probs.indexOf(Math.max(...probs));
    const labels = ['A/A (Hom Ref)', 'A/T (Het)', 'T/T (Hom Alt)'];

    document.getElementById('test-single-result').innerHTML = `
      <div class="card" style="background:var(--bg-card);">
        <h3 style="font-size:0.9rem;">Mendelian Prediction</h3>
        <div style="display:flex; gap:10px; margin:12px 0;">
          ${probs.map((p, i) => `
            <div style="flex:1; text-align:center; padding:12px; background:rgba(255,255,255,0.03); border-radius:10px;">
              <div class="dot dot-${i}" style="margin-bottom:6px;"></div>
              <div style="font-family:'IBM Plex Mono',monospace; font-size:1.2rem; font-weight:700; color:${i === predicted ? 'var(--accent-cyan)' : 'var(--text-muted)'};">${(p * 100).toFixed(0)}%</div>
              <div style="font-size:0.7rem; color:var(--text-muted); margin-top:4px;">${labels[i]}</div>
            </div>
          `).join('')}
        </div>
        <p style="font-size:0.78rem; color:var(--text-muted); text-align:center;">Most likely: <strong style="color:var(--accent-cyan);">Class ${predicted} — ${labels[predicted]}</strong></p>
      </div>
    `;
  });

  // File upload
  const uploadArea = document.getElementById('upload-area');
  const fileInput = document.getElementById('test-file-input');

  uploadArea.addEventListener('click', () => fileInput.click());
  uploadArea.addEventListener('dragover', (e) => { e.preventDefault(); uploadArea.style.borderColor = 'var(--accent-cyan)'; });
  uploadArea.addEventListener('dragleave', () => { uploadArea.style.borderColor = 'var(--border-subtle)'; });
  uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = 'var(--border-subtle)';
    if (e.dataTransfer.files.length) processFile(e.dataTransfer.files[0]);
  });
  fileInput.addEventListener('change', () => { if (fileInput.files.length) processFile(fileInput.files[0]); });

  function processFile(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const lines = e.target.result.trim().split('\n');
      const header = lines[0].toLowerCase().split(',');
      const fCol = header.findIndex(h => h.includes('father'));
      const mCol = header.findIndex(h => h.includes('mother'));
      if (fCol === -1 || mCol === -1) {
        document.getElementById('test-batch-result').innerHTML = `<p style="color:var(--accent-red);">Error: Could not find father_genotype and mother_genotype columns.</p>`;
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

      document.getElementById('test-batch-result').innerHTML = `
        <div class="card" style="background:var(--bg-card);">
          <h3 style="font-size:0.9rem;">Batch Results (${results.length} samples)</h3>
          <table class="data-table">
            <thead><tr><th>#</th><th>Father</th><th>Mother</th><th>Predicted</th><th>P(0)/P(1)/P(2)</th></tr></thead>
            <tbody>
              ${results.slice(0, 20).map(r => `
                <tr>
                  <td>${r.row}</td>
                  <td>${r.father}</td>
                  <td>${r.mother}</td>
                  <td style="color:var(--accent-cyan);">${r.pred}</td>
                  <td>${r.probs.map(p => (p * 100).toFixed(0) + '%').join(' / ')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          ${results.length > 20 ? `<p style="font-size:0.78rem; color:var(--text-muted); text-align:center; margin-top:10px;">Showing first 20 of ${results.length} results</p>` : ''}
        </div>
      `;
    };
    reader.readAsText(file);
  }
}
