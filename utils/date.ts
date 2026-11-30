// Data di calendario locale nel formato YYYY-MM-DD.
// toISOString() dà la data in UTC: in Italia, tra mezzanotte e le 1-2 di notte, restituisce il giorno prima.
export const toLocalISODate = (date: Date = new Date()): string => {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

export const isChristmasPeriod = (now: Date = new Date()): boolean => {
    const month = now.getMonth(); // 0-indexed (0 = Jan, 11 = Dec)
    const day = now.getDate();

    // Dicembre (11) per intero
    if (month === 11) {
        return true;
    }

    // Gennaio (0) fino all'8
    if (month === 0 && day <= 8) {
        return true;
    }

    return false;
};
