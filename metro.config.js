const config = require("expo/metro-config").getDefaultConfig(__dirname);
config.resolver.assetExts = config.resolver.assetExts.filter(
  (ext) => ext !== "vtt",
);
config.resolver.sourceExts.push("vtt");
config.transformer.babelTransformerPath = require.resolve("./transformer");
config.resolver.resolveRequest = (ctx, name, platform) => {
  try {
    return ctx.resolveRequest(ctx, name, platform);
  } catch (error) {
    if (name.endsWith(".vtt")) return { type: "empty" };
    throw error;
  }
};
module.exports = config;
