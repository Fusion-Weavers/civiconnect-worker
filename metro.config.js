const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require('nativewind/metro');
 
const config = getDefaultConfig(__dirname);

// Add Node.js polyfills
config.resolver.alias = {
  ...config.resolver.alias,
  'buffer': 'buffer',
  'process': 'process/browser',
};

module.exports = withNativeWind(config, { input: './app/globals.css' })