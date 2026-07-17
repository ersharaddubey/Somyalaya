require("dotenv").config();
const {
  Cashfree,
  CFEnvironment
} = require("cashfree-pg");
const environment = process.env.CASHFREE_ENV === "PRODUCTION" ? CFEnvironment.PRODUCTION : CFEnvironment.SANDBOX;
const cashfree = new Cashfree(environment, process.env.CASHFREE_CLIENT_ID, process.env.CASHFREE_CLIENT_SECRET);
module.exports = cashfree;
