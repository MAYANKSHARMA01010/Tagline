import { ImageSourcePropType } from "react-native";
export type Meal = {
  id: string;
  name: string;
  restaurant: string;
  description: string;
  price: number;
  minutes: number;
  veg: boolean;
  image: ImageSourcePropType;
  tag: string;
};
export const meals: Meal[] = [
  {
    id: "rajma",
    name: "Rajma rice bowl",
    restaurant: "The Hostel Kitchen",
    description: "Slow-cooked rajma, steamed rice & onion salad",
    price: 89,
    minutes: 25,
    veg: true,
    tag: "Comfort in a bowl",
    image: require("../../assets/meals/rajma.jpg"),
  },
  {
    id: "thali",
    name: "Homestyle mini thali",
    restaurant: "The Hostel Kitchen",
    description: "Dal, seasonal sabzi, 3 rotis & rice",
    price: 119,
    minutes: 25,
    veg: true,
    tag: "A proper dinner",
    image: require("../../assets/meals/thali.jpg"),
  },
  {
    id: "biryani",
    name: "Chicken biryani",
    restaurant: "The Hostel Kitchen",
    description: "Fragrant basmati, tender chicken & raita",
    price: 149,
    minutes: 30,
    veg: false,
    tag: "Table favourite",
    image: require("../../assets/meals/biryani.jpg"),
  },
  {
    id: "wrap",
    name: "Paneer tikka wrap",
    restaurant: "The Hostel Kitchen",
    description: "Grilled paneer, crunchy slaw & mint chutney",
    price: 99,
    minutes: 20,
    veg: true,
    tag: "Between classes",
    image: require("../../assets/meals/wrap.jpg"),
  },
];
export const pickupPoints = [
  {
    id: "north",
    name: "North Gate",
    detail: "Meet outside the security cabin. Use the pedestrian entrance.",
    walk: "4 min walk",
    hours: "Open until 10:30 PM",
  },
  {
    id: "library",
    name: "Library Gate",
    detail: "Collect at the marked food pickup bench, next to the cycle stand.",
    walk: "7 min walk",
    hours: "Open until 9:30 PM",
  },
];
export type Cart = Record<string, number>;
export const mealSubtotal = (cart: Cart) =>
  meals.reduce((sum, m) => sum + m.price * (cart[m.id] || 0), 0);
export const itemCount = (cart: Cart) =>
  Object.values(cart).reduce((sum, n) => sum + n, 0);
export const deliveryFee = 12;
export const tableCode = "MAPLE24";
export const friendItems = [
  { name: "Aarav", initials: "A", meal: "Homestyle mini thali", price: 119 },
  { name: "Riya", initials: "R", meal: "Paneer tikka wrap", price: 99 },
];
