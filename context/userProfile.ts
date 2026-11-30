import type { GlobalRole, UserProfile } from './AuthContext';

// ruolo_globale (modifiche manuali e profili vecchi) ha la precedenza su role.
// Le regole Firestore (effectiveRole) seguono la stessa precedenza.
export const resolveGlobalRole = (data: Record<string, any>): GlobalRole => {
    if (data.ruolo_globale !== undefined) return data.ruolo_globale as GlobalRole;
    if (data.role !== undefined) return data.role as GlobalRole;
    return null;
};

export const mapUserProfile = (
    uid: string,
    email: string | null,
    data: Record<string, any>
): NonNullable<UserProfile> => ({
    uid,
    email: email ?? "",
    firstName: data.firstName || "",
    lastName: data.lastName || "",
    nickname: data.nickname || "",
    nome: data.nome || "",
    role: resolveGlobalRole(data),
    theme: data.theme || 'light',
    memberId: data.memberId || undefined,
    roleSeen: data.roleSeen || undefined,
});
