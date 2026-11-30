import { describe, it, before, after, beforeEach } from 'node:test';
import { assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { createTestEnv, seedProfiles, dbAs } from './helpers.mjs';

describe('users: profili e ruoli', () => {
    let env;
    before(async () => { env = await createTestEnv(); });
    after(async () => { await env.cleanup(); });
    beforeEach(async () => {
        await env.clearFirestore();
        await seedProfiles(env);
    });

    const user = (uid, path) => doc(dbAs(env, uid), path);

    describe('lettura', () => {
        it('un utente autenticato legge i profili', async () => {
            await assertSucceeds(getDoc(user('bubba', 'users/admin')));
        });
        it('un utente non autenticato non legge nulla', async () => {
            await assertFails(getDoc(user(null, 'users/admin')));
        });
    });

    describe('registrazione (creazione del proprio profilo)', () => {
        it('con ruolo Bubba', async () => {
            await assertSucceeds(setDoc(user('newuser', 'users/newuser'), { email: 'a@b.it', role: 'Bubba', isDisabled: false }));
        });
        it('senza ruolo', async () => {
            await assertSucceeds(setDoc(user('newuser', 'users/newuser'), { email: 'a@b.it' }));
        });
        for (const role of ['amministratore', 'staff', 'pupazzo_di_neve']) {
            it(`non può nascere con role "${role}"`, async () => {
                await assertFails(setDoc(user('newuser', 'users/newuser'), { email: 'a@b.it', role }));
            });
        }
        it('non può nascere con ruolo_globale', async () => {
            await assertFails(setDoc(user('newuser', 'users/newuser'), { email: 'a@b.it', ruolo_globale: 'amministratore' }));
        });
        it('non può nascere già collegato a un membro', async () => {
            await assertFails(setDoc(user('newuser', 'users/newuser'), { email: 'a@b.it', role: 'Bubba', memberId: 'member-1' }));
        });
        it('non può nascere disattivato', async () => {
            await assertFails(setDoc(user('newuser', 'users/newuser'), { email: 'a@b.it', role: 'Bubba', isDisabled: true }));
        });
        it('non può creare il profilo di un altro utente', async () => {
            await assertFails(setDoc(user('newuser', 'users/other'), { email: 'a@b.it', role: 'Bubba' }));
        });
    });

    describe('aggiornamento del proprio profilo', () => {
        it('può cambiare i dati base', async () => {
            await assertSucceeds(updateDoc(user('bubba', 'users/bubba'), { nickname: 'Nuovo' }));
        });
        for (const [uid, field, value] of [
            ['bubba', 'role', 'amministratore'],
            ['bubba', 'ruolo_globale', 'amministratore'],
            ['bubba', 'memberId', 'member-1'],
            ['bubba', 'isDisabled', true],
            ['pupazzo', 'role', 'amministratore'],
            ['staff', 'ruolo_globale', 'amministratore'],
        ]) {
            it(`${uid} non può cambiare "${field}" da solo`, async () => {
                await assertFails(updateDoc(user(uid, `users/${uid}`), { [field]: value }));
            });
        }
        it('può segnare il proprio ruolo come letto (roleSeen)', async () => {
            await assertSucceeds(updateDoc(user('staff', 'users/staff'), { roleSeen: 'staff' }));
            await assertSucceeds(updateDoc(user('bubba', 'users/bubba'), { roleSeen: 'Bubba' }));
        });
        it('non può segnare come letto il ruolo di un altro utente', async () => {
            await assertFails(updateDoc(user('bubba', 'users/staff'), { roleSeen: 'staff' }));
        });
        it('non può modificare il profilo di un altro utente', async () => {
            await assertFails(updateDoc(user('bubba', 'users/staff'), { nickname: 'x' }));
        });
    });

    describe('assegnazione dei ruoli', () => {
        const toPupazzo = { role: 'pupazzo_di_neve', ruolo_globale: 'pupazzo_di_neve' };

        for (const uid of ['admin', 'legacyAdmin']) {
            it(`${uid} può assegnare il ruolo Pupazzo di Neve`, async () => {
                await assertSucceeds(updateDoc(user(uid, 'users/bubba'), toPupazzo));
            });
        }
        for (const uid of ['staff', 'pupazzo', 'bubba', 'nullRole', 'staleAdmin']) {
            it(`${uid} non può assegnare ruoli`, async () => {
                await assertFails(updateDoc(user(uid, 'users/bubba'), toPupazzo));
            });
        }
    });

    describe('eliminazione', () => {
        it("l'admin può eliminare un profilo", async () => {
            await assertSucceeds(deleteDoc(user('admin', 'users/bubba')));
        });
        for (const uid of ['bubba', 'staff', 'pupazzo']) {
            it(`${uid} non può eliminare il proprio profilo`, async () => {
                await assertFails(deleteDoc(user(uid, `users/${uid}`)));
            });
        }
    });
});
