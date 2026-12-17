import { isSectorId, sectorIds, sectorPages, sectorPath, type SectorId } from './sectorPages';

const base = import.meta.env.BASE_URL;
export const readLegal = (hash = window.location.hash) =>
  hash === '#legal-privacy' ? 'privacy' : hash === '#legal-offer' ? 'offer' : null;

const legacySector = (hash: string) => {
  const id = hash.slice(1);
  return isSectorId(id) ? id : null;
};

export function readSector({ pathname, hash } = window.location): SectorId {
  if (readLegal(hash)) return 'contact';
  const legacy = legacySector(hash);
  if (legacy) return legacy;
  if (!pathname.startsWith(base)) return 'home';
  const slug = pathname.slice(base.length).replace(/(?:^|\/)index\.html$/, '').replace(/\/$/, '');
  return sectorIds.find(id => sectorPages[id].slug === slug) ?? 'home';
}

export function sectorHref(id: string) {
  if (isSectorId(id)) return base + sectorPath(id);
  if (readLegal('#' + id)) return base + sectorPath('contact') + '#' + id;
  return base;
}

export function sectorHistoryUrl(id: string, search = window.location.search) {
  const [path, fragment] = sectorHref(id).split('#', 2);
  return path + search + (fragment ? '#' + fragment : '');
}

export function normalizeLegacySectorUrl() {
  const legacy = legacySector(window.location.hash);
  if (legacy) window.history.replaceState(window.history.state, '', sectorHistoryUrl(legacy));
}
