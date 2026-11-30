import type { PastLeague, PastLeagueMember, LeagueBonus, LeagueDates } from '../../services/firestore';
import type { LeagueType, StandingItem } from './leagueTypes';

// Oggetto salvato nello storico: identico per "archivia" e per "archivia e pulisci"
export function buildPastLeague(
    leagueType: LeagueType,
    leagueDates: LeagueDates,
    standings: StandingItem[],
    bonuses: LeagueBonus[]
): PastLeague {
    const year = leagueDates.endDate.split('-')[0];

    return {
        id: `${leagueType}_${year}`,
        name: `${leagueType === 'winter' ? 'Winter' : 'Summer'} League ${year}`,
        startDate: leagueDates.startDate,
        endDate: leagueDates.endDate,
        type: leagueType,
        winnerId: standings.length > 0 ? standings[0].member.id : '',
        totalParticipants: standings.length,
        bonuses: bonuses.filter(b =>
            (!leagueDates.startDate || b.date >= leagueDates.startDate) &&
            (!leagueDates.endDate || b.date <= leagueDates.endDate)
        ),
        standings: standings.map((s, index): PastLeagueMember => ({
            id: s.member.id,
            name: s.member.nickname || s.member.firstName,
            points: s.points,
            attendanceCount: s.attendanceCount,
            bonusPoints: s.bonusPoints,
            // Pari punti = stessa posizione, chi segue scala (1, 2, 2, 4): la classifica e' gia' ordinata
            rank: standings.findIndex(x => x.points === s.points) + 1
        }))
    };
}
