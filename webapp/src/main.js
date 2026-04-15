/**
 * DNAnRNA Web App — Main Entry
 * Client-side router and application initialization
 */
import './style.css';
import { renderDashboard } from './views/dashboard.js';
import { renderPerformance } from './views/performance.js';
import { renderSimulator } from './views/simulator.js';
import { renderTesting } from './views/testing.js';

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

  // Fade out
  root.style.opacity = '0';
  root.style.transform = 'translateY(8px)';

  setTimeout(() => {
    views[viewName](root);
    // Fade in
    requestAnimationFrame(() => {
      root.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
      root.style.opacity = '1';
      root.style.transform = 'translateY(0)';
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
