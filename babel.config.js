module.exports = {
  presets: [
    // Expo exports a classic browser script. Zustand's ESM middleware uses import.meta.
    ["babel-preset-expo", { web: { unstable_transformImportMeta: true } }],
  ],
};
