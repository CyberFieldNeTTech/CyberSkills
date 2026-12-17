const base = import.meta.env.BASE_URL;
export const programPath = base + 'program/';
export const isProgramPath = (pathname = window.location.pathname) =>
  pathname === programPath || pathname + '/' === programPath || pathname === programPath + 'index.html';

export const sectorHref = (id: string) => id === 'curriculum' ? programPath : base + '#' + id;
