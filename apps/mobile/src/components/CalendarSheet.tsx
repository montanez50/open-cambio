import { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useCurrencyStore, RateEntry, DailyRates } from "@open-cambio/shared";
import { useTheme } from "./ThemeProvider";

export default function CalendarSheet() {
  const { historicalDate, setHistoricalRates } = useCurrencyStore();
  const { colors, isDark, surface, onSurface, background } = useTheme();
  const [open, setOpen] = useState(false);
  const [dailyRates, setDailyRates] = useState<DailyRates>({});
  const [loaded, setLoaded] = useState(false);

  const today = new Date();
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [viewYear, setViewYear] = useState(today.getFullYear());

  // Fetch daily rates from web API (same endpoint)
  useEffect(() => {
    if (open && !loaded) {
      // In mobile, we fetch from the same web server or use cached data
      // For now, this will work when the web app is running
      fetch("https://vex.vercel.app/api/daily-rates")
        .then((res) => res.json())
        .then((data: DailyRates) => {
          setDailyRates(data);
          setLoaded(true);
        })
        .catch(() => setLoaded(true));
    }
  }, [open, loaded]);

  const handleSelectDate = useCallback(
    (dateKey: string) => {
      const entry = dailyRates[dateKey];
      if (!entry) return;
      const rates: RateEntry[] = [
        { name: "Dólar BCV", symbol: "USD", rate: entry.usd, lastUpdate: entry.date },
        { name: "Euro BCV", symbol: "EUR", rate: entry.eur, lastUpdate: entry.date },
        { name: "USDT", symbol: "USDT", rate: entry.usdt, lastUpdate: entry.date },
      ];
      setHistoricalRates(rates, dateKey);
      setOpen(false);
    },
    [dailyRates, setHistoricalRates]
  );

  const handleClearHistory = useCallback(() => {
    setHistoricalRates(null, null);
    setOpen(false);
  }, [setHistoricalRates]);

  const availableDates = new Set(Object.keys(dailyRates));
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
  const monthName = new Date(viewYear, viewMonth).toLocaleString("es-VE", { month: "long" });

  const calendarDays: (number | null)[] = [];
  for (let i = 0; i < firstDayOfWeek; i++) calendarDays.push(null);
  for (let d = 1; d <= daysInMonth; d++) calendarDays.push(d);

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(viewYear - 1); }
    else setViewMonth(viewMonth - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(viewYear + 1); }
    else setViewMonth(viewMonth + 1);
  };

  const todayKey = today.toISOString().slice(0, 10);

  return (
    <>
      {/* FAB trigger */}
      <TouchableOpacity
        onPress={() => setOpen(true)}
        style={[styles.fab, { backgroundColor: surface, borderColor: isDark ? "#333" : "#E0E0E0" }]}
      >
        <Text style={{ fontSize: 20 }}>📅</Text>
        {historicalDate && (
          <View style={[styles.dot, { backgroundColor: colors.primary }]} />
        )}
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={() => setOpen(false)}
        />
        <View style={[styles.sheet, { backgroundColor: surface }]}>
          {/* Handle */}
          <View style={styles.handleRow}>
            <View style={[styles.handle, { backgroundColor: onSurface + "33" }]} />
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={[styles.title, { color: onSurface }]}>Historial de tasas</Text>

            {historicalDate && (
              <TouchableOpacity
                onPress={handleClearHistory}
                style={[styles.todayBtn, { backgroundColor: colors.primary + "22" }]}
              >
                <Text style={[styles.todayBtnText, { color: colors.primary }]}>
                  ← Volver a tasas de hoy
                </Text>
              </TouchableOpacity>
            )}

            {/* Month navigation */}
            <View style={styles.monthNav}>
              <TouchableOpacity onPress={prevMonth} style={styles.navBtn}>
                <Text style={[styles.navArrow, { color: onSurface }]}>‹</Text>
              </TouchableOpacity>
              <Text style={[styles.monthLabel, { color: onSurface }]}>
                {monthName} {viewYear}
              </Text>
              <TouchableOpacity onPress={nextMonth} style={styles.navBtn}>
                <Text style={[styles.navArrow, { color: onSurface }]}>›</Text>
              </TouchableOpacity>
            </View>

            {/* Day headers */}
            <View style={styles.weekRow}>
              {["D", "L", "M", "M", "J", "V", "S"].map((d, i) => (
                <Text key={i} style={[styles.weekDay, { color: onSurface + "66" }]}>{d}</Text>
              ))}
            </View>

            {/* Calendar grid */}
            <View style={styles.grid}>
              {calendarDays.map((day, i) => {
                if (day === null) return <View key={`e-${i}`} style={styles.dayCell} />;

                const dateKey = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                const hasData = availableDates.has(dateKey);
                const isSelected = historicalDate === dateKey;
                const isToday = dateKey === todayKey;

                return (
                  <TouchableOpacity
                    key={dateKey}
                    onPress={() => hasData && handleSelectDate(dateKey)}
                    disabled={!hasData}
                    style={[
                      styles.dayCell,
                      isSelected && { backgroundColor: colors.primary, borderRadius: 12 },
                      isToday && !isSelected && { borderWidth: 1, borderColor: colors.primary + "80", borderRadius: 12 },
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        { color: hasData ? onSurface : onSurface + "25" },
                        isSelected && { color: colors.onPrimary, fontWeight: "800" },
                        isToday && !isSelected && { color: colors.primary },
                      ]}
                    >
                      {day}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Selected date info */}
            {historicalDate && dailyRates[historicalDate] && (
              <View style={[styles.infoBox, { backgroundColor: background }]}>
                <Text style={[styles.infoTitle, { color: onSurface + "88" }]}>
                  Tasas del {new Date(historicalDate + "T12:00:00").toLocaleDateString("es-VE", { day: "2-digit", month: "long", year: "numeric" })}
                </Text>
                <View style={styles.infoRow}>
                  <View style={styles.infoItem}>
                    <Text style={[styles.infoLabel, { color: onSurface + "66" }]}>USD BCV</Text>
                    <Text style={[styles.infoValue, { color: onSurface }]}>
                      {dailyRates[historicalDate].usd.toFixed(2)}
                    </Text>
                  </View>
                  <View style={styles.infoItem}>
                    <Text style={[styles.infoLabel, { color: onSurface + "66" }]}>EUR BCV</Text>
                    <Text style={[styles.infoValue, { color: onSurface }]}>
                      {dailyRates[historicalDate].eur.toFixed(2)}
                    </Text>
                  </View>
                  <View style={styles.infoItem}>
                    <Text style={[styles.infoLabel, { color: onSurface + "66" }]}>USDT</Text>
                    <Text style={[styles.infoValue, { color: onSurface }]}>
                      {dailyRates[historicalDate].usdt.toFixed(2)}
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    bottom: 80,
    right: 20,
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    borderWidth: 1,
  },
  dot: {
    position: "absolute",
    top: -2,
    right: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 40,
    maxHeight: "85%",
  },
  handleRow: {
    alignItems: "center",
    marginBottom: 12,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 16,
  },
  todayBtn: {
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 16,
  },
  todayBtnText: {
    fontSize: 14,
    fontWeight: "700",
  },
  monthNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  navBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  navArrow: {
    fontSize: 24,
    fontWeight: "600",
  },
  monthLabel: {
    fontSize: 14,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  weekRow: {
    flexDirection: "row",
    marginBottom: 4,
  },
  weekDay: {
    flex: 1,
    textAlign: "center",
    fontSize: 10,
    fontWeight: "600",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCell: {
    width: "14.28%",
    aspectRatio: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  dayText: {
    fontSize: 14,
    fontWeight: "600",
  },
  infoBox: {
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
  },
  infoTitle: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  infoItem: {
    alignItems: "center",
    gap: 2,
  },
  infoLabel: {
    fontSize: 10,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "800",
  },
});
