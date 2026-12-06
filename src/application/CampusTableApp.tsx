import { StatusBar } from "expo-status-bar";
import { useEffect, useRef } from "react";
import { ScrollView, View } from "react-native";
import { ActivityIndicator, Button, Icon, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { DemoDialogs } from "../components/DemoDialogs";
import { colors as c } from "../theme/theme";
import { money } from "../utils/currency";

import { useCampusTable } from "../hooks/useCampusTable";
import { MealsScreen } from "../screens/MealsScreen";
import { PickupScreen } from "../screens/PickupScreen";
import { TableScreen } from "../screens/TableScreen";
import { styles as s } from "../theme/styles";
import type { Tab } from "../types";
const nav = [
  { key: "meals" as Tab, icon: "silverware-fork-knife", label: "Meals" },
  { key: "table" as Tab, icon: "account-group-outline", label: "Your table" },
  { key: "pickup" as Tab, icon: "map-marker-outline", label: "Pickup" },
];

export function CampusTableApp() {
  const model = useCampusTable();
  const { wide, tab, hostel, setDialog, ready, count, total, go } = model;

  const scroll = useRef<ScrollView>(null);
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [tab]);
  if (!ready)
    return (
      <View style={s.loading}>
        <ActivityIndicator />
        <Text style={s.body}>Setting your table…</Text>
      </View>
    );
  return (
    <SafeAreaView style={s.safe} edges={["top", "left", "right"]}>
      <StatusBar style="dark" />
      <View className="flex-1 flex-row bg-canvas">
        {wide && (
          <View style={s.rail}>
            <View style={s.brandMark}>
              <Icon source="silverware-fork-knife" size={25} color="white" />
            </View>
            <Text style={s.railBrand}>Campus{"\n"}Table.</Text>
            <Text style={[s.small, { marginBottom: 40 }]}>
              Good food, together.
            </Text>
            {nav.map((n) => (
              <Button
                key={n.key}
                icon={n.icon}
                mode={tab === n.key ? "contained-tonal" : "text"}
                onPress={() => go(n.key)}
                textColor={tab === n.key ? c.orange : c.muted}
                style={s.railButton}
                contentStyle={{ justifyContent: "flex-start", height: 52 }}
              >
                {n.label}
                {n.key === "table" && count ? ` (${count})` : ""}
              </Button>
            ))}
            <View style={{ flex: 1 }} />
            <View style={s.demoNote}>
              <Icon source="flask-outline" size={20} color={c.green} />
              <Text style={s.small}>
                Competition concept{"\n"}All orders are simulated
              </Text>
            </View>
          </View>
        )}
        <View style={{ flex: 1 }}>
          <View style={s.topbar}>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
            >
              {!wide && (
                <View style={s.brandMark}>
                  <Icon
                    source="silverware-fork-knife"
                    size={22}
                    color="white"
                  />
                </View>
              )}
              <View>
                <Text style={s.brand}>
                  Campus Table<Text style={{ color: c.orange }}>.</Text>
                </Text>
                <Text style={s.small}>A student food concept</Text>
              </View>
            </View>
            <Button
              icon="map-marker-outline"
              onPress={() => setDialog("location")}
              textColor={c.ink}
              compact
              contentStyle={{ minHeight: 48 }}
            >
              {wide ? `Northbridge · ${hostel}` : hostel}
            </Button>
          </View>
          <ScrollView
            ref={scroll}
            contentContainerStyle={[
              s.scroll,
              { paddingHorizontal: wide ? 40 : 20 },
            ]}
            keyboardShouldPersistTaps="handled"
          >
            <View
              style={{ maxWidth: 1120, width: "100%", alignSelf: "center" }}
            >
              <View style={s.demoBanner}>
                <Icon source="information-outline" size={16} color={c.green} />
                <Text style={[s.small, { color: c.green, flex: 1 }]}>
                  Demo campus, meals and prices · No real orders or payments
                </Text>
              </View>
              {tab === "meals" && <MealsScreen model={model} />}
              {tab === "table" && <TableScreen model={model} />}
              {tab === "pickup" && <PickupScreen model={model} />}
              <View style={s.footer}>
                <Text style={s.small}>
                  Campus Table · Built for campus life
                </Text>
                <Button
                  compact
                  onPress={() => setDialog("reset")}
                  textColor={c.muted}
                >
                  Reset demo
                </Button>
              </View>
            </View>
          </ScrollView>
          {tab === "meals" && <MealsScreen model={model} /> && (
            <View style={[s.cartBar, { paddingHorizontal: wide ? 40 : 20 }]}>
              <View>
                <Text style={[s.bold, { color: "white" }]}>
                  {count} meal{count === 1 ? "" : "s"} · {money(total)}
                </Text>
                <Text style={{ fontSize: 12, color: "#FFE3CF" }}>
                  Your share, including demo fee
                </Text>
              </View>
              <Button
                mode="contained"
                buttonColor="white"
                textColor={c.orange}
                icon="arrow-right"
                contentStyle={{ height: 46 }}
                onPress={() => go("table")}
              >
                View table
              </Button>
            </View>
          )}
          {!wide && (
            <SafeAreaView edges={["bottom"]} style={s.bottomNav}>
              <View style={{ flexDirection: "row" }}>
                {nav.map((n) => (
                  <Button
                    key={n.key}
                    onPress={() => go(n.key)}
                    textColor={tab === n.key ? c.orange : c.muted}
                    style={{ flex: 1, borderRadius: 0 }}
                    contentStyle={{
                      height: 68,
                      flexDirection: "column",
                      gap: 0,
                    }}
                    icon={n.icon}
                    labelStyle={{
                      fontSize: 12,
                      marginHorizontal: 2,
                      marginVertical: 3,
                    }}
                  >
                    {n.label}
                    {n.key === "table" && count ? ` (${count})` : ""}
                  </Button>
                ))}
              </View>
            </SafeAreaView>
          )}
        </View>
      </View>
      <DemoDialogs model={model} />
    </SafeAreaView>
  );
}
