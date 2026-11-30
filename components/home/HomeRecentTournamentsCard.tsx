import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { HallOfFameEntry } from '../../services/firestore';
import { homeStyles as styles } from './homeStyles';
import { medalFor } from './medals';

interface HomeRecentTournamentsCardProps {
    recentTournaments: HallOfFameEntry[];
    theme: any;
    onPress: () => void;
    onFindEgg: () => void;
}

export const HomeRecentTournamentsCard: React.FC<HomeRecentTournamentsCardProps> = ({
    recentTournaments,
    theme,
    onPress,
    onFindEgg,
}) => {
    return (
        <TouchableOpacity
            style={[styles.teamCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <View style={styles.teamHeader}>
                <TouchableOpacity activeOpacity={1} onPress={onFindEgg}>
                    <Text style={[styles.teamTitle, { color: theme.colors.brandText }]}>🏅 Ultimi tornei</Text>
                </TouchableOpacity>
            </View>
            {recentTournaments.map((t, index) => {
                const place = parseInt(t.placement.trim(), 10);
                const medal = Number.isNaN(place) ? null : medalFor(place);
                return (
                    <View
                        key={t.id}
                        style={[styles.teamRow, index > 0 && styles.teamRowDivider, { borderTopColor: theme.colors.border }]}
                    >
                        {medal ? (
                            <Text style={styles.teamRank}>{medal}</Text>
                        ) : (
                            <Text style={[styles.teamRankNumber, { color: theme.colors.textSecondary }]}>
                                {t.placement}
                            </Text>
                        )}
                        <View style={{ flex: 1 }}>
                            <Text style={[styles.teamName, { color: theme.colors.text }]}>{t.title}</Text>
                            {t.awards && t.awards.length > 0 && (
                                <Text style={[styles.teamSub, { color: theme.colors.textSecondary }]}>
                                    {t.awards.join(', ')}
                                </Text>
                            )}
                        </View>
                    </View>
                );
            })}
        </TouchableOpacity>
    );
};
