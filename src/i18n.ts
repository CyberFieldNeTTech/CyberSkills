import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import uk from './locales/uk.json';
import en from './locales/en.json';

let initialLanguage = 'uk';
try { if (localStorage.getItem('cyberfield-language') === 'en') initialLanguage = 'en'; } catch { /* storage unavailable */ }

const localizedMetadata = {
  uk: {
    title: 'The Grand Cyber Skills | Курс з кібербезпеки',
    description: 'Практичний курс з кібербезпеки від CyberField NeT: цифровий захист, основи мережевої безпеки та практичні завдання.',
  },
  en: {
    title: 'The Grand Cyber Skills | Cybersecurity Course by CyberField NeT',
    description: 'A practical cybersecurity course by CyberField NeT. Learn digital protection and network security fundamentals through hands-on exercises.',
  },
} as const;

const syncLanguage = (language: string) => {
  const value = language === 'en' ? 'en' : 'uk';
  document.documentElement.lang = value;
  const { title, description } = localizedMetadata[value];
  document.title = title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', description);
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
