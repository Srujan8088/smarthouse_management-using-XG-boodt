module.exports = {
  webpack: {
    configure: (webpackConfig, { env, paths }) => {
      // Remove the deprecated options
      if (webpackConfig.devServer) {
        delete webpackConfig.devServer.onAfterSetupMiddleware;
        delete webpackConfig.devServer.onBeforeSetupMiddleware;
        
        // Add the new setupMiddlewares option
        webpackConfig.devServer.setupMiddlewares = (middlewares, devServer) => {
          if (!devServer) {
            throw new Error('webpack-dev-server is not defined');
          }
          return middlewares;
        };
      }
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
