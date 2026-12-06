import "./global.css";
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  ScrollView,
  Image,
  StyleSheet,
  useWindowDimensions,
  BackHandler,
  Share,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import {
  PaperProvider,
  Text,
  Button,
  Icon,
  IconButton,
  Chip,
  Searchbar,
  Switch,
  Portal,
  Modal,
  TextInput,
  Snackbar,
  ActivityIndicator,
  Divider,
} from "react-native-paper";
import { StatusBar } from "expo-status-bar";
import {
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from "@expo-google-fonts/plus-jakarta-sans";
import * as Clipboard from "expo-clipboard";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  meals,
  pickupPoints,
  mealSubtotal,
  itemCount,
  deliveryFee,
  tableCode,
  friendItems,
  Cart,
  Meal,
} from "./src/data";
import { theme, colors as c } from "./src/theme";

type Tab = "meals" | "table" | "pickup";
type Order = {
  cart: Cart;
  joined: boolean;
  pickup: string;
  stage: number;
  placedAt: number;
};
const nav = [
  { key: "meals" as Tab, icon: "silverware-fork-knife", label: "Meals" },
  { key: "table" as Tab, icon: "account-group-outline", label: "Your table" },
  { key: "pickup" as Tab, icon: "map-marker-outline", label: "Pickup" },
];
const money = (n: number) => `₹${n}`;
function AppContent() {
  const { width } = useWindowDimensions();
  const wide = width >= 960;
  const [tab, setTab] = useState<Tab>("meals");
  const [cart, setCart] = useState<Cart>({});
  const [query, setQuery] = useState("");
  const [budget, setBudget] = useState(0);
  const [veg, setVeg] = useState(false);
  const [joined, setJoined] = useState(false);
  const [pickup, setPickup] = useState("north");
  const [hostel, setHostel] = useState("Maple Hostel");
  const [dialog, setDialog] = useState<
    null | "join" | "location" | "confirm" | "reset"
  >(null);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [toast, setToast] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(18 * 60 + 42);
  const scroll = useRef<ScrollView>(null);
  useEffect(() => {
    AsyncStorage.getItem("campus-table-v1")
      .then((raw) => {
        if (raw) {
          try {
            const s = JSON.parse(raw);
            setCart(s.cart || {});
            setJoined(!!s.joined);
            setPickup(s.pickup || "north");
            setHostel(s.hostel || "Maple Hostel");
            setOrder(s.order || null);
          } catch {
            setToast(
              "Your saved demo could not be restored. Start a new table.",
            );
          }
        }
      })
      .catch(() => setToast("Demo storage unavailable. You can still explore."))
      .finally(() => setReady(true));
  }, []);
  useEffect(() => {
    if (ready)
      AsyncStorage.setItem(
        "campus-table-v1",
        JSON.stringify({ cart, joined, pickup, hostel, order }),
      ).catch(() => {});
  }, [cart, joined, pickup, hostel, order, ready]);
  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (dialog) {
        setDialog(null);
        return true;
      }
      if (tab !== "meals") {
        setTab("meals");
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [dialog, tab]);
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [tab]);
  const count = itemCount(cart),
    subtotal = mealSubtotal(cart),
    fee = count ? deliveryFee : 0,
    total = subtotal + fee;
  const filtered = meals.filter(
    (m) =>
      (!budget || m.price + deliveryFee <= budget) &&
      (!veg || m.veg) &&
      `${m.name} ${m.description} ${m.restaurant}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const point =
    pickupPoints.find((p) => p.id === (order?.pickup || pickup)) ||
    pickupPoints[0];
  const change = (id: string, delta: number) => {
    if (order) {
      setToast("Start a new table to change meals after placing an order.");
      return;
    }
    setCart((current) => ({
      ...current,
      [id]: Math.max(0, (current[id] || 0) + delta),
    }));
  };
  const go = (next: Tab) => setTab(next);
  const notify = (message: string) => setToast(message);
  const reset = () => {
    setCart({});
    setJoined(false);
    setOrder(null);
    setSeconds(18 * 60 + 42);
    setDialog(null);
    go("meals");
    notify("A fresh table is ready.");
  };
  const place = async () => {
    setBusy(true);
    await new Promise((r) => setTimeout(r, 650));
    setOrder({
      cart: { ...cart },
      joined,
      pickup,
      stage: 0,
      placedAt: Date.now(),
    });
    setDialog(null);
    setBusy(false);
    go("pickup");
  };
  const copy = async () => {
    try {
      await Clipboard.setStringAsync(tableCode);
      notify("Table code copied: MAPLE24");
    } catch {
      notify("Use the table code MAPLE24 to join.");
    }
  };
  const share = async () => {
    try {
      await Share.share({
        message: `Join my Campus Table demo with code ${tableCode}. Fictional campus; no real order.`,
      });
    } catch {
      notify("Use code MAPLE24 to invite a friend.");
    }
  };
  const Title = ({
    children,
    sub,
  }: {
    children: React.ReactNode;
    sub?: string;
  }) => (
    <View style={{ marginBottom: 24 }}>
      <Text style={s.heading}>{children}</Text>
      {sub && <Text style={s.body}>{sub}</Text>}
    </View>
  );
  const Row = ({
    label,
    value,
    bold = false,
  }: {
    label: string;
    value: string;
    bold?: boolean;
  }) => (
    <View style={s.between}>
      <Text style={bold ? s.bold : s.body}>{label}</Text>
      <Text style={bold ? s.bold : s.body}>{value}</Text>
    </View>
  );
  const Quantity = ({ meal }: { meal: Meal }) => (
    <View style={s.quantity}>
      <IconButton
        icon="minus"
        size={18}
        accessibilityLabel={`Remove one ${meal.name}`}
        onPress={() => change(meal.id, -1)}
        disabled={!!order}
        style={s.qtyButton}
      />
      <Text style={s.bold}>{cart[meal.id] || 0}</Text>
      <IconButton
        icon="plus"
        size={18}
        accessibilityLabel={`Add one ${meal.name}`}
        onPress={() => change(meal.id, 1)}
        disabled={!!order}
        style={s.qtyButton}
      />
    </View>
  );
  const summary = (
    <View style={s.summary}>
      <Text style={s.sectionTitle}>Your share</Text>
      <Row
        label={`${count} meal${count === 1 ? "" : "s"}`}
        value={money(subtotal)}
      />
      <Row label="Demo delivery & handling" value={money(fee)} />
      <Divider style={{ marginVertical: 12 }} />
      <Row label="Total payable" value={money(total)} bold />
      <Text style={s.small}>
        Illustrative prices. No payment will be collected.
      </Text>
    </View>
  );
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
              {tab === "meals" && (
                <>
                  <View style={[s.hero, wide && { flexDirection: "row" }]}>
                    <View style={{ flex: 1, padding: wide ? 32 : 24 }}>
                      <Text
                        style={[
                          s.heroTitle,
                          {
                            fontSize: wide ? 42 : 32,
                            lineHeight: wide ? 52 : 41,
                          },
                        ]}
                      >
                        Good food.{"\n"}Better together.
                      </Text>
                      <Text style={[s.body, { marginTop: 12, maxWidth: 360 }]}>
                        Mess not your mood? Find your next meal, pull up a
                        friend, and meet at the gate.
                      </Text>
                      <Button
                        mode="contained"
                        icon="silverware"
                        onPress={() => {
                          setQuery("");
                          setBudget(150);
                          notify(
                            "Showing meals under ₹150, including the demo fee.",
                          );
                        }}
                        style={{ alignSelf: "flex-start", marginTop: 20 }}
                        contentStyle={{ height: 48 }}
                      >
                        Find a mess backup
                      </Button>
                    </View>
                    <Image
                      source={meals[0].image}
                      style={{
                        width: wide ? "43%" : "100%",
                        height: wide ? 300 : 190,
                      }}
                      accessibilityLabel="A colourful meal served in bowls"
                    />
                  </View>
                  <View
                    style={[
                      s.messRow,
                      {
                        flexDirection: wide ? "row" : "column",
                        alignItems: wide ? "center" : "flex-start",
                      },
                    ]}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        gap: 12,
                        alignItems: "center",
                      }}
                    >
                      <Icon source="food-outline" size={25} color={c.green} />
                      <View>
                        <Text style={s.bold}>Tonight at the mess</Text>
                        <Text style={s.body}>
                          Bottle gourd curry · Rice · Roti
                        </Text>
                      </View>
                    </View>
                    <Text style={s.small}>Sample menu · Dinner 7–9 PM</Text>
                  </View>
                  <View style={[s.columns, wide && { flexDirection: "row" }]}>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Title sub="Simple meals from one demo kitchen. Easy to order together.">
                        What sounds good?
                      </Title>
                      <Searchbar
                        placeholder="Search meals or ingredients"
                        value={query}
                        onChangeText={setQuery}
                        style={s.search}
                        inputStyle={{ fontSize: 14 }}
                        accessibilityLabel="Search meals"
                      />
                      <View style={s.filterRow}>
                        {[
                          { n: 0, l: "All meals" },
                          { n: 100, l: "Under ₹100" },
                          { n: 150, l: "Under ₹150" },
                        ].map((b) => (
                          <Chip
                            key={b.n}
                            selected={budget === b.n}
                            onPress={() => setBudget(b.n)}
                            showSelectedCheck={false}
                            style={[
                              s.chip,
                              budget === b.n && { backgroundColor: c.peach },
                            ]}
                            textStyle={{
                              color: budget === b.n ? c.orange : c.ink,
                            }}
                          >
                            {b.l}
                          </Chip>
                        ))}
                      </View>
                      <View style={[s.between, { marginBottom: 16 }]}>
                        <Text style={s.small}>
                          Budget filters include ₹12 demo fee
                        </Text>
                        <View
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          <Text style={s.small}>Veg only</Text>
                          <Switch
                            value={veg}
                            onValueChange={setVeg}
                            color={c.green}
                            accessibilityLabel="Show vegetarian meals only"
                          />
                        </View>
                      </View>
                      <View
                        style={[
                          s.mealGrid,
                          wide && { flexDirection: "row", flexWrap: "wrap" },
                        ]}
                      >
                        {filtered.map((meal) => (
                          <View
                            key={meal.id}
                            style={[s.mealCard, wide && { width: "48.5%" }]}
                          >
                            <Image
                              source={meal.image}
                              style={s.foodImage}
                              accessibilityLabel={meal.name}
                            />
                            <View style={{ padding: 16 }}>
                              <View style={s.between}>
                                <Text
                                  style={[
                                    s.small,
                                    { color: meal.veg ? c.green : "#8F4428" },
                                  ]}
                                >
                                  {meal.veg ? "Vegetarian" : "Non-vegetarian"}
                                </Text>
                                <Text style={s.small}>
                                  {meal.minutes}–{meal.minutes + 10} min
                                </Text>
                              </View>
                              <Text style={[s.sectionTitle, { marginTop: 9 }]}>
                                {meal.name}
                              </Text>
                              <Text style={s.small}>{meal.restaurant}</Text>
                              <Text
                                style={[
                                  s.body,
                                  { marginTop: 8, minHeight: 46 },
                                ]}
                              >
                                {meal.description}
                              </Text>
                              <View style={[s.between, { marginTop: 16 }]}>
                                <View>
                                  <Text style={s.price}>
                                    {money(meal.price)}
                                  </Text>
                                  <Text style={s.small}>
                                    {money(meal.price + deliveryFee)} incl. demo
                                    fee
                                  </Text>
                                </View>
                                {cart[meal.id] ? (
                                  <Quantity meal={meal} />
                                ) : (
                                  <Button
                                    mode="outlined"
                                    icon="plus"
                                    onPress={() => change(meal.id, 1)}
                                    disabled={!!order}
                                    contentStyle={{ height: 46 }}
                                  >
                                    Add
                                  </Button>
                                )}
                              </View>
                            </View>
                          </View>
                        ))}
                      </View>
                      {!filtered.length && (
                        <View style={s.empty}>
                          <Icon
                            source="food-off-outline"
                            size={40}
                            color={c.muted}
                          />
                          <Text style={s.sectionTitle}>
                            No meals match just yet
                          </Text>
                          <Text style={s.body}>
                            Try a bigger budget or another search.
                          </Text>
                          <Button
                            onPress={() => {
                              setQuery("");
                              setBudget(0);
                              setVeg(false);
                            }}
                          >
                            Clear filters
                          </Button>
                        </View>
                      )}
                    </View>
                    <View style={wide ? { width: 290 } : {}}>
                      <View style={s.tableFeature}>
                        <View style={s.between}>
                          <Icon
                            source="account-group-outline"
                            size={30}
                            color={c.green}
                          />
                          <Chip
                            compact
                            style={{ backgroundColor: "white" }}
                            textStyle={{ color: c.green }}
                          >
                            Demo table
                          </Chip>
                        </View>
                        <Text
                          style={[
                            s.heading,
                            { fontSize: 25, lineHeight: 33, marginTop: 20 },
                          ]}
                        >
                          {hostel.split(" ")[0]} dinner table
                        </Text>
                        <Text style={s.body}>
                          Same kitchen. Same pickup. Everyone chooses their own
                          meal.
                        </Text>
                        <View style={s.avatarRow}>
                          {["A", "R", "You"].map((a, i) => (
                            <View
                              key={a}
                              style={[
                                s.avatar,
                                {
                                  backgroundColor:
                                    i === 2 ? "#F6DAC3" : "#D3E2D1",
                                },
                              ]}
                            >
                              <Text style={s.bold}>{a}</Text>
                            </View>
                          ))}
                          <Text style={s.small}>
                            {joined ? "You + 2 demo friends" : "2 demo friends"}
                          </Text>
                        </View>
                        <Divider style={{ marginVertical: 18 }} />
                        <View style={{ gap: 12 }}>
                          <View style={s.iconRow}>
                            <Icon
                              source="clock-outline"
                              size={18}
                              color={c.green}
                            />
                            <Text style={s.body}>
                              Closes in {Math.floor(seconds / 60)}:
                              {String(seconds % 60).padStart(2, "0")}
                            </Text>
                          </View>
                          <View style={s.iconRow}>
                            <Icon
                              source="map-marker-outline"
                              size={18}
                              color={c.green}
                            />
                            <Text style={s.body}>
                              {pickupPoints.find((p) => p.id === pickup)?.name}{" "}
                              pickup
                            </Text>
                          </View>
                        </View>
                        <Button
                          mode="contained"
                          buttonColor={c.green}
                          style={{ marginTop: 22 }}
                          contentStyle={{ height: 48 }}
                          onPress={() =>
                            joined ? go("table") : setDialog("join")
                          }
                        >
                          {joined ? "View your table" : "Join the table"}
                        </Button>
                        <Button
                          onPress={() => {
                            setJoined(false);
                            go("table");
                          }}
                          textColor={c.green}
                          disabled={!!order}
                        >
                          Or start your own
                        </Button>
                      </View>
                      <View style={s.how}>
                        <Text style={s.sectionTitle}>From mess to yes.</Text>
                        {[
                          ["food-outline", "Find your backup"],
                          [
                            "account-multiple-outline",
                            "Bring your hostelmates",
                          ],
                          [
                            "map-marker-check-outline",
                            "Collect at your campus gate",
                          ],
                        ].map(([icon, text]) => (
                          <View
                            key={text}
                            style={[s.iconRow, { marginTop: 16 }]}
                          >
                            <Icon source={icon} size={21} color={c.orange} />
                            <Text style={s.body}>{text}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  </View>
                </>
              )}
              {tab === "table" && (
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
                            {joined ? "You + Aarav + Riya" : "Your own table"} ·
                            The Hostel Kitchen
                          </Text>
                        </View>
                        <Chip
                          icon="clock-outline"
                          style={{ backgroundColor: c.peach }}
                        >
                          {seconds
                            ? `${Math.floor(seconds / 60)} min left`
                            : "Session ended"}
                        </Chip>
                      </View>
                      {!seconds && !order && (
                        <Text
                          style={[
                            s.body,
                            { color: c.orange, marginVertical: 12 },
                          ]}
                        >
                          This demo session ended. Start a fresh table to
                          continue.
                        </Text>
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
                      <Text
                        style={[
                          s.sectionTitle,
                          { marginTop: 28, marginBottom: 12 },
                        ]}
                      >
                        Your meals
                      </Text>
                      {!count ? (
                        <View style={s.empty}>
                          <Icon
                            source="silverware-fork-knife"
                            size={35}
                            color={c.orange}
                          />
                          <Text style={s.sectionTitle}>Your seat is ready</Text>
                          <Text style={s.body}>
                            Add a meal to get this table started.
                          </Text>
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
                                  {money(m.price)} each ·{" "}
                                  {money(m.price * cart[m.id])}
                                </Text>
                              </View>
                              <Quantity meal={m} />
                            </View>
                          ))
                      )}
                      {joined && (
                        <>
                          <Text
                            style={[
                              s.sectionTitle,
                              { marginTop: 28, marginBottom: 8 },
                            ]}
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
                                  {f.name}{" "}
                                  <Text style={s.small}>
                                    · Demo participant
                                  </Text>
                                </Text>
                                <Text style={s.body}>{f.meal}</Text>
                              </View>
                              <Text style={s.bold}>
                                {money(f.price + deliveryFee)}
                              </Text>
                            </View>
                          ))}
                          <Text style={[s.small, { marginTop: 12 }]}>
                            Friends’ totals include their own ₹12 demo fee.
                            Their amounts are not charged to you. No group
                            discount is assumed.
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
                      <Text
                        style={[
                          s.sectionTitle,
                          { marginTop: 32, marginBottom: 12 },
                        ]}
                      >
                        Choose your pickup point
                      </Text>
                      {pickupPoints.map((p) => (
                        <Button
                          key={p.id}
                          mode={
                            pickup === p.id ? "contained-tonal" : "outlined"
                          }
                          icon={
                            pickup === p.id
                              ? "radiobox-marked"
                              : "radiobox-blank"
                          }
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
                      {summary}
                      <Button
                        mode="contained"
                        icon={order ? "map-marker-outline" : "arrow-right"}
                        disabled={!count || (!seconds && !order)}
                        style={{ marginTop: 16 }}
                        contentStyle={{ height: 54 }}
                        onPress={() =>
                          order ? go("pickup") : setDialog("confirm")
                        }
                      >
                        {order ? "Track pickup" : "Review demo order"}
                      </Button>
                      <Button
                        onPress={() => go("meals")}
                        style={{ marginTop: 8 }}
                      >
                        Add more meals
                      </Button>
                    </View>
                  </View>
                </>
              )}
              {tab === "pickup" && (
                <>
                  <Title sub="A clear meeting point. A simple handoff.">
                    Campus pickup
                  </Title>
                  {!order ? (
                    <View style={s.empty}>
                      <Icon
                        source="map-marker-radius-outline"
                        size={55}
                        color={c.green}
                      />
                      <Text style={s.heading}>Your next stop is dinner</Text>
                      <Text style={s.body}>
                        Choose a meal and confirm your demo order to see pickup
                        details.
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
                                order.stage === 3
                                  ? "check-circle-outline"
                                  : "bike-fast"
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
                                {order.stage >= 2 ? "Ready now" : "25–35 min"}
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
                                    backgroundColor:
                                      i <= order.stage ? c.green : "#ECEDE7",
                                  },
                                ]}
                              >
                                <Icon
                                  source={
                                    i <= order.stage ? "check" : "circle-small"
                                  }
                                  size={19}
                                  color={i <= order.stage ? "white" : c.muted}
                                />
                              </View>
                              <Text
                                style={[
                                  s.body,
                                  i === order.stage && s.bold,
                                  { flex: 1 },
                                ]}
                              >
                                {label}
                              </Text>
                              {i === order.stage && (
                                <Text style={[s.small, { color: c.green }]}>
                                  Current
                                </Text>
                              )}
                            </View>
                          ))}
                        </View>
                        <Text style={s.sectionTitle}>Where to meet</Text>
                        <View style={s.locationPanel}>
                          <Icon
                            source="map-marker-outline"
                            size={28}
                            color={c.green}
                          />
                          <View style={{ flex: 1 }}>
                            <Text style={s.bold}>
                              Northbridge Campus · {point.name}
                            </Text>
                            <Text style={s.body}>{point.detail}</Text>
                            <Text style={[s.small, { marginTop: 8 }]}>
                              {point.walk} · {point.hours}
                            </Text>
                          </View>
                        </View>
                        <Text style={s.small}>
                          Fictional campus instructions. Delivery partners do
                          not enter hostel buildings in this demo.
                        </Text>
                      </View>
                      <View style={wide ? { width: 320 } : {}}>
                        <View style={s.pickupCode}>
                          <Text style={s.sectionTitle}>Your pickup code</Text>
                          <Text style={s.bigCode}>4826</Text>
                          <Text style={s.body}>Show this at {point.name}.</Text>
                          <Text style={s.small}>Demo order CT-1042</Text>
                        </View>
                        <View style={{ marginTop: 20 }}>{summary}</View>
                        {order.stage < 3 ? (
                          <Button
                            mode="contained"
                            buttonColor={c.green}
                            style={{ marginTop: 16 }}
                            contentStyle={{ height: 54 }}
                            onPress={() =>
                              setOrder({ ...order, stage: order.stage + 1 })
                            }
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
                        <Text
                          style={[
                            s.small,
                            { marginTop: 12, textAlign: "center" },
                          ]}
                        >
                          Use the button to advance this demo.
                        </Text>
                      </View>
                    </View>
                  )}
                </>
              )}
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
          {tab === "meals" && count > 0 && (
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
      <Portal>
        <Modal
          visible={!!dialog}
          onDismiss={() => !busy && setDialog(null)}
          contentContainerStyle={s.modal}
        >
          {dialog === "join" && (
            <>
              <Text style={s.heading}>Pull up a chair.</Text>
              <Text style={s.body}>
                Join the sample {hostel.split(" ")[0]} dinner table with Aarav
                and Riya. Use code MAPLE24.
              </Text>
              <TextInput
                accessibilityLabel="Table code"
                label="Table code"
                mode="outlined"
                value={code}
                onChangeText={(v) => {
                  setCode(v.toUpperCase());
                  setCodeError("");
                }}
                autoCapitalize="characters"
                error={!!codeError}
                style={{ marginTop: 20 }}
              />
              {!!codeError && (
                <Text style={{ color: "#BA1A1A", marginTop: 8 }}>
                  {codeError}
                </Text>
              )}
              <Button
                mode="contained"
                onPress={() => {
                  if (code.trim() !== tableCode) {
                    setCodeError("That code does not match. Try MAPLE24.");
                    return;
                  }
                  if (order) {
                    setCodeError(
                      "Start a fresh table before joining another group.",
                    );
                    return;
                  }
                  setJoined(true);
                  setDialog(null);
                  go("table");
                  notify("You joined the demo dinner table.");
                }}
                contentStyle={{ height: 50 }}
                style={{ marginTop: 20 }}
              >
                Join demo table
              </Button>
            </>
          )}
          {dialog === "location" && (
            <>
              <Text style={s.heading}>Your campus corner</Text>
              <Text style={s.body}>
                Northbridge Campus is a fictional campus for this prototype.
              </Text>
              {["Maple Hostel", "Cedar Hostel"].map((h) => (
                <Button
                  key={h}
                  icon={h === hostel ? "radiobox-marked" : "radiobox-blank"}
                  mode={h === hostel ? "contained-tonal" : "outlined"}
                  disabled={!!order}
                  onPress={() => {
                    setHostel(h);
                    setDialog(null);
                  }}
                  style={{ marginTop: 14 }}
                  contentStyle={{ height: 50, justifyContent: "flex-start" }}
                >
                  {h}
                </Button>
              ))}
              {order && (
                <Text style={s.small}>
                  Start a new table to change your hostel.
                </Text>
              )}
            </>
          )}
          {dialog === "confirm" && (
            <>
              <Text style={s.heading}>Ready to set the table?</Text>
              <Text style={s.body}>
                {count} meal{count === 1 ? "" : "s"} for you ·{" "}
                {pickupPoints.find((p) => p.id === pickup)?.name}
              </Text>
              <View style={{ marginTop: 20 }}>{summary}</View>
              <Text style={[s.small, { marginTop: 16 }]}>
                This confirms a simulated order only. No food will be ordered
                and no money will be collected.
              </Text>
              <Button
                mode="contained"
                loading={busy}
                disabled={busy || !count}
                onPress={place}
                style={{ marginTop: 20 }}
                contentStyle={{ height: 52 }}
              >
                Place demo order · {money(total)}
              </Button>
            </>
          )}
          {dialog === "reset" && (
            <>
              <Text style={s.heading}>Start fresh?</Text>
              <Text style={s.body}>
                This clears your meals, group and pickup progress on this
                device.
              </Text>
              <Button
                mode="contained"
                onPress={reset}
                style={{ marginTop: 20 }}
                contentStyle={{ height: 50 }}
              >
                Reset demo
              </Button>
            </>
          )}
          <Button
            onPress={() => setDialog(null)}
            disabled={busy}
            style={{ marginTop: 8 }}
          >
            Cancel
          </Button>
        </Modal>
        <Snackbar
          visible={!!toast}
          onDismiss={() => setToast("")}
          duration={3500}
          action={{ label: "Dismiss", onPress: () => setToast("") }}
        >
          {toast}
        </Snackbar>
      </Portal>
    </SafeAreaView>
  );
}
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
        <AppContent />
      </PaperProvider>
    </SafeAreaProvider>
  );
}
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: c.canvas },
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
    backgroundColor: c.canvas,
  },
  topbar: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: c.line,
    backgroundColor: "white",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  brandMark: {
    height: 42,
    width: 42,
    backgroundColor: c.orange,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  brand: { fontFamily: "JakartaExtra", fontSize: 20, color: c.ink },
  rail: {
    width: 210,
    padding: 24,
    borderRightWidth: 1,
    borderColor: c.line,
    backgroundColor: "white",
  },
  railBrand: {
    fontFamily: "JakartaExtra",
    fontSize: 30,
    lineHeight: 35,
    marginTop: 18,
    marginBottom: 10,
    color: c.ink,
  },
  railButton: { marginBottom: 10, borderRadius: 12 },
  demoNote: { gap: 8 },
  scroll: { paddingTop: 20, paddingBottom: 12 },
  demoBanner: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    marginBottom: 22,
  },
  hero: { backgroundColor: "#F2E9D9", borderRadius: 16, overflow: "hidden" },
  heroTitle: { fontFamily: "JakartaExtra", color: c.ink, letterSpacing: -1 },
  heading: {
    fontFamily: "JakartaBold",
    fontSize: 30,
    lineHeight: 39,
    color: c.ink,
    marginBottom: 8,
  },
  sectionTitle: {
    fontFamily: "JakartaBold",
    fontSize: 18,
    lineHeight: 26,
    color: c.ink,
  },
  body: { fontFamily: "Jakarta", fontSize: 14, lineHeight: 22, color: c.muted },
  small: {
    fontFamily: "Jakarta",
    fontSize: 11,
    lineHeight: 18,
    color: c.muted,
  },
  bold: {
    fontFamily: "JakartaBold",
    fontSize: 14,
    lineHeight: 22,
    color: c.ink,
  },
  price: { fontFamily: "JakartaBold", fontSize: 21, color: c.ink },
  messRow: {
    paddingVertical: 22,
    gap: 10,
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderColor: c.line,
    marginBottom: 30,
  },
  columns: { gap: 28 },
  search: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: c.line,
    borderRadius: 12,
    elevation: 0,
  },
  filterRow: { flexDirection: "row", gap: 8, marginTop: 14, flexWrap: "wrap" },
  chip: {
    backgroundColor: "#EFEFE9",
    minHeight: 42,
    justifyContent: "center",
    borderRadius: 10,
  },
  mealGrid: { gap: 16 },
  mealCard: {
    backgroundColor: "white",
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: c.line,
  },
  foodImage: { width: "100%", height: 180 },
  between: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  quantity: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: c.peach,
    borderRadius: 12,
  },
  qtyButton: { width: 42, height: 46, margin: 0 },
  tableFeature: { backgroundColor: c.sage, borderRadius: 16, padding: 24 },
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 20,
    flexWrap: "wrap",
  },
  avatar: {
    height: 38,
    width: 38,
    borderRadius: 19,
    backgroundColor: "#DCE7D8",
    alignItems: "center",
    justifyContent: "center",
  },
  iconRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  how: { paddingVertical: 28, paddingHorizontal: 4 },
  footer: {
    marginTop: 36,
    paddingTop: 16,
    borderTopWidth: 1,
    borderColor: c.line,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  cartBar: {
    backgroundColor: c.orange,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    gap: 12,
  },
  bottomNav: {
    backgroundColor: "white",
    borderTopWidth: 1,
    borderColor: c.line,
  },
  empty: {
    paddingVertical: 44,
    paddingHorizontal: 20,
    alignItems: "center",
    gap: 14,
  },
  summary: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 22,
    gap: 12,
    borderWidth: 1,
    borderColor: c.line,
  },
  tableHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
  },
  invite: {
    marginTop: 20,
    padding: 16,
    backgroundColor: c.sage,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  code: {
    fontFamily: "JakartaBold",
    letterSpacing: 2,
    fontSize: 23,
    color: c.green,
  },
  cartRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: c.line,
    flexWrap: "wrap",
  },
  thumbnail: { height: 60, width: 60, borderRadius: 10 },
  friendRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: c.line,
  },
  pickupHero: { backgroundColor: c.sage, padding: 26, borderRadius: 16 },
  timeline: { paddingVertical: 24, gap: 16 },
  timelineRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  step: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  locationPanel: {
    flexDirection: "row",
    gap: 14,
    marginVertical: 16,
    padding: 20,
    borderRadius: 12,
    backgroundColor: "#EEEDE5",
  },
  pickupCode: {
    padding: 26,
    alignItems: "center",
    backgroundColor: c.sage,
    borderRadius: 16,
    gap: 10,
  },
  bigCode: {
    fontFamily: "JakartaExtra",
    fontSize: 52,
    letterSpacing: 8,
    color: c.green,
  },
  modal: {
    backgroundColor: c.canvas,
    margin: 20,
    padding: 24,
    borderRadius: 16,
    maxWidth: 480,
    width: "90%",
    alignSelf: "center",
    maxHeight: "90%",
  },
});
