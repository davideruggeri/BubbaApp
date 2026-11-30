import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { collectRules, collectBonusDefinitions } from '../../components/league/leagueSettingsDrafts.ts';

const makeId = () => 'new-id';

const rules = [
    { id: 'r1', title: 'Regola A', description: 'Descrizione A', order: 0 },
    { id: 'r2', title: 'Regola B', description: 'Descrizione B', order: 1 },
];
const emptyRule = { title: '', description: '' };

const bonuses = [
    { id: 'b1', label: 'Presente', points: 2, type: 'bonus' },
    { id: 'b2', label: 'Ritardo', points: -1, type: 'malus' },
];
const emptyBonus = { label: '', points: '' };

describe('collectRules: "Salva" include la nuova regola non ancora aggiunta', () => {
    it('senza bozze lascia le regole come sono', () => {
        const result = collectRules(rules, emptyRule, null, makeId);
        assert.deepEqual(result, { items: rules });
    });

    it('aggiunge la nuova regola completa in fondo, con il suo ordine', () => {
        const result = collectRules(rules, { title: 'Nuova', description: 'Testo' }, null, makeId);
        assert.equal(result.error, undefined);
        assert.equal(result.items.length, 3);
        assert.deepEqual(result.items[2], { id: 'new-id', title: 'Nuova', description: 'Testo', order: 2 });
        assert.deepEqual(result.items.slice(0, 2), rules);
    });

    it('i campi con soli spazi contano come vuoti', () => {
        const result = collectRules(rules, { title: '   ', description: ' ' }, null, makeId);
        assert.deepEqual(result, { items: rules });
    });

    it('una bozza a metà non viene scartata in silenzio: errore e regole intatte', () => {
        const onlyTitle = collectRules(rules, { title: 'Solo titolo', description: '' }, null, makeId);
        assert.ok(onlyTitle.error);
        assert.deepEqual(onlyTitle.items, rules);

        const onlyDescription = collectRules(rules, { title: '', description: 'Solo testo' }, null, makeId);
        assert.ok(onlyDescription.error);
        assert.deepEqual(onlyDescription.items, rules);
    });
});

describe('collectRules: modifica ancora aperta', () => {
    it('applica la modifica alla regola giusta', () => {
        const result = collectRules(rules, emptyRule, { id: 'r2', data: { title: 'B nuova', description: 'D nuova' } }, makeId);
        assert.equal(result.error, undefined);
        assert.deepEqual(result.items[0], rules[0]);
        assert.deepEqual(result.items[1], { id: 'r2', title: 'B nuova', description: 'D nuova', order: 1 });
    });

    it('con titolo o descrizione vuoti dà errore', () => {
        const result = collectRules(rules, emptyRule, { id: 'r1', data: { title: '', description: 'x' } }, makeId);
        assert.ok(result.error);
        assert.deepEqual(result.items, rules);
    });

    it('modifica e nuova regola insieme: entrambe salvate', () => {
        const result = collectRules(rules, { title: 'Nuova', description: 'Testo' }, { id: 'r1', data: { title: 'A2', description: 'dA2' } }, makeId);
        assert.equal(result.items.length, 3);
        assert.equal(result.items[0].title, 'A2');
        assert.equal(result.items[2].id, 'new-id');
        assert.equal(result.items[2].order, 2);
    });

    it('una modifica su un id che non esiste non cambia niente e non dà errori', () => {
        const result = collectRules(rules, emptyRule, { id: 'zzz', data: { title: 'x', description: 'y' } }, makeId);
        assert.deepEqual(result, { items: rules });
    });

    it('non modifica gli array ricevuti', () => {
        const snapshot = JSON.parse(JSON.stringify(rules));
        collectRules(rules, { title: 'Nuova', description: 'Testo' }, { id: 'r1', data: { title: 'A2', description: 'dA2' } }, makeId);
        assert.deepEqual(rules, snapshot);
    });
});

describe('collectBonusDefinitions: "Salva" include il nuovo bonus non ancora aggiunto', () => {
    it('senza bozze lascia i bonus come sono', () => {
        assert.deepEqual(collectBonusDefinitions(bonuses, emptyBonus, null, makeId), { items: bonuses });
    });

    it('punti positivi: nuovo bonus', () => {
        const result = collectBonusDefinitions(bonuses, { label: 'Callahan', points: '3' }, null, makeId);
        assert.equal(result.error, undefined);
        assert.deepEqual(result.items[2], { id: 'new-id', label: 'Callahan', points: 3, type: 'bonus' });
    });

    it('punti negativi: nuovo malus', () => {
        const result = collectBonusDefinitions(bonuses, { label: 'Berna', points: '-2' }, null, makeId);
        assert.deepEqual(result.items[2], { id: 'new-id', label: 'Berna', points: -2, type: 'malus' });
    });

    it('zero punti conta come bonus', () => {
        const result = collectBonusDefinitions(bonuses, { label: 'Neutro', points: '0' }, null, makeId);
        assert.equal(result.items[2].type, 'bonus');
        assert.equal(result.items[2].points, 0);
    });

    it('i campi con soli spazi contano come vuoti', () => {
        assert.deepEqual(collectBonusDefinitions(bonuses, { label: '  ', points: ' ' }, null, makeId), { items: bonuses });
    });

    it('una bozza a metà o con punti non numerici dà errore e lascia i bonus intatti', () => {
        for (const draft of [
            { label: 'Solo nome', points: '' },
            { label: '', points: '2' },
            { label: 'Punti strani', points: 'abc' },
            { label: 'Solo segno', points: '-' },
        ]) {
            const result = collectBonusDefinitions(bonuses, draft, null, makeId);
            assert.ok(result.error, JSON.stringify(draft));
            assert.deepEqual(result.items, bonuses, JSON.stringify(draft));
        }
    });
});

describe('collectBonusDefinitions: modifica ancora aperta', () => {
    it('applica nome e punti e ricalcola bonus o malus', () => {
        const result = collectBonusDefinitions(bonuses, emptyBonus, { id: 'b1', data: { label: 'Presente!', points: '-3' } }, makeId);
        assert.equal(result.error, undefined);
        assert.deepEqual(result.items[0], { id: 'b1', label: 'Presente!', points: -3, type: 'malus' });
        assert.deepEqual(result.items[1], bonuses[1]);
    });

    it('con nome vuoto o punti non validi dà errore', () => {
        for (const data of [{ label: '', points: '2' }, { label: 'x', points: 'abc' }, { label: 'x', points: '' }]) {
            const result = collectBonusDefinitions(bonuses, emptyBonus, { id: 'b1', data }, makeId);
            assert.ok(result.error, JSON.stringify(data));
            assert.deepEqual(result.items, bonuses);
        }
    });

    it('modifica e nuovo bonus insieme: entrambi salvati', () => {
        const result = collectBonusDefinitions(bonuses, { label: 'Nuovo', points: '1' }, { id: 'b2', data: { label: 'Ritardo lungo', points: '-2' } }, makeId);
        assert.equal(result.items.length, 3);
        assert.equal(result.items[1].label, 'Ritardo lungo');
        assert.equal(result.items[1].points, -2);
        assert.equal(result.items[2].id, 'new-id');
    });

    it('non modifica gli array ricevuti', () => {
        const snapshot = JSON.parse(JSON.stringify(bonuses));
        collectBonusDefinitions(bonuses, { label: 'Nuovo', points: '1' }, { id: 'b1', data: { label: 'x', points: '5' } }, makeId);
        assert.deepEqual(bonuses, snapshot);
    });
});
