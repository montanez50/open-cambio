export interface RateEntry {
    name: string;
    symbol: string;
    rate: number; // Tasa en Bolívares
    lastUpdate: string;
}

export interface RatesData {
    rates: RateEntry[];
    fetchedAt: string;
    source: "api" | "fallback";
}

export interface DailyEntry {
    usd: number;
    eur: number;
    usdt: number;
    date: string; // ISO timestamp del último registro
}

export type DailyRates = Record<string, DailyEntry>; // key = "YYYY-MM-DD"
