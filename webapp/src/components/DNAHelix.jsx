/**
 * DNAHelix Component — Large Scroll-Reactive DNA Strand
 * Renders a stunning vertical double helix in the center of the dashboard
 * that twists, morphs, and responds to scroll progress.
 * Uses Canvas2D with depth simulation for a 3D-like effect.
 */

const SCHEME = {
  strandA: ['#06b6d4', '#22d3ee'],   // Cyan
  strandB: ['#a78bfa', '#c4b5fd'],   // Purple
  bond:    '#5eead4',                  // Teal bond
  glow:    '#22d3ee',
  particle: '#22d3ee',
};

const BASE_PAIR_COLORS = [
  ['#06b6d4', '#a78bfa'],  // A-T: Cyan ↔ Purple
  ['#14b8a6', '#f472b6'],  // G-C: Teal ↔ Pink
  ['#22d3ee', '#c084fc'],  // A-T variant
  ['#2dd4bf', '#e879f9'],  // G-C variant
];

function initCanvasAnimation(container) {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'width:100%;height:100%;position:absolute;top:0;left:0;';
  container.appendChild(canvas);
  
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  
  let animationId;
  let time = 0;
  let scrollProgress = 0;
  let targetScrollProgress = 0;
  let scrollVelocity = 0;
  let mouseX = -1;
  let mouseY = -1;
  let particles = [];
  let floatingParticles = [];
  
  // Initialize floating particles for ambient effect
  for (let i = 0; i < 80; i++) {
    floatingParticles.push({
      x: Math.random(),
      y: Math.random(),
      size: Math.random() * 1.8 + 0.3,
      speed: Math.random() * 0.2 + 0.05,
      opacity: Math.random() * 0.25 + 0.05,
      drift: (Math.random() - 0.5) * 0.15,
      phase: Math.random() * Math.PI * 2,
    });
  }
  
  function resize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  
  function drawFloatingParticles() {
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    
    for (const p of floatingParticles) {
      p.y -= p.speed * 0.003;
      p.x += p.drift * 0.001 + Math.sin(time * 0.5 + p.phase) * 0.0002;
      if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
      if (p.x < -0.05) p.x = 1.05;
      if (p.x > 1.05) p.x = -0.05;
      
      const x = p.x * w;
      const y = p.y * h;
      const pulseOpacity = p.opacity * (0.6 + 0.4 * Math.sin(time * 0.8 + p.phase));
      
      ctx.beginPath();
      ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(34, 211, 238, ${pulseOpacity})`;
      ctx.fill();
    }
  }
  
  function draw() {
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    
    ctx.clearRect(0, 0, w, h);
    
    // Smooth scroll interpolation
    scrollProgress += (targetScrollProgress - scrollProgress) * 0.08;
    
    // Draw floating particles
    drawFloatingParticles();
    
    // --- DNA Helix Parameters ---
    const centerX = w / 2;
    const amplitude = Math.min(w * 0.18, 160);
    const numPoints = 120;
    
    // The helix spans the entire vertical height of the screen + padding to hide edges
    const startY = -h * 0.2;
    const endY = h * 1.2;
    const totalLength = endY - startY;
    const verticalSpacing = totalLength / numPoints;
    const freq = 0.12;
    
    // Scroll velocity-based twist
    const twistBoost = scrollVelocity * 0.03;
    
    const fatherPoints = [];
    const motherPoints = [];
    
    for (let i = 0; i <= numPoints; i++) {
      const y = startY + (i * verticalSpacing);
      
      // Phase shift based on scroll progress creates the illusion of infinite vertical scrolling
      const angle = i * freq + time * 0.8 - scrollProgress * Math.PI * 12 + twistBoost;
      const sinA = Math.sin(angle);
      const cosA = Math.cos(angle);
      
      // Add subtle wave distortion near mouse
      let mouseDistortion = 0;
      if (mouseX > 0 && mouseY > 0) {
        const dy = y - mouseY;
        const proximity = Math.exp(-(dy * dy) / (40000));
        mouseDistortion = proximity * 30;
      }
      
      const effectiveAmplitude = amplitude + mouseDistortion;
      
      fatherPoints.push({ 
        x: centerX + sinA * effectiveAmplitude, 
        y, 
        z: cosA,
        angle 
      });
      motherPoints.push({ 
        x: centerX - sinA * effectiveAmplitude, 
        y, 
        z: -cosA,
        angle 
      });
    }
    
    // Filter to only visible points (with some margin)
    const margin = 60;
    const isVisible = (p) => p.y > -margin && p.y < h + margin;
    
    // --- Draw Bonds (hydrogen bonds between base pairs) ---
    for (let i = 0; i < fatherPoints.length; i += 3) {
      const fp = fatherPoints[i], mp = motherPoints[i];
      if (!isVisible(fp) && !isVisible(mp)) continue;
      
      const dist = Math.abs(fp.x - mp.x);
      const maxDist = amplitude * 2.5;
      
      if (dist < maxDist) {
        const opacity = Math.max(0.05, 1 - dist / maxDist) * 0.6;
        const bondColors = BASE_PAIR_COLORS[i % BASE_PAIR_COLORS.length];
        
        const grad = ctx.createLinearGradient(fp.x, fp.y, mp.x, mp.y);
        grad.addColorStop(0, hexToRGBA(bondColors[0], opacity * 0.35));
        grad.addColorStop(0.3, hexToRGBA(SCHEME.bond, opacity * 0.5));
        grad.addColorStop(0.7, hexToRGBA(SCHEME.bond, opacity * 0.5));
        grad.addColorStop(1, hexToRGBA(bondColors[1], opacity * 0.35));
        
        ctx.beginPath();
        ctx.moveTo(fp.x, fp.y);
        ctx.lineTo(mp.x, mp.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.2 + opacity;
        ctx.globalAlpha = 0.9;
        ctx.stroke();
        ctx.globalAlpha = 1;
        
        // Base pair dots (A-T / G-C)
        const midX = (fp.x + mp.x) / 2;
        const midY = (fp.y + mp.y) / 2;
        const offset = dist * 0.12;
        
        ctx.beginPath();
        ctx.arc(midX - offset, midY, 2.2 * opacity + 0.5, 0, Math.PI * 2);
        ctx.fillStyle = hexToRGBA(bondColors[0], opacity * 0.7);
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(midX + offset, midY, 2.2 * opacity + 0.5, 0, Math.PI * 2);
        ctx.fillStyle = hexToRGBA(bondColors[1], opacity * 0.7);
        ctx.fill();
      }
    }
    
    // --- Draw Strands ---
    drawStrand(ctx, fatherPoints.filter(isVisible), SCHEME.strandA, w, h);
    drawStrand(ctx, motherPoints.filter(isVisible), SCHEME.strandB, w, h);
    
    // --- Draw Nucleotides (depth-sorted) ---
    const renderOrder = [];
    for (let i = 0; i < fatherPoints.length; i++) {
      if (isVisible(fatherPoints[i])) {
        renderOrder.push({ type: 'father', idx: i, z: fatherPoints[i].z });
      }
      if (isVisible(motherPoints[i])) {
        renderOrder.push({ type: 'mother', idx: i, z: motherPoints[i].z });
      }
    }
    renderOrder.sort((a, b) => a.z - b.z);
    
    for (const item of renderOrder) {
      if (item.idx % 3 !== 0) continue;
      
      const pts = item.type === 'father' ? fatherPoints : motherPoints;
      const colors = item.type === 'father' ? SCHEME.strandA : SCHEME.strandB;
      const p = pts[item.idx];
      const depthScale = (p.z + 1) / 2;
      
      if (depthScale < 0.12) continue;
      
      const radius = (2.5 + depthScale * 6);
      const opacity = 0.2 + depthScale * 0.8;
      
      // Mouse proximity glow
      let isHighlighted = false;
      if (mouseX > 0 && mouseY > 0) {
        const dx = p.x - mouseX;
        const dy = p.y - mouseY;
        if (Math.sqrt(dx * dx + dy * dy) < 40) {
          isHighlighted = true;
        }
      }
      
      const grad = ctx.createRadialGradient(p.x - 1, p.y - 1, 0, p.x, p.y, radius);
      grad.addColorStop(0, hexToRGBA(colors[1], opacity));
      grad.addColorStop(0.6, hexToRGBA(colors[0], opacity * 0.9));
      grad.addColorStop(1, hexToRGBA(colors[0], opacity * 0.3));
      
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      
      if (isHighlighted) {
        ctx.shadowBlur = 25;
        ctx.shadowColor = colors[0];
      } else {
        ctx.shadowBlur = 8 * depthScale;
        ctx.shadowColor = colors[0];
      }
      ctx.fill();
      ctx.shadowBlur = 0;
      
      // Specular highlight for depth
      if (depthScale > 0.55) {
        ctx.beginPath();
        ctx.arc(p.x - radius * 0.25, p.y - radius * 0.25, radius * 0.35, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${opacity * 0.15})`;
        ctx.fill();
      }
    }
    
    // Vignette fade at top and bottom edges
    const vignetteHeight = 120;
    const topGrad = ctx.createLinearGradient(0, 0, 0, vignetteHeight);
    topGrad.addColorStop(0, 'rgba(2, 6, 23, 0.95)');
    topGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, w, vignetteHeight);
    
    const botGrad = ctx.createLinearGradient(0, h - vignetteHeight, 0, h);
    botGrad.addColorStop(0, 'rgba(2, 6, 23, 0)');
    botGrad.addColorStop(1, 'rgba(2, 6, 23, 0.95)');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, h - vignetteHeight, w, vignetteHeight);
    
    time += 0.016;
    animationId = requestAnimationFrame(draw);
  }
  
  function drawStrand(ctx, points, colors, w, h) {
    if (points.length < 2) return;
    
    ctx.beginPath();
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      if (i === 0) ctx.moveTo(p.x, p.y);
      else {
        // Smooth curve through points
        const prev = points[i - 1];
        const cpX = (prev.x + p.x) / 2;
        const cpY = (prev.y + p.y) / 2;
        ctx.quadraticCurveTo(prev.x, prev.y, cpX, cpY);
      }
    }
    
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, colors[0]);
    grad.addColorStop(0.3, colors[1]);
    grad.addColorStop(0.7, colors[0]);
    grad.addColorStop(1, colors[1]);
    
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowBlur = 15;
    ctx.shadowColor = colors[0];
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  
  function hexToRGBA(hex, alpha) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }
  
  function handleScroll() {
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const newProgress = Math.max(0, Math.min(1, window.scrollY / (scrollHeight || 1)));
    scrollVelocity = (newProgress - targetScrollProgress) * 100;
    targetScrollProgress = newProgress;
  }
  
  function handleMouse(e) {
    const rect = canvas.getBoundingClientRect();
    mouseX = (e.clientX - rect.left) * (canvas.width / dpr / rect.width);
    mouseY = (e.clientY - rect.top) * (canvas.height / dpr / rect.height);
  }
  
  function handleMouseLeave() {
    mouseX = -1;
    mouseY = -1;
  }
  
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('scroll', handleScroll, { passive: true });
  canvas.parentElement.addEventListener('mousemove', handleMouse, { passive: true });
  canvas.parentElement.addEventListener('mouseleave', handleMouseLeave);
  handleScroll();
  draw();
  
  // Listen for progress updates from dashboard ScrollTrigger
  const handleProgress = (e) => {
    const newProgress = e.detail.progress;
    scrollVelocity = (newProgress - targetScrollProgress) * 100;
    targetScrollProgress = newProgress;
  };
  window.addEventListener('dna-scroll-progress', handleProgress);
  
  return () => {
    cancelAnimationFrame(animationId);
    window.removeEventListener('resize', resize);
    window.removeEventListener('scroll', handleScroll);
    window.removeEventListener('dna-scroll-progress', handleProgress);
    canvas.parentElement?.removeEventListener('mousemove', handleMouse);
    canvas.parentElement?.removeEventListener('mouseleave', handleMouseLeave);
    if (container.contains(canvas)) {
      container.removeChild(canvas);
    }
  };
}

// Main DNAHelix export
export function DNAHelix(container) {
  return initCanvasAnimation(container);
}

export default DNAHelix;
