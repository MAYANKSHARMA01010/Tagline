import { Image, View } from "react-native";
import {
  Button,
  Chip,
  Divider,
  Icon,
  Searchbar,
  Switch,
  Text,
} from "react-native-paper";
import { Quantity, Title } from "../components/SharedViews";
import { deliveryFee, meals, pickupPoints } from "../data/meals";
import { colors as c } from "../theme/theme";
import { money } from "../utils/currency";

import type { CampusTableModel } from "../hooks/useCampusTable";
import { styles as s } from "../theme/styles";
export function MealsScreen({ model }: { model: CampusTableModel }) {
  const {
    wide,
    cart,
    query,
    setQuery,
    budget,
    setBudget,
    veg,
    setVeg,
    joined,
    setJoined,
    pickup,
    hostel,
    setDialog,
    order,
    seconds,
    filtered,
    change,
    go,
    notify,
  } = model;
  return (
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
            Mess not your mood? Find your next meal, pull up a friend, and meet
            at the gate.
          </Text>
          <Button
            mode="contained"
            icon="silverware"
            onPress={() => {
              setQuery("");
              setBudget(150);
              setVeg(false);
              notify("Showing meals under ₹150, including the demo fee.");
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
            <Text style={s.body}>Bottle gourd curry · Rice · Roti</Text>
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
                style={[s.chip, budget === b.n && { backgroundColor: c.peach }]}
                textStyle={{
                  color: budget === b.n ? c.orange : c.ink,
                }}
              >
                {b.l}
              </Chip>
            ))}
          </View>
          <View style={[s.between, { marginBottom: 16 }]}>
            <Text style={s.small}>Budget filters include ₹12 demo fee</Text>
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
                  <Text style={[s.body, { marginTop: 8, minHeight: 46 }]}>
                    {meal.description}
                  </Text>
                  <View style={[s.between, { marginTop: 16 }]}>
                    <View>
                      <Text style={s.price}>{money(meal.price)}</Text>
                      <Text style={s.small}>
                        {money(meal.price + deliveryFee)} incl. demo fee
                      </Text>
                    </View>
                    {cart[meal.id] ? (
                      <Quantity model={model} meal={meal} />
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
              <Icon source="food-off-outline" size={40} color={c.muted} />
              <Text style={s.sectionTitle}>No meals match just yet</Text>
              <Text style={s.body}>Try a bigger budget or another search.</Text>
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
              <Icon source="account-group-outline" size={30} color={c.green} />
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
              Same kitchen. Same pickup. Everyone chooses their own meal.
            </Text>
            <View style={s.avatarRow}>
              {["A", "R", "You"].map((a, i) => (
                <View
                  key={a}
                  style={[
                    s.avatar,
                    {
                      backgroundColor: i === 2 ? "#F6DAC3" : "#D3E2D1",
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
                <Icon source="clock-outline" size={18} color={c.green} />
                <Text style={s.body}>
                  Closes in {Math.floor(seconds / 60)}:
                  {String(seconds % 60).padStart(2, "0")}
                </Text>
              </View>
              <View style={s.iconRow}>
                <Icon source="map-marker-outline" size={18} color={c.green} />
                <Text style={s.body}>
                  {pickupPoints.find((p) => p.id === pickup)?.name} pickup
                </Text>
              </View>
            </View>
            <Button
              mode="contained"
              buttonColor={c.green}
              style={{ marginTop: 22 }}
              contentStyle={{ height: 48 }}
              onPress={() => (joined ? go("table") : setDialog("join"))}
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
              ["account-multiple-outline", "Bring your hostelmates"],
              ["map-marker-check-outline", "Collect at your campus gate"],
            ].map(([icon, text]) => (
              <View key={text} style={[s.iconRow, { marginTop: 16 }]}>
                <Icon source={icon} size={21} color={c.orange} />
                <Text style={s.body}>{text}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    </>
  );
}
