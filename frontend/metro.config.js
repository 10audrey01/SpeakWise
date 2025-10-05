// Learn more https://docs.expo.io/guides/customizing-metro
// frontend/metro.config.js
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = withNativeWind(getDefaultConfig(__dirname), { input: './global.css' });

// allow video assets
config.resolver.assetExts = [...config.resolver.assetExts, 'mp4', 'mov'];

module.exports = config;


