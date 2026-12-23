import React, { useRef, useState } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { LightTheme, DarkTheme } from '../../context/ThemeContext';
import { homeStyles, HomeNextEventCard, HomeLeagueCard, HomeRecentTournamentsCard, HomeTopAttendanceCard } from '../home';
import SnowScene from './SnowScene';
import type { SnowEngine } from './snowEngine';

// Pagina di prova della neve: schede vere della Home, dati finti, nessun accesso richiesto.
// Si apre solo in sviluppo con http://localhost:8081/?neve

const member = (id: string, nickname: string, jerseyNumber: number) =>
    ({ id, firstName: nickname, lastName: '', nickname, jerseyNumber }) as any;

const NEXT_EVENT = { id: 'e', title: 'Winter Hat', type: 'tournament', date: '2027-01-09', endDate: '2027-01-10' } as any;
const STANDINGS = [
    { member: member('1', 'Fiocco', 7), points: 24 },
    { member: member('2', 'Slitta', 12), points: 19 },
    { member: member('3', 'Renna', 3), points: 15 },
];
const TOP = [
    { ...member('1', 'Fiocco', 7), rank: 1, attendanceCount: 31 },
    { ...member('2', 'Slitta', 12), rank: 2, attendanceCount: 28 },
    { ...member('3', 'Renna', 3), rank: 3, attendanceCount: 25 },
];
const noop = () => {};

export default function SnowDemo() {
    const [dark, setDark] = useState(true);
    const engine = useRef<SnowEngine | null>(null);
    const theme = dark ? DarkTheme : LightTheme;
    const button = [styles.button, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }];
    const label = { color: theme.colors.text };

    return (
        <View style={[styles.page, { backgroundColor: theme.colors.background }]}>
            <View style={styles.toolbar}>
                <TouchableOpacity style={button} onPress={() => setDark(!dark)}>
                    <Text style={label}>{dark ? 'Tema chiaro' : 'Tema scuro'}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={button} onPress={() => engine.current?.fill(1)}>
                    <Text style={label}>Riempi di neve</Text>
                </TouchableOpacity>
                <TouchableOpacity style={button} onPress={() => engine.current?.fill(0)}>
                    <Text style={label}>Pulisci</Text>
                </TouchableOpacity>
            </View>
            <View style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={homeStyles.contentContainer}>
                    <View style={homeStyles.logoContainer}>
                        <Image
                            source={dark ? require('../../assets/logoNero.jpeg') : require('../../assets/logoBianco.jpeg')}
                            style={homeStyles.logo}
                            resizeMode="contain"
                        />
                        <Image source={require('../../assets/santa.png')} style={homeStyles.santaHat} resizeMode="contain" />
                    </View>
                    <Text style={[styles.title, { color: theme.colors.primary }]}>BUBBA APP</Text>
                    <HomeNextEventCard nextEvent={NEXT_EVENT} theme={theme} onPress={noop} onFindEgg={noop} />
                    <HomeLeagueCard title="❄️ Winter League" standings={STANDINGS} theme={theme} onPress={noop} />
                    <HomeTopAttendanceCard topMembers={TOP} stagioneCorrente="2026-2027" theme={theme} onPress={noop} onFindEgg={noop} />
                </ScrollView>
                <SnowScene dark={dark} active onEngine={e => { engine.current = e; }} />
            </View>
            <View style={[styles.tabBar, { backgroundColor: theme.colors.card, borderTopColor: theme.colors.border }]}>
                {['Home', 'Calendario', 'Presenze', "Albo d'Oro", 'Altro'].map((t, i) => (
                    <Text key={t} style={{ fontSize: 11, color: i === 0 ? theme.colors.primary : theme.colors.textSecondary }}>{t}</Text>
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    page: { flex: 1 },
    toolbar: { flexDirection: 'row', justifyContent: 'center', gap: 8, padding: 8 },
    button: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 },
    title: { fontSize: 30, fontWeight: 'bold', fontFamily: 'NBAMilwaukeeBucks', marginBottom: 30 },
    tabBar: { height: 60, borderTopWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
});
