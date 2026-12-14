const path = require("path");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const CssMinimizerPlugin = require("css-minimizer-webpack-plugin");

module.exports = {
  entry: {
    index: "./assets/js/pages/index.js",
    about: "./assets/js/pages/about.js",
    works: "./assets/js/pages/works.js",
    "works-detail": "./assets/js/pages/works-detail.js",
    contact: "./assets/js/pages/contact.js",
    policy: "./assets/js/pages/policy.js",
    base: "./assets/css/base.css",
    header: "./assets/css/components/header.css",
    footer: "./assets/css/components/footer.css",
    "index-css": "./assets/css/pages/index.css",
    "about-css": "./assets/css/pages/about.css",
    "works-css": "./assets/css/pages/works.css",
    "works-detail-css": "./assets/css/pages/works-detail.css",
    "contact-css": "./assets/css/pages/contact.css",
    "policy-css": "./assets/css/pages/policy.css",
  },
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "js/[name].bundle.js",
    chunkFilename: "js/chunks/[name].[contenthash:8].js",
    publicPath: "/dist/",
    clean: true,
  },
  module: {
    rules: [
      {
        test: /\.css$/i,
        use: [
          MiniCssExtractPlugin.loader,
          {
            loader: "css-loader",
            options: { url: false },
          },
        ],
      },
    ],
  },
  plugins: [
    new MiniCssExtractPlugin({
      filename: "css/[name].bundle.css",
    }),
  ],
  optimization: {
    minimizer: ["...", new CssMinimizerPlugin()],
    runtimeChunk: "single",
    splitChunks: {
      chunks: "all",
      name: "vendors",
    },
  },
};
