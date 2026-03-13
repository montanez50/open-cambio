import AsyncStorage from "@react-native-async-storage/async-storage";
import { RatesData, FALLBACK_RATES, fetchFreshRates } from "@open-cambio/shared";

const CACHE_KEY = "rates-cache";
const CACHE_DURATION_MS = 8 * 60 * 60 * 1000; // 8 horas

async function readCache(): Promise<RatesData | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as RatesData;
  } catch {
    return null;
  }
}

async function writeCache(data: RatesData): Promise<void> {
  try {
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // silently fail
  }
}

function isCacheFresh(data: RatesData): boolean {
  const cachedTime = new Date(data.fetchedAt).getTime();
  return Date.now() - cachedTime < CACHE_DURATION_MS;
}

export async function getExchangeRates(): Promise<RatesData> {
  const now = new Date().toISOString();

  const cached = await readCache();
  if (cached && isCacheFresh(cached)) {
    return cached;
  }

  try {
    const freshData = await fetchFreshRates();
    if (freshData) {
      await writeCache(freshData);
      return freshData;
    }

    if (cached) {
      return { ...cached, source: "fallback" };
    }

    throw new Error("No cache or API available");
  } catch {
    const fallbackData: RatesData = {
      rates: FALLBACK_RATES,
      fetchedAt: now,
      source: "fallback",
    };
    await writeCache(fallbackData);
    return fallbackData;
  }
}
