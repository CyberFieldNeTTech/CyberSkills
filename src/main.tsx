import React from 'react';
import { createRoot } from 'react-dom/client';
import './i18n';
import App from './App';
import { normalizeLegacySectorUrl } from './sectorRoutes';
import './styles/main.scss';

// A browser refresh is a fresh presentation, not a restored scroll position.
if ((performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'reload') {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo({ top: 0, behavior: 'instant' });
}

normalizeLegacySectorUrl();
createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
