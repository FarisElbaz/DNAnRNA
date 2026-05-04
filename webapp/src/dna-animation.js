/**
 * 3D-perspective DNA Double Helix Animation
 * Uses Canvas2D with depth simulation for a 3D effect.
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
    window.addEventListener('resize', () => this._resize());
    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouseX = (e.clientX - r.left) * (canvas.width / r.width);
      this.mouseY = (e.clientY - r.top) * (canvas.height / r.height);
    });
    canvas.addEventListener('mouseleave', () => { this.mouseX = -1; this.mouseY = -1; });
    this._loop();
  }

  _resize() {
    const r = this.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = r.width;
    this.h = window.innerWidth < 768 ? 240 : 420;
    this.canvas.width = this.w * dpr;
    this.canvas.height = this.h * dpr;
    this.canvas.style.width = this.w + 'px';
    this.canvas.style.height = this.h + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _initParticles() {
    this.particles = [];
    for (let i = 0; i < 40; i++) {
      this.particles.push({
        x: Math.random(), y: Math.random(),
        size: Math.random() * 2 + 0.5,
        speed: Math.random() * 0.3 + 0.1,
        opacity: Math.random() * 0.4 + 0.1,
      });
    }
  }

  setSpeed(s) { this.speed = s; }
  setScheme(s) { this.scheme = s; }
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

    // Clear
    ctx.clearRect(0, 0, w, h);

    // Background particles
    this._drawParticles(s);

    const centerY = h / 2;
    const amplitude = h * 0.32;
    const numPoints = 160;
    const spacing = w / numPoints;
    const freq = 0.11;

    // Collect 3D helix points
    const fatherPoints = [];
    const motherPoints = [];

    for (let i = 0; i <= numPoints; i++) {
      const x = i * spacing;
      const angle = i * freq + this.time;
      const sinA = Math.sin(angle);
      const cosA = Math.cos(angle);

      // Father strand
      const fY = centerY + sinA * amplitude;
      const fZ = cosA; // -1 to 1 depth

      // Mother strand (180° offset)
      const mY = centerY - sinA * amplitude;
      const mZ = -cosA;

      fatherPoints.push({ x, y: fY, z: fZ, angle });
      motherPoints.push({ x, y: mY, z: mZ, angle });
    }

    // Draw bonds first (between strands, behind both)
    for (let i = 0; i < fatherPoints.length; i += 3) {
      const fp = fatherPoints[i], mp = motherPoints[i];
      const dist = Math.abs(fp.y - mp.y);
      if (dist < amplitude * 1.9) {
        const opacity = Math.max(0.04, 1 - dist / (amplitude * 2));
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

        // Bond nucleotide dots
        const midY = (fp.y + mp.y) / 2;
        const offset = dist * 0.2;
        ctx.beginPath();
        ctx.arc(fp.x, midY - offset, 2.5 * opacity, 0, Math.PI * 2);
        ctx.fillStyle = this._rgba(s.bond, opacity * 0.6);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(fp.x, midY + offset, 2.5 * opacity, 0, Math.PI * 2);
        ctx.fillStyle = this._rgba(s.bond, opacity * 0.6);
        ctx.fill();
      }
    }

    // Sort strands by depth for correct occlusion
    const renderOrder = [];
    for (let i = 0; i < fatherPoints.length; i++) {
      renderOrder.push({ type: 'father', idx: i, z: fatherPoints[i].z });
      renderOrder.push({ type: 'mother', idx: i, z: motherPoints[i].z });
    }
    renderOrder.sort((a, b) => a.z - b.z);

    // Draw strand paths with glow
    this._drawStrand(fatherPoints, s.father, s.glow);
    this._drawStrand(motherPoints, s.mother, s.glow);

    // Draw nucleotide spheres (depth-sorted)
    for (const item of renderOrder) {
      if (item.idx % 4 !== 0) continue;
      const pts = item.type === 'father' ? fatherPoints : motherPoints;
      const colors = item.type === 'father' ? s.father : s.mother;
      const p = pts[item.idx];
      const depthScale = (p.z + 1) / 2; // 0 to 1
      if (depthScale < 0.1) continue; // cull more heavily at back

      const radius = 2.0 + depthScale * 5; // greater variance in radius
      const opacity = 0.2 + depthScale * 0.8; // darker in the back

      // Mouse hover highlight
      let highlight = false;
      if (this.mouseX > 0) {
        const dx = p.x - this.mouseX / (this.canvas.width / this.w);
        const dy = p.y - this.mouseY / (this.canvas.height / this.h);
        if (Math.sqrt(dx*dx + dy*dy) < 20) highlight = true;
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
        ctx.shadowBlur = 6 * s.glow * depthScale;
        ctx.shadowColor = colors[0];
      }
      ctx.fill();
      ctx.shadowBlur = 0;

      // Trail / motion blur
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
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowBlur = 10 * glow;
    ctx.shadowColor = colors[0];
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  _drawParticles(s) {
    const { ctx, w, h } = this;
    for (const p of this.particles) {
      p.y -= p.speed * 0.002 * this.speed;
      if (p.y < 0) { p.y = 1; p.x = Math.random(); }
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
