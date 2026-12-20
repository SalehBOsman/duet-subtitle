const babel = require(
  require("expo/metro-config").getDefaultConfig(__dirname).transformer
    .babelTransformerPath,
);
exports.transform = (args) =>
  babel.transform(
    args.filename.endsWith(".vtt")
      ? { ...args, src: "module.exports = " + JSON.stringify(args.src) }
      : args,
  );
