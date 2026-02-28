module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      webpackConfig.ignoreWarnings = [
        { module: /node_modules\/@iwer\// },
        { module: /node_modules\/iwer\// },
        { module: /node_modules\/@mediapipe\// },
        { module: /@mediapipe\/tasks-vision/ },
      ];
      return webpackConfig;
    },
  },
};