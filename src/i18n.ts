import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import uk from './locales/uk.json';
import en from './locales/en.json';

let initialLanguage = 'uk';
try { if (localStorage.getItem('cyberfield-language') === 'en') initialLanguage = 'en'; } catch { /* storage unavailable */ }

const syncLanguage = (language: string) => {
  const value = language === 'en' ? 'en' : 'uk';
  document.documentElement.lang = value;
  try { localStorage.setItem('cyberfield-language', value); } catch { /* storage unavailable */ }
};

void i18n.use(initReactI18next).init({
  resources: { uk: { translation: uk }, en: { translation: en } },
  lng: initialLanguage,
  fallbackLng: 'uk',
  supportedLngs: ['uk', 'en'],
  interpolation: { escapeValue: false },
});
syncLanguage(initialLanguage);
i18n.on('languageChanged', syncLanguage);
export default i18n;
