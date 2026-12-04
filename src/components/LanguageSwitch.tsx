import { useTranslation } from 'react-i18next';

export default function LanguageSwitch() {
  const { t, i18n } = useTranslation();
  const current = i18n.resolvedLanguage === 'en' ? 'en' : 'uk';
  return (
    <div className="hero__languages" role="group" aria-label={t('language')}>
      <button type="button" lang="en" aria-label="English" aria-pressed={current === 'en'} onClick={() => void i18n.changeLanguage('en')}>EN</button>
      <span className="hero__language-divider" aria-hidden="true"/>
      <button type="button" lang="uk" aria-label="Українська" aria-pressed={current === 'uk'} onClick={() => void i18n.changeLanguage('uk')}>UA</button>
    </div>
  );
}
