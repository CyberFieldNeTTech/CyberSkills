import { useCallback, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import Preloader from './components/Preloader';
import CustomCursor from './components/CustomCursor';

const language = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'uk';
const legalI18n = createInstance();
void legalI18n.init({ lng: language, fallbackLng: 'uk', resources: { uk: { translation: { loading: 'Завантаження' } }, en: { translation: { loading: 'Loading' } } } });

function LegalMotion() {
  const [loading, setLoading] = useState(true);
  const reveal = useCallback(() => {}, []);
  const complete = useCallback(() => setLoading(false), []);
  return <I18nextProvider i18n={legalI18n}>
    {loading && <Preloader ready onReveal={reveal} onComplete={complete} />}
    <CustomCursor dark />
  </I18nextProvider>;
}
const root = document.getElementById('legal-motion');
if (root) createRoot(root).render(<LegalMotion />);
