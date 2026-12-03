import { useState, useCallback } from 'react';
import HeroSection from './sections/HeroSection';
import Preloader from './components/Preloader';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [videoReady, setVideoReady] = useState(false);
  const ready = useCallback(() => setVideoReady(true), []);
  const complete = useCallback(() => setLoading(false), []);
  return (
    <>
      {loading && <Preloader ready={videoReady} onComplete={complete} />}
      <main inert={loading}>
        <HeroSection active={!loading} onVideoReady={ready} />
      </main>
    </>
  );
}
