import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Clipboard from "expo-clipboard";
import { useEffect, useRef, useState } from "react";
import { BackHandler, Share, useWindowDimensions } from "react-native";
import {
  Cart,
  deliveryFee,
  itemCount,
  meals,
  mealSubtotal,
  pickupPoints,
  tableCode,
} from "../data/meals";

import type { Order, Tab } from "../types";
export function useCampusTable() {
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
  const sessionDuration = (18 * 60 + 42) * 1000;
  const [expiresAt, setExpiresAt] = useState(
    () => Date.now() + sessionDuration,
  );
  const [now, setNow] = useState(Date.now);
  const seconds = Math.max(0, Math.ceil((expiresAt - now) / 1000));
  const placing = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem("campus-table-v1")
      .then((raw) => {
        if (raw) {
          try {
            const s = JSON.parse(raw);
            if (!s || typeof s !== "object" || Array.isArray(s))
              throw new Error("Invalid saved demo");
            if (s.cart && (typeof s.cart !== "object" || Array.isArray(s.cart)))
              throw new Error("Invalid cart");
            if (
              s.cart &&
              Object.entries(s.cart).some(
                ([id, quantity]) =>
                  !meals.some((meal) => meal.id === id) ||
                  !Number.isInteger(quantity) ||
                  Number(quantity) < 0,
              )
            )
              throw new Error("Invalid cart quantities");
            if (
              s.order &&
              (!Number.isInteger(s.order.stage) ||
                s.order.stage < 0 ||
                s.order.stage > 3)
            )
              throw new Error("Invalid order status");
            if (
              s.pickup &&
              !pickupPoints.some((point) => point.id === s.pickup)
            )
              throw new Error("Invalid pickup");
            if (
              s.hostel &&
              !["Maple Hostel", "Cedar Hostel"].includes(s.hostel)
            )
              throw new Error("Invalid hostel");
            if (Number.isFinite(s.expiresAt)) setExpiresAt(s.expiresAt);
            setNow(Date.now());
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
        JSON.stringify({ cart, joined, pickup, hostel, order, expiresAt }),
      ).catch(() => {});
  }, [cart, joined, pickup, hostel, order, expiresAt, ready]);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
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
    setExpiresAt(Date.now() + sessionDuration);
    setNow(Date.now());
    setQuery("");
    setBudget(0);
    setVeg(false);
    setCode("");
    setCodeError("");
    setPickup("north");
    setDialog(null);
    go("meals");
    notify("A fresh table is ready.");
  };
  const place = async () => {
    if (placing.current || order || !count) return;
    if (Date.now() >= expiresAt) {
      setDialog(null);
      go("table");
      notify("This table has expired. Start a new table to continue.");
      return;
    }
    placing.current = true;
    setBusy(true);
    await new Promise((r) => setTimeout(r, 650));
    if (Date.now() >= expiresAt) {
      placing.current = false;
      setBusy(false);
      setDialog(null);
      notify("This table has expired. Start a new table to continue.");
      return;
    }
    setOrder({
      cart: { ...cart },
      joined,
      pickup,
      stage: 0,
      placedAt: Date.now(),
    });
    setDialog(null);
    setBusy(false);
    placing.current = false;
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

  return {
    wide,
    tab,
    setTab,
    cart,
    setCart,
    query,
    setQuery,
    budget,
    setBudget,
    veg,
    setVeg,
    joined,
    setJoined,
    pickup,
    setPickup,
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
    setOrder,
    ready,
    setReady,
    busy,
    setBusy,
    seconds,
    count,
    subtotal,
    fee,
    total,
    filtered,
    point,
    change,
    go,
    notify,
    reset,
    place,
    copy,
    share,
  };
}
export type CampusTableModel = ReturnType<typeof useCampusTable>;
