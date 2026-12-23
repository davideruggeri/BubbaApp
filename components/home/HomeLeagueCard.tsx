import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Member } from '../../services/firestore';
import { homeStyles as styles } from './homeStyles';
import { snowSurface } from '../snow/snowSurface';
import { medalFor } from './medals';
import { competitionRanks } from '../../utils/standings';

interface HomeLeagueCardProps {
    title: string;
    standings: { member: Member; points: number }[];
    theme: any;
    onPress: () => void;
}

export const HomeLeagueCard: React.FC<HomeLeagueCardProps> = ({
    title,
    standings,
    theme,
    onPress,
}) => {
    // Posizioni a pari punti uguali, poi chi segue scala: 1, 1, 3 (non c'e' il secondo)
    const ranks = competitionRanks(standings.map(s => s.points));

    return (
        <TouchableOpacity
            {...snowSurface('card')}
            style={[styles.teamCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <View style={styles.teamHeader}>
                <Text style={[styles.teamTitle, styles.teamTitleCenter, { color: theme.colors.brandText }]}>{title}</Text>
            </View>
            {standings.map(({ member, points }, index) => {
                const medal = medalFor(ranks[index]);
                return (
                    <View
                        key={member.id}
                        style={[styles.teamRow, index > 0 && styles.teamRowDivider, { borderTopColor: theme.colors.border }]}
                    >
                        {medal ? (
                            <Text style={styles.teamRank}>{medal}</Text>
                        ) : (
                            <Text style={[styles.teamRankNumber, { color: theme.colors.textSecondary }]}>{ranks[index]}</Text>
                        )}
                        <Text style={[styles.teamName, { color: theme.colors.text }]} numberOfLines={1}>
                            {member.nickname ? member.nickname : `${member.firstName} ${member.lastName}`}
                            {member.jerseyNumber ? (
                                <Text style={{ color: theme.colors.textSecondary, fontWeight: 'normal' }}>
                                    {' '}
                                    #{member.jerseyNumber}
                                </Text>
                            ) : null}
                        </Text>
                        <Text style={[styles.teamValue, { color: theme.colors.textSecondary }]}>{points} punti</Text>
                    </View>
                );
            })}
        </TouchableOpacity>
    );
};
