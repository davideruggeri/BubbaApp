export type SnowKind = 'card' | 'step';

/**
 * Segna un elemento come superficie su cui la neve si deposita.
 * Sul web diventa l'attributo data-snow; su nativo viene ignorato.
 */
export const snowSurface = (kind: SnowKind, mascot = false): object => ({
    dataSet: mascot ? { snow: kind, snowMascot: 'true' } : { snow: kind },
});
