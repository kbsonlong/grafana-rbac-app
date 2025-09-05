const path = require('path');
const { loadWebpackConfig } = require('@grafana/toolkit/src/config/webpack.plugin.config');

module.exports = (env) => {
  const config = loadWebpackConfig(env);

  // Custom configurations
  config.resolve.alias = {
    ...config.resolve.alias,
    '@': path.resolve(__dirname, 'src'),
  };

  // Add support for additional file types if needed
  config.module.rules.push({
    test: /\.(png|jpe?g|gif|svg)$/,
    type: 'asset/resource',
  });

  return config;
};