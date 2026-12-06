import React from "react";
import { View } from "react-native";
import { Divider, IconButton, Text } from "react-native-paper";
import { Meal } from "../data/meals";
import { money } from "../utils/currency";

import type { CampusTableModel } from "../hooks/useCampusTable";
import { styles as s } from "../theme/styles";
export const Title = ({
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
export const Quantity = ({
  meal,
  model,
}: {
  meal: Meal;
  model: CampusTableModel;
}) => {
  const { cart, order, change } = model;
  return (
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
};
export function OrderSummary({ model }: { model: CampusTableModel }) {
  const { count, subtotal, fee, total } = model;
  return (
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
}
