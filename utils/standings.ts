// Numero di maglia usato per spareggio quando manca o non e' un numero
export const MISSING_JERSEY_NUMBER = 99;

export const jerseyOrder = (jerseyNumber?: string | number | null): number => {
    const n = parseInt(String(jerseyNumber ?? ''), 10);
    return Number.isNaN(n) ? MISSING_JERSEY_NUMBER : n;
};

// Posizioni a pari punti uguali; chi segue scala (1, 1, 3: se ci sono due primi non c'e' il secondo).
// `points` deve essere gia' ordinato dal punteggio piu' alto al piu' basso.
export const competitionRanks = (points: number[]): number[] =>
    points.map((p, i) => {
        let rank = i + 1;
        while (rank > 1 && points[rank - 2] === p) rank--;
        return rank;
    });

interface StandingsRow {
    member: { jerseyNumber?: string };
    points: number;
    attendanceCount: number;
}

// Classifica: piu' punti prima; a parita' di punti il numero di maglia piu' basso (99 se manca);
// come ultima ruota, piu' presenze
export const compareStandings = (a: StandingsRow, b: StandingsRow): number => {
    if (b.points !== a.points) return b.points - a.points;
    const byJersey = jerseyOrder(a.member.jerseyNumber) - jerseyOrder(b.member.jerseyNumber);
    if (byJersey !== 0) return byJersey;
    return b.attendanceCount - a.attendanceCount;
};
