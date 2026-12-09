import { useTranslation } from 'react-i18next';
import './CyberAwarenessSection.scss';

export default function CyberAwarenessSection() {
  const { t } = useTranslation();
  return (
    <section id="cyber-awareness" className="cyber-awareness" data-cursor-theme="light" aria-label={t('awareness.label')}>
      <img className="cyber-awareness__background" src={import.meta.env.BASE_URL + 'images/img.webp'} alt="" loading="lazy" decoding="async" />
      <div className="cyber-awareness__card">
        <p><span>{t('awareness.accentStart')}</span>{t('awareness.first')}<span>{t('awareness.accentEnd')}</span>{t('awareness.last')}</p>
      </div>
    </section>
  );
}
