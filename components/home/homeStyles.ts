import { StyleSheet } from 'react-native';

// Scala tipografica della Home: tutti i testi usano solo questi corpi e due pesi (normale e bold).
// I font sono quelli di sistema; l'unico carattere speciale e' il titolo "BUBBA APP" (ScreenTitle).
const TYPE = {
    caption: 12, // etichette piccole, conteggi
    body: 14, // testo secondario: tipo evento, premi, punti, mesi
    base: 16, // titoli di sezione e nomi nelle liste
    feature: 20, // nome del torneo, posizione nei tornei, partita live
    hero: 28, // nome del prossimo evento, punteggio live
    display: 32, // data del prossimo evento
};
// Emoji usate come segnaposto: due sole misure
const EMOJI = { list: 24, large: 32 };

export const homeStyles = StyleSheet.create({
    container: {
        flex: 1,
    },
    contentContainer: {
        alignItems: 'center',
        padding: 20,
        paddingTop: 40,
    },
    logo: {
        width: 200,
        height: 200,
        marginBottom: 20,
        borderRadius: 100,
    },
    logoContainer: {
        position: 'relative',
        marginBottom: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    santaHat: {
        position: 'absolute',
        top: -40,
        left: 56,
        width: 100,
        height: 100,
        transform: [{ rotate: '-10deg' }],
        zIndex: 10,
    },

    // Banner Wrapped
    wrappedBanner: {
        width: '100%',
        backgroundColor: '#0F0C20',
        borderRadius: 20,
        padding: 16,
        marginBottom: 20,
        borderWidth: 1.5,
        shadowColor: '#FF007F',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 8,
        elevation: 6,
    },
    wrappedBannerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    wrappedIconCircle: {
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: '#FF007F24',
        alignItems: 'center',
        justifyContent: 'center',
    },
    wrappedBadge: {
        backgroundColor: '#FF007F',
        color: '#FFF',
        fontSize: TYPE.caption,
        fontWeight: 'bold',
        letterSpacing: 1,
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        overflow: 'hidden',
    },
    wrappedSeasonText: {
        color: '#FF007FCC',
        fontSize: TYPE.caption,
        fontWeight: 'bold',
    },
    wrappedBannerTitle: {
        color: '#FFFFFF',
        fontSize: TYPE.base,
        fontWeight: 'bold',
        marginTop: 4,
    },
    wrappedBannerSub: {
        color: '#FFFFFF99',
        fontSize: TYPE.body,
        marginTop: 4,
        lineHeight: 20,
    },
    wrappedBannerAction: {
        marginTop: 12,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: '#FFFFFF18',
        alignItems: 'flex-end',
    },
    wrappedActionText: {
        color: '#FF007F',
        fontWeight: 'bold',
        fontSize: TYPE.body,
    },

    // Partita live
    liveBanner: {
        width: '100%',
        padding: 16,
        borderRadius: 12,
        marginBottom: 20,
        alignItems: 'center',
        borderWidth: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 5,
    },
    liveHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    liveMatchTitle: {
        fontSize: TYPE.feature,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    liveScore: {
        fontSize: TYPE.hero,
        fontWeight: 'bold',
    },

    // Prossimo evento: blocco pieno nel colore del brand
    eventHero: {
        width: '100%',
        borderRadius: 24,
        padding: 20,
        marginBottom: 16,
        alignItems: 'center',
    },
    eventHeroLabel: {
        color: '#FFFFFF',
        fontSize: TYPE.base,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    eventHeroRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
        marginTop: 12,
    },
    eventHeroInfo: {
        flexShrink: 1,
    },
    eventHeroDate: {
        minWidth: 72,
        alignItems: 'center',
    },
    eventHeroDay: {
        color: '#FFFFFF',
        fontSize: TYPE.display,
        lineHeight: 36,
        fontWeight: 'bold',
        fontVariant: ['tabular-nums'],
    },
    eventHeroMonth: {
        color: '#FFFFFF',
        fontSize: TYPE.body,
    },
    eventHeroTitle: {
        color: '#FFFFFF',
        fontSize: TYPE.hero,
        lineHeight: 32,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    eventHeroType: {
        color: '#FFFFFFE6',
        fontSize: TYPE.body,
        marginTop: 4,
        textAlign: 'center',
    },

    // Schede di classifica (presenze, lega)
    teamCard: {
        width: '100%',
        borderRadius: 20,
        borderWidth: 1.5,
        padding: 16,
        marginBottom: 16,
    },
    teamHeader: {
        alignItems: 'center',
        marginBottom: 12,
    },
    teamTitle: {
        fontSize: TYPE.base,
        fontWeight: 'bold',
    },
    teamTitleCenter: {
        textAlign: 'center',
    },
    teamMeta: {
        fontSize: TYPE.body,
        marginTop: 4,
    },
    teamRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        gap: 12,
    },
    teamRowDivider: {
        borderTopWidth: StyleSheet.hairlineWidth,
    },
    teamRank: {
        width: 32,
        fontSize: EMOJI.list,
        textAlign: 'center',
    },
    teamRankNumber: {
        width: 32,
        fontSize: TYPE.base,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    teamName: {
        flex: 1,
        fontSize: TYPE.base,
        fontWeight: 'bold',
    },
    teamValue: {
        fontSize: TYPE.body,
        fontVariant: ['tabular-nums'],
    },

    // Podio presenze
    podium: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 8,
    },
    podiumCol: {
        flex: 1,
        alignItems: 'center',
    },
    podiumMedal: {
        fontSize: EMOJI.large,
        marginBottom: 4,
    },
    podiumName: {
        fontSize: TYPE.base,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    podiumCount: {
        fontSize: TYPE.caption,
        marginBottom: 8,
    },
    podiumBase: {
        width: '100%',
        borderTopLeftRadius: 12,
        borderTopRightRadius: 12,
    },

    // Ultimi tornei: colonna posizione fissa, nome subito accanto
    tourCard: {
        width: '100%',
        borderRadius: 20,
        borderWidth: 1.5,
        padding: 20,
        marginBottom: 16,
    },
    tourEntry: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 12,
        paddingHorizontal: 8,
    },
    tourMedal: {
        width: 40,
        fontSize: EMOJI.large,
        lineHeight: 40,
        textAlign: 'right',
    },
    tourPlace: {
        width: 40,
        fontSize: TYPE.feature,
        fontWeight: 'bold',
        lineHeight: 40,
        textAlign: 'right',
    },
    tourInfo: {
        flex: 1,
    },
    tourTitle: {
        fontSize: TYPE.feature,
        fontWeight: 'bold',
        textAlign: 'left',
    },
    tourAwards: {
        fontSize: TYPE.body,
        marginTop: 4,
        textAlign: 'left',
    },
});
