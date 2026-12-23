import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Member, RankedItem } from '../../services/firestore';
import { homeStyles as styles } from './homeStyles';
import { snowSurface } from '../snow/snowSurface';
import { medalFor } from './medals';

interface HomeTopAttendanceCardProps {
    topMembers: RankedItem<Member>[];
    stagioneCorrente: string;
    theme: any;
    onPress: () => void;
    onFindEgg: () => void;
}

// Altezza del gradino per posizione: il primo e' il piu' alto
const BASE_HEIGHT = [64, 44, 28];

export const HomeTopAttendanceCard: React.FC<HomeTopAttendanceCardProps> = ({
    topMembers,
    stagioneCorrente,
    theme,
    onPress,
    onFindEgg,
}) => {
    const top = topMembers.slice(0, 3);
    // Il gradino segue la posizione in classifica: i pari merito stanno alla stessa altezza
    // e chi viene dopo scala (1, 1, 3: non c'e' il secondo)
    const hasTies = new Set(top.map(m => m.rank)).size < top.length;
    // Senza pari merito: secondo, primo, terzo. Con pari merito: in ordine, cosi' restano vicini
    const order = (hasTies ? [0, 1, 2] : [1, 0, 2]).filter(i => i < top.length);

    return (
        <TouchableOpacity
            {...snowSurface('card')}
            style={[styles.teamCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <View style={styles.teamHeader}>
                <TouchableOpacity activeOpacity={1} onPress={onFindEgg}>
                    <Text style={[styles.teamTitle, { color: theme.colors.brandText }]}>🏆 Top 3 presenze</Text>
                </TouchableOpacity>
                <Text style={[styles.teamMeta, { color: theme.colors.textSecondary }]}>{stagioneCorrente}</Text>
            </View>
            <View style={styles.podium}>
                {order.map(i => {
                    const item = top[i];
                    const level = Math.min(item.rank, 3) - 1;
                    return (
                        <View key={item.id} style={styles.podiumCol}>
                            <Text style={styles.podiumMedal}>{medalFor(item.rank)}</Text>
                            <Text style={[styles.podiumName, { color: theme.colors.text }]} numberOfLines={1}>
                                {item.nickname ? item.nickname : item.firstName}
                            </Text>
                            <Text style={[styles.podiumCount, { color: theme.colors.textSecondary }]}>
                                {item.attendanceCount} presenze
                            </Text>
                            <View
                                {...snowSurface('step')}
                                style={[
                                    styles.podiumBase,
                                    {
                                        height: BASE_HEIGHT[level],
                                        backgroundColor: level === 0 ? theme.colors.brandSurface : theme.colors.border,
                                    },
                                ]}
                            />
                        </View>
                    );
                })}
            </View>
        </TouchableOpacity>
    );
};
