/**
 * MainDashboard — Deep Mendelian Inference Engine
 * Cinematic scroll landing with vertical 3D DNA helix
 */
import { PROJECT_INFO } from '../data/metrics.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const SECTIONS = [
  {
    id: 'hero',
    badge: 'Deep Mendelian Inference Engine',
    title: 'Landing',
    heading: 'Predicting Child Genotypes from Parental DNA',
    subtitle: 'A state-space model approach to Mendelian inheritance',
    content: `This project develops a deep learning model that predicts a child's inherited genotype at each SNP position based solely on parental genotype data from the 1000 Genomes Project. The model learns the patterns of Mendelian inheritance to generalize across unseen families.`,
    points: [
      '542 family trios from 1000 Genomes Project',
      '1.68M SNP positions on Chromosome 21',
      'Mamba SSM with linear complexity O(n)',
    ],
    stats: [
      { value: '542', label: 'Family Trios' },
      { value: '1.68M', label: 'SNPs' },
      { value: '82.79%', label: 'Macro F1' },
    ],
  },
  {
    id: 'data',
    badge: 'Step 01',
    title: 'Data Input',
    heading: '1000 Genomes Data Preparation',
    subtitle: 'PLINK BED binary genotype matrices',
    content: `Starting with <strong>PLINK BED files</strong> from the 1000 Genomes Project containing binary genotype data. Each individual has 1.68 million biallelic SNP positions on Chromosome 21. Genotypes are encoded as integers: <strong>0</strong> = homozygous reference (AA), <strong>1</strong> = heterozygous (AT), <strong>2</strong> = homozygous alternate (TT).`,
    points: [
      'Binary genotype matrices (.bed/.bim/.fam)',
      '542 family trios (father, mother, child)',
      'Family-level train/test splits (433/109)',
    ],
    stats: [
      { value: '542', label: 'Trios' },
      { value: '1.68M', label: 'SNPs' },
      { value: '80/20', label: 'Split' },
    ],
  },
  {
    id: 'meiosis',
    badge: 'Step 02',
    title: 'In-Silico Meiosis',
    heading: 'Synthetic Data Generation',
    subtitle: 'Simulating Mendelian inheritance for class balancing',
    content: `Real genomic data is highly imbalanced — Class 0 (homozygous reference) dominates with 95%+ of samples. We simulate <strong>in-silico meiosis</strong> by randomly selecting one allele from each parent to create synthetic child genotypes. This balances our training data while respecting biological constraints.`,
    points: [
      'Random allele selection from each parent',
      'Class balancing for underrepresented genotypes',
      'Cross-chromosome validation (Chr 21 → Chr 22)',
    ],
    stats: [
      { value: '633', label: 'Families' },
      { value: '917K', label: 'Samples' },
      { value: 'Balanced', label: 'Classes' },
    ],
  },
  {
    id: 'architecture',
    badge: 'Step 03',
    title: 'Architecture',
    heading: 'Mamba State-Space Model',
    subtitle: 'Selective scanning for genomic long-range dependencies',
    content: `We use <strong>Mamba</strong>, a selective state-space model that achieves O(n) linear complexity while capturing long-range dependencies — unlike Transformers at O(n²). The model processes <strong>1024-SNP sliding windows</strong> with father and mother genotype channels stacked as input.`,
    points: [
      'O(n) linear complexity (vs O(n²) attention)',
      '1024-SNP sliding windows',
      'Father + Mother genotype channels',
    ],
    stats: [
      { value: 'O(n)', label: 'Complexity' },
      { value: '1024', label: 'Window Size' },
      { value: '2', label: 'Input Channels' },
    ],
  },
  {
    id: 'training',
    badge: 'Step 04',
    title: 'Training',
    heading: 'Mendelian Violation Loss',
    subtitle: 'Enforcing biological rules in the loss function',
    content: `A child cannot possess a genotype that is biologically impossible given both parents. Our <strong>custom Mendelian Violation Loss</strong> penalizes impossible predictions 5× more than standard cross-entropy — e.g., if both parents are homozygous reference (0), the child cannot be homozygous alternate (2).`,
    points: [
      'Mendelian inheritance constraints in loss',
      '5× violation penalty factor',
      'Per-SNP genotype predictions (0, 1, 2)',
    ],
    stats: [
      { value: '5×', label: 'Violation Penalty' },
      { value: '3', label: 'Genotype Classes' },
      { value: 'Chr 21', label: 'Chromosome' },
    ],
  },
  {
    id: 'results',
    badge: 'Step 05',
    title: 'Results',
    heading: 'Performance & Evaluation',
    subtitle: 'Family-level evaluation with honest cross-validation',
    content: `The <strong>MendelianTransformer</strong> achieves <strong>82.79% Macro F1</strong> on held-out test families. Family-level data splits ensure no data leakage — 433 training families, 109 test families with zero overlap between parents in train and test sets.`,
    points: [
      'Family-level data splits (no leakage)',
      '433 training families',
      '109 test families',
    ],
    stats: [
      { value: '82.79%', label: 'Macro F1' },
      { value: '109', label: 'Test Families' },
      { value: '0', label: 'Data Leakage' },
    ],
  },
];

export function renderDashboard(root) {
  root.innerHTML = `
    <div class="narrative-container" id="narrative-container">
      <div class="scroll-progress" id="scroll-progress">
        <div class="progress-track">
          <div class="progress-fill" id="progress-fill"></div>
        </div>
        <div class="step-indicators">
          ${SECTIONS.map((s, i) => `
            <button class="step-indicator ${i === 0 ? 'active' : ''}" data-index="${i}" data-section="${s.id}" title="${s.title}">
              <span class="indicator-dot"></span>
              <span class="indicator-label">0${i + 1}</span>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="scroll-container" id="scroll-container">
        <section class="hero-section" id="hero">
          <div class="hero-inner">
            <div class="hero-badge">
              <span class="badge-icon">🧬</span>
              <span>Deep Mendelian Inference Engine</span>
            </div>
            <h1 class="hero-title">DNAnRNA</h1>
            <p class="hero-tagline">Predicting child genotypes from parental DNA</p>
            <div class="hero-stats">
              <div class="hero-stat">
                <span class="stat-value">${PROJECT_INFO.bestModel}</span>
                <span class="stat-label">Model</span>
              </div>
              <div class="hero-divider"></div>
              <div class="hero-stat">
                <span class="stat-value highlight">${(PROJECT_INFO.bestMacroF1 * 100).toFixed(2).replace(/\.?0+$/, '')}%</span>
                <span class="stat-label">Macro F1</span>
              </div>
              <div class="hero-divider"></div>
              <div class="hero-stat">
                <span class="stat-value">${PROJECT_INFO.families.split(' ')[0]}</span>
                <span class="stat-label">Families</span>
              </div>
            </div>
            <div class="scroll-cue">
              <span>Scroll to explore</span>
              <svg class="scroll-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 5v14M5 12l7 7 7-7"/>
              </svg>
            </div>
          </div>
        </section>

        ${SECTIONS.slice(1).map((s, i) => `
          <section class="content-section" id="${s.id}" data-step="${i + 1}">
            <div class="section-content ${(i + 1) % 2 === 0 ? 'content-right' : 'content-left'}">
              <div class="content-card">
                <div class="card-header">
                  <span class="step-badge">${s.badge.replace('Step ', '')}</span>
                  <span class="step-category">${s.badge}</span>
                </div>
                <h2 class="card-heading">${s.heading}</h2>
                <p class="card-subtitle">${s.subtitle}</p>
                
                <div class="card-body">
                  <p>${s.content}</p>
                  <ul class="feature-list">
                    ${s.points.map(p => `<li><span class="bullet-dot"></span>${p}</li>`).join('')}
                  </ul>
                </div>
                
                <div class="card-stats">
                  ${s.stats.map(stat => `
                    <div class="mini-stat">
                      <span class="mini-value">${stat.value}</span>
                      <span class="mini-label">${stat.label}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>
          </section>
        `).join('')}
      </div>
    </div>
  `;

  requestAnimationFrame(() => initDashboard());
}

function initDashboard() {
  const scrollContainer = document.getElementById('scroll-container');
  const progressFill = document.getElementById('progress-fill');
  const indicators = document.querySelectorAll('.step-indicator');

  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  ScrollTrigger.create({
    trigger: scrollContainer,
    start: 'top top',
    end: 'bottom bottom',
    scrub: 0.5,
    onUpdate: (self) => {
      const progress = self.progress;
      progressFill.style.transform = `scaleY(${progress})`;
      window.dispatchEvent(new CustomEvent('dna-scroll-progress', { detail: { progress } }));
    },
  });

  const allSections = document.querySelectorAll('.hero-section, .content-section');
  allSections.forEach((section, index) => {
    ScrollTrigger.create({
      trigger: section,
      start: 'top 60%',
      end: 'bottom 40%',
      onToggle: (self) => {
        if (self.isActive) {
          indicators.forEach((ind, i) => {
            ind.classList.toggle('active', i === index);
          });
        }
      },
    });
  });

  document.querySelectorAll('.content-card').forEach((card, index) => {
    const isLeft = index % 2 === 0;
    
    // Animate from the central DNA strand
    // Left cards start rotated right and offset towards center
    // Right cards start rotated left and offset towards center
    gsap.fromTo(card,
      { 
        opacity: 0, 
        x: isLeft ? 300 : -300, 
        scale: 0.2,
        rotation: isLeft ? 15 : -15,
        transformOrigin: isLeft ? 'right center' : 'left center'
      },
      {
        opacity: 1,
        x: 0,
        scale: 1,
        rotation: 0,
        duration: 1.2,
        ease: 'back.out(1.2)',
        scrollTrigger: {
          trigger: card,
          start: 'top 85%',
          end: 'bottom 15%',
          toggleActions: 'play reverse play reverse',
        },
      }
    );
  });

  gsap.fromTo('.hero-badge', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, delay: 0.2, ease: 'power3.out' });
  gsap.fromTo('.hero-title', { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1, delay: 0.4, ease: 'power3.out' });
  gsap.fromTo('.hero-tagline', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, delay: 0.6, ease: 'power3.out' });
  gsap.fromTo('.hero-stats', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, delay: 0.8, ease: 'power3.out' });
  gsap.fromTo('.scroll-cue', { opacity: 0 }, { opacity: 1, duration: 0.6, delay: 1.2 });

  indicators.forEach((ind, index) => {
    ind.addEventListener('click', () => {
      const targetIndex = index === 0 ? 'hero' : SECTIONS[index].id;
      const target = document.getElementById(targetIndex);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  });
}
