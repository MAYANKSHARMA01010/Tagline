import { View } from "react-native";
import { Button, Chip, Icon, Text } from "react-native-paper";
import { OrderSummary, Title } from "../components/SharedViews";
import { colors as c } from "../theme/theme";

import type { CampusTableModel } from "../hooks/useCampusTable";
import { styles as s } from "../theme/styles";
export function PickupScreen({ model }: { model: CampusTableModel }) {
  const { wide, order, setOrder, count, point, go, reset } = model;
  return (
    <>
      <Title sub="A clear meeting point. A simple handoff.">
        Campus pickup
      </Title>
      {!order ? (
        <View style={s.empty}>
          <Icon source="map-marker-radius-outline" size={55} color={c.green} />
          <Text style={s.heading}>Your next stop is dinner</Text>
          <Text style={s.body}>
            Choose a meal and confirm your demo order to see pickup details.
          </Text>
          <Button
            mode="contained"
            onPress={() => go(count ? "table" : "meals")}
          >
            {count ? "Go to your table" : "Find a meal"}
          </Button>
        </View>
      ) : (
        <View style={[s.columns, wide && { flexDirection: "row" }]}>
          <View style={{ flex: 1 }}>
            <View style={s.pickupHero}>
              <View style={s.between}>
                <Icon
                  source={
                    order.stage === 3 ? "check-circle-outline" : "bike-fast"
                  }
                  size={40}
                  color={c.green}
                />
                <Chip compact style={{ backgroundColor: "white" }}>
                  Simulated order
                </Chip>
              </View>
              <Text style={[s.heading, { marginTop: 24 }]}>
                {
                  [
                    "Your table is confirmed",
                    "Dinner is coming together",
                    "Ready at the gate",
                    "Collected. Enjoy your meal!",
                  ][order.stage]
                }
              </Text>
              <Text style={s.body}>
                {
                  [
                    "The kitchen has your demo order.",
                    "Your demo meals are being prepared.",
                    "Show your pickup code when collecting.",
                    "Your simulated handoff is complete.",
                  ][order.stage]
                }
              </Text>
              <View style={[s.between, { marginTop: 24 }]}>
                <View>
                  <Text style={s.small}>Pickup location</Text>
                  <Text style={s.sectionTitle}>{point.name}</Text>
                </View>
                <View>
                  <Text style={s.small}>Demo estimate</Text>
                  <Text style={s.sectionTitle}>
                    {order.stage === 3
                      ? "Collected"
                      : order.stage === 2
                        ? "Ready now"
                        : "25–35 min"}
                  </Text>
                </View>
              </View>
            </View>
            <View style={s.timeline}>
              {[
                "Order confirmed",
                "Kitchen preparing",
                "Ready for pickup",
                "Collected",
              ].map((label, i) => (
                <View key={label} style={s.timelineRow}>
                  <View
                    style={[
                      s.step,
                      {
                        backgroundColor: i <= order.stage ? c.green : "#ECEDE7",
                      },
                    ]}
                  >
                    <Icon
                      source={i <= order.stage ? "check" : "circle-small"}
                      size={19}
                      color={i <= order.stage ? "white" : c.muted}
                    />
                  </View>
                  <Text
                    style={[s.body, i === order.stage && s.bold, { flex: 1 }]}
                  >
                    {label}
                  </Text>
                  {i === order.stage && (
                    <Text style={[s.small, { color: c.green }]}>Current</Text>
                  )}
                </View>
              ))}
            </View>
            <Text style={s.sectionTitle}>Where to meet</Text>
            <View style={s.locationPanel}>
              <Icon source="map-marker-outline" size={28} color={c.green} />
              <View style={{ flex: 1 }}>
                <Text style={s.bold}>Northbridge Campus · {point.name}</Text>
                <Text style={s.body}>{point.detail}</Text>
                <Text style={[s.small, { marginTop: 8 }]}>
                  {point.walk} · {point.hours}
                </Text>
              </View>
            </View>
            <Text style={s.small}>
              Fictional campus instructions. Delivery partners do not enter
              hostel buildings in this demo.
            </Text>
          </View>
          <View style={wide ? { width: 320 } : {}}>
            <View style={s.pickupCode}>
              <Text style={s.sectionTitle}>Your pickup code</Text>
              <Text style={s.bigCode}>4826</Text>
              <Text style={s.body}>
                {order.stage === 3
                  ? `Collected at ${point.name}.`
                  : `Show this at ${point.name}.`}
              </Text>
              <Text style={s.small}>Demo order CT-1042</Text>
            </View>
            <View style={{ marginTop: 20 }}>
              <OrderSummary model={model} />
            </View>
            {order.stage < 3 ? (
              <Button
                mode="contained"
                buttonColor={c.green}
                style={{ marginTop: 16 }}
                contentStyle={{ height: 54 }}
                onPress={() => setOrder({ ...order, stage: order.stage + 1 })}
              >
                {
                  [
                    "Simulate kitchen preparation",
                    "Simulate ready for pickup",
                    "Confirm demo collection",
                  ][order.stage]
                }
              </Button>
            ) : (
              <Button
                mode="contained"
                style={{ marginTop: 16 }}
                contentStyle={{ height: 54 }}
                onPress={reset}
              >
                Start a new table
              </Button>
            )}
            <Text style={[s.small, { marginTop: 12, textAlign: "center" }]}>
              {order.stage < 3
                ? "Use the button to advance this demo."
                : "Demo complete. Start a new table to order again."}
            </Text>
          </View>
        </View>
      )}
    </>
  );
}
