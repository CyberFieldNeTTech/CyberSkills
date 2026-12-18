import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import uk from './locales/uk.json';
import en from './locales/en.json';
import { readLegal, readSector } from './sectorRoutes';
import { legalMetadata } from './legalPages';
import { defaultSiteLanguage, sectorMetadata, type SiteLanguage } from './sectorPages';

let initialLanguage: SiteLanguage = defaultSiteLanguage;
try {
  const savedLanguage = localStorage.getItem('cyberfield-language');
  if (savedLanguage === 'en' || savedLanguage === 'uk') initialLanguage = savedLanguage;
} catch { /* storage unavailable */ }

export const syncPageMetadata = (language: string) => {
  const value = language === 'uk' ? 'uk' : defaultSiteLanguage;
  document.documentElement.lang = value;
  const legal = readLegal();
  const { title, description, canonical } = legal ? legalMetadata(legal, value) : sectorMetadata(readSector(), value);
  document.title = title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonical);
};

const syncLanguage = (language: string) => {
  syncPageMetadata(language);
  const value = language === 'uk' ? 'uk' : defaultSiteLanguage;
  try { localStorage.setItem('cyberfield-language', value); } catch { /* storage unavailable */ }
};

void i18n.use(initReactI18next).init({
  resources: { uk: { translation: uk }, en: { translation: en } },
  lng: initialLanguage,
  fallbackLng: defaultSiteLanguage,
  supportedLngs: ['en', 'uk'],
  interpolation: { escapeValue: false },
});
syncPageMetadata(initialLanguage);
i18n.on('languageChanged', syncLanguage);
export default i18n;
