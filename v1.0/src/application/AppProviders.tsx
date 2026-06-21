import { NavigationContainer } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { CoffeeStoreProvider, useCoffee } from "../store/CoffeeStore";
import { LoadingScreen } from "../components/common/UI";
import { RootNavigator } from "./RootNavigator";

function ReadyApp() {
  const { hydrated } = useCoffee();
  if (!hydrated) return <LoadingScreen />;
  return <RootNavigator />;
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
