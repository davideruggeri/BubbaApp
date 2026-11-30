import React, { useState } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getRoleNotice } from '../context/roleNotice';

// Avvisa la persona quando il suo ruolo è cambiato, o la prima volta se ha già un ruolo diverso da utente base.
// Alla chiusura salva il ruolo letto in users/{uid}.roleSeen, così l'avviso compare una volta sola.
export default function RoleNoticeModal() {
    const { firebaseUser, userProfile, loading } = useAuth();
    const { theme } = useTheme();
    const [dismissed, setDismissed] = useState<{ uid: string; role: string } | null>(null);

    const uid = firebaseUser?.uid;
    const notice = !loading && uid && userProfile
        ? getRoleNotice(userProfile.role, userProfile.roleSeen)
        : null;
    const isDismissed = !!notice && dismissed?.uid === uid && dismissed?.role === notice.role;

    if (!notice || !uid || isDismissed) return null;

    const handleConfirm = async () => {
        // Chiude subito; se il salvataggio fallisce l'avviso tornerà al prossimo accesso
        setDismissed({ uid, role: notice.role });
        try {
            await updateDoc(doc(db, 'users', uid), { roleSeen: notice.role });
        } catch (error) {
            console.error('Errore salvataggio roleSeen:', error);
        }
    };

    return (
        <Modal visible transparent animationType="fade" onRequestClose={handleConfirm}>
            <View style={styles.overlay}>
                <View style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
                    <Text style={styles.emoji}>{notice.emoji}</Text>
                    <Text style={[styles.title, { color: theme.colors.text }]}>{notice.title}</Text>
                    <Text style={[styles.message, { color: theme.colors.text }]}>{notice.message}</Text>
                    {!!notice.description && (
                        <Text style={[styles.description, { color: theme.colors.textSecondary }]}>{notice.description}</Text>
                    )}
                    <TouchableOpacity
                        style={[styles.button, { backgroundColor: theme.colors.primary }]}
                        onPress={handleConfirm}
                        activeOpacity={0.8}
                        accessibilityRole="button"
                        accessibilityLabel="Ho capito"
                    >
                        <Text style={styles.buttonText}>Ho capito</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.55)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    card: {
        width: '100%',
        maxWidth: 380,
        borderRadius: 20,
        borderWidth: 1,
        padding: 24,
        alignItems: 'center',
    },
    emoji: {
        fontSize: 48,
        marginBottom: 8,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 10,
        textAlign: 'center',
    },
    message: {
        fontSize: 16,
        fontWeight: '600',
        textAlign: 'center',
        marginBottom: 8,
    },
    description: {
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 20,
    },
    button: {
        alignSelf: 'stretch',
        paddingVertical: 13,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 4,
    },
    buttonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
});
