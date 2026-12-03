import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { BonusSortMode } from './bonusOrder';

interface BonusSortToggleProps {
    value: BonusSortMode;
    onChange: (mode: BonusSortMode) => void;
}

const OPTIONS: { mode: BonusSortMode; label: string }[] = [
    { mode: 'manual', label: 'Ordine' },
    { mode: 'alpha', label: 'A-Z' }
];

export const BonusSortToggle: React.FC<BonusSortToggleProps> = ({ value, onChange }) => {
    const { theme } = useTheme();

    return (
        <View style={{
            flexDirection: 'row',
            alignSelf: 'flex-end',
            marginBottom: 10,
            borderWidth: 1,
            borderColor: theme.colors.border,
            borderRadius: 8,
            overflow: 'hidden'
        }}>
            {OPTIONS.map(({ mode, label }) => {
                const active = value === mode;
                return (
                    <TouchableOpacity
                        key={mode}
                        onPress={() => onChange(mode)}
                        style={{
                            paddingVertical: 6,
                            paddingHorizontal: 14,
                            backgroundColor: active ? theme.colors.primary : 'transparent'
                        }}
                    >
                        <Text style={{
                            fontSize: 13,
                            fontWeight: '600',
                            color: active ? '#fff' : theme.colors.textSecondary
                        }}>
                            {label}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
};
