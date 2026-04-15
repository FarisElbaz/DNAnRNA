/**
 * Dashboard View — Landing page with KPIs and interactive project explanation
 */
import { PROJECT_INFO, MODELS } from '../data/metrics.js';
import { DNAAnimation } from '../dna-animation.js';

const PIPELINE_STEPS = [
  {
    title: 'Load Genotype Data',
    desc: 'PLINK BED binary matrices',
    detail: `The project starts with <strong>PLINK BED files</strong> containing binary genotype data from the <strong>1000 Genomes Project</strong>. Each individual has ${PROJECT_INFO.snpsPerChrom.toLocaleString()} biallelic SNP positions on Chromosome ${PROJECT_INFO.chromosome}. Genotypes are encoded as integers: <strong>0</strong> = homozygous reference (AA), <strong>1</strong> = heterozygous (AT), <strong>2</strong> = homozygous alternate (TT).`,
  },
  {
    title: 'Recover Trios',
    desc: 'Match Father-Mother-Child',
    detail: `Using the 1000 Genomes pedigree file, we match <strong>${PROJECT_INFO.families} confirmed parent-child trios</strong> across ${PROJECT_INFO.individuals} individuals. Each trio gives us a father genotype array, a mother genotype array, and the child's true genotype — this is our training signal.`,
  },
  {
    title: 'Family-Level Split',
    desc: '80/20 with no data leakage',
    detail: `We split at the <strong>family level</strong>, not the SNP level. This prevents data leakage — if a family appears in training, none of their SNPs appear in test. This gives us <strong>433 training families</strong> and <strong>109 test families</strong>. This is critical for honest evaluation.`,
  },
  {
    title: 'Sliding Windows',
    desc: '1024-SNP windows + augmentation',
    detail: `For the Transformer model, we create <strong>${PROJECT_INFO.windowSize}-SNP sliding windows</strong> across the genome. The father and mother are stacked as 2 input channels (like stereo audio). We also use <strong>parent-swap augmentation</strong> — randomly flipping father/mother channels — since inheritance is symmetric.`,
  },
  {
    title: 'Train & Predict',
    desc: 'Mendelian Violation Loss',
    detail: `The models predict the child's genotype (0, 1, or 2) at the center SNP of each window. A custom <strong>Mendelian Violation Loss</strong> penalizes biologically impossible predictions 5× more — e.g., if both parents are homozygous reference (0), the child <em>cannot</em> be homozygous alternate (2). This improves biological plausibility.`,
  },
];

export function renderDashboard(root) {
  const info = PROJECT_INFO;

  root.innerHTML = `
    <div class="view">
      <div class="view-header">
        <h2>Project Dashboard</h2>
        <p>Predicting child genotypes from parental DNA using deep learning on the 1000 Genomes Project.</p>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Family Trios</div>
          <div class="kpi-value">${info.families}</div>
          <div class="kpi-note">Parent-child groups</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">SNPs per Chromosome</div>
          <div class="kpi-value">1.68M</div>
          <div class="kpi-note">Chromosome ${info.chromosome}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Best Macro F1</div>
          <div class="kpi-value">${(info.bestMacroF1 * 100).toFixed(1)}%</div>
          <div class="kpi-note">${info.bestModel}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Split Strategy</div>
          <div class="kpi-value">${info.splitRatio}</div>
          <div class="kpi-note">Family-level holdout</div>
        </div>
      </div>

      <!-- DNA Animation -->
      <div class="card" style="margin-bottom:24px; padding:0; overflow:hidden;">
        <div class="dna-container">
          <canvas class="dna-canvas" id="dash-dna-canvas"></canvas>
          <div class="dna-controls">
            <button class="btn btn-secondary" id="dna-toggle-btn" style="padding:6px 14px;">⏸ Pause</button>
            <label>Speed</label>
            <input type="range" id="dna-speed" min="0.2" max="3" step="0.1" value="1">
            <label>Theme</label>
            <select id="dna-scheme">
              <option value="neon">Neon Glow</option>
              <option value="sunset">Sunset</option>
              <option value="aurora">Aurora</option>
              <option value="cyber">Cyberpunk</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Interactive Pipeline Explanation -->
      <div class="card" style="margin-bottom:24px;">
        <h3>How It Works — Interactive Pipeline</h3>
        <p style="color:var(--text-secondary); font-size:0.88rem; margin-bottom:16px;">Click each step to learn more about the data processing pipeline.</p>
        <div class="pipeline-steps" id="pipeline-steps">
          ${PIPELINE_STEPS.map((s, i) => `
            <div class="pipeline-step ${i === 0 ? 'active' : ''}" data-step="${i}">
              <div class="step-num">${i + 1}</div>
              <div class="step-title">${s.title}</div>
              <div class="step-desc">${s.desc}</div>
            </div>
          `).join('')}
        </div>
        <div class="step-detail visible" id="step-detail">
          <p>${PIPELINE_STEPS[0].detail}</p>
        </div>
      </div>

      <!-- What is a Genotype? -->
      <div class="grid-2">
        <div class="card">
          <h3>What is a Genotype?</h3>
          <p style="color:var(--text-secondary); font-size:0.88rem; line-height:1.7; margin-bottom:16px;">
            At each position on a chromosome, a person has two copies of DNA — one from each parent. The <strong style="color:var(--accent-cyan);">genotype</strong> describes which alleles are present:
          </p>
          <div style="display:flex; gap:12px; flex-wrap:wrap;">
            <div style="flex:1; min-width:120px; background:var(--bg-card); border-radius:var(--radius-md); padding:16px; text-align:center;">
              <div style="font-family:'IBM Plex Mono',monospace; font-size:1.6rem; font-weight:700; color:var(--accent-blue);">0</div>
              <div style="font-size:0.75rem; color:var(--text-muted); margin-top:4px;">A/A — Hom Ref</div>
              <div style="font-size:0.7rem; color:var(--text-muted);">~95% of positions</div>
            </div>
            <div style="flex:1; min-width:120px; background:var(--bg-card); border-radius:var(--radius-md); padding:16px; text-align:center;">
              <div style="font-family:'IBM Plex Mono',monospace; font-size:1.6rem; font-weight:700; color:var(--accent-gold);">1</div>
              <div style="font-size:0.75rem; color:var(--text-muted); margin-top:4px;">A/T — Heterozygous</div>
              <div style="font-size:0.7rem; color:var(--text-muted);">~3.3% of positions</div>
            </div>
            <div style="flex:1; min-width:120px; background:var(--bg-card); border-radius:var(--radius-md); padding:16px; text-align:center;">
              <div style="font-family:'IBM Plex Mono',monospace; font-size:1.6rem; font-weight:700; color:var(--accent-orange);">2</div>
              <div style="font-size:0.75rem; color:var(--text-muted); margin-top:4px;">T/T — Hom Alt</div>
              <div style="font-size:0.7rem; color:var(--text-muted);">~1.7% of positions</div>
            </div>
          </div>
        </div>
        <div class="card">
          <h3>Why This Matters</h3>
          <p style="color:var(--text-secondary); font-size:0.88rem; line-height:1.7;">
            Predicting a child's genotype from parental DNA has applications in:
          </p>
          <ul style="color:var(--text-secondary); font-size:0.85rem; line-height:2; padding-left:20px; margin-top:8px;">
            <li><strong style="color:var(--accent-cyan);">Genetic counseling</strong> — estimating carrier risk for Mendelian diseases</li>
            <li><strong style="color:var(--accent-magenta);">Population genetics</strong> — modeling inheritance patterns at scale</li>
            <li><strong style="color:var(--accent-purple);">Variant imputation</strong> — filling in missing genotype data</li>
            <li><strong style="color:var(--accent-gold);">Quality control</strong> — detecting pedigree errors and sample swaps</li>
          </ul>
        </div>
      </div>
    </div>
  `;

  // Initialize DNA animation
  const canvas = document.getElementById('dash-dna-canvas');
  if (canvas) {
    const dna = new DNAAnimation(canvas);
    document.getElementById('dna-toggle-btn').addEventListener('click', function() {
      const running = dna.toggle();
      this.textContent = running ? '⏸ Pause' : '▶ Play';
    });
    document.getElementById('dna-speed').addEventListener('input', (e) => dna.setSpeed(parseFloat(e.target.value)));
    document.getElementById('dna-scheme').addEventListener('change', (e) => dna.setScheme(e.target.value));
  }

  // Pipeline step interaction
  const steps = document.querySelectorAll('.pipeline-step');
  const detail = document.getElementById('step-detail');
  steps.forEach(step => {
    step.addEventListener('click', () => {
      steps.forEach(s => s.classList.remove('active'));
      step.classList.add('active');
      const idx = parseInt(step.dataset.step);
      detail.innerHTML = `<p>${PIPELINE_STEPS[idx].detail}</p>`;
      detail.classList.add('visible');
    });
  });
}
