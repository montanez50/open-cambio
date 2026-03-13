import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import ThemeProvider, { useTheme } from "../src/components/ThemeProvider";

function InnerLayout() {
  const { isDark, background } = useTheme();

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: background },
        }}
      />
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <InnerLayout />
    </ThemeProvider>
  );
}
