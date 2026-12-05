import { useState, useCallback } from 'react';
import HeroSection from './sections/HeroSection';
import Preloader from './components/Preloader';
import CustomCursor from './components/CustomCursor';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [videoReady, setVideoReady] = useState(false);
  const [videoActive, setVideoActive] = useState(false);
  const ready = useCallback(() => setVideoReady(true), []);
  const startVideo = useCallback(() => setVideoActive(true), []);
  const complete = useCallback(() => setLoading(false), []);
  return (
    <>
      {loading && <Preloader ready={videoReady} onReveal={startVideo} onComplete={complete} />}
      <CustomCursor enabled={!loading} />
      <main inert={loading}>
        <HeroSection active={videoActive} brandActive={!loading} onVideoReady={ready} />
      </main>
    </>
  );
}
