import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { Event } from '../../services/firestore';
import { homeStyles as styles } from './homeStyles';
import { SectionRibbon } from './SectionRibbon';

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
    const meta = end ? `${type} · fino al ${end.day} ${end.month}` : type;

    return (
        <TouchableOpacity style={styles.flatSection} onPress={onPress} activeOpacity={0.7}>
            <SectionRibbon
                label="📅 Prossimo evento"
                color={theme.colors.brand}
                textColor="#FFFFFF"
                lineColor={theme.colors.border}
                onPress={onFindEgg}
            />
            {start && (
                <Text style={[styles.eventBigDate, { color: theme.colors.brandText }]}>
                    {start.day} {start.month}
                </Text>
            )}
            <Text style={[styles.eventBigTitle, { color: theme.colors.text }]}>{nextEvent.title}</Text>
            <Text style={[styles.eventBigType, { color: theme.colors.textSecondary }]}>{meta}</Text>
        </TouchableOpacity>
    );
};
