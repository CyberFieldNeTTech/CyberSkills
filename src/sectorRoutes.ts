import { isSectorId, sectorIds, sectorPages, sectorPath, type SectorId } from './sectorPages';
import { legalKinds, legalPages, legalPath, type LegalKind } from './legalPages';

const base = import.meta.env.BASE_URL;
const readSlug = (pathname: string) => pathname.startsWith(base)
  ? pathname.slice(base.length).replace(/(?:^|\/)index\.html$/, '').replace(/\/$/, '')
  : null;

const legacyLegal = (hash: string): LegalKind | null =>
  legalKinds.find(kind => hash === '#legal-' + kind) ?? null;

export const readLegal = ({ pathname, hash }: Pick<Location, 'pathname' | 'hash'> = window.location): LegalKind | null =>
  legalKinds.find(kind => legalPages[kind].slug === readSlug(pathname)) ?? legacyLegal(hash);

const legacySector = (hash: string) => {
  const id = hash.slice(1);
  return isSectorId(id) ? id : null;
};

export function readSector({ pathname, hash } = window.location): SectorId {
  if (readLegal({ pathname, hash })) return 'contact';
  const legacy = legacySector(hash);
  if (legacy) return legacy;
  const slug = readSlug(pathname);
  return sectorIds.find(id => sectorPages[id].slug === slug) ?? 'home';
}

export const legalHref = (kind: LegalKind) => base + legalPath(kind);

export function sectorHref(id: string) {
  if (isSectorId(id)) return base + sectorPath(id);
  const legal = legacyLegal('#' + id);
  return legal ? legalHref(legal) : base;
}

export function sectorHistoryUrl(id: string, search = window.location.search) {
  return sectorHref(id) + search;
}

export function normalizeLegacySectorUrl() {
  const hash = window.location.hash;
  const legal = legacyLegal(hash);
  const legacy = legal ? 'legal-' + legal : legacySector(hash);
  if (legacy) window.history.replaceState(window.history.state, '', sectorHistoryUrl(legacy));
}
