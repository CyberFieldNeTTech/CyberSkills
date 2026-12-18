import { siteUrl, type SiteLanguage } from './sectorPages';

export const legalPages = {
  privacy: { slug: 'privacy-policy', uk: 'Політика конфіденційності', en: 'Privacy Policy' },
  offer: { slug: 'public-offer', uk: 'Публічна оферта', en: 'Public Offer' },
} as const;

export type LegalKind = keyof typeof legalPages;
export const legalKinds = Object.keys(legalPages) as LegalKind[];
export const legalPath = (kind: LegalKind) => legalPages[kind].slug + '/';
export const legalMetadata = (kind: LegalKind, language: SiteLanguage) => ({
  title: legalPages[kind][language] + ' | CyberField NeT',
  description: legalPages[kind][language] + ' · The Grand Cyber Skills, CyberField NeT.',
  canonical: siteUrl + legalPath(kind),
});
