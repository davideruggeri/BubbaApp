import { describe, it, before, after, beforeEach } from 'node:test';
import { assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore';
import { createTestEnv, seedProfiles, seed, dbAs } from './helpers.mjs';

describe('altre regole', () => {
    let env;
    before(async () => { env = await createTestEnv(); });
    after(async () => { await env.cleanup(); });
    beforeEach(async () => {
        await env.clearFirestore();
        await seedProfiles(env);
        await seed(env, [['tactical_schemes/t1', { name: 'Schema' }]]);
    });

    const at = (uid, path) => doc(dbAs(env, uid), path);

    describe('tactical_schemes: solo admin', () => {
        it("l'admin legge, crea ed elimina", async () => {
            await assertSucceeds(getDoc(at('admin', 'tactical_schemes/t1')));
            await assertSucceeds(setDoc(at('admin', 'tactical_schemes/t2'), { name: 'Nuovo' }));
            await assertSucceeds(deleteDoc(at('admin', 'tactical_schemes/t1')));
        });
        for (const uid of ['staff', 'bubba', 'pupazzo', 'nullRole', null]) {
            const label = uid ?? 'utente non autenticato';
            it(`${label} non legge né scrive`, async () => {
                await assertFails(getDoc(at(uid, 'tactical_schemes/t1')));
                await assertFails(setDoc(at(uid, 'tactical_schemes/t2'), { name: 'Nuovo' }));
                await assertFails(deleteDoc(at(uid, 'tactical_schemes/t1')));
            });
        }
    });

    describe('impostazione: lettura per tutti, scrittura solo admin', () => {
        for (const path of ['impostazione/stagione_corrente', 'impostazione/League_winter_Dates']) {
            it(`${path}: un utente autenticato legge`, async () => {
                await assertSucceeds(getDoc(at('bubba', path)));
            });
            it(`${path}: scrive solo l'admin`, async () => {
                await assertSucceeds(setDoc(at('admin', path), { x: 1 }));
                for (const uid of ['staff', 'bubba', 'pupazzo']) {
                    await assertFails(setDoc(at(uid, path), { x: 1 }));
                }
            });
        }
    });

    describe('presenze: scrittura solo staff e admin', () => {
        for (const uid of ['staff', 'admin']) {
            it(`${uid} registra una presenza`, async () => {
                await assertSucceeds(setDoc(at(uid, 'presenze/p1'), { date: '2026-01-15', memberId: 'member-1' }));
            });
        }
        for (const uid of ['bubba', 'pupazzo', 'nullRole']) {
            it(`${uid} non registra presenze`, async () => {
                await assertFails(setDoc(at(uid, 'presenze/p1'), { date: '2026-01-15', memberId: 'member-1' }));
            });
        }
        it('tutti gli utenti autenticati le leggono', async () => {
            await assertSucceeds(getDoc(at('bubba', 'presenze/p1')));
        });
    });

    describe('raccolte non previste: sola lettura per tutti, anche per admin', () => {
        it('un utente autenticato legge', async () => {
            await assertSucceeds(getDoc(at('bubba', 'raccolta_sconosciuta/x')));
        });
        it('nessuno scrive, nemmeno l\'admin', async () => {
            await assertFails(setDoc(at('admin', 'raccolta_sconosciuta/x'), { a: 1 }));
        });
    });
});
