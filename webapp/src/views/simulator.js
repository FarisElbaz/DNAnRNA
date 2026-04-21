/**
 * Simulator View — Mendelian inheritance demo + DNA animation
 */
import { DNAAnimation } from '../dna-animation.js';

const ALLELES = ['A', 'T'];

function getGenotype(allele1, allele2) {
  // Always sort to A/A, A/T, T/T
  const a = [allele1, allele2].sort().join('/');
  if (a === 'A/A') return { label: 'A/A', cls: 0 };
  if (a === 'T/T') return { label: 'T/T', cls: 2 };
  return { label: 'A/T', cls: 1 };
}

function inSilicoTransmission(parentCls) {
  // Deterministic in-silico meiosis transmission
  if (parentCls === 0) return 0; // AA -> passes A (0)
  if (parentCls === 2) return 1; // TT -> passes T (1)
  return Math.random() < 0.5 ? 0 : 1; // AT -> 50% A, 50% T
}

function computeMendelianProbs(fatherCls, motherCls) {
  const fAlleles = fatherCls === 0 ? [0, 0] : fatherCls === 1 ? [0, 1] : [1, 1];
  const mAlleles = motherCls === 0 ? [0, 0] : motherCls === 1 ? [0, 1] : [1, 1];
  const outcomes = [0, 0, 0];
  for (const fa of fAlleles) {
    for (const ma of mAlleles) {
      outcomes[fa + ma]++;
    }
  }
  const total = outcomes.reduce((a, b) => a + b, 0);
  return outcomes.map(o => o / total);
}

function generateInSilicoChild(fatherCls, motherCls) {
  // Child class = Father allele (0 or 1) + Mother allele (0 or 1)
  const fAllele = inSilicoTransmission(fatherCls);
  const mAllele = inSilicoTransmission(motherCls);
  return fAllele + mAllele;
}

export function renderSimulator(root) {
  let fatherA1 = 'A', fatherA2 = 'T';
  let motherA1 = 'A', motherA2 = 'A';
  let scenarios = [];
  let sessionCount = 0;

  function renderGenotypes() {
    const father = getGenotype(fatherA1, fatherA2);
    const mother = getGenotype(motherA1, motherA2);
    const probs = computeMendelianProbs(father.cls, mother.cls);
    const childCls = generateInSilicoChild(father.cls, mother.cls);
    const childLabels = ['A/A', 'A/T', 'T/T'];
    const childLabel = childLabels[childCls];

    document.getElementById('sim-father-alleles').textContent = father.label;
    document.getElementById('sim-father-alleles').className = 'geno-alleles father-allele';
    document.getElementById('sim-mother-alleles').textContent = mother.label;
    document.getElementById('sim-mother-alleles').className = 'geno-alleles mother-allele';
    document.getElementById('sim-child-alleles').textContent = childLabel;
    
    // Quick flash animation
    const childEl = document.getElementById('sim-child-alleles');
    childEl.style.transform = 'scale(1.2)';
    childEl.style.color = 'var(--accent-purple)';
    setTimeout(() => {
      childEl.style.transform = 'scale(1)';
      childEl.className = 'geno-alleles child-allele';
    }, 200);

    document.getElementById('sim-father-class').textContent = `Class ${father.cls}`;
    document.getElementById('sim-mother-class').textContent = `Class ${mother.cls}`;
    document.getElementById('sim-child-class').textContent = `Class ${childCls}`;

    // Probability bar
    const bar = document.getElementById('sim-prob-bar');
    bar.innerHTML = `
      <div class="prob-seg prob-seg-0" style="width:${probs[0] * 100}%">${probs[0] > 0.08 ? (probs[0] * 100).toFixed(0) + '%' : ''}</div>
      <div class="prob-seg prob-seg-1" style="width:${probs[1] * 100}%">${probs[1] > 0.08 ? (probs[1] * 100).toFixed(0) + '%' : ''}</div>
      <div class="prob-seg prob-seg-2" style="width:${probs[2] * 100}%">${probs[2] > 0.08 ? (probs[2] * 100).toFixed(0) + '%' : ''}</div>
    `;

    return { father, mother, childLabel, childCls, probs };
  }

  root.innerHTML = `
    <div class="view">
      <div class="view-header">
        <h2>Mendelian Simulator</h2>
        <p>Set parental genotypes, visualize Mendelian probabilities, and generate offspring scenarios.</p>
      </div>

      <div class="grid-2">
        <!-- Genotype Selection -->
        <div class="card">
          <h3>Parental Genotypes</h3>
          <div class="grid-2" style="margin-bottom:16px;">
            <div class="form-group">
              <label class="form-label">Father Allele 1</label>
              <select class="form-input" id="sim-f-a1"><option value="A" selected>A (Ref)</option><option value="T">T (Alt)</option></select>
            </div>
            <div class="form-group">
              <label class="form-label">Father Allele 2</label>
              <select class="form-input" id="sim-f-a2"><option value="A">A (Ref)</option><option value="T" selected>T (Alt)</option></select>
            </div>
            <div class="form-group">
              <label class="form-label">Mother Allele 1</label>
              <select class="form-input" id="sim-m-a1"><option value="A" selected>A (Ref)</option><option value="T">T (Alt)</option></select>
            </div>
            <div class="form-group">
              <label class="form-label">Mother Allele 2</label>
              <select class="form-input" id="sim-m-a2"><option value="A" selected>A (Ref)</option><option value="T">T (Alt)</option></select>
            </div>
          </div>
          <div style="display:flex; gap:10px;">
            <button class="btn btn-primary" id="sim-generate">Generate In-Silico Child</button>
            <button class="btn btn-secondary" id="sim-save">Save Scenario</button>
          </div>
          <div style="margin-top:16px;">
            <button class="btn btn-secondary" id="sim-test-forward" style="width:100%; justify-content:center;">
              ▷ Use this Trio in Model Testing
            </button>
          </div>
        </div>

        <!-- Result Display -->
        <div class="card">
          <h3>Offspring Prediction</h3>
          <div class="geno-grid">
            <div class="geno-card">
              <h4>Father</h4>
              <div class="geno-alleles father-allele" id="sim-father-alleles">A/T</div>
              <div class="geno-label" id="sim-father-class">Class 1</div>
            </div>
            <div class="geno-cross">×</div>
            <div class="geno-card">
              <h4>Mother</h4>
              <div class="geno-alleles mother-allele" id="sim-mother-alleles">A/A</div>
              <div class="geno-label" id="sim-mother-class">Class 0</div>
            </div>
          </div>
          <div style="text-align:center; margin:12px 0;">
            <span style="font-size:1.2rem; color:var(--text-muted);">↓</span>
          </div>
          <div class="geno-card" style="margin-bottom:16px;">
            <h4>Predicted Child</h4>
            <div class="geno-alleles child-allele" id="sim-child-alleles">A/A</div>
            <div class="geno-label" id="sim-child-class">Class 0</div>
          </div>
          <div class="prob-bar-container">
            <div class="prob-bar" id="sim-prob-bar">
              <div class="prob-seg prob-seg-0" style="width:50%">50%</div>
              <div class="prob-seg prob-seg-1" style="width:50%">50%</div>
              <div class="prob-seg prob-seg-2" style="width:0%"></div>
            </div>
            <div class="prob-legend">
              <span><span class="prob-legend-dot" style="background:var(--accent-blue);"></span> Class 0 (A/A)</span>
              <span><span class="prob-legend-dot" style="background:var(--accent-gold);"></span> Class 1 (A/T)</span>
              <span><span class="prob-legend-dot" style="background:var(--accent-orange);"></span> Class 2 (T/T)</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Scenario Log -->
      <div class="card" style="margin-top:24px;">
        <h3>Scenario Log</h3>
        <table class="data-table">
          <thead><tr><th>#</th><th>Father</th><th>Mother</th><th>Child</th><th>P(0) / P(1) / P(2)</th></tr></thead>
          <tbody id="sim-log"></tbody>
        </table>
        <p id="sim-empty" style="color:var(--text-muted); font-size:0.82rem; text-align:center; padding:16px;">Generate and save scenarios to build a log.</p>
      </div>
    </div>
  `;

  // Wire events
  const selectors = ['sim-f-a1', 'sim-f-a2', 'sim-m-a1', 'sim-m-a2'];
  selectors.forEach(id => {
    document.getElementById(id).addEventListener('change', () => {
      fatherA1 = document.getElementById('sim-f-a1').value;
      fatherA2 = document.getElementById('sim-f-a2').value;
      motherA1 = document.getElementById('sim-m-a1').value;
      motherA2 = document.getElementById('sim-m-a2').value;
      renderGenotypes();
    });
  });

  document.getElementById('sim-generate').addEventListener('click', () => {
    fatherA1 = document.getElementById('sim-f-a1').value;
    fatherA2 = document.getElementById('sim-f-a2').value;
    motherA1 = document.getElementById('sim-m-a1').value;
    motherA2 = document.getElementById('sim-m-a2').value;
    renderGenotypes();
    sessionCount++;
  });

  document.getElementById('sim-save').addEventListener('click', () => {
    const result = renderGenotypes();
    scenarios.push(result);
    const log = document.getElementById('sim-log');
    const empty = document.getElementById('sim-empty');
    if (empty) empty.style.display = 'none';
    log.innerHTML += `
      <tr>
        <td>${scenarios.length}</td>
        <td>${result.father.label}</td>
        <td>${result.mother.label}</td>
        <td>${result.childLabel}</td>
        <td>${result.probs.map(p => (p * 100).toFixed(0) + '%').join(' / ')}</td>
      </tr>
    `;
  });

  document.getElementById('sim-test-forward').addEventListener('click', () => {
    const { father, mother } = renderGenotypes();
    sessionStorage.setItem('pendingTestTrio', JSON.stringify({
      father: father.cls,
      mother: mother.cls
    }));
    // Native hash router transition
    window.location.hash = 'testing';
  });

  // Initial render
  renderGenotypes();
}
