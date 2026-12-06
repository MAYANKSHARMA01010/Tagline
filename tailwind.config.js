module.exports = {
  content: ["./App.tsx", "./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        canvas: "#FAF8F4",
        ink: "#242620",
        ember: "#B84616",
        forest: "#225B45",
      },
    },
  },
  plugins: [],
};
