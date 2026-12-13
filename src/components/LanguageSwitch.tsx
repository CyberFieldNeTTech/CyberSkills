import { useTranslation } from 'react-i18next';
import TextType from './TextType';

export default function LanguageSwitch({introActive}: {introActive?: boolean} = {}) {
  const { t, i18n } = useTranslation();
  const current = i18n.resolvedLanguage === 'en' ? 'en' : 'uk';
  return (
    <div className="hero__languages" role="group" aria-label={t('language')}>
      <button type="button" lang="en" aria-label="English" aria-pressed={current === 'en'} onClick={() => void i18n.changeLanguage('en')}>{introActive === undefined ? 'EN' : <TextType text="EN" active={introActive} initialDelay={750} typingSpeed={20}/>}</button>
      <span className="hero__language-divider" aria-hidden="true"/>
      <button type="button" lang="uk" aria-label="Українська" aria-pressed={current === 'uk'} onClick={() => void i18n.changeLanguage('uk')}>{introActive === undefined ? 'UA' : <TextType text="UA" active={introActive} initialDelay={800} typingSpeed={20}/>}</button>
    </div>
  );
}
