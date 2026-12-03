import type { BonusDefinition } from '../../services/firestore';

export type BonusSortMode = 'manual' | 'alpha';

// 'manual' = ordine dell'array (quello salvato), 'alpha' = per etichetta A-Z. Non muta l'input.
export const sortBonusDefinitions = (defs: BonusDefinition[], mode: BonusSortMode): BonusDefinition[] => {
    if (mode === 'alpha') {
        return [...defs].sort((a, b) => a.label.localeCompare(b.label, 'it', { sensitivity: 'base' }));
    }
    return [...defs];
};

// Scambia la voce con la precedente (-1) o successiva (+1) dello stesso type. Ai bordi o con id inesistente l'array resta invariato.
export const moveBonusDefinition = (defs: BonusDefinition[], id: string, direction: -1 | 1): BonusDefinition[] => {
    const from = defs.findIndex(d => d.id === id);
    if (from === -1) return defs;
    const type = defs[from].type;
    let to = from + direction;
    while (to >= 0 && to < defs.length && defs[to].type !== type) {
        to += direction;
    }
    if (to < 0 || to >= defs.length) return defs;
    const result = [...defs];
    [result[from], result[to]] = [result[to], result[from]];
    return result;
};
