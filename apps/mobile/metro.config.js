const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, "../..");

const config = getDefaultConfig(projectRoot);

// Watch all files in the monorepo
config.watchFolders = [monorepoRoot];

// Let Metro know where to resolve packages from
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(monorepoRoot, "node_modules"),
];

// Force any import of "react" to resolve to mobile's single copy
const mobileReactDir = path.resolve(projectRoot, "node_modules", "react");

config.resolver.resolveRequest = (context, moduleName, platform) => {
  // Intercept bare "react" imports and react/* subpaths
  if (moduleName === "react" || moduleName.startsWith("react/")) {
    const subpath = moduleName === "react" ? "" : moduleName.slice("react".length);
    return {
      type: "sourceFile",
      filePath: require.resolve(path.join(mobileReactDir, subpath)),
    };
  }

  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
