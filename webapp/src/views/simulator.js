/**
 * Simulator View — Mendelian inheritance demo with clean UI
 */
import { DNAAnimation } from '../dna-animation.js';

const ALLELES = ['A', 'T'];

function getGenotype(allele1, allele2) {
  const a = [allele1, allele2].sort().join('/');
  if (a === 'A/A') return { label: 'A/A', cls: 0 };
  if (a === 'T/T') return { label: 'T/T', cls: 2 };
  return { label: 'A/T', cls: 1 };
}

function inSilicoTransmission(parentCls) {
  if (parentCls === 0) return 0;
  if (parentCls === 2) return 1;
  return Math.random() < 0.5 ? 0 : 1;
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
  const fAllele = inSilicoTransmission(fatherCls);
  const mAllele = inSilicoTransmission(motherCls);
  return fAllele + mAllele;
}

export function renderSimulator(root) {
  let fatherA1 = 'A', fatherA2 = 'T';
  let motherA1 = 'A', motherA2 = 'A';
  let scenarios = [];

  function renderGenotypes() {
    const father = getGenotype(fatherA1, fatherA2);
    const mother = getGenotype(motherA1, motherA2);
    const probs = computeMendelianProbs(father.cls, mother.cls);
    const childCls = generateInSilicoChild(father.cls, mother.cls);
    const childLabels = ['A/A', 'A/T', 'T/T'];
    const childLabel = childLabels[childCls];

    document.getElementById('sim-father-alleles').textContent = father.label;
    document.getElementById('sim-father-class').textContent = `Class ${father.cls}`;
    document.getElementById('sim-mother-alleles').textContent = mother.label;
    document.getElementById('sim-mother-class').textContent = `Class ${mother.cls}`;
    
    const childEl = document.getElementById('sim-child-alleles');
    childEl.textContent = childLabel;
    childEl.style.transform = 'scale(1.15)';
    childEl.style.color = '#a78bfa';
    setTimeout(() => {
      childEl.style.transform = 'scale(1)';
    }, 150);

    document.getElementById('sim-child-class').textContent = `Class ${childCls}`;

    const bar = document.getElementById('sim-prob-bar');
    bar.innerHTML = `
      <div class="prob-seg prob-seg-0" style="width:${probs[0] * 100}%">${probs[0] > 0.1 ? Math.round(probs[0] * 100) + '%' : ''}</div>
      <div class="prob-seg prob-seg-1" style="width:${probs[1] * 100}%">${probs[1] > 0.1 ? Math.round(probs[1] * 100) + '%' : ''}</div>
      <div class="prob-seg prob-seg-2" style="width:${probs[2] * 100}%">${probs[2] > 0.1 ? Math.round(probs[2] * 100) + '%' : ''}</div>
    `;

    return { father, mother, childLabel, childCls, probs };
  }

  root.innerHTML = `
    <div class="view">
      <div class="view-header">
        <h2>Mendelian Simulator</h2>
        <p>Explore Mendelian inheritance patterns by selecting parental genotypes and generating offspring predictions.</p>
      </div>

      <div class="info-alert" style="background: rgba(6, 182, 212, 0.1); border-left: 4px solid var(--accent-cyan-500); padding: 16px; border-radius: 4px; margin-bottom: 24px;">
        <h4 style="color: var(--accent-cyan-400); margin-bottom: 8px; font-size: 1rem;">How to use the Simulator</h4>
        <ol style="margin-left: 20px; color: var(--text-secondary); font-size: 0.9rem; line-height: 1.6;">
          <li>Select the two alleles (A or T) for both the Father and the Mother.</li>
          <li>Click <strong>Generate Offspring</strong> to view the predicted child genotype based on biological Mendelian probabilities.</li>
          <li>Click <strong>Save Scenario</strong> to record the result in the log below. You can then instantly send it to the Testing tab to evaluate how the deep learning models perform on the same data.</li>
        </ol>
      </div>

      <div class="simulator-layout">
        <div class="genotype-panel">
          <div class="panel-header">
            <h3>Parental Genotypes</h3>
            <p>Select alleles for each parent</p>
          </div>
          
          <div class="parent-selector">
            <div class="parent-input">
              <label class="parent-label">Father</label>
              <div class="allele-buttons" data-parent="father">
                <button class="allele-btn active" data-allele="A">A</button>
                <button class="allele-btn" data-allele="T">T</button>
              </div>
              <div class="allele-buttons" data-parent="father2">
                <button class="allele-btn active" data-allele="A">A</button>
                <button class="allele-btn" data-allele="T">T</button>
              </div>
            </div>
            
            <div class="parent-input">
              <label class="parent-label">Mother</label>
              <div class="allele-buttons" data-parent="mother1">
                <button class="allele-btn active" data-allele="A">A</button>
                <button class="allele-btn" data-allele="T">T</button>
              </div>
              <div class="allele-buttons" data-parent="mother2">
                <button class="allele-btn active" data-allele="A">A</button>
                <button class="allele-btn" data-allele="T">T</button>
              </div>
            </div>
          </div>
          
          <div class="action-buttons">
            <button class="btn btn-primary" id="sim-generate">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12l7 7 7-7"/></svg>
              Generate Offspring
            </button>
            <button class="btn btn-secondary" id="sim-save">Save Scenario</button>
          </div>
        </div>

        <div class="results-panel">
          <div class="panel-header">
            <h3>Offspring Prediction</h3>
            <p>Generated child genotype</p>
          </div>
          
          <div class="cross-display">
            <div class="parent-result">
              <span class="result-label">Father</span>
              <span class="result-genotype father-allele" id="sim-father-alleles">A/T</span>
              <span class="result-class" id="sim-father-class">Class 1</span>
            </div>
            <div class="cross-symbol">×</div>
            <div class="parent-result">
              <span class="result-label">Mother</span>
              <span class="result-genotype mother-allele" id="sim-mother-alleles">A/A</span>
              <span class="result-class" id="sim-mother-class">Class 0</span>
            </div>
          </div>
          
          <div class="offspring-result">
            <span class="result-label">Child</span>
            <span class="result-genotype child-allele" id="sim-child-alleles">A/A</span>
            <span class="result-class" id="sim-child-class">Class 0</span>
          </div>
          
          <div class="probability-section">
            <h4>Mendelian Probabilities</h4>
            <div class="prob-bar" id="sim-prob-bar">
              <div class="prob-seg prob-seg-0" style="width:50%">50%</div>
              <div class="prob-seg prob-seg-1" style="width:50%">50%</div>
              <div class="prob-seg prob-seg-2" style="width:0%"></div>
            </div>
            <div class="prob-legend">
              <span><span class="prob-dot" style="background:#06b6d4;"></span> A/A</span>
              <span><span class="prob-dot" style="background:#f59e0b;"></span> A/T</span>
              <span><span class="prob-dot" style="background:#a78bfa;"></span> T/T</span>
            </div>
          </div>
        </div>
      </div>

      <div class="scenario-log">
        <div class="log-header">
          <h3>Saved Scenarios</h3>
          <span class="log-count" id="sim-log-count">0 saved</span>
        </div>
        <div class="log-table-container">
          <table class="data-table">
            <thead><tr><th>#</th><th>Father</th><th>Mother</th><th>Child</th><th>Probabilities</th><th></th></tr></thead>
            <tbody id="sim-log"></tbody>
          </table>
          <p id="sim-empty" class="log-empty">Generate and save scenarios to build a log.</p>
        </div>
      </div>
    </div>
  `;

  const alleleButtons = document.querySelectorAll('.allele-btn');
  alleleButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const parent = btn.parentElement.dataset.parent;
      btn.parentElement.querySelectorAll('.allele-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      if (parent === 'father') fatherA1 = btn.dataset.allele;
      if (parent === 'father2') fatherA2 = btn.dataset.allele;
      if (parent === 'mother1') motherA1 = btn.dataset.allele;
      if (parent === 'mother2') motherA2 = btn.dataset.allele;
      
      renderGenotypes();
    });
  });

  document.getElementById('sim-generate').addEventListener('click', renderGenotypes);

  document.getElementById('sim-save').addEventListener('click', () => {
    const result = renderGenotypes();
    scenarios.push(result);
    const log = document.getElementById('sim-log');
    const empty = document.getElementById('sim-empty');
    if (empty) empty.style.display = 'none';
    
    document.getElementById('sim-log-count').textContent = scenarios.length + ' saved';
    
    log.innerHTML += `
      <tr>
        <td>${scenarios.length}</td>
        <td>${result.father.label}</td>
        <td>${result.mother.label}</td>
        <td>${result.childLabel}</td>
        <td>${result.probs.map(p => Math.round(p * 100) + '%').join(' / ')}</td>
        <td><button class="btn-test" onclick="testScenario(${result.father.cls}, ${result.mother.cls})">Test →</button></td>
      </tr>
    `;
  });

  renderGenotypes();
}

window.testScenario = function(father, mother) {
  sessionStorage.setItem('pendingTestTrio', JSON.stringify({ father, mother }));
  window.location.hash = 'testing';
};
