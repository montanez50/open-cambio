import { useCallback, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Clipboard,
} from "react-native";
import { useCurrencyStore, RateEntry } from "@open-cambio/shared";
import { useTheme } from "./ThemeProvider";
import CustomRateModal from "./CustomRateModal";

interface CalculatorProps {
  rates: RateEntry[];
}

function formatNumber(value: string): string {
  if (!value || value === "0") return "0";
  const parts = value.split(".");
  const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const decPart = parts[1];
  if (decPart !== undefined) return `${intPart}.${decPart}`;
  return intPart;
}

function unformatNumber(value: string): string {
  return value.replace(/,/g, "");
}

export default function Calculator({ rates: initialRates }: CalculatorProps) {
  const {
    setBaseAmount,
    setBsAmount,
    selectedRate,
    setSelectedRate,
    historicalRates,
  } = useCurrencyStore();

  const { colors } = useTheme();
  const [rawUsd, setRawUsd] = useState("1");
  const [rawBs, setRawBs] = useState("0.00");
  const [allRates, setAllRates] = useState<RateEntry[]>(initialRates);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [copiedField, setCopiedField] = useState<"top" | "bs" | null>(null);

  useEffect(() => {
    if (historicalRates) setAllRates(historicalRates);
    else setAllRates(initialRates);
  }, [historicalRates, initialRates]);

  const activeRate = useMemo(
    () => allRates.find((r) => r.symbol === selectedRate)?.rate ?? allRates[0]?.rate ?? 0,
    [allRates, selectedRate]
  );

  const activeLabel = useMemo(() => {
    return allRates.find((r) => r.symbol === selectedRate)?.name ?? "Dólar BCV";
  }, [allRates, selectedRate]);

  const originSymbol = useMemo(() => {
    return selectedRate === "EUR" ? "€" : "$";
  }, [selectedRate]);

  useEffect(() => {
    const num = parseFloat(rawUsd);
    if (!isNaN(num) && num > 0 && activeRate > 0) {
      const bs = (num * activeRate).toFixed(2);
      setRawBs(bs);
      setBsAmount(parseFloat(bs));
    }
  }, [activeRate]);

  const handleTopChange = useCallback(
    (rawValue: string) => {
      const clean = unformatNumber(rawValue).replace(/[^0-9.]/g, "");
      if ((clean.match(/\./g) || []).length > 1) return;
      setRawUsd(clean);
      const num = parseFloat(clean);
      if (!isNaN(num) && num >= 0 && activeRate > 0) {
        setBaseAmount(num);
        const bs = (num * activeRate).toFixed(2);
        setRawBs(bs);
        setBsAmount(parseFloat(bs));
      } else if (clean === "" || clean === "0") {
        setBaseAmount(0);
        setRawBs("0.00");
        setBsAmount(0);
      }
    },
    [activeRate, setBaseAmount, setBsAmount]
  );

  const handleBsChange = useCallback(
    (rawValue: string) => {
      const clean = unformatNumber(rawValue).replace(/[^0-9.]/g, "");
      if ((clean.match(/\./g) || []).length > 1) return;
      setRawBs(clean);
      const num = parseFloat(clean);
      if (!isNaN(num) && num >= 0 && activeRate > 0) {
        setBsAmount(num);
        const top = (num / activeRate).toFixed(2);
        setRawUsd(top);
        setBaseAmount(parseFloat(top));
      } else if (clean === "" || clean === "0") {
        setBsAmount(0);
        setRawUsd("1.00");
        setBaseAmount(0);
      }
    },
    [activeRate, setBaseAmount, setBsAmount]
  );

  const handleCopy = useCallback((field: "top" | "bs") => {
    const value = field === "top" ? rawUsd : rawBs;
    Clipboard.setString(value);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1500);
  }, [rawUsd, rawBs]);

  const handleSaveCustomRate = useCallback(
    (name: string, rate: number) => {
      const customSymbol = "CUSTOM";
      setAllRates((prev) => {
        const withoutOld = prev.filter((r) => r.symbol !== customSymbol);
        return [
          ...withoutOld,
          { name, symbol: customSymbol, rate, lastUpdate: new Date().toISOString() },
        ];
      });
      setSelectedRate(customSymbol);
    },
    [setSelectedRate]
  );

  const primary = colors.primary;
  const primaryText = colors.onPrimary;

  return (
    <>
      <View style={[styles.card, { backgroundColor: primary }]}>
        {/* Rate Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipScroll}
          contentContainerStyle={styles.chipContainer}
        >
          {allRates.map((r) => (
            <TouchableOpacity
              key={r.symbol}
              onPress={() => {
                if (r.symbol === "CUSTOM" && selectedRate === "CUSTOM") {
                  setShowCustomModal(true);
                } else {
                  setSelectedRate(r.symbol);
                }
              }}
              style={[
                styles.chip,
                selectedRate === r.symbol
                  ? { backgroundColor: primaryText }
                  : { backgroundColor: "rgba(0,0,0,0.12)" },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  selectedRate === r.symbol
                    ? { color: primary }
                    : { color: "rgba(0,0,0,0.7)" },
                ]}
              >
                {r.name}
              </Text>
            </TouchableOpacity>
          ))}

          {/* Custom rate chip */}
          {!allRates.find((r) => r.symbol === "CUSTOM") && (
            <TouchableOpacity
              onPress={() => setShowCustomModal(true)}
              style={[styles.chip, { backgroundColor: "rgba(0,0,0,0.12)", flexDirection: "row", gap: 4 }]}
            >
              <Text style={[styles.chipText, { color: "rgba(0,0,0,0.7)", fontSize: 14 }]}>+</Text>
              <Text style={[styles.chipText, { color: "rgba(0,0,0,0.7)" }]}>Personalizada</Text>
            </TouchableOpacity>
          )}
        </ScrollView>

        {/* Top Input */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            TENGO ({selectedRate === "CUSTOM" ? "Divisa" : selectedRate})
          </Text>
          <View style={styles.inputRow}>
            <Text style={styles.currencySymbol}>{originSymbol}</Text>
            <TextInput
              style={styles.input}
              value={formatNumber(rawUsd)}
              onChangeText={handleTopChange}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor="rgba(0,0,0,0.3)"
              selectTextOnFocus
            />
            <TouchableOpacity
              onPress={() => handleCopy("top")}
              style={styles.copyBtn}
              activeOpacity={0.7}
            >
              <Text style={styles.copyIcon}>{copiedField === "top" ? "✓" : "⧉"}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Rate label */}
        <Text style={styles.rateLabel}>
          1 {selectedRate === "CUSTOM" ? "Divisa" : selectedRate} = Bs {formatNumber(activeRate.toFixed(2))}
        </Text>

        {/* Bs Input */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            RECIBO (BS) — {activeLabel}
          </Text>
          <View style={styles.inputRow}>
            <Text style={styles.currencySymbol}>Bs</Text>
            <TextInput
              style={styles.input}
              value={formatNumber(rawBs)}
              onChangeText={handleBsChange}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor="rgba(0,0,0,0.3)"
              selectTextOnFocus
            />
            <TouchableOpacity
              onPress={() => handleCopy("bs")}
              style={styles.copyBtn}
              activeOpacity={0.7}
            >
              <Text style={styles.copyIcon}>{copiedField === "bs" ? "✓" : "⧉"}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <CustomRateModal
        visible={showCustomModal}
        onClose={() => setShowCustomModal(false)}
        onSave={handleSaveCustomRate}
      />
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    padding: 20,
    marginHorizontal: 16,
    marginTop: 8,
    gap: 8,
  },
  chipScroll: {
    marginBottom: 4,
  },
  chipContainer: {
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "700",
  },
  inputGroup: {
    gap: 4,
  },
  label: {
    fontSize: 10,
    fontWeight: "700",
    color: "rgba(0,0,0,0.5)",
    letterSpacing: 1,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.08)",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  currencySymbol: {
    fontSize: 20,
    fontWeight: "800",
    color: "rgba(0,0,0,0.6)",
  },
  input: {
    flex: 1,
    fontSize: 28,
    fontWeight: "800",
    color: "#111111",
    padding: 0,
  },
  copyBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(0,0,0,0.08)",
    justifyContent: "center",
    alignItems: "center",
  },
  copyIcon: {
    fontSize: 14,
    color: "rgba(0,0,0,0.55)",
    fontWeight: "700",
  },
  rateLabel: {
    textAlign: "center",
    fontSize: 11,
    fontWeight: "600",
    color: "rgba(0,0,0,0.45)",
  },
});
