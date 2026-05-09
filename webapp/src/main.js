/**
 * DNAnRNA Web App — Main Entry
 * Client-side router and application initialization
 */
import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { renderDashboard } from './views/dashboard.js';
import { renderPerformance } from './views/performance.js';
import { renderSimulator } from './views/simulator.js';
import { renderTesting } from './views/testing.js';
import { DNAHelix } from './components/DNAHelix.jsx';

gsap.registerPlugin(ScrollTrigger);
window.gsap = gsap;
window.ScrollTrigger = ScrollTrigger;

const views = {
  dashboard: renderDashboard,
  performance: renderPerformance,
  simulator: renderSimulator,
  testing: renderTesting,
};

let currentView = 'dashboard';

function navigate(viewName) {
  if (!views[viewName]) return;
  currentView = viewName;
  const root = document.getElementById('view-root');
  const dnaWrapper = document.getElementById('dna-canvas-wrapper');

  // Fade out
  root.style.opacity = '0';
  root.style.transform = 'translateY(8px)';
  
  if (dnaWrapper) {
    dnaWrapper.style.transition = 'opacity 0.35s ease';
    dnaWrapper.style.opacity = viewName === 'dashboard' ? '1' : '0';
    setTimeout(() => {
      dnaWrapper.style.visibility = viewName === 'dashboard' ? 'visible' : 'hidden';
    }, viewName === 'dashboard' ? 0 : 350);
  }

  setTimeout(() => {
    views[viewName](root);
    // Fade in
    requestAnimationFrame(() => {
      root.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
      root.style.opacity = '1';
      root.style.transform = 'translateY(0)';
      
      // Remove transform after animation completes so it doesn't break position: fixed
      setTimeout(() => {
        if (currentView === viewName) {
          root.style.transform = 'none';
        }
      }, 350);
    });

    // Update nav
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });

    // Update URL hash
    window.location.hash = viewName;
  }, 150);
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  // Initialize Global DNA Background
  const dnaRoot = document.getElementById('dna-helix-root');
  if (dnaRoot) {
    DNAHelix(dnaRoot);
  }

  // Route from hash
  const hash = window.location.hash.slice(1);
  const initialView = views[hash] ? hash : 'dashboard';

  // Nav buttons
  document.querySelectorAll('.nav-item[data-view]').forEach(btn => {
    btn.addEventListener('click', () => navigate(btn.dataset.view));
  });

  // Listen for hash changes
  window.addEventListener('hashchange', () => {
    const h = window.location.hash.slice(1);
    if (views[h] && h !== currentView) navigate(h);
  });

  // Initial render
  navigate(initialView);
});
