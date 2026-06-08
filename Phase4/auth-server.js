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

app.get("/login", (req, res) => {
  res.send(`
    <h2>OAuth Server Login</h2>
    <form method="POST" action="/login">
      <input name="username" placeholder="username"/>
      <input name="password" placeholder="password"/>
      <input name="client_id" placeholder="client_id"/>
      <input name="redirect_uri" placeholder="redirect_uri"/>
      <button type="submit">Login</button>
    </form>
  `);
});

app.post("/login", (req, res) => {
  const { username, password, client_id, redirect_uri } = req.body;

  const user = users.find(
    u => u.username === username && u.password === password
  );

  if (!user) return res.send("Invalid login");

  // generate authorization code
  const code = Math.random().toString(36).substring(2);

  authCodes[code] = {
    userId: user.id,
    client_id
  };

  // redirect back to client
  res.redirect(`${redirect_uri}?code=${code}`);
});

app.post("/token", (req, res) => {
  const { code, client_id } = req.body;

  const data = authCodes[code];

  if (!data || data.client_id !== client_id) {
    return res.status(400).json({ error: "invalid code" });
  }

  // create access token
  const token = Math.random().toString(36).substring(2);

  accessTokens[token] = {
    userId: data.userId
  };

  delete authCodes[code];

  res.json({
    access_token: token,
    token_type: "Bearer"
  });
});

