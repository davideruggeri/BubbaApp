import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { compareStandings, competitionRanks, jerseyOrder } from '../../utils/standings.ts';

const row = (jerseyNumber, points, attendanceCount = 0) => ({ member: { jerseyNumber }, points, attendanceCount });

describe('jerseyOrder', () => {
    it('legge il numero di maglia', () => {
        assert.equal(jerseyOrder('7'), 7);
    });

    it('senza numero o con testo non numerico vale 99', () => {
        assert.equal(jerseyOrder(undefined), 99);
        assert.equal(jerseyOrder(''), 99);
        assert.equal(jerseyOrder('n/d'), 99);
    });
});

describe('compareStandings', () => {
    it('piu punti passa avanti', () => {
        const sorted = [row('1', 10), row('2', 12)].sort(compareStandings);
        assert.deepEqual(sorted.map(r => r.member.jerseyNumber), ['2', '1']);
    });

    it('a parita di punti vince il numero di maglia piu basso', () => {
        const sorted = [row('10', 12), row('3', 12), row('7', 12)].sort(compareStandings);
        assert.deepEqual(sorted.map(r => r.member.jerseyNumber), ['3', '7', '10']);
    });

    it('senza numero di maglia sta dopo chi ce l ha (99)', () => {
        const sorted = [row(undefined, 12), row('50', 12), row('98', 12)].sort(compareStandings);
        assert.deepEqual(sorted.map(r => r.member.jerseyNumber), ['50', '98', undefined]);
    });

    it('a parita di punti e di maglia decidono le presenze', () => {
        const sorted = [row(undefined, 12, 3), row(undefined, 12, 9)].sort(compareStandings);
        assert.deepEqual(sorted.map(r => r.attendanceCount), [9, 3]);
    });
});

describe('competitionRanks', () => {
    it('senza pari merito numera da 1', () => {
        assert.deepEqual(competitionRanks([20, 18, 5]), [1, 2, 3]);
    });

    it('due primi: non c e il secondo, il successivo e terzo', () => {
        assert.deepEqual(competitionRanks([20, 20, 5]), [1, 1, 3]);
    });

    it('pari merito al secondo posto: il successivo e quarto', () => {
        assert.deepEqual(competitionRanks([20, 18, 18, 5]), [1, 2, 2, 4]);
    });

    it('tutti a pari punti sono primi', () => {
        assert.deepEqual(competitionRanks([22, 22, 22]), [1, 1, 1]);
    });

    it('lista vuota', () => {
        assert.deepEqual(competitionRanks([]), []);
    });
});
