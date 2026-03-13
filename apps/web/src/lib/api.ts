import { RatesData, DailyEntry, DailyRates } from "@open-cambio/shared";
import { FALLBACK_RATES, fetchFreshRates } from "@open-cambio/shared";
import fs from "fs";
import path from "path";

// ============================================================
// Configuración del cache
// ============================================================
const CACHE_DURATION_MS = 8 * 60 * 60 * 1000; // 8 horas en milisegundos
const CACHE_FILE = path.join(process.cwd(), "data", "rates-cache.json");
const HISTORY_FILE = path.join(process.cwd(), "data", "rates-history.json");
const DAILY_FILE = path.join(process.cwd(), "data", "rates-daily.json");

// Re-export types for convenience
export type { DailyEntry, DailyRates };

// ============================================================
// Cache: leer / escribir el JSON
// ============================================================
function readCache(): RatesData | null {
    try {
        if (!fs.existsSync(CACHE_FILE)) return null;
        const raw = fs.readFileSync(CACHE_FILE, "utf-8");
        return JSON.parse(raw) as RatesData;
    } catch {
        return null;
    }
}

function writeCache(data: RatesData): void {
    try {
        const dir = path.dirname(CACHE_FILE);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(CACHE_FILE, JSON.stringify(data, null, 2), "utf-8");
        console.log("💾 Cache actualizado:", CACHE_FILE);

        // Registrar en historial detallado
        appendHistory(data);
        // Registrar en resumen diario (1 por día)
        updateDailyRecord(data);
    } catch (err) {
        console.error("⚠ No se pudo escribir el cache:", err);
    }
}

// ============================================================
// Historial detallado: cada refresco (3 veces/día)
// ============================================================
interface HistoryEntry {
    date: string;
    usd: number | null;
    eur: number | null;
    usdt: number | null;
}

function appendHistory(data: RatesData): void {
    try {
        const entry: HistoryEntry = {
            date: data.fetchedAt,
            usd: data.rates.find(r => r.symbol === "USD")?.rate ?? null,
            eur: data.rates.find(r => r.symbol === "EUR")?.rate ?? null,
            usdt: data.rates.find(r => r.symbol === "USDT")?.rate ?? null,
        };

        let history: HistoryEntry[] = [];
        if (fs.existsSync(HISTORY_FILE)) {
            const raw = fs.readFileSync(HISTORY_FILE, "utf-8");
            history = JSON.parse(raw);
        }

        history.push(entry);
        fs.writeFileSync(HISTORY_FILE, JSON.stringify(history), "utf-8");
        console.log(`📊 Historial actualizado: ${history.length} entradas`);
    } catch (err) {
        console.error("⚠ No se pudo actualizar el historial:", err);
    }
}

// ============================================================
// Resumen Diario: solo el ÚLTIMO registro de cada día
// ============================================================
function updateDailyRecord(data: RatesData): void {
    try {
        const dayKey = data.fetchedAt.slice(0, 10); // "2026-02-26"
        const entry: DailyEntry = {
            usd: data.rates.find(r => r.symbol === "USD")?.rate ?? 0,
            eur: data.rates.find(r => r.symbol === "EUR")?.rate ?? 0,
            usdt: data.rates.find(r => r.symbol === "USDT")?.rate ?? 0,
            date: data.fetchedAt,
        };

        let daily: DailyRates = {};
        if (fs.existsSync(DAILY_FILE)) {
            const raw = fs.readFileSync(DAILY_FILE, "utf-8");
            daily = JSON.parse(raw);
        }

        // Sobrescribe el día actual con la última entrada
        daily[dayKey] = entry;
        fs.writeFileSync(DAILY_FILE, JSON.stringify(daily, null, 2), "utf-8");
        console.log(`📅 Registro diario actualizado: ${Object.keys(daily).length} días`);
    } catch (err) {
        console.error("⚠ No se pudo actualizar el registro diario:", err);
    }
}

function isCacheFresh(data: RatesData): boolean {
    const cachedTime = new Date(data.fetchedAt).getTime();
    const now = Date.now();
    const ageMs = now - cachedTime;
    const ageHours = (ageMs / (1000 * 60 * 60)).toFixed(1);
    console.log(`🕐 Cache tiene ${ageHours}h de antigüedad (máx: 8h)`);
    return ageMs < CACHE_DURATION_MS;
}

// ============================================================
// Función principal: getExchangeRates()
// ============================================================
export async function getExchangeRates(): Promise<RatesData> {
    const now = new Date().toISOString();

    // ── Paso 1: Intentar leer del cache ──
    const cached = readCache();

    if (cached && isCacheFresh(cached)) {
        console.log("📦 Sirviendo desde cache (sin consulta a la API)");
        return cached;
    }

    // ── Paso 2: Cache viejo o inexistente → consultar API ──
    console.log("🔄 Cache expirado o inexistente. Consultando API...");

    try {
        const freshData = await fetchFreshRates();

        if (freshData) {
            writeCache(freshData);
            return freshData;
        }

        if (cached) {
            console.warn("⚠ API falló, usando cache anterior (datos pueden estar desactualizados)");
            return { ...cached, source: "fallback" };
        }

        throw new Error("Sin cache ni API disponible");
    } catch (error) {
        console.error("❌ Error total, usando fallback local:", error);
        const fallbackData: RatesData = { rates: FALLBACK_RATES, fetchedAt: now, source: "fallback" };
        writeCache(fallbackData);
        return fallbackData;
    }
}
