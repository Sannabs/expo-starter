const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// NativeWind defaults to 14px per rem on native; 16 keeps Tailwind's spacing on the 4px grid (p-1 = 4, p-4 = 16).
module.exports = withNativeWind(config, { input: "./src/global.css", inlineRem: 16 });
