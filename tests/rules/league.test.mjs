import { describe, it, before, after, beforeEach } from 'node:test';
import { assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { createTestEnv, seedProfiles, seed, dbAs, validBonus } from './helpers.mjs';

describe('league: bonus e malus', () => {
    let env;
    before(async () => { env = await createTestEnv(); });
    after(async () => { await env.cleanup(); });
    beforeEach(async () => {
        await env.clearFirestore();
        await seedProfiles(env);
        await seed(env, [
            ['league/winter/bonuses/regular', { ...validBonus }],
            ['league/winter/bonuses/presence', { ...validBonus, reason: 'Presenza' }],
            ['league/summer/bonuses/summer1', { ...validBonus, leagueType: 'summer' }],
        ]);
    });

    const at = (uid, ...path) => doc(dbAs(env, uid), ...path);
    const winterBonus = (uid, id) => at(uid, 'league', 'winter', 'bonuses', id);
    const summerBonus = (uid, id) => at(uid, 'league', 'summer', 'bonuses', id);

    describe('lettura', () => {
        it('un utente autenticato legge i bonus', async () => {
            await assertSucceeds(getDoc(winterBonus('bubba', 'regular')));
        });
        it('un utente non autenticato non li legge', async () => {
            await assertFails(getDoc(winterBonus(null, 'regular')));
        });
    });

    describe('Pupazzo di Neve: cosa può fare', () => {
        for (const uid of ['pupazzo', 'legacyPupazzo']) {
            it(`${uid} crea un bonus invernale`, async () => {
                await assertSucceeds(setDoc(winterBonus(uid, 'new1'), validBonus));
            });
            it(`${uid} crea un malus invernale (punti negativi)`, async () => {
                await assertSucceeds(setDoc(winterBonus(uid, 'new2'), { ...validBonus, points: -2, reason: 'Berna' }));
            });
            it(`${uid} elimina un bonus invernale`, async () => {
                await assertSucceeds(deleteDoc(winterBonus(uid, 'regular')));
            });
        }
    });

    describe('Pupazzo di Neve: cosa NON può fare', () => {
        it('non crea una presenza', async () => {
            await assertFails(setDoc(winterBonus('pupazzo', 'new1'), { ...validBonus, reason: 'Presenza' }));
        });
        it('non elimina una presenza', async () => {
            await assertFails(deleteDoc(winterBonus('pupazzo', 'presence')));
        });
        it('non modifica un bonus esistente', async () => {
            await assertFails(updateDoc(winterBonus('pupazzo', 'regular'), { points: 3 }));
        });

        const invalidPayloads = {
            'campo extra': { ...validBonus, extra: 1 },
            'campo mancante': (({ reason, ...rest }) => rest)(validBonus),
            'punti decimali': { ...validBonus, points: 1.5 },
            'punti come testo': { ...validBonus, points: '2' },
            'leagueType estivo nel percorso invernale': { ...validBonus, leagueType: 'summer' },
            'data senza zeri': { ...validBonus, date: '2026-1-5' },
            'data non valida': { ...validBonus, date: 'oggi' },
            'memberId vuoto': { ...validBonus, memberId: '' },
            'motivo vuoto': { ...validBonus, reason: '' },
        };
        for (const [label, payload] of Object.entries(invalidPayloads)) {
            it(`rifiuta un bonus con ${label}`, async () => {
                await assertFails(setDoc(winterBonus('pupazzo', 'bad'), payload));
            });
        }

        it('non crea bonus della lega estiva', async () => {
            await assertFails(setDoc(summerBonus('pupazzo', 'new1'), { ...validBonus, leagueType: 'summer' }));
        });
        it('non elimina bonus della lega estiva', async () => {
            await assertFails(deleteDoc(summerBonus('pupazzo', 'summer1')));
        });
        it('non scrive altre sottoraccolte della lega', async () => {
            await assertFails(setDoc(at('pupazzo', 'league', 'winter', 'rules', 'r1'), { text: 'x' }));
        });
        it('non scrive il documento della lega', async () => {
            await assertFails(setDoc(at('pupazzo', 'league', 'winter'), { x: 1 }));
        });
        it('non scrive lo storico della lega', async () => {
            await assertFails(setDoc(at('pupazzo', 'league_history', 'h1'), { x: 1 }));
        });
        it('non scrive presenze né membri', async () => {
            await assertFails(setDoc(at('pupazzo', 'presenze', 'p1'), { date: '2026-01-15' }));
            await assertFails(setDoc(at('pupazzo', 'members', 'm1'), { firstName: 'x' }));
        });
    });

    describe('staff e admin mantengono i loro permessi', () => {
        for (const uid of ['staff', 'admin', 'legacyAdmin']) {
            it(`${uid} crea una presenza`, async () => {
                await assertSucceeds(setDoc(winterBonus(uid, 'new1'), { ...validBonus, reason: 'Presenza' }));
            });
            it(`${uid} crea un bonus estivo`, async () => {
                await assertSucceeds(setDoc(summerBonus(uid, 'new1'), { ...validBonus, leagueType: 'summer' }));
            });
            it(`${uid} modifica un bonus`, async () => {
                await assertSucceeds(updateDoc(winterBonus(uid, 'regular'), { points: 3 }));
            });
            it(`${uid} elimina una presenza`, async () => {
                await assertSucceeds(deleteDoc(winterBonus(uid, 'presence')));
            });
            it(`${uid} scrive le regole della lega`, async () => {
                await assertSucceeds(setDoc(at(uid, 'league', 'winter', 'rules', 'r1'), { text: 'x' }));
            });
        }
    });

    describe('utenti senza permessi sui bonus', () => {
        for (const uid of ['bubba', 'nullRole', 'staleAdmin', null]) {
            const label = uid ?? 'utente non autenticato';
            it(`${label} non crea bonus`, async () => {
                await assertFails(setDoc(winterBonus(uid, 'new1'), validBonus));
            });
            it(`${label} non elimina bonus`, async () => {
                await assertFails(deleteDoc(winterBonus(uid, 'regular')));
            });
        }
    });

    describe('campi ruolo in conflitto: vale ruolo_globale', () => {
        // staleStaff = { role: 'staff', ruolo_globale: 'pupazzo_di_neve' } -> è un Pupazzo di Neve, non staff
        it('il vecchio role "staff" non dà poteri da staff', async () => {
            await assertFails(setDoc(at('staleStaff', 'league', 'winter', 'rules', 'r1'), { text: 'x' }));
            await assertFails(setDoc(winterBonus('staleStaff', 'new1'), { ...validBonus, reason: 'Presenza' }));
            await assertFails(deleteDoc(winterBonus('staleStaff', 'presence')));
        });
        it('mantiene però i permessi del Pupazzo di Neve', async () => {
            await assertSucceeds(setDoc(winterBonus('staleStaff', 'new1'), validBonus));
        });
        // staleAdmin = { role: 'amministratore', ruolo_globale: 'Bubba' } -> è un Bubba
        it('il vecchio role "amministratore" non dà poteri da admin', async () => {
            await assertFails(setDoc(at('staleAdmin', 'league', 'winter', 'rules', 'r1'), { text: 'x' }));
            await assertFails(setDoc(at('staleAdmin', 'tactical_schemes', 't1'), { name: 'x' }));
        });
    });
});
