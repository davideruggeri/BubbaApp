import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mapUserProfile, resolveGlobalRole } from '../../context/userProfile.ts';

// Copia fedele del codice che c'era in linea in AuthContext
function legacyRole(data) {
    let globalRole = null;
    if (data.ruolo_globale !== undefined) {
        globalRole = data.ruolo_globale;
    } else if (data.role !== undefined) {
        globalRole = data.role;
    }
    return globalRole;
}

function legacyProfile(uid, email, data) {
    return {
        uid,
        email: email ?? "",
        firstName: data.firstName || "",
        lastName: data.lastName || "",
        nickname: data.nickname || "",
        nome: data.nome || "",
        role: legacyRole(data),
        theme: data.theme || 'light',
        memberId: data.memberId || undefined,
        roleSeen: data.roleSeen || undefined,
    };
}

const roleCases = {
    'nessun campo': {},
    'solo role': { role: 'staff' },
    'solo ruolo_globale': { ruolo_globale: 'amministratore' },
    'ruolo_globale prevale su role': { role: 'staff', ruolo_globale: 'pupazzo_di_neve' },
    'ruolo_globale uguale a role': { role: 'Bubba', ruolo_globale: 'Bubba' },
    'ruolo_globale nullo prevale su role': { role: 'staff', ruolo_globale: null },
    'role nullo': { role: null },
    'ruolo non previsto': { role: 'altro' },
};

describe('resolveGlobalRole', () => {
    for (const [label, data] of Object.entries(roleCases)) {
        it(`${label}: come il codice precedente`, () => {
            assert.equal(resolveGlobalRole(data), legacyRole(data));
        });
    }

    it('ruolo_globale prevale su role', () => {
        assert.equal(resolveGlobalRole({ role: 'staff', ruolo_globale: 'pupazzo_di_neve' }), 'pupazzo_di_neve');
    });

    it('senza nessun campo il ruolo è nullo', () => {
        assert.equal(resolveGlobalRole({}), null);
    });
});

describe('mapUserProfile', () => {
    it('profilo completo: come il codice precedente', () => {
        const data = {
            firstName: 'Anna', lastName: 'Rossi', nickname: 'Ani', nome: 'Anna R.',
            role: 'staff', ruolo_globale: 'staff', theme: 'dark', memberId: 'member-1',
        };
        assert.deepEqual(mapUserProfile('u1', 'anna@example.com', data), legacyProfile('u1', 'anna@example.com', data));
    });

    it('documento vuoto: valori predefiniti', () => {
        const profile = mapUserProfile('u2', 'b@example.com', {});
        assert.deepEqual(profile, legacyProfile('u2', 'b@example.com', {}));
        assert.equal(profile.theme, 'light');
        assert.equal(profile.role, null);
        assert.equal(profile.memberId, undefined);
    });

    it('roleSeen viene riportato nel profilo', () => {
        assert.equal(mapUserProfile('u6', 'e@example.com', { roleSeen: 'staff' }).roleSeen, 'staff');
        assert.equal(mapUserProfile('u6', 'e@example.com', {}).roleSeen, undefined);
    });

    it('email nulla diventa stringa vuota', () => {
        assert.equal(mapUserProfile('u3', null, {}).email, '');
    });

    it('memberId vuoto diventa undefined', () => {
        assert.equal(mapUserProfile('u4', 'c@example.com', { memberId: '' }).memberId, undefined);
    });

    for (const [label, data] of Object.entries(roleCases)) {
        it(`ruolo (${label}): come il codice precedente`, () => {
            assert.deepEqual(mapUserProfile('u5', 'd@example.com', data), legacyProfile('u5', 'd@example.com', data));
        });
    }
});
