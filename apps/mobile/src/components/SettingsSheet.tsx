import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Switch,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "./ThemeProvider";
import DraggableSheet from "./DraggableSheet";

export default function SettingsSheet() {
  const { mode, toggleMode, colorKey, setColorKey, presets, colors, isDark, surface, onSurface } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* FAB */}
      <TouchableOpacity
        onPress={() => setOpen(true)}
        style={[styles.fab, { backgroundColor: surface, borderColor: isDark ? "#333" : "#E0E0E0" }]}
      >
        <Feather name="droplet" size={20} color={onSurface} />
      </TouchableOpacity>

      <DraggableSheet visible={open} onClose={() => setOpen(false)}>
        <View style={styles.content}>
          <Text style={[styles.title, { color: onSurface }]}>Opciones</Text>

          {/* Dark mode toggle */}
          <View style={styles.row}>
            <Feather
              name={isDark ? "moon" : "sun"}
              size={18}
              color={onSurface + "BB"}
            />
            <Text style={[styles.rowLabel, { color: onSurface }]}>
              {isDark ? "Modo oscuro" : "Modo claro"}
            </Text>
            <Switch
              value={isDark}
              onValueChange={toggleMode}
              trackColor={{ false: "#CCC", true: colors.primary }}
              thumbColor="#FFF"
            />
          </View>

          {/* Color picker */}
          <Text style={[styles.sectionLabel, { color: onSurface + "AA" }]}>
            Color de acento
          </Text>
          <View style={styles.colorRow}>
            {Object.entries(presets).map(([key, c]) => (
              <TouchableOpacity
                key={key}
                onPress={() => setColorKey(key)}
                style={[
                  styles.colorDot,
                  { backgroundColor: c.primary },
                  colorKey === key && {
                    borderWidth: 3,
                    borderColor: onSurface,
                    transform: [{ scale: 1.15 }],
                  },
                ]}
              />
            ))}
          </View>
        </View>
      </DraggableSheet>
    </>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    bottom: 30,
    right: 20,
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 20,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 24,
  },
  rowLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 12,
  },
  colorRow: {
    flexDirection: "row",
    gap: 14,
    flexWrap: "wrap",
  },
  colorDot: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
});
