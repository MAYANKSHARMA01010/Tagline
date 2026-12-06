import { MD3LightTheme, configureFonts } from "react-native-paper";
export const colors = {
  canvas: "#FAF8F4",
  ink: "#242620",
  muted: "#686C62",
  orange: "#B84616",
  green: "#225B45",
  line: "#DEDCD4",
  peach: "#FBEADD",
  sage: "#EAF1E9",
};
export const theme = {
  ...MD3LightTheme,
  roundness: 3,
  colors: {
    ...MD3LightTheme.colors,
    primary: colors.orange,
    secondary: colors.green,
    background: colors.canvas,
    surface: "#FFFFFF",
    onSurface: colors.ink,
    onSurfaceVariant: colors.muted,
    outline: colors.line,
    primaryContainer: colors.peach,
    secondaryContainer: colors.sage,
  },
  fonts: configureFonts({ config: { fontFamily: "Jakarta" } }),
};
