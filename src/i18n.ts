import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import uk from './locales/uk.json';
import en from './locales/en.json';
import { isProgramPath } from './sectorRoutes';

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

const programMetadata = {
  uk: {
    title: 'Програма курсу з кібербезпеки | The Grand Cyber Skills',
    description: 'Шість модулів курсу The Grand Cyber Skills: від основ кібербезпеки до підсумкового практичного проєкту.',
  },
  en: {
    title: 'Cybersecurity Course Curriculum | The Grand Cyber Skills',
    description: 'Explore the six modules of The Grand Cyber Skills, from cybersecurity fundamentals to a final practical project.',
  },
} as const;

export const syncPageMetadata = (language: string) => {
  const value = language === 'en' ? 'en' : 'uk';
  document.documentElement.lang = value;
  const program = isProgramPath();
  const { title, description } = program ? programMetadata[value] : localizedMetadata[value];
  document.title = title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', program ? 'https://cyberfieldnet.space/program/' : 'https://cyberfieldnet.space/');
};

const syncLanguage = (language: string) => {
  syncPageMetadata(language);
  const value = language === 'en' ? 'en' : 'uk';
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
