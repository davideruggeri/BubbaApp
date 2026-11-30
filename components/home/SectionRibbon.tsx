import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { homeStyles as styles } from './homeStyles';

interface SectionRibbonProps {
    label: string;
    color: string;
    textColor: string;
    lineColor: string;
    onPress?: () => void;
}

// Titolo di sezione: nastro colorato con una linea tratteggiata per lato
export const SectionRibbon: React.FC<SectionRibbonProps> = ({ label, color, textColor, lineColor, onPress }) => {
    const pill = (
        <View style={[styles.ribbonPill, { backgroundColor: color }]}>
            <Text style={[styles.ribbonText, { color: textColor }]}>{label}</Text>
        </View>
    );

    return (
        <View style={styles.ribbonRow}>
            <View style={styles.ribbonLine}>
                <View style={[styles.ribbonDash, { borderColor: lineColor }]} />
            </View>
            {onPress ? (
                <TouchableOpacity activeOpacity={1} onPress={onPress}>
                    {pill}
                </TouchableOpacity>
            ) : (
                pill
            )}
            <View style={styles.ribbonLine}>
                <View style={[styles.ribbonDash, { borderColor: lineColor }]} />
            </View>
        </View>
    );
};
