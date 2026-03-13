import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Switch,
} from "react-native";
import { useTheme } from "./ThemeProvider";

export default function SettingsSheet() {
  const { mode, toggleMode, colorKey, setColorKey, presets, colors, isDark, surface, onSurface } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* FAB trigger */}
      <TouchableOpacity
        onPress={() => setOpen(true)}
        style={[styles.fab, { backgroundColor: surface, borderColor: isDark ? "#333" : "#E0E0E0" }]}
      >
        <Text style={{ fontSize: 20 }}>🎨</Text>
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

          <Text style={[styles.title, { color: onSurface }]}>Opciones</Text>

          {/* Dark mode toggle */}
          <View style={styles.row}>
            <Text style={{ fontSize: 18 }}>{isDark ? "🌙" : "☀️"}</Text>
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
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    bottom: 24,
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
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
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
