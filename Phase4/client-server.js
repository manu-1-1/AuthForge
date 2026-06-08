const express = require("express");
const axios = require("axios");

const app = express();

const CLIENT_ID = "client123";
const REDIRECT_URI = "http://localhost:3001/callback";

app.get("/login", (req, res) => {
  const url =
    `http://localhost:3000/login?` +
    `client_id=${CLIENT_ID}&redirect_uri=${REDIRECT_URI}`;

  res.redirect(url);
});

app.get("/callback", async (req, res) => {
  const code = req.query.code;

  const response = await axios.post(
    "http://localhost:3000/token",
    {
      code,
      client_id: CLIENT_ID
    }
  );

  const accessToken = response.data.access_token;

  const profile = await axios.get(
    "http://localhost:3002/profile",
    {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    }
  );

  res.json(profile.data);
});

