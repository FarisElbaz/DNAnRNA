/**
 * DNA Controller — Scroll-Linked Animation Manager
 * Decouples 3D DNA rendering from UI scroll logic
 * Provides controlled transitions for GSAP ScrollTrigger integration
 */
import { DNAAnimation } from '../dna-animation.js';

export class DNAController {
  constructor(canvas) {
    this.canvas = canvas;
    this.dna = null;
    this.mode = 'normal';
    this.scrollProgress = 0;
    this.transitionProgress = 0;
    this._init();
  }

  _init() {
    if (!this.canvas) return;

    this.dna = new DNAAnimation(this.canvas);
    this.dna.setScheme('poster');

    window.addEventListener('resize', () => this._resize());
    this._resize();
  }

  _resize() {
    if (!this.canvas || !this.canvas.parentElement) return;
    const r = this.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = r.width;
    const h = r.height || window.innerHeight;

    this.canvas.width = w * dpr;
    this.canvas.height = h * dpr;
    this.canvas.style.width = w + 'px';
    this.canvas.style.height = h + 'px';

    const ctx = this.canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setScrollProgress(progress) {
    this.scrollProgress = Math.max(0, Math.min(1, progress));
    if (this.dna) {
      this.dna.setRotationY(this.scrollProgress * Math.PI * 2);
    }
  }

  setRotationY(radians) {
    if (this.dna) {
      this.dna.setRotationY(radians);
    }
  }

  setVerticalScroll(progress) {
    if (this.dna) {
      this.dna.setVerticalScroll(progress);
    }
  }

  setVerticalMode(enabled) {
    if (this.dna) {
      this.dna.setVerticalMode(enabled);
    }
  }

  setScale(scale) {
    if (this.dna) {
      this.dna.setScale(scale);
    }
  }

  setEmissiveIntensity(intensity) {
    if (this.dna) {
      this.dna.setEmissiveIntensity(intensity);
    }
  }

  setColorScheme(scheme) {
    if (this.dna) {
      this.dna.setScheme(scheme);
    }
  }

  setSpeed(speed) {
    if (this.dna) {
      this.dna.setSpeed(speed);
    }
  }

  setMode(mode) {
    this.mode = mode;

    if (mode === 'inference') {
      this.setScale(1.5);
      this.setEmissiveIntensity(1.3);
      this.setSpeed(1.5);
    } else if (mode === 'results') {
      this.setScale(1);
      this.setEmissiveIntensity(1.2);
      this.setSpeed(2);
    } else {
      this.setScale(1);
      this.setEmissiveIntensity(0.8);
      this.setSpeed(1);
    }
  }

  transitionToLinear() {
    this.mode = 'linear';
    this._animateTransition(1);
  }

  transitionToHelix() {
    this._animateTransition(0);
  }

  _animateTransition(targetProgress) {
    if (!this.dna) return;

    const startProgress = this.transitionProgress;
    const duration = 800;
    const startTime = performance.now();

    const animate = (time) => {
      const elapsed = time - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased = this._easeInOutCubic(t);

      this.transitionProgress = startProgress + (targetProgress - startProgress) * eased;

      if (targetProgress === 1) {
        this.dna.setSpeed(0.5 + (1 - this.transitionProgress) * 0.5);
      } else {
        this.dna.setSpeed(0.5 + this.transitionProgress * 0.5);
      }

      if (t < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }

  _easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  getMode() {
    return this.mode;
  }

  destroy() {
    if (this.dna) {
      this.dna.running = false;
    }
  }
}
