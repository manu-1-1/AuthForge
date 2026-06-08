const express = require("express");
const app = express();

const tokens = {}; // same shared memory idea for demo

app.get("/profile", (req, res) => {
  const auth = req.headers.authorization;

  if (!auth) return res.sendStatus(401);

  const token = auth.split(" ")[1];

  const user = tokens[token];

  if (!user) return res.sendStatus(403);

  res.json({
    userId: user.userId,
    name: "admin"
  });
});

