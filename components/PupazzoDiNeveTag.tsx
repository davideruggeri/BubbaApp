import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface PupazzoDiNeveTagProps {
    size?: 'small' | 'regular';
}

// Colori fissi: restano leggibili sia in tema chiaro sia scuro
const SNOW_BACKGROUND = '#E1F5FE';
const SNOW_BORDER = '#4FC3F7';
const SNOW_TEXT = '#01579B';

export const PupazzoDiNeveTag: React.FC<PupazzoDiNeveTagProps> = ({ size = 'regular' }) => {
    const isSmall = size === 'small';
    return (
        <View
            style={[styles.tag, isSmall && styles.tagSmall]}
            accessible
            accessibilityLabel="Ruolo: Pupazzo di Neve"
        >
            <Text style={[styles.text, isSmall && styles.textSmall]}>❄️ Pupazzo di Neve</Text>
        </View>
    );
};

export default PupazzoDiNeveTag;

const styles = StyleSheet.create({
    tag: {
        backgroundColor: SNOW_BACKGROUND,
        borderColor: SNOW_BORDER,
        borderWidth: 1,
        paddingHorizontal: 15,
        paddingVertical: 5,
        borderRadius: 15,
        alignSelf: 'center',
        marginBottom: 15,
    },
    tagSmall: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
        alignSelf: 'flex-start',
        marginBottom: 0,
        marginTop: 4,
    },
    text: {
        color: SNOW_TEXT,
        fontWeight: 'bold',
        fontSize: 14,
    },
    textSmall: {
        fontSize: 11,
    },
});
