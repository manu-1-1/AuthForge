const express = require("express");
const axios = require("axios");

const app = express();

const CLIENT_ID = "client123";

const REDIRECT_URI = "http://localhost:3001/callback";

app.get("/", (req, res) => {
  res.send(`
    <h1>Client Application</h1>

    <a href="/auth/login">
      <button>
        Login With OAuth
      </button>
    </a>
  `);
});

app.get("/auth/login", (req, res) => {
  const authUrl =
    `http://localhost:3000/login` +
    `?client_id=${CLIENT_ID}` +
    `&redirect_uri=${REDIRECT_URI}`;

  res.redirect(authUrl);
});

app.get("/callback", async (req, res) => {
  const code = req.query.code;

  try {
    const tokenResponse =
      await axios.post(
        "http://localhost:3000/token",
        {
          code,
          client_id: CLIENT_ID,
        }
      );

    const accessToken = tokenResponse.data.access_token;

    const profileResponse =
      await axios.get(
        "http://localhost:3002/profile",
        {
          headers: {
            Authorization:
              `Bearer ${accessToken}`,
          },
        }
      );

    res.send(`
      <h2>OAuth Success</h2>

      <pre>
${JSON.stringify(
  profileResponse.data,
  null,
  2
)}
      </pre>
    `);
  } catch (err) {
    console.log(err.message);

    res.send("OAuth Failed");
  }
});

app.listen(3001, () => {
  console.log(
    "Client Server running at http://localhost:3001"
  );
});