import { NavigationContainer } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { CoffeeStoreProvider, useCoffee } from "../store/CoffeeStore";
import { LoadingScreen } from "../components/common/UI";
import { RootNavigator } from "./RootNavigator";
import { ui } from "../theme";

function ReadyApp() {
  const { error, hydrated } = useCoffee();
  if (!hydrated) return <LoadingScreen />;
  return (
    <>
      <RootNavigator />
      {error ? <ErrorBanner message={error} /> : null}
    </>
  );
}

function ErrorBanner({ message }: { message: string }) {
  const insets = useSafeAreaInsets();
  return (
    <View pointerEvents="none" style={[styles.errorBanner, { top: insets.top + 12 }]}>
      <Text style={styles.errorText}>{message}</Text>
    </View>
  );
}

export function AppProviders() {
  return (
    <SafeAreaProvider>
      <CoffeeStoreProvider>
        <NavigationContainer>
          <StatusBar style="dark" />
          <ReadyApp />
        </NavigationContainer>
      </CoffeeStoreProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  errorBanner: {
    position: "absolute",
    left: 16,
    right: 16,
    borderRadius: ui.radius.md,
    backgroundColor: ui.colors.red,
    paddingHorizontal: 14,
    paddingVertical: 10,
    shadowColor: ui.colors.shadow,
    shadowOpacity: 1,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4
  },
  errorText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center"
  }
});
