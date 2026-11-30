import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildPastLeague } from '../../components/league/buildPastLeague.ts';

// Copia fedele del codice che c'era in linea in handleArchiveLeague e handleArchiveAndResetLeague
function legacyBuild(leagueType, leagueDates, standings, bonuses) {
    const top3 = standings.slice(0, 3);
    const winnerId = top3.length > 0 ? top3[0].member.id : '';
    const leagueBonuses = bonuses.filter(b =>
        (!leagueDates.startDate || b.date >= leagueDates.startDate) &&
        (!leagueDates.endDate || b.date <= leagueDates.endDate)
    );
    return {
        id: `${leagueType}_${leagueDates.endDate.split('-')[0]}`,
        name: `${leagueType === 'winter' ? 'Winter' : 'Summer'} League ${leagueDates.endDate.split('-')[0]}`,
        startDate: leagueDates.startDate,
        endDate: leagueDates.endDate,
        type: leagueType,
        winnerId: winnerId,
        totalParticipants: standings.length,
        bonuses: leagueBonuses,
        standings: standings.map((s, index) => ({
            id: s.member.id,
            name: s.member.nickname || s.member.firstName,
            points: s.points,
            attendanceCount: s.attendanceCount,
            bonusPoints: s.bonusPoints,
            // pari punti = stessa posizione, chi segue scala (1, 2, 2, 4)
            rank: standings.findIndex(x => x.points === s.points) + 1
        }))
    };
}

const item = (id, firstName, nickname, points, attendanceCount, bonusPoints) => ({
    member: { id, firstName, nickname },
    points, attendanceCount, attendanceCountCampo: attendanceCount, attendanceCountGym: 0, bonusPoints,
});

const bonus = (id, date, points = 1) => ({ id, memberId: 'm1', date, points, reason: 'Test', leagueType: 'winter' });

const dates = { startDate: '2025-11-01', endDate: '2026-03-31' };

const standings = [
    item('m1', 'Anna', 'Ani', 20, 8, 4),
    item('m2', 'Bruno', '', 18, 9, 0),     // senza nickname: usa il nome
    item('m3', 'Carla', 'Cari', 18, 7, 4),
    item('m4', 'Dario', 'Dado', 5, 2, 1),
];

const bonuses = [
    bonus('b1', '2025-10-31'),  // prima dell'inizio: escluso
    bonus('b2', '2025-11-01'),  // primo giorno: incluso
    bonus('b3', '2026-01-15'),
    bonus('b4', '2026-03-31'),  // ultimo giorno: incluso
    bonus('b5', '2026-04-01'),  // dopo la fine: escluso
];

describe('buildPastLeague', () => {
    it('produce lo stesso oggetto del codice precedente (inverno)', () => {
        assert.deepEqual(buildPastLeague('winter', dates, standings, bonuses), legacyBuild('winter', dates, standings, bonuses));
    });

    it('produce lo stesso oggetto del codice precedente (estate)', () => {
        const summer = { startDate: '2026-05-01', endDate: '2026-08-31' };
        assert.deepEqual(buildPastLeague('summer', summer, standings, bonuses), legacyBuild('summer', summer, standings, bonuses));
    });

    it('con classifica vuota non ha vincitore e nessun partecipante', () => {
        const result = buildPastLeague('winter', dates, [], bonuses);
        assert.deepEqual(result, legacyBuild('winter', dates, [], bonuses));
        assert.equal(result.winnerId, '');
        assert.equal(result.totalParticipants, 0);
    });

    it('con un solo partecipante lo indica come vincitore', () => {
        const single = [item('m9', 'Elena', 'Ele', 3, 1, 0)];
        const result = buildPastLeague('winter', dates, single, []);
        assert.deepEqual(result, legacyBuild('winter', dates, single, []));
        assert.equal(result.winnerId, 'm9');
    });

    it("id e nome usano l'anno della fine", () => {
        const result = buildPastLeague('winter', dates, standings, bonuses);
        assert.equal(result.id, 'winter_2026');
        assert.equal(result.name, 'Winter League 2026');
    });

    it("include i bonus del primo e dell'ultimo giorno, esclude quelli fuori date", () => {
        const ids = buildPastLeague('winter', dates, standings, bonuses).bonuses.map(b => b.id);
        assert.deepEqual(ids, ['b2', 'b3', 'b4']);
    });

    it('numera la classifica da 1, i pari punti hanno la stessa posizione, e usa il nome se manca il nickname', () => {
        const result = buildPastLeague('winter', dates, standings, bonuses);
        assert.deepEqual(result.standings.map(s => s.rank), [1, 2, 2, 4]);
        assert.equal(result.standings[0].name, 'Ani');
        assert.equal(result.standings[1].name, 'Bruno');
        assert.equal(result.winnerId, 'm1');
    });
});
