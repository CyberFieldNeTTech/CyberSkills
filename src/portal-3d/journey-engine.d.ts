export interface PortalJourneyState { local: number; global?: number; entry?: number; exit: number; alpha: number; visible: boolean; }
export function mountPortalJourney(layers: HTMLDivElement[], timeline: (index: number) => PortalJourneyState): (() => void) & { wake: () => void };
