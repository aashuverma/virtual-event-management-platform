const app = require("./app");
const config = require("./config/config");

const server = app.listen(config.port, () => {
  console.log(`Virtual Event Management API listening on port ${config.port}`);
});

module.exports = server;
