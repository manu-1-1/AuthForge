const express = require("express");
const axios = require("axios");

const app = express();

app.get("/profile", async (req, res) => {
  const auth = req.headers.authorization;

  if (!auth) {
    return res.status(401).send(
      "Missing token"
    );
  }

  const token = auth.split(" ")[1];

  try {
    const response = await axios.get(
      "http://localhost:3000/validate",
      {
        params: {
          token,
        },
      }
    );

    const userId =
      response.data.userId;

    res.json({
      userId,
      name: "Admin",
      role: "Developer",
    });
  } catch {
    res.status(401).send(
      "Invalid token"
    );
  }
});

app.listen(3002, () => {
  console.log(
    "Resource Server running at http://localhost:3002"
  );
});