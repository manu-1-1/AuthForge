const express = require("express");
const bodyParser = require("body-parser");

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

const users = [
  { id: 1, username: "admin", password: "1234" }
];

// store auth codes temporarily
const authCodes = {};

// store access tokens
const accessTokens = {};

