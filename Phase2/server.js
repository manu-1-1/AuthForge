const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const app = express();

app.use(express.json());

const users = [];   //temporary database for storing users and hashed passwords

app.post("/register", async (req, res) => {
    const { username, password } = req.body;

    const existingUser = users.find(u => u.username === username);

    if (existingUser) {
        return res.status(400).json({
            message: "User already exists"
        });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    users.push({
        username,
        password: hashedPassword
    });

    res.json({
        message: "User registered successfully"
    });
});

app.post("/login", async (req, res) => {

    const { username, password } = req.body;

    const user = users.find(u => u.username === username);

    if (!user) {
        return res.status(401).json({
            message: "Invalid username"
        });
    }

    const validPassword = await bcrypt.compare(
        password,
        user.password
    );

    if (!validPassword) {
        return res.status(401).json({
            message: "Invalid password"
        });
    }

    const token = jwt.sign(
        {
            username: user.username
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "1h"
        }
    );

    res.json({
        token
    });
});

function authenticateToken(req, res, next) {

    const authHeader = req.headers["authorization"];

    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        return res.sendStatus(401);
    }

    jwt.verify(
        token,
        process.env.JWT_SECRET,
        (err, user) => {

            if (err) {
                return res.sendStatus(403);
            }

            req.user = user;

            next();
        }
    );
}

app.get("/profile", authenticateToken, (req, res) => {

    res.json({
        message: "Protected data",
        user: req.user
    });
});

app.listen(process.env.PORT, () => {
    console.log("Server running...");
});

app.get("/", (req, res) => {

    res.send("Server working!");

});