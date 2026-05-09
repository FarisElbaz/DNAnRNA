/**
 * 3D-perspective DNA Double Helix Animation
 * Supports horizontal and vertical orientations
 * Uses Canvas2D with depth simulation for 3D effect.
 */

const SCHEMES = {
  emerald: { father: ['#10b981','#34d399'], mother: ['#059669','#047857'], bond: '#6ee7b7', particle: '#a7f3d0', glow: 0.8 },
  neon: { father: ['#A855F7','#C084FC'], mother: ['#9333EA','#7E22CE'], bond: '#D8B4FE', particle: '#E9D5FF', glow: 0.7 },
  sunset: { father: ['#ff6b6b','#ee5a24'], mother: ['#686de0','#4834d4'], bond: '#f9ca24', particle: '#ff9f43', glow: 0.5 },
  cyber: { father: ['#0abde3','#48dbfb'], mother: ['#ff9ff3','#f368e0'], bond: '#feca57', particle: '#54a0ff', glow: 0.9 },
  poster: { father: ['#2dd4bf','#14b8a6'], mother: ['#a78bfa','#8b5cf6'], bond: '#5de5d5', particle: '#7c3aed', glow: 0.8 },
};

export class DNAAnimation {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.running = true;
    this.time = 0;
    this.speed = 1;
    this.scheme = 'poster';
    this.particles = [];
    this.mouseX = -1;
    this.mouseY = -1;
    this._initParticles();
    this._resize();
    this.rotationY = 0;
    this.verticalScroll = 0;
    this.scale = 1;
    this.emissiveIntensity = 0.8;
    this.verticalMode = false;
    this._scrollVelocity = 0;
    this._lastScrollY = 0;
    this._scrollSamples = [];
    window.addEventListener('resize', () => this._resize());
    window.addEventListener('scroll', () => this._trackScrollVelocity());
    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouseX = (e.clientX - r.left) * (canvas.width / r.width);
      this.mouseY = (e.clientY - r.top) * (canvas.height / r.height);
    });
    canvas.addEventListener('mouseleave', () => { this.mouseX = -1; this.mouseY = -1; });
    this._loop();
  }

  _trackScrollVelocity() {
    const currentY = window.scrollY;
    const delta = currentY - this._lastScrollY;
    this._scrollSamples.push(delta);
    if (this._scrollSamples.length > 5) this._scrollSamples.shift();
    this._scrollVelocity = this._scrollSamples.reduce((a, b) => a + b, 0) / this._scrollSamples.length;
    this._lastScrollY = currentY;
  }

  _resize() {
    const r = this.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = r.width;
    this.h = window.innerHeight;
    this.canvas.width = this.w * dpr;
    this.canvas.height = this.h * dpr;
    this.canvas.style.width = this.w + 'px';
    this.canvas.style.height = this.h + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _initParticles() {
    this.particles = [];
    for (let i = 0; i < 60; i++) {
      this.particles.push({
        x: Math.random(),
        y: Math.random(),
        size: Math.random() * 2 + 0.5,
        speed: Math.random() * 0.4 + 0.1,
        opacity: Math.random() * 0.5 + 0.1,
        drift: (Math.random() - 0.5) * 0.2,
      });
    }
  }

  setSpeed(s) { this.speed = s; }
  setScheme(s) { this.scheme = s; }
  setRotationY(r) { this.rotationY = r; }
  setVerticalScroll(p) { this.verticalScroll = p; }
  setScale(s) { this.scale = Math.max(0.5, Math.min(2.5, s)); }
  setEmissiveIntensity(i) { this.emissiveIntensity = Math.max(0.1, Math.min(1.5, i)); }
  setVerticalMode(v) { this.verticalMode = v; }
  toggle() { this.running = !this.running; return this.running; }

  _loop() {
    if (this.running) {
      this._draw();
      this.time += 0.018 * this.speed;
    }
    requestAnimationFrame(() => this._loop());
  }

  _draw() {
    const { ctx, w, h } = this;
    const s = SCHEMES[this.scheme];

    ctx.clearRect(0, 0, w, h);

    this._drawParticles(s);

    if (this.verticalMode) {
      this._drawVerticalHelix(s);
    } else {
      this._drawHorizontalHelix(s);
    }
  }

  _drawHorizontalHelix(s) {
    const { ctx, w, h } = this;
    const centerY = h / 2;
    const amplitude = h * 0.32;
    const numPoints = 160;
    const spacing = w / numPoints;
    const freq = 0.11;

    const fatherPoints = [];
    const motherPoints = [];

    for (let i = 0; i <= numPoints; i++) {
      const x = (i * spacing - w * 0.5) * this.scale + w * 0.5;
      const angle = i * freq + this.time + this.rotationY;
      const sinA = Math.sin(angle);
      const cosA = Math.cos(angle);

      const fY = centerY + sinA * amplitude;
      const fZ = cosA;
      const mY = centerY - sinA * amplitude;
      const mZ = -cosA;

      fatherPoints.push({ x, y: fY, z: fZ, angle });
      motherPoints.push({ x, y: mY, z: mZ, angle });
    }

    this._drawBonds(fatherPoints, motherPoints, s, 'horizontal', 0, amplitude);
    this._drawStrand(fatherPoints, s.father, this.emissiveIntensity);
    this._drawStrand(motherPoints, s.mother, this.emissiveIntensity);
    this._drawNucleotides(fatherPoints, motherPoints, s);
  }

  _drawVerticalHelix(s) {
    const { ctx, w, h } = this;
    const centerX = w / 2;
    const amplitude = Math.min(w, h) * 0.22;
    const numPoints = 120;
    const verticalSpacing = h * 0.85 / numPoints;
    const freq = 0.13;
    const scrollInfluence = Math.min(Math.abs(this._scrollVelocity) * 0.02, 0.15);

    const fatherPoints = [];
    const motherPoints = [];

    const scrollOffset = this.verticalScroll * h * 2;

    for (let i = 0; i <= numPoints; i++) {
      const y = (i * verticalSpacing - h * 0.075) * this.scale + h * 0.5;
      const angle = i * freq + this.time + this.rotationY + scrollInfluence;
      const sinA = Math.sin(angle);
      const cosA = Math.cos(angle);

      const fX = centerX + sinA * amplitude;
      const fZ = cosA;
      const mX = centerX - sinA * amplitude;
      const mZ = -cosA;

      fatherPoints.push({ x: fX, y, z: fZ, angle });
      motherPoints.push({ x: mX, y, z: mZ, angle });
    }

    this._drawBonds(fatherPoints, motherPoints, s, 'vertical', amplitude, amplitude);
    this._drawStrand(fatherPoints, s.father, this.emissiveIntensity);
    this._drawStrand(motherPoints, s.mother, this.emissiveIntensity);
    this._drawNucleotides(fatherPoints, motherPoints, s);
  }

  _drawBonds(fatherPoints, motherPoints, s, mode, ampX, ampY) {
    const { ctx } = this;

    for (let i = 0; i < fatherPoints.length; i += 3) {
      const fp = fatherPoints[i], mp = motherPoints[i];
      const dist = mode === 'horizontal' 
        ? Math.abs(fp.y - mp.y) 
        : Math.abs(fp.x - mp.x);
      const maxDist = mode === 'horizontal' ? ampY * 2 : ampX * 2;
      
      if (dist < maxDist * 1.9) {
        const opacity = Math.max(0.04, 1 - dist / (maxDist * 2));
        const grad = ctx.createLinearGradient(fp.x, fp.y, mp.x, mp.y);
        grad.addColorStop(0, this._rgba(s.father[0], opacity * 0.4));
        grad.addColorStop(0.5, this._rgba(s.bond, opacity * 0.7));
        grad.addColorStop(1, this._rgba(s.mother[0], opacity * 0.4));
        ctx.beginPath();
        ctx.moveTo(fp.x, fp.y);
        ctx.lineTo(mp.x, mp.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5 + opacity;
        ctx.stroke();

        const midX = (fp.x + mp.x) / 2;
        const midY = (fp.y + mp.y) / 2;
        const offset = dist * 0.15;
        
        ctx.beginPath();
        ctx.arc(midX - offset * (mode === 'horizontal' ? 0 : 1), midY - offset * (mode === 'horizontal' ? 1 : 0), 2.5 * opacity, 0, Math.PI * 2);
        ctx.fillStyle = this._rgba(s.bond, opacity * 0.6);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(midX + offset * (mode === 'horizontal' ? 0 : 1), midY + offset * (mode === 'horizontal' ? 1 : 0), 2.5 * opacity, 0, Math.PI * 2);
        ctx.fillStyle = this._rgba(s.bond, opacity * 0.6);
        ctx.fill();
      }
    }
  }

  _drawNucleotides(fatherPoints, motherPoints, s) {
    const { ctx } = this;
    const renderOrder = [];
    
    for (let i = 0; i < fatherPoints.length; i++) {
      renderOrder.push({ type: 'father', idx: i, z: fatherPoints[i].z });
      renderOrder.push({ type: 'mother', idx: i, z: motherPoints[i].z });
    }
    renderOrder.sort((a, b) => a.z - b.z);

    for (const item of renderOrder) {
      if (item.idx % 4 !== 0) continue;
      const pts = item.type === 'father' ? fatherPoints : motherPoints;
      const colors = item.type === 'father' ? s.father : s.mother;
      const p = pts[item.idx];
      const depthScale = (p.z + 1) / 2;
      if (depthScale < 0.1) continue;

      const radius = (2.0 + depthScale * 5) * this.scale;
      const opacity = 0.2 + depthScale * 0.8;

      let highlight = false;
      if (this.mouseX > 0) {
        const dx = p.x - this.mouseX / (this.canvas.width / this.w);
        const dy = p.y - this.mouseY / (this.canvas.height / this.h);
        if (Math.sqrt(dx*dx + dy*dy) < 25) highlight = true;
      }

      const grad = ctx.createRadialGradient(p.x - 1, p.y - 1, 0, p.x, p.y, radius);
      grad.addColorStop(0, this._rgba(colors[1], opacity));
      grad.addColorStop(1, this._rgba(colors[0], opacity * 0.8));

      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = grad;

      if (highlight) {
        ctx.shadowBlur = 20;
        ctx.shadowColor = colors[0];
      } else {
        ctx.shadowBlur = 6 * this.emissiveIntensity * depthScale;
        ctx.shadowColor = colors[0];
      }
      ctx.fill();
      ctx.shadowBlur = 0;

      if (depthScale > 0.5) {
        ctx.beginPath();
        ctx.arc(p.x - 2, p.y, radius * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = this._rgba(colors[0], opacity * 0.15);
        ctx.fill();
      }
    }
  }

  _drawStrand(points, colors, glow) {
    const { ctx, w } = this;
    ctx.beginPath();
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, colors[0]);
    grad.addColorStop(0.5, colors[1]);
    grad.addColorStop(1, colors[0]);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.5 * this.scale;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowBlur = 10 * glow * this.emissiveIntensity;
    ctx.shadowColor = colors[0];
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  _drawParticles(s) {
    const { ctx, w, h } = this;
    const scrollSpeed = this._scrollVelocity || 0;
    
    for (const p of this.particles) {
      p.y -= p.speed * (0.002 + scrollSpeed * 0.0001) * this.speed;
      p.x += p.drift * 0.001 * this.speed;
      if (p.y < 0) { p.y = 1; p.x = Math.random(); }
      if (p.x < 0) p.x = 1;
      if (p.x > 1) p.x = 0;
      
      const x = p.x * w;
      const y = p.y * h;
      ctx.beginPath();
      ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = this._rgba(s.particle, p.opacity * 0.4);
      ctx.fill();
    }
  }

  _rgba(hex, alpha) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }
}
