import { useState, useCallback } from 'react';
import HeroSection from './sections/HeroSection';
import WhyThisCourseSection from './sections/WhyThisCourseSection';
import CourseBenefitsSection from './sections/CourseBenefitsSection';
import AudienceSection from './sections/AudienceSection';
import CourseProgramSection from './sections/CourseProgramSection';
import CyberAwarenessSection from './sections/CyberAwarenessSection';
import Preloader from './components/Preloader';
import CustomCursor from './components/CustomCursor';
import useSmoothScroll from './hooks/useSmoothScroll';

export default function App() {
  const [loading, setLoading] = useState(true);
  useSmoothScroll(!loading);
  const [videoReady, setVideoReady] = useState(false);
  const [videoActive, setVideoActive] = useState(false);
  const ready = useCallback(() => setVideoReady(true), []);
  const startVideo = useCallback(() => {
    if ((performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'reload') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    setVideoActive(true);
  }, []);
  const complete = useCallback(() => setLoading(false), []);
  return (
    <>
      {loading && <Preloader ready={videoReady} onReveal={startVideo} onComplete={complete} />}
      <CustomCursor enabled={!loading} />
      <main inert={loading}>
        <div className="intro-overlap">
          <HeroSection active={videoActive} brandActive={!loading} onVideoReady={ready} />
          <WhyThisCourseSection />
        </div>
        <CourseBenefitsSection />
        <AudienceSection />
        <CourseProgramSection />
        <CyberAwarenessSection />
      </main>
    </>
  );
}
