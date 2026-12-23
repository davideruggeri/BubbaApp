import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { HallOfFameEntry } from '../../services/firestore';
import { homeStyles as styles } from './homeStyles';
import { snowSurface } from '../snow/snowSurface';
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
            {...snowSurface('card')}
            style={[styles.tourCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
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
                        style={[styles.tourEntry, index > 0 && styles.teamRowDivider, { borderTopColor: theme.colors.border }]}
                    >
                        {medal ? (
                            <Text style={styles.tourMedal}>{medal}</Text>
                        ) : (
                            <Text style={[styles.tourPlace, { color: theme.colors.brandText }]}>{t.placement}</Text>
                        )}
                        <View style={styles.tourInfo}>
                            <Text style={[styles.tourTitle, { color: theme.colors.text }]}>{t.title}</Text>
                            {t.awards && t.awards.length > 0 && (
                                <Text style={[styles.tourAwards, { color: theme.colors.textSecondary }]}>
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
