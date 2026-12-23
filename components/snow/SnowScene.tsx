import React from 'react';
import { View, StyleSheet } from 'react-native';
import FallingSnow from '../FallingSnow';
import type { SnowSceneProps } from './snowTypes';

// Su nativo non c'e' il canvas: restano i fiocchi semplici di prima
export default function SnowScene(_props: SnowSceneProps) {
    return (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
            <FallingSnow />
        </View>
    );
}
