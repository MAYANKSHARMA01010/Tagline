import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from "@expo-google-fonts/plus-jakarta-sans";
import { View } from "react-native";
import { ActivityIndicator, PaperProvider } from "react-native-paper";
import { SafeAreaProvider } from "react-native-safe-area-context";
import "./global.css";
import { CampusTableApp } from "./src/application/CampusTableApp";
import { styles as s } from "./src/theme/styles";
import { colors as c, theme } from "./src/theme/theme";
export default function App() {
  const [loaded, error] = useFonts({
    Jakarta: PlusJakartaSans_400Regular,
    JakartaSemi: PlusJakartaSans_600SemiBold,
    JakartaBold: PlusJakartaSans_700Bold,
    JakartaExtra: PlusJakartaSans_800ExtraBold,
  });
  if (!loaded && !error)
    return (
      <SafeAreaProvider>
        <View style={s.loading}>
          <ActivityIndicator color={c.orange} />
        </View>
      </SafeAreaProvider>
    );
  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <CampusTableApp />
      </PaperProvider>
    </SafeAreaProvider>
  );
}
