import { readFileSync } from 'node:fs';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, setDoc } from 'firebase/firestore';

// Progetto "demo-*": esiste solo nell'emulatore, non può toccare il database vero
const PROJECT_ID = 'demo-bubba';
const RULES = readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8');

// Profili di prova. L'app scrive sempre sia `role` sia `ruolo_globale`;
// i profili "legacy" e "in conflitto" simulano modifiche fatte a mano sul database.
export const PROFILES = {
    admin: { role: 'amministratore', ruolo_globale: 'amministratore' },
    staff: { role: 'staff', ruolo_globale: 'staff' },
    bubba: { role: 'Bubba', ruolo_globale: 'Bubba' },
    pupazzo: { role: 'pupazzo_di_neve', ruolo_globale: 'pupazzo_di_neve' },
    // Senza ruolo (profilo vecchio)
    nullRole: { firstName: 'Senza ruolo' },
    // Solo uno dei due campi
    legacyAdmin: { ruolo_globale: 'amministratore' },
    legacyPupazzo: { role: 'pupazzo_di_neve' },
    // Campi in conflitto: vale ruolo_globale, come nell'app
    staleStaff: { role: 'staff', ruolo_globale: 'pupazzo_di_neve' },
    staleAdmin: { role: 'amministratore', ruolo_globale: 'Bubba' },
};

// Stesso payload che invia addLeagueBonus nell'app
export const validBonus = {
    memberId: 'member-1',
    points: 2,
    reason: 'Callahan',
    date: '2026-01-15',
    leagueType: 'winter',
};

export async function createTestEnv() {
    return initializeTestEnvironment({
        projectId: PROJECT_ID,
        firestore: { rules: RULES },
    });
}

// Scrive dati di partenza saltando le regole
export async function seed(env, writes) {
    await env.withSecurityRulesDisabled(async (context) => {
        const db = context.firestore();
        for (const [path, data] of writes) {
            await setDoc(doc(db, path), data);
        }
    });
}

export const seedProfiles = (env) =>
    seed(env, Object.entries(PROFILES).map(([uid, data]) => [`users/${uid}`, data]));

// Firestore visto da un utente (uid) oppure da un utente non autenticato (null)
export const dbAs = (env, uid) =>
    uid
        ? env.authenticatedContext(uid).firestore()
        : env.unauthenticatedContext().firestore();
