const express = require("express");

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const users = [
  {
    id: 1,
    username: "admin",
    password: "1234",
  },
];

const authCodes = {};
const accessTokens = {};

app.get("/login", (req, res) => {
  const { client_id, redirect_uri } = req.query;

  res.send(`
    <h2>OAuth Login Server</h2>

    <form method="POST" action="/login">
      
      <input
        type="hidden"
        name="client_id"
        value="${client_id}"
      />

      <input
        type="hidden"
        name="redirect_uri"
        value="${redirect_uri}"
      />

      <div>
        <input
          name="username"
          placeholder="username"
        />
      </div>

      <br/>

      <div>
        <input
          type="password"
          name="password"
          placeholder="password"
        />
      </div>

      <br/>

      <button type="submit">
        Login
      </button>

    </form>
  `);
});

app.post("/login", (req, res) => {
  const {
    username,
    password,
    client_id,
    redirect_uri,
  } = req.body;

  const user = users.find(
    (u) =>
      u.username === username &&
      u.password === password
  );

  if (!user) {
    return res.send("Invalid credentials");
  }

  const code = Math.random().toString(36).substring(2);

  authCodes[code] = {
    userId: user.id,
    client_id,
  };

  console.log("Generated Code:", code);

  res.redirect(
    `${redirect_uri}?code=${code}`
  );
});

app.post("/token", (req, res) => {
  const { code, client_id } = req.body;

  const authData = authCodes[code];

  if ( !authData || authData.client_id !== client_id){
    return res.status(400).json({
      error: "Invalid authorization code",
    });
  }

  const accessToken = Math.random().toString(36).substring(2);

  accessTokens[accessToken] = {
    userId: authData.userId,
  };

  delete authCodes[code];

  console.log(
    "Generated Access Token:",
    accessToken
  );

  res.json({
    access_token: accessToken,
  });
});

app.get("/validate", (req, res) => {
  const token = req.query.token;

  const data = accessTokens[token];

  if (!data) {
    return res.status(401).json({
      error: "Invalid token",
    });
  }

  res.json(data);
});

app.listen(3000, () => {
  console.log(
    "Auth Server running at http://localhost:3000"
  );
});