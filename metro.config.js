const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add tflite to asset extensions so it can be bundled
config.resolver.assetExts.push('tflite');

module.exports = config;
