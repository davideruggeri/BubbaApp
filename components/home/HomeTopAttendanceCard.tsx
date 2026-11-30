import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Member, RankedItem } from '../../services/firestore';
import { homeStyles as styles } from './homeStyles';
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
    // Livello del gradino per posizione in classifica: i pari merito stanno alla stessa altezza
    const levels = Array.from(new Set(top.map(m => m.rank))).sort((a, b) => a - b);
    const hasTies = levels.length < top.length;
    // Senza pari merito: secondo, primo, terzo. Con pari merito: in ordine, cosi' restano vicini
    const order = (hasTies ? [0, 1, 2] : [1, 0, 2]).filter(i => i < top.length);

    return (
        <TouchableOpacity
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
                    const level = levels.indexOf(item.rank);
                    return (
                        <View key={item.id} style={styles.podiumCol}>
                            <Text style={styles.podiumMedal}>{medalFor(level + 1)}</Text>
                            <Text style={[styles.podiumName, { color: theme.colors.text }]} numberOfLines={1}>
                                {item.nickname ? item.nickname : item.firstName}
                            </Text>
                            <Text style={[styles.podiumCount, { color: theme.colors.textSecondary }]}>
                                {item.attendanceCount} presenze
                            </Text>
                            <View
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
