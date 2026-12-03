import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { sortBonusDefinitions, moveBonusDefinition } from '../../components/league/bonusOrder.ts';

const defs = [
    { id: 'b1', label: 'Zeta', points: 2, type: 'bonus' },
    { id: 'm1', label: 'Ritardo', points: -1, type: 'malus' },
    { id: 'b2', label: 'alfa', points: 1, type: 'bonus' },
    { id: 'm2', label: 'Assenza', points: -2, type: 'malus' },
    { id: 'b3', label: 'Beta', points: 3, type: 'bonus' },
];
const ids = (list) => list.map(d => d.id);

describe('sortBonusDefinitions', () => {
    it('manual lascia l\'ordine dell\'array', () => {
        assert.deepEqual(ids(sortBonusDefinitions(defs, 'manual')), ['b1', 'm1', 'b2', 'm2', 'b3']);
    });

    it('alpha ordina per etichetta senza distinguere maiuscole', () => {
        assert.deepEqual(ids(sortBonusDefinitions(defs, 'alpha')), ['b2', 'm2', 'b3', 'm1', 'b1']);
    });

    it('non muta l\'input', () => {
        const copy = JSON.parse(JSON.stringify(defs));
        sortBonusDefinitions(defs, 'alpha');
        sortBonusDefinitions(defs, 'manual');
        assert.deepEqual(defs, copy);
    });
});

describe('moveBonusDefinition', () => {
    it('sposta su scambiando con il precedente dello stesso type', () => {
        assert.deepEqual(ids(moveBonusDefinition(defs, 'b2', -1)), ['b2', 'm1', 'b1', 'm2', 'b3']);
    });

    it('sposta giu scambiando con il successivo dello stesso type', () => {
        assert.deepEqual(ids(moveBonusDefinition(defs, 'b2', 1)), ['b1', 'm1', 'b3', 'm2', 'b2']);
    });

    it('non sposta le voci dell\'altro type', () => {
        const result = moveBonusDefinition(defs, 'm1', 1);
        assert.deepEqual(ids(result), ['b1', 'm2', 'b2', 'm1', 'b3']);
        assert.deepEqual(result.filter(d => d.type === 'bonus').map(d => d.id), ['b1', 'b2', 'b3']);
    });

    it('ai bordi restituisce l\'array invariato', () => {
        assert.deepEqual(ids(moveBonusDefinition(defs, 'b1', -1)), ids(defs));
        assert.deepEqual(ids(moveBonusDefinition(defs, 'b3', 1)), ids(defs));
        assert.deepEqual(ids(moveBonusDefinition(defs, 'm1', -1)), ids(defs));
        assert.deepEqual(ids(moveBonusDefinition(defs, 'm2', 1)), ids(defs));
    });

    it('id inesistente: array invariato', () => {
        assert.deepEqual(ids(moveBonusDefinition(defs, 'nope', 1)), ids(defs));
    });

    it('non muta l\'input', () => {
        const copy = JSON.parse(JSON.stringify(defs));
        moveBonusDefinition(defs, 'b2', -1);
        assert.deepEqual(defs, copy);
    });
});
