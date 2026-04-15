import React from 'react';
import { createRoot } from 'react-dom/client';
import ResolvingAmbiguity from './components/ResolvingAmbiguity.jsx';
import ldAmbiguityData from './data/ld_ambiguity.json'; // native JSON import via vite/esbuild

const container = document.getElementById('root');
const root = createRoot(container);
root.render(<ResolvingAmbiguity data={ldAmbiguityData} />);
