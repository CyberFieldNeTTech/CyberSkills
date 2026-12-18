import { useCallback, useState } from 'react';
import { createRoot } from 'react-dom/client';
import SectorTransition, { type SectorTarget } from './components/SectorTransition';
import CustomCursor from './components/CustomCursor';

import { readLegal } from './sectorRoutes';

const offer = readLegal() === 'offer' || location.pathname.endsWith('/offer.html');
const target: SectorTarget = { id: offer ? 'legal-offer' : 'legal-privacy', number: offer ? '002' : '001', title: offer ? 'PUBLIC OFFER' : 'PRIVACY POLICY' };

function LegalMotion() {
  const [loading, setLoading] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const land = useCallback(() => {}, []);
  const assembly = useCallback(() => {}, []);
  const complete = useCallback(() => setLoading(false), []);
  return <>
    {loading && <SectorTransition target={target} onLand={land} onAssembly={assembly} onComplete={complete} />}
    <CustomCursor dark />
  </>;
}
const root = document.getElementById('legal-motion');
if (root) createRoot(root).render(<LegalMotion />);
