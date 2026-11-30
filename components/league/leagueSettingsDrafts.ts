import type { LeagueRule, BonusDefinition } from '../../services/firestore';

export type RuleDraft = { title: string; description: string };
export type BonusDraft = { label: string; points: string };
export type EditingDraft<T> = { id: string; data: T } | null;
export type DraftResult<T> = { items: T[]; error?: string };

const newId = () => Date.now().toString();
const isBlank = (...values: string[]) => values.every(v => !v.trim());

// Lista finale delle regole da salvare: include la nuova regola scritta e non ancora aggiunta
// e la modifica di una regola ancora aperta. Se una bozza è a metà, restituisce un errore invece di scartarla.
export function collectRules(
    rules: LeagueRule[],
    newRule: RuleDraft,
    editing: EditingDraft<RuleDraft> = null,
    makeId: () => string = newId
): DraftResult<LeagueRule> {
    let items = rules;

    if (editing) {
        const { title, description } = editing.data;
        if (!title.trim() || !description.trim()) {
            return { items: rules, error: 'Completa titolo e descrizione della regola che stai modificando.' };
        }
        items = items.map(r => (r.id === editing.id ? { ...r, title, description } : r));
    }

    if (!isBlank(newRule.title, newRule.description)) {
        if (!newRule.title.trim() || !newRule.description.trim()) {
            return { items: rules, error: 'Completa titolo e descrizione della nuova regola, oppure svuota i campi.' };
        }
        items = [...items, { id: makeId(), title: newRule.title, description: newRule.description, order: items.length }];
    }

    return { items };
}

// Come collectRules, per le definizioni di bonus e malus (i punti sono un numero, anche negativo)
export function collectBonusDefinitions(
    definitions: BonusDefinition[],
    newBonus: BonusDraft,
    editing: EditingDraft<BonusDraft> = null,
    makeId: () => string = newId
): DraftResult<BonusDefinition> {
    let items = definitions;

    if (editing) {
        const points = parseInt(editing.data.points, 10);
        if (isNaN(points) || !editing.data.label.trim()) {
            return { items: definitions, error: 'Completa nome e punti del bonus che stai modificando.' };
        }
        items = items.map(b =>
            b.id === editing.id
                ? { ...b, label: editing.data.label, points, type: points >= 0 ? 'bonus' : 'malus' }
                : b
        );
    }

    if (!isBlank(newBonus.label, newBonus.points)) {
        const points = parseInt(newBonus.points, 10);
        if (!newBonus.label.trim() || isNaN(points)) {
            return {
                items: definitions,
                error: 'Completa nome e punti del nuovo bonus (un numero, per esempio 2 o -1), oppure svuota i campi.',
            };
        }
        items = [...items, { id: makeId(), label: newBonus.label, points, type: points >= 0 ? 'bonus' : 'malus' }];
    }

    return { items };
}
