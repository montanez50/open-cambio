import { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useTheme } from "./ThemeProvider";

interface CustomRateModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (name: string, rate: number) => void;
}

export default function CustomRateModal({ visible, onClose, onSave }: CustomRateModalProps) {
  const { colors, surface, onSurface, isDark, background } = useTheme();
  const [name, setName] = useState("Personalizada");
  const [rateStr, setRateStr] = useState("");

  const handleSave = useCallback(() => {
    const rate = parseFloat(rateStr);
    if (!isNaN(rate) && rate > 0) {
      onSave(name.trim() || "Personalizada", rate);
      onClose();
      setRateStr("");
    }
  }, [name, rateStr, onSave, onClose]);

  const handleRateInput = (value: string) => {
    const filtered = value.replace(/[^0-9.]/g, "");
    if ((filtered.match(/\./g) || []).length > 1) return;
    setRateStr(filtered);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.overlay}
      >
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
        <View style={[styles.dialog, { backgroundColor: surface }]}>
          <Text style={[styles.title, { color: onSurface }]}>
            Tasa personalizada
          </Text>

          <Text style={[styles.label, { color: onSurface + "99" }]}>NOMBRE</Text>
          <TextInput
            style={[styles.textInput, { backgroundColor: background, color: onSurface, borderColor: isDark ? "#333" : "#DDD" }]}
            value={name}
            onChangeText={setName}
            placeholder="Ej: Dólar Paralelo"
            placeholderTextColor="#999"
          />

          <Text style={[styles.label, { color: onSurface + "99" }]}>TASA (BS POR UNIDAD)</Text>
          <TextInput
            style={[styles.rateInput, { backgroundColor: background, color: onSurface, borderColor: isDark ? "#333" : "#DDD" }]}
            value={rateStr}
            onChangeText={handleRateInput}
            keyboardType="decimal-pad"
            placeholder="0.00"
            placeholderTextColor="#999"
            autoFocus
          />

          <View style={styles.buttons}>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.btn, { backgroundColor: isDark ? "#333" : "#EEE" }]}
            >
              <Text style={[styles.btnText, { color: onSurface + "BB" }]}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              disabled={!rateStr || parseFloat(rateStr) <= 0}
              style={[
                styles.btn,
                { backgroundColor: colors.primary },
                (!rateStr || parseFloat(rateStr) <= 0) && { opacity: 0.4 },
              ]}
            >
              <Text style={[styles.btnText, { color: colors.onPrimary }]}>Guardar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  dialog: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 24,
    padding: 24,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 20,
  },
  label: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 6,
  },
  textInput: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    fontWeight: "600",
    borderWidth: 1,
    marginBottom: 16,
  },
  rateInput: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 24,
    fontWeight: "800",
    borderWidth: 1,
    marginBottom: 24,
  },
  buttons: {
    flexDirection: "row",
    gap: 12,
  },
  btn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  btnText: {
    fontSize: 14,
    fontWeight: "700",
  },
});
