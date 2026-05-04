/**
 * Testing View — Predict offspring genotypes via FastAPI + PyTorch backend
 */

/**
 * Auto-detect the correct API base URL.
 * - On Hugging Face Spaces (or any non-localhost host), the FastAPI backend
 *   is served from the same origin, so we use a relative URL.
 * - In local dev we fall back to localhost:8000.
 */
function getApiBase() {
  var host = window.location.hostname;
  var isLocal = host === 'localhost' || host === '127.0.0.1' || host === '';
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
  const accent = isLive ? 'var(--accent-green)' : 'var(--accent-purple)';
  const borderColor = isLive ? 'var(--accent-green)' : 'var(--accent-purple)';
  const badgeText = isLive ? 'Live Backend' : 'Fallback: In-Browser Mock';
  const badgeStyle = isLive
    ? 'font-size:0.6rem; background:rgba(16,185,129,0.1); color:var(--accent-green);'
    : 'font-size:0.6rem;';
  const badgeClass = isLive ? 'badge badge-cyan' : 'badge badge-magenta';
  const title = isLive ? 'PyTorch Transformer (API)' : 'Transformer Prediction';

  const probDivs = probs.map(function(p, i) {
    const color = i === predicted ? accent : 'var(--text-muted)';
    return '<div style="flex:1; text-align:center; padding:12px; background:rgba(0,0,0,0.02); border-radius:10px;">'
      + '<div class="dot dot-' + i + '" style="margin-bottom:6px;"></div>'
      + '<div style="font-family:\'IBM Plex Mono\',monospace; font-size:1.2rem; font-weight:700; color:' + color + ';">' + (p * 100).toFixed(1) + '%</div>'
      + '<div style="font-size:0.7rem; color:var(--text-muted); margin-top:4px;">' + labels[i] + '</div>'
      + '</div>';
  }).join('');

  return '<div class="card" style="background:var(--bg-card); border-color:' + borderColor + ';">'
    + '<div style="display:flex; justify-content:space-between; align-items:center;">'
    + '<h3 style="font-size:0.9rem; margin:0;">' + title + '</h3>'
    + '<span class="' + badgeClass + '" style="' + badgeStyle + '">' + badgeText + '</span>'
    + '</div>'
    + '<div style="display:flex; gap:10px; margin:12px 0;">' + probDivs + '</div>'
    + '<p style="font-size:0.78rem; color:var(--text-muted); text-align:center;">Most likely: <strong style="color:' + accent + ';">Class ' + predicted + ' — ' + labels[predicted] + '</strong></p>'
    + '</div>';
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
    } catch(e) { /* ignore */ }
  }

  const fatherOpts = [0, 1, 2].map(function(v) {
    const sel = v === initialFather ? ' selected' : '';
    const lbl = v === 0 ? '0 — Hom Ref (A/A)' : v === 1 ? '1 — Het (A/T)' : '2 — Hom Alt (T/T)';
    return '<option value="' + v + '"' + sel + '>' + lbl + '</option>';
  }).join('');

  const motherOpts = [0, 1, 2].map(function(v) {
    const sel = v === initialMother ? ' selected' : '';
    const lbl = v === 0 ? '0 — Hom Ref (A/A)' : v === 1 ? '1 — Het (A/T)' : '2 — Hom Alt (T/T)';
    return '<option value="' + v + '"' + sel + '>' + lbl + '</option>';
  }).join('');

  root.innerHTML = [
    '<div class="view">',
    '  <div class="view-header">',
    '    <h2>Sample Testing</h2>',
    '    <p>Upload or input parental genotype data to predict offspring genotypes via the Mendelian Transformer API.</p>',
    '  </div>',
    '  <div class="grid-2">',
    '    <div class="card">',
    '      <h3>Quick Test — Single SNP</h3>',
    '      <p style="color:var(--text-secondary); font-size:0.85rem; margin-bottom:16px;">Enter the father and mother genotype (0, 1, or 2) for a single position to see predicted child probabilities.</p>',
    '      <div class="grid-2" style="margin-bottom:16px;">',
    '        <div class="form-group">',
    '          <label class="form-label">Father Genotype</label>',
    '          <select class="form-input" id="test-father">' + fatherOpts + '</select>',
    '        </div>',
    '        <div class="form-group">',
    '          <label class="form-label">Mother Genotype</label>',
    '          <select class="form-input" id="test-mother">' + motherOpts + '</select>',
    '        </div>',
    '      </div>',
    '      <div class="form-group" style="margin-bottom:16px;">',
    '        <label class="form-label">Model</label>',
    '        <select class="form-input" id="test-model-select">',
    '          <option value="transformer" selected>Transformer (Retrained + Augmented) ★</option>',
    '          <option value="transformer_optuna">Transformer (Optuna Best)</option>',
    '          <option value="transformer_base">Transformer (Base)</option>',
    '          <option value="transformer_fixedsplit">Transformer (Fixed Split)</option>',
    '          <option value="ssm_parity">SSM — Parity (8192 SNPs)</option>',
    '          <option value="ssm_demo">SSM — Demo (8192 SNPs)</option>',
    '          <option value="cnn">MendelianCNN</option>',
    '          <option value="unet">MendelianUNet</option>',
    '          <option value="xgboost_1">XGBoost Model 1</option>',
    '          <option value="xgboost_2">XGBoost Model 2</option>',
    '          <option value="xgboost_3">XGBoost Model 3</option>',
    '        </select>',
    '      </div>',
    '      <button class="btn btn-primary" id="test-run-single">▶ Run Inference</button>',
    '      <div id="test-single-result" style="margin-top:16px;"></div>',
    '    </div>',
    '    <div class="card">',
    '      <h3>Batch Upload</h3>',
    '      <p style="color:var(--text-secondary); font-size:0.85rem; margin-bottom:16px;">Upload a CSV file with columns: <code style="color:var(--accent-purple);">father_genotype</code>, <code style="color:var(--accent-purple);">mother_genotype</code></p>',
    '      <div class="upload-area" id="upload-area">',
    '        <div class="upload-icon">📁</div>',
    '        <div class="upload-text">Drop CSV file here or click to browse</div>',
    '        <div class="upload-sub">Supported: .csv with columns father_genotype, mother_genotype</div>',
    '        <input type="file" id="test-file-input" accept=".csv" style="display:none;">',
    '      </div>',
    '      <div id="test-batch-result" style="margin-top:16px;"></div>',
    '    </div>',
    '  </div>',
    '  <div class="placeholder-box" style="margin-top:24px; text-align:left; padding:24px; border-color:var(--accent-purple);">',
    '    <h3 style="margin-bottom:12px; font-size:1.05rem;">ML Model Backend Status</h3>',
    '    <div class="placeholder-desc" style="margin:0; margin-bottom:16px;">',
    '      The backend auto-detects the host. On HF Spaces requests go to the same origin. On localhost it uses port 8000. If unreachable, predictions fall back to in-browser Mendelian logic.',
    '    </div>',
    '    <div id="backend-status" style="font-size:0.8rem; color:var(--text-muted);">Checking backend…</div>',
    '  </div>',
    '</div>',
  ].join('\n');

  // ──────── Health-check on load ────────
  (async function checkBackend() {
    var statusEl = document.getElementById('backend-status');
    if (!statusEl) return;
    try {
      var r = await fetch(getApiBase() + '/health', { signal: AbortSignal.timeout(4000) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      var data = await r.json();
      var loaded = Object.entries(data.models).filter(function(e) { return e[1]; }).length;
      var total  = Object.keys(data.models).length;
      statusEl.innerHTML = '<span style="color:var(--accent-green);">✅ Backend online</span> — ' +
        loaded + '/' + total + ' models loaded &nbsp;|&nbsp; device: <code>' + data.device + '</code>';
    } catch(e) {
      statusEl.innerHTML = '<span style="color:var(--accent-red);">⚠️ Backend unreachable</span> — ' +
        'predictions will use in-browser fallback logic. (' + e.message + ')';
    }
  })();

  // ──────── Single SNP Prediction ────────
  document.getElementById('test-run-single').addEventListener('click', async function() {
    var f = parseInt(document.getElementById('test-father').value);
    var m = parseInt(document.getElementById('test-mother').value);
    var modelKey = document.getElementById('test-model-select').value;
    var apiEndpoint = getApiBase() + '/predict';
    var resDiv = document.getElementById('test-single-result');
    var labels = ['A/A (Hom Ref)', 'A/T (Het)', 'T/T (Hom Alt)'];

    resDiv.innerHTML = '<div style="padding:20px; text-align:center; color:var(--accent-purple);"><div style="font-size:1.5rem; margin-bottom:8px;">⚙️</div>Running inference via ' + modelKey + '…</div>';

    try {
      var response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ father: f, mother: m, model: modelKey })
      });
      if (!response.ok) {
        var errData = await response.json().catch(function() { return {}; });
        throw new Error((errData.detail || 'API returned ' + response.status));
      }
      var data = await response.json();
      resDiv.innerHTML = renderPredictionCard(data.probabilities, data.predicted_class, labels, true);
    } catch (err) {
      console.warn('FastAPI unreachable, falling back to mock:', err.message);
      // Fallback: Mendelian probability mock
      var probs = computeBasicMendelian(f, m);
      if (f === 0 && m === 0) probs = [0.998, 0.001, 0.001];
      if (f === 1 && m === 1) probs = [0.24, 0.52, 0.24];
      var predicted = probs.indexOf(Math.max.apply(null, probs));
      setTimeout(function() {
        resDiv.innerHTML = '<div style="padding:8px 0; font-size:0.75rem; color:var(--accent-orange); margin-bottom:8px;">⚠️ ' + err.message + '</div>' +
          renderPredictionCard(probs, predicted, labels, false);
      }, 500);
    }
  });

  // ──────── File Upload ────────
  var uploadArea = document.getElementById('upload-area');
  var fileInput = document.getElementById('test-file-input');

  uploadArea.addEventListener('click', function() { fileInput.click(); });
  uploadArea.addEventListener('dragover', function(e) { e.preventDefault(); uploadArea.style.borderColor = 'var(--accent-purple)'; });
  uploadArea.addEventListener('dragleave', function() { uploadArea.style.borderColor = 'var(--border-subtle)'; });
  uploadArea.addEventListener('drop', function(e) {
    e.preventDefault();
    uploadArea.style.borderColor = 'var(--border-subtle)';
    if (e.dataTransfer.files.length) processFile(e.dataTransfer.files[0]);
  });
  fileInput.addEventListener('change', function() { if (fileInput.files.length) processFile(fileInput.files[0]); });

  function processFile(file) {
    var reader = new FileReader();
    reader.onload = function(e) {
      var lines = e.target.result.trim().split('\n');
      var header = lines[0].toLowerCase().split(',');
      var fCol = header.findIndex(function(h) { return h.includes('father'); });
      var mCol = header.findIndex(function(h) { return h.includes('mother'); });
      if (fCol === -1 || mCol === -1) {
        document.getElementById('test-batch-result').innerHTML = '<p style="color:var(--accent-red);">Error: Could not find father_genotype and mother_genotype columns.</p>';
        return;
      }

      var results = [];
      for (var i = 1; i < Math.min(lines.length, 101); i++) {
        var cols = lines[i].split(',');
        var f = parseInt(cols[fCol]);
        var m = parseInt(cols[mCol]);
        if (isNaN(f) || isNaN(m)) continue;
        var probs = computeBasicMendelian(f, m);
        var pred = probs.indexOf(Math.max.apply(null, probs));
        results.push({ row: i, father: f, mother: m, pred: pred, probs: probs });
      }

      var rows = results.slice(0, 20).map(function(r) {
        return '<tr><td>' + r.row + '</td><td>' + r.father + '</td><td>' + r.mother + '</td><td style="color:var(--accent-purple);">' + r.pred + '</td><td>' + r.probs.map(function(p) { return (p * 100).toFixed(0) + '%'; }).join(' / ') + '</td></tr>';
      }).join('');

      var overflow = results.length > 20
        ? '<p style="font-size:0.78rem; color:var(--text-muted); text-align:center; margin-top:10px;">Showing first 20 of ' + results.length + ' results</p>'
        : '';

      document.getElementById('test-batch-result').innerHTML = [
        '<div class="card" style="background:var(--bg-card);">',
        '  <h3 style="font-size:0.9rem;">Batch Results (' + results.length + ' samples)</h3>',
        '  <table class="data-table">',
        '    <thead><tr><th>#</th><th>Father</th><th>Mother</th><th>Predicted</th><th>P(0)/P(1)/P(2)</th></tr></thead>',
        '    <tbody>' + rows + '</tbody>',
        '  </table>',
        '  ' + overflow,
        '</div>',
      ].join('\n');
    };
    reader.readAsText(file);
  }
}
