const path = require("path");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const CssMinimizerPlugin = require("css-minimizer-webpack-plugin");

module.exports = {
  entry: {
    main: "./assets/js/main.js",
    custom: "./assets/js/custom.js",
    layout: "./assets/js/common/layout.js",
    "career-expect": "./assets/js/sections/career-expect.js",
    about: "./assets/js/sections/about.js",
    works: "./assets/js/sections/works.js",
    "works-detail": "./assets/js/sections/works-detail.js",
    contact: "./assets/js/sections/contact.js",
    policy: "./assets/js/sections/policy.js",
    styles: "./assets/css/custom.css",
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
