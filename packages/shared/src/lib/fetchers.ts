import { RateEntry, RatesData } from "../types";

// ============================================================
// Fallback hardcodeado (último recurso si todo falla)
// ============================================================
export const FALLBACK_RATES: RateEntry[] = [
    {
        name: "Dólar BCV",
        symbol: "USD",
        rate: 414.04,
        lastUpdate: "2026-02-26T21:00:00.000Z",
    },
    {
        name: "Euro BCV",
        symbol: "EUR",
        rate: 488.60,
        lastUpdate: "2026-02-26T21:00:00.000Z",
    },
    {
        name: "USDT",
        symbol: "USDT",
        rate: 610.92,
        lastUpdate: "2026-02-26T21:00:00.000Z",
    },
];

// ============================================================
// fetch con timeout de 5s (AbortController)
// ============================================================
async function fetchWithTimeout(url: string, ms = 5000): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), ms);

    try {
        return await fetch(url, { signal: controller.signal, cache: "no-store" });
    } finally {
        clearTimeout(timeoutId);
    }
}

// ============================================================
// Fuentes de datos
// ============================================================
export async function fetchDolarApi(): Promise<{
    bcv: number; usdt: number; bcvDate: string; usdtDate: string;
} | null> {
    try {
        const res = await fetchWithTimeout("https://ve.dolarapi.com/v1/dolares");
        if (!res.ok) throw new Error(`dolarapi status ${res.status}`);
        const data = await res.json();

        const oficial = data.find((d: { fuente: string }) => d.fuente === "oficial");
        const paralelo = data.find((d: { fuente: string }) => d.fuente === "paralelo");
        const bcv = oficial?.promedio ?? null;
        const usdt = paralelo?.promedio ?? null;

        if (bcv) {
            return {
                bcv,
                usdt: usdt ?? bcv * 1.02,
                bcvDate: oficial?.fechaActualizacion ?? new Date().toISOString(),
                usdtDate: paralelo?.fechaActualizacion ?? new Date().toISOString(),
            };
        }
        return null;
    } catch { return null; }
}

export async function fetchEuroApi(): Promise<{ eur: number; date: string } | null> {
    try {
        const res = await fetchWithTimeout("https://ve.dolarapi.com/v1/euros/oficial");
        if (!res.ok) throw new Error(`dolarapi euro status ${res.status}`);
        const data = await res.json();
        const eur = data?.promedio ?? null;
        if (eur) return { eur, date: data?.fechaActualizacion ?? new Date().toISOString() };
        return null;
    } catch { return null; }
}

export async function fetchPydolarve(): Promise<RateEntry[] | null> {
    try {
        const res = await fetchWithTimeout("https://pydolarve.org/api/v2/dollar?page=bcv");
        if (!res.ok) throw new Error(`pydolarve status ${res.status}`);
        const data = await res.json();
        const usd = data?.monitors?.usd?.price;
        const eur = data?.monitors?.eur?.price;
        const now = new Date().toISOString();
        if (usd && eur) {
            return [
                { name: "Dólar BCV", symbol: "USD", rate: usd, lastUpdate: now },
                { name: "Euro BCV", symbol: "EUR", rate: eur, lastUpdate: now },
                { name: "USDT", symbol: "USDT", rate: usd * 1.02, lastUpdate: now },
            ];
        }
        return null;
    } catch { return null; }
}

// ============================================================
// Obtener tasas frescas de las APIs (waterfall)
// ============================================================
export async function fetchFreshRates(): Promise<RatesData | null> {
    const now = new Date().toISOString();

    // Paso 1: ve.dolarapi.com
    const [dolarData, euroData] = await Promise.all([
        fetchDolarApi(),
        fetchEuroApi(),
    ]);

    if (dolarData) {
        const rates: RateEntry[] = [
            { name: "Dólar BCV", symbol: "USD", rate: dolarData.bcv, lastUpdate: dolarData.bcvDate },
            { name: "Euro BCV", symbol: "EUR", rate: euroData?.eur ?? dolarData.bcv * 1.18, lastUpdate: euroData?.date ?? now },
            { name: "USDT", symbol: "USDT", rate: dolarData.usdt, lastUpdate: dolarData.usdtDate },
        ];
        console.log("✅ Datos frescos de ve.dolarapi.com");
        return { rates, fetchedAt: now, source: "api" };
    }

    // Paso 2: pydolarve.org (respaldo)
    console.warn("⚠ ve.dolarapi.com falló. Intentando pydolarve...");
    const backupRates = await fetchPydolarve();
    if (backupRates) {
        console.log("✅ Datos frescos de pydolarve.org");
        return { rates: backupRates, fetchedAt: now, source: "api" };
    }

    return null; // Todas las APIs fallaron
}
