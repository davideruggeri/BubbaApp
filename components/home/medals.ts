const MEDALS = ['🥇', '🥈', '🥉'];

// Posizione 1-based -> medaglia, oppure null dal quarto posto in poi
export const medalFor = (position: number): string | null => MEDALS[position - 1] ?? null;
