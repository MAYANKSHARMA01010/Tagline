import { View } from "react-native";
import {
  Button,
  Modal,
  Portal,
  Snackbar,
  Text,
  TextInput,
} from "react-native-paper";
import { pickupPoints, tableCode } from "../data/meals";
import { money } from "../utils/currency";
import { OrderSummary } from "./SharedViews";

import { styles as s } from "../theme/styles";

import type { CampusTableModel } from "../hooks/useCampusTable";
export function DemoDialogs({ model }: { model: CampusTableModel }) {
  const {
    setJoined,
    pickup,
    hostel,
    setHostel,
    dialog,
    setDialog,
    code,
    setCode,
    codeError,
    setCodeError,
    toast,
    setToast,
    order,
    busy,
    count,
    total,
    seconds,
    go,
    notify,
    reset,
    place,
  } = model;
  return (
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
              Join the sample {hostel.split(" ")[0]} dinner table with Aarav and
              Riya. Use code MAPLE24.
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
            <View style={{ marginTop: 20 }}>
              <OrderSummary model={model} />
            </View>
            <Text style={[s.small, { marginTop: 16 }]}>
              This confirms a simulated order only. No food will be ordered and
              no money will be collected.
            </Text>
            <Button
              mode="contained"
              loading={busy}
              disabled={busy || !count || !seconds}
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
              This clears your meals, filters, group and pickup progress on this
              device. Your hostel stays selected.
            </Text>
            <Button
              mode="contained"
              testID="confirm-demo-reset"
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
  );
}
