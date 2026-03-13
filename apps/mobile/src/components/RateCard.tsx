import { View, Text, StyleSheet } from "react-native";
import { useCurrencyStore } from "@open-cambio/shared";
import { useTheme } from "./ThemeProvider";

interface RateCardProps {
  name: string;
  symbol: string;
  rate: number;
  lastUpdate: string;
}

export default function RateCard({ name, symbol, rate, lastUpdate }: RateCardProps) {
  const { baseAmount, bsAmount, lastEdited } = useCurrencyStore();
  const { surface, onSurface } = useTheme();

  const bsResult = (baseAmount * rate).toLocaleString("es-VE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const usdResult =
    rate > 0
      ? (bsAmount / rate).toLocaleString("es-VE", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : "0.00";

  const dateStr = (() => {
    try {
      return new Date(lastUpdate).toLocaleString("es-VE", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return lastUpdate;
    }
  })();

  return (
    <View style={[styles.card, { backgroundColor: surface }]}>
      <View style={styles.left}>
        <Text style={[styles.name, { color: onSurface }]}>{name}</Text>
        <Text style={styles.date}>{dateStr}</Text>
      </View>
      <View style={styles.right}>
        {lastEdited === "usd" ? (
          <>
            <Text style={[styles.value, { color: onSurface }]}>Bs {bsResult}</Text>
            <Text style={styles.rateText}>
              Tasa: {rate.toLocaleString("es-VE", { minimumFractionDigits: 2 })}
            </Text>
          </>
        ) : (
          <>
            <Text style={[styles.value, { color: onSurface }]}>$ {usdResult}</Text>
            <Text style={styles.rateText}>
              Tasa: {rate.toLocaleString("es-VE", { minimumFractionDigits: 2 })}
            </Text>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginHorizontal: 16,
  },
  left: {
    gap: 2,
  },
  name: {
    fontSize: 15,
    fontWeight: "700",
  },
  date: {
    fontSize: 10,
    color: "#999",
    marginTop: 2,
  },
  right: {
    alignItems: "flex-end",
    gap: 2,
  },
  value: {
    fontSize: 17,
    fontWeight: "800",
  },
  rateText: {
    fontSize: 11,
    color: "#999",
  },
});
