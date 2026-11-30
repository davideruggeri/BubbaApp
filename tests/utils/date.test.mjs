import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

// Il fuso va impostato prima di creare qualsiasi Date: i test descrivono il comportamento in Italia
process.env.TZ = 'Europe/Rome';

const { toLocalISODate, isChristmasPeriod } = await import('../../utils/date.ts');
const { getSeasonStartDate, getSeasonEndDate } = await import('../../services/firestore/utils.ts');

describe('toLocalISODate (fuso Europe/Rome)', () => {
    it('il fuso dei test è davvero quello italiano', () => {
        // Gennaio: UTC+1, quindi l'offset in minuti è -60
        assert.equal(new Date(2026, 0, 15).getTimezoneOffset(), -60);
    });

    it('subito dopo mezzanotte dà il giorno locale, non quello UTC', () => {
        const date = new Date(2026, 0, 15, 0, 30); // 15 gennaio, 00:30 a Roma = 14 gennaio 23:30 UTC
        assert.equal(date.toISOString().split('T')[0], '2026-01-14'); // il comportamento che causava il bug
        assert.equal(toLocalISODate(date), '2026-01-15');
    });

    it('a fine giornata resta lo stesso giorno', () => {
        assert.equal(toLocalISODate(new Date(2026, 0, 15, 23, 59, 59)), '2026-01-15');
    });

    it('in estate (UTC+2) la mezzanotte locale è ancora il giorno locale', () => {
        const date = new Date(2026, 7, 31, 0, 0); // 31 agosto 00:00 a Roma = 30 agosto 22:00 UTC
        assert.equal(date.toISOString().split('T')[0], '2026-08-30');
        assert.equal(toLocalISODate(date), '2026-08-31');
    });

    it('senza argomenti usa il giorno di oggi', () => {
        const now = new Date();
        const expected = [
            now.getFullYear(),
            String(now.getMonth() + 1).padStart(2, '0'),
            String(now.getDate()).padStart(2, '0'),
        ].join('-');
        assert.equal(toLocalISODate(), expected);
    });

    it('aggiunge lo zero a mese e giorno a una cifra', () => {
        assert.equal(toLocalISODate(new Date(2026, 2, 5)), '2026-03-05');
    });
});

describe('isChristmasPeriod', () => {
    it('il 30 novembre è ancora fuori, dal 1 dicembre è dentro', () => {
        assert.equal(isChristmasPeriod(new Date(2026, 10, 30, 23, 59)), false);
        assert.equal(isChristmasPeriod(new Date(2026, 11, 1, 0, 0)), true);
    });

    it('dicembre intero è dentro, fino al 31', () => {
        assert.equal(isChristmasPeriod(new Date(2026, 11, 31, 23, 59)), true);
    });

    it("gennaio è dentro fino all'8, il 9 è fuori", () => {
        assert.equal(isChristmasPeriod(new Date(2027, 0, 1)), true);
        assert.equal(isChristmasPeriod(new Date(2027, 0, 8, 23, 59)), true);
        assert.equal(isChristmasPeriod(new Date(2027, 0, 9)), false);
    });

    it('nel resto dell’anno è fuori', () => {
        assert.equal(isChristmasPeriod(new Date(2026, 6, 15)), false);
    });
});

describe('confini della stagione', () => {
    it('la stagione 2025-2026 va dal 1 settembre 2025 al 31 agosto 2026', () => {
        assert.equal(toLocalISODate(getSeasonStartDate('2025-2026')), '2025-09-01');
        assert.equal(toLocalISODate(getSeasonEndDate('2025-2026')), '2026-08-31');
    });

    it("toISOString() sposterebbe i confini: l'inizio al 31 agosto e la fine, a mezzanotte, al 30 agosto", () => {
        const start = getSeasonStartDate('2025-2026'); // 1 settembre 00:00 locale
        assert.equal(start.toISOString().split('T')[0], '2025-08-31');
        // Come costruiva la fine stagione il vecchio codice: le presenze del 31 agosto restavano fuori
        const oldEnd = new Date(2026, 7, 31);
        assert.equal(oldEnd.toISOString().split('T')[0], '2026-08-30');
    });
});
