import { Image, View } from "react-native";
import { Button, Chip, Icon, IconButton, Text } from "react-native-paper";
import { OrderSummary, Quantity, Title } from "../components/SharedViews";
import {
  deliveryFee,
  friendItems,
  meals,
  pickupPoints,
  tableCode,
} from "../data/meals";
import { colors as c } from "../theme/theme";
import { money } from "../utils/currency";

import type { CampusTableModel } from "../hooks/useCampusTable";
import { styles as s } from "../theme/styles";
export function TableScreen({ model }: { model: CampusTableModel }) {
  const {
    wide,
    cart,
    joined,
    pickup,
    setPickup,
    hostel,
    setDialog,
    code,
    order,
    seconds,
    count,
    go,
    copy,
    share,
    reset,
  } = model;
  return (
    <>
      <Title sub="Everyone picks their meal. You can see exactly what’s yours.">
        Your dinner table
      </Title>
      <View style={[s.columns, wide && { flexDirection: "row" }]}>
        <View style={{ flex: 1 }}>
          <View style={s.tableHeader}>
            <View style={{ flex: 1 }}>
              <Text style={s.sectionTitle}>
                {hostel.split(" ")[0]} dinner table
              </Text>
              <Text style={s.body}>
                {joined ? "You + Aarav + Riya" : "Your own table"} · The Hostel
                Kitchen
              </Text>
            </View>
            <Chip icon="clock-outline" style={{ backgroundColor: c.peach }}>
              {seconds
                ? `${Math.floor(seconds / 60)} min left`
                : "Session ended"}
            </Chip>
          </View>
          {!seconds && !order && (
            <Text style={[s.body, { color: c.orange, marginVertical: 12 }]}>
              This demo session ended. Start a fresh table to continue.
            </Text>
          )}
          {!seconds && !order && (
            <Button mode="outlined" onPress={reset}>
              Start a new table
            </Button>
          )}
          <View style={s.invite}>
            <View>
              <Text style={s.small}>Invite code</Text>
              <Text style={s.code}>{tableCode}</Text>
            </View>
            <IconButton
              icon="content-copy"
              accessibilityLabel="Copy table code"
              onPress={copy}
            />
            <Button onPress={share} icon="share-variant-outline">
              Invite
            </Button>
          </View>
          <Text style={[s.sectionTitle, { marginTop: 28, marginBottom: 12 }]}>
            Your meals
          </Text>
          {!count ? (
            <View style={s.empty}>
              <Icon source="silverware-fork-knife" size={35} color={c.orange} />
              <Text style={s.sectionTitle}>Your seat is ready</Text>
              <Text style={s.body}>Add a meal to get this table started.</Text>
              <Button mode="contained" onPress={() => go("meals")}>
                Explore meals
              </Button>
            </View>
          ) : (
            meals
              .filter((m) => cart[m.id] > 0)
              .map((m) => (
                <View key={m.id} style={s.cartRow}>
                  <Image source={m.image} style={s.thumbnail} />
                  <View style={{ flex: 1 }}>
                    <Text style={s.bold}>{m.name}</Text>
                    <Text style={s.small}>
                      {money(m.price)} each · {money(m.price * cart[m.id])}
                    </Text>
                  </View>
                  <Quantity model={model} meal={m} />
                </View>
              ))
          )}
          {joined && (
            <>
              <Text
                style={[s.sectionTitle, { marginTop: 28, marginBottom: 8 }]}
              >
                Also at your table
              </Text>
              {friendItems.map((f) => (
                <View key={f.name} style={s.friendRow}>
                  <View style={s.avatar}>
                    <Text style={s.bold}>{f.initials}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.bold}>
                      {f.name} <Text style={s.small}>· Demo participant</Text>
                    </Text>
                    <Text style={s.body}>{f.meal}</Text>
                  </View>
                  <Text style={s.bold}>{money(f.price + deliveryFee)}</Text>
                </View>
              ))}
              <Text style={[s.small, { marginTop: 12 }]}>
                Friends’ totals include their own ₹12 demo fee. Their amounts
                are not charged to you. No group discount is assumed.
              </Text>
            </>
          )}
          {!joined && !order && (
            <Button
              mode="outlined"
              icon="account-plus-outline"
              onPress={() => setDialog("join")}
              style={{ marginTop: 24 }}
            >
              Join the demo group instead
            </Button>
          )}
          <Text style={[s.sectionTitle, { marginTop: 32, marginBottom: 12 }]}>
            Choose your pickup point
          </Text>
          {pickupPoints.map((p) => (
            <Button
              key={p.id}
              mode={pickup === p.id ? "contained-tonal" : "outlined"}
              icon={pickup === p.id ? "radiobox-marked" : "radiobox-blank"}
              onPress={() => setPickup(p.id)}
              disabled={!!order}
              style={{ marginBottom: 10 }}
              contentStyle={{
                height: 54,
                justifyContent: "flex-start",
              }}
              textColor={c.green}
            >
              {p.name} · {p.walk}
            </Button>
          ))}
          <Text style={s.small}>
            {pickupPoints.find((p) => p.id === pickup)?.detail}
          </Text>
        </View>
        <View style={wide ? { width: 320 } : {}}>
          <OrderSummary model={model} />
          <Button
            mode="contained"
            icon={order ? "map-marker-outline" : "arrow-right"}
            disabled={!count || (!seconds && !order)}
            style={{ marginTop: 16 }}
            contentStyle={{ height: 54 }}
            onPress={() => (order ? go("pickup") : setDialog("confirm"))}
          >
            {order ? "Track pickup" : "Review demo order"}
          </Button>
          <Button onPress={() => go("meals")} style={{ marginTop: 8 }}>
            Add more meals
          </Button>
        </View>
      </View>
    </>
  );
}
