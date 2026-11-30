import type { GlobalRole } from './AuthContext';

const BASE_ROLE = 'Bubba';

type RoleInfo = { label: string; emoji: string; description: string };

// Nomi e descrizioni mostrati nell'avviso di ruolo, indicizzati per valore salvato in users/{uid}.role
export const ROLE_INFO: Record<string, RoleInfo> = {
    amministratore: {
        label: 'Observer',
        emoji: '👑',
        description: "Puoi gestire gli utenti e i ruoli e modificare tutto nell'app.",
    },
    staff: {
        label: 'Game Advisor',
        emoji: '📋',
        description: 'Puoi modificare presenze, calendario, roster, Lega e analisi delle partite.',
    },
    pupazzo_di_neve: {
        label: 'Pupazzo di Neve',
        emoji: '❄️',
        description: "Oltre a consultare l'app, puoi aggiungere ed eliminare i bonus e i malus della Winter League.",
    },
    [BASE_ROLE]: {
        label: 'Bubba',
        emoji: '🥏',
        description: "Puoi consultare l'app senza modificare i dati.",
    },
};

export type RoleNotice = {
    role: string;        // ruolo da segnare come visto quando la persona chiude l'avviso
    emoji: string;
    title: string;
    message: string;
    description: string;
};

export const normalizeRole = (role: GlobalRole): string => role ?? BASE_ROLE;

// Decide se mostrare l'avviso. `seenRole` è l'ultimo ruolo che la persona ha già letto (users/{uid}.roleSeen).
// - ruolo diverso da utente base e mai visto: avviso (vale anche per chi aveva già un ruolo prima di questa funzione)
// - ruolo cambiato rispetto all'ultimo visto: avviso, anche se si torna a utente base
// - utente base che non ha mai avuto un altro ruolo: nessun avviso
export const getRoleNotice = (role: GlobalRole, seenRole?: string | null): RoleNotice | null => {
    const current = normalizeRole(role);
    if (current === seenRole) return null;
    if (current === BASE_ROLE && !seenRole) return null;

    const info = ROLE_INFO[current] ?? { label: current, emoji: '👤', description: '' };
    const changed = !!seenRole;

    return {
        role: current,
        emoji: info.emoji,
        title: changed ? 'Il tuo ruolo è cambiato' : 'Il tuo ruolo',
        message: changed
            ? `Il tuo ruolo ora è ${info.emoji} ${info.label}.`
            : `Nell'app hai il ruolo ${info.emoji} ${info.label}.`,
        description: info.description,
    };
};
