import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getRoleNotice, normalizeRole, ROLE_INFO } from '../../context/roleNotice.ts';

const KNOWN_ROLES = ['amministratore', 'staff', 'pupazzo_di_neve', 'Bubba', null];
const SEEN_VALUES = [undefined, null, 'amministratore', 'staff', 'pupazzo_di_neve', 'Bubba'];

describe('getRoleNotice: primo accesso con un ruolo già assegnato', () => {
    for (const role of ['amministratore', 'staff', 'pupazzo_di_neve']) {
        it(`${role} senza avvisi precedenti: mostra l'avviso`, () => {
            const notice = getRoleNotice(role, undefined);
            assert.ok(notice);
            assert.equal(notice.role, role);
            assert.equal(notice.title, 'Il tuo ruolo');
            assert.ok(notice.message.includes(ROLE_INFO[role].label));
            assert.ok(notice.description.length > 0);
        });
    }

    it("l'utente base che non ha mai avuto altri ruoli non riceve nessun avviso", () => {
        assert.equal(getRoleNotice('Bubba', undefined), null);
        assert.equal(getRoleNotice('Bubba', null), null);
        assert.equal(getRoleNotice(null, undefined), null);
    });
});

describe("getRoleNotice: ruolo cambiato dall'admin", () => {
    it('da utente base a Game Advisor', () => {
        const notice = getRoleNotice('staff', 'Bubba');
        assert.ok(notice);
        assert.equal(notice.title, 'Il tuo ruolo è cambiato');
        assert.ok(notice.message.includes('Game Advisor'));
        assert.equal(notice.role, 'staff');
    });

    it('da Game Advisor a Pupazzo di Neve', () => {
        const notice = getRoleNotice('pupazzo_di_neve', 'staff');
        assert.ok(notice);
        assert.equal(notice.title, 'Il tuo ruolo è cambiato');
        assert.ok(notice.message.includes('Pupazzo di Neve'));
    });

    it('da Game Advisor a utente base: avvisa anche del ritorno a Bubba', () => {
        const notice = getRoleNotice('Bubba', 'staff');
        assert.ok(notice);
        assert.equal(notice.title, 'Il tuo ruolo è cambiato');
        assert.equal(notice.role, 'Bubba');
        assert.ok(notice.message.includes('Bubba'));
    });

    it('un ruolo nullo (profilo vecchio) conta come utente base', () => {
        const notice = getRoleNotice(null, 'staff');
        assert.ok(notice);
        assert.equal(notice.role, 'Bubba');
    });
});

describe('getRoleNotice: nessun avviso se non è cambiato niente', () => {
    for (const role of ['amministratore', 'staff', 'pupazzo_di_neve', 'Bubba']) {
        it(`${role} già visto`, () => {
            assert.equal(getRoleNotice(role, role), null);
        });
    }

    it('ruolo nullo con Bubba già visto', () => {
        assert.equal(getRoleNotice(null, 'Bubba'), null);
    });
});

describe('getRoleNotice: proprietà', () => {
    it("dopo aver chiuso l'avviso (roleSeen = notice.role) lo stesso ruolo non lo rimostra", () => {
        for (const role of KNOWN_ROLES) {
            for (const seen of SEEN_VALUES) {
                const notice = getRoleNotice(role, seen);
                if (!notice) continue;
                assert.equal(notice.role, normalizeRole(role), `ruolo ${role}, visto ${seen}`);
                assert.equal(getRoleNotice(role, notice.role), null, `ruolo ${role}, visto ${seen}`);
            }
        }
    });

    it('un ruolo sconosciuto mostra comunque un avviso, senza descrizione', () => {
        const notice = getRoleNotice('altro', undefined);
        assert.ok(notice);
        assert.equal(notice.role, 'altro');
        assert.ok(notice.message.includes('altro'));
        assert.equal(notice.description, '');
    });
});
