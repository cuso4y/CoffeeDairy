import "react-native-gesture-handler";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { CoffeeAppPrototype } from "./src/prototype/CoffeeAppPrototype";

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <CoffeeAppPrototype />
    </SafeAreaProvider>
  );
}
