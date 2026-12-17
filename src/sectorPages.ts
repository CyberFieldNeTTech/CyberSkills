export const sectorPages = {
  home: { slug: '', uk: 'Курс з кібербезпеки', en: 'Cybersecurity Course' },
  'about-course': { slug: 'about-course', uk: 'Про курс з кібербезпеки', en: 'About the Cybersecurity Course' },
  'course-benefits': { slug: 'course-benefits', uk: 'Переваги курсу', en: 'Course Benefits' },
  audience: { slug: 'audience', uk: 'Для кого цей курс', en: 'Who the Course Is For' },
  curriculum: { slug: 'program', uk: 'Програма курсу з кібербезпеки', en: 'Cybersecurity Course Curriculum' },
  learning: { slug: 'learning', uk: 'Як проходить навчання', en: 'How Learning Works' },
  upgrade: { slug: 'upgrade', uk: 'Наступні кроки після курсу', en: 'Your Next Steps After the Course' },
  mentor: { slug: 'mentor', uk: 'Ментор курсу', en: 'Course Mentor' },
  pricing: { slug: 'pricing', uk: 'Тарифи курсу з кібербезпеки', en: 'Cybersecurity Course Pricing' },
  support: { slug: 'support', uk: 'Запитання та відповіді', en: 'Frequently Asked Questions' },
  contact: { slug: 'contact', uk: 'Контакти та запис на курс', en: 'Contact and Course Enrollment' },
  'cyber-awareness': { slug: 'cyber-awareness', uk: 'Кіберобізнаність', en: 'Cyber Awareness' },
} as const;

export type SectorId = keyof typeof sectorPages;
export type SiteLanguage = 'uk' | 'en';
export const defaultSiteLanguage = 'en';
export const sectorIds = Object.keys(sectorPages) as SectorId[];
export const isSectorId = (id: string): id is SectorId => Object.hasOwn(sectorPages, id);
export const sectorPath = (id: SectorId) => sectorPages[id].slug ? sectorPages[id].slug + '/' : '';
export const siteUrl = 'https://cyberfieldnet.space/';

export function sectorMetadata(id: SectorId, language: SiteLanguage) {
  const section = sectorPages[id][language];
  const title = id === 'home'
    ? (language === 'uk' ? 'The Grand Cyber Skills | Курс з кібербезпеки' : 'The Grand Cyber Skills | Cybersecurity Course by CyberField NeT')
    : section + ' | The Grand Cyber Skills';
  const description = id === 'home'
    ? (language === 'uk' ? 'Практичний курс з кібербезпеки від CyberField NeT: цифровий захист, основи мережевої безпеки та практичні завдання.' : 'A practical cybersecurity course by CyberField NeT. Learn digital protection and network security fundamentals through hands-on exercises.')
    : id === 'curriculum'
      ? (language === 'uk' ? 'Шість модулів курсу The Grand Cyber Skills: від основ кібербезпеки до підсумкового практичного проєкту.' : 'Explore the six modules of The Grand Cyber Skills, from cybersecurity fundamentals to a final practical project.')
      : section + ' · The Grand Cyber Skills, CyberField NeT.';
  return { title, description, canonical: siteUrl + sectorPath(id) };
}
