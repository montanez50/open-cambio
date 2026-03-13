import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { RateEntry, RatesData } from "@open-cambio/shared";
import { getExchangeRates } from "../src/lib/cache";
import { useTheme } from "../src/components/ThemeProvider";
import Calculator from "../src/components/Calculator";
import RateCard from "../src/components/RateCard";
import SettingsSheet from "../src/components/SettingsSheet";
import CalendarSheet from "../src/components/CalendarSheet";

export default function HomeScreen() {
  const { isDark, colors, background, onSurface } = useTheme();
  const [rates, setRates] = useState<RateEntry[]>([]);
  const [source, setSource] = useState<RatesData["source"]>("api");
  const [fetchedAt, setFetchedAt] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadRates = async () => {
    try {
      const data = await getExchangeRates();
      setRates(data.rates);
      setSource(data.source);
      setFetchedAt(data.fetchedAt);
    } catch {
      // fallback already handled in getExchangeRates
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadRates();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadRates();
  };

  const dateStr = fetchedAt
    ? new Date(fetchedAt).toLocaleDateString("es-VE", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";
  const timeStr = fetchedAt
    ? new Date(fetchedAt).toLocaleTimeString("es-VE", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
    : "";

  if (loading) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: background }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: onSurface }]}>
            Vex
          </Text>
          <Text style={styles.subtitle}>Tasa libre de Venezuela</Text>
        </View>

        {/* Calculator */}
        <Calculator rates={rates} />

        {/* Section header */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: isDark ? "#CCC" : "#333" }]}>
            Todas las tasas
          </Text>
          <Text style={styles.sectionDate}>
            {dateStr} · {timeStr}
          </Text>
        </View>

        {source === "fallback" && (
          <Text style={styles.fallbackWarning}>
            Datos de respaldo — la API no respondió
          </Text>
        )}

        {/* Rate Cards */}
        <View style={styles.rateList}>
          {rates.map((item) => (
            <RateCard
              key={`${item.symbol}-${item.name}`}
              name={item.name}
              symbol={item.symbol}
              rate={item.rate}
              lastUpdate={item.lastUpdate}
            />
          ))}
        </View>
      </ScrollView>

      {/* FABs */}
      <CalendarSheet />
      <SettingsSheet />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scroll: {
    paddingBottom: 100,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: "900",
  },
  subtitle: {
    fontSize: 13,
    color: "#999",
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginTop: 24,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  sectionDate: {
    fontSize: 11,
    color: "#999",
  },
  fallbackWarning: {
    fontSize: 12,
    color: "#E57373",
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  rateList: {
    gap: 10,
  },
});
