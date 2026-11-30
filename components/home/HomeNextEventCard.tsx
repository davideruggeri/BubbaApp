import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Event } from '../../services/firestore';
import { homeStyles as styles } from './homeStyles';

interface HomeNextEventCardProps {
    nextEvent: Event;
    theme: any;
    onPress: () => void;
    onFindEgg: () => void;
}

const MONTHS = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];

// "2026-10-12" -> { day: 12, month: 'ottobre' }
const parseDate = (dateString?: string) => {
    if (!dateString) return null;
    const [, month, day] = dateString.split('-');
    return { day: parseInt(day, 10), month: MONTHS[parseInt(month, 10) - 1] ?? '' };
};

const translateType = (type: string) => {
    switch (type) {
        case 'training':
        case 'Campo':
        case 'Palestra':
            return 'Allenamento';
        case 'match':
            return 'Amichevole';
        case 'championship':
            return 'Campionato';
        case 'tournament':
            return 'Torneo';
        case 'social':
            return 'Riunione di squadra';
        case 'other':
            return 'Altro';
        case 'birthday':
            return 'Compleanno';
        default:
            return type.charAt(0).toUpperCase() + type.slice(1);
    }
};

export const HomeNextEventCard: React.FC<HomeNextEventCardProps> = ({
    nextEvent,
    theme,
    onPress,
    onFindEgg,
}) => {
    const start = parseDate(nextEvent.date);
    const end = parseDate(nextEvent.endDate);
    const type = translateType(nextEvent.type);

    return (
        <TouchableOpacity
            style={[styles.eventHero, { backgroundColor: theme.colors.brand }]}
            onPress={onPress}
            activeOpacity={0.85}
        >
            <TouchableOpacity activeOpacity={1} onPress={onFindEgg}>
                <Text style={styles.eventHeroLabel}>📅 Prossimo evento</Text>
            </TouchableOpacity>
            <View style={styles.eventHeroRow}>
                {start && (
                    <View style={styles.eventHeroDate}>
                        <Text style={styles.eventHeroDay}>{start.day}</Text>
                        <Text style={styles.eventHeroMonth}>{start.month}</Text>
                    </View>
                )}
                <View style={styles.eventHeroInfo}>
                    <Text style={styles.eventHeroTitle}>{nextEvent.title}</Text>
                    <Text style={styles.eventHeroType}>{type}</Text>
                    {end && <Text style={styles.eventHeroType}>fino al {end.day} {end.month}</Text>}
                </View>
            </View>
        </TouchableOpacity>
    );
};
