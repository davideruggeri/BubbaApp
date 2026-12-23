import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Event } from '../../services/firestore';
import { homeStyles as styles } from './homeStyles';
import { snowSurface } from '../snow/snowSurface';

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

    // "5" / "5-6 dicembre" / "30-2 nov-dic" quando l'evento attraversa due mesi
    let dayText = start ? String(start.day) : '';
    let monthText = start ? start.month : '';
    if (start && end && !(end.day === start.day && end.month === start.month)) {
        dayText = `${start.day}-${end.day}`;
        if (end.month !== start.month) {
            monthText = `${start.month.slice(0, 3)}-${end.month.slice(0, 3)}`;
        }
    }

    return (
        <TouchableOpacity
            {...snowSurface('card', true)}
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
                        <Text style={styles.eventHeroDay}>{dayText}</Text>
                        <Text style={styles.eventHeroMonth}>{monthText}</Text>
                    </View>
                )}
                <View style={styles.eventHeroInfo}>
                    <Text style={styles.eventHeroTitle}>{nextEvent.title}</Text>
                    <Text style={styles.eventHeroType}>{type}</Text>                </View>
            </View>
        </TouchableOpacity>
    );
};
