require("dotenv").config();

const express = require("express");
const jwt = require("jsonwebtoken");
const cors = require("cors");

const app = express();

app.use(express.json());
app.use(cors());

//Temporary refresh token storage.Later this could be Redis or DB.
let refreshTokens = [];

//Fake user data
const users = [
    {
        username: "admin",
        password: "password123"
    }
];


//Generate Access Token

function generateAccessToken(user) {
    return jwt.sign(
        { username: user.username },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: "120s" } //short
    );
}

//LOGIN
app.post("/login", (req, res) => {

    const { username, password } = req.body;

    const user = users.find(
        u =>
            u.username === username &&
            u.password === password
    );

    if (!user) {
        return res.status(401).json({
            message: "Invalid credentials"
        });
    }

    const accessToken =
        generateAccessToken(user);

    const refreshToken =
        jwt.sign(
            { username: user.username },
            process.env.REFRESH_TOKEN_SECRET,
            { expiresIn: "1d" }
        );

    refreshTokens.push(refreshToken);

    res.json({
        accessToken,
        refreshToken
    });
});

//REFRESH ACCESS TOKEN
app.post("/token", (req, res) => {

    const { refreshToken } = req.body;

    if (!refreshToken) {
        return res.sendStatus(401);
    }

    if (!refreshTokens.includes(refreshToken)) {
        return res.sendStatus(403);
    }

    jwt.verify(
        refreshToken,
        process.env.REFRESH_TOKEN_SECRET,
        (err, user) => {

            if (err) {
                return res.sendStatus(403);
            }

            const accessToken =
                generateAccessToken({
                    username: user.username
                });

            res.json({
                accessToken
            });
        }
    );
});

//Protected Route
app.get("/profile", authenticateToken, (req, res) => {

    res.json({
        message: "Protected data",
        user: req.user
    });
});

// Logout
app.delete("/logout", (req, res) => {

    const { refreshToken } = req.body;

    refreshTokens =
        refreshTokens.filter(
            token => token !== refreshToken
        );

    res.json({
        message: "Logged out"
    });
});

//Middleware
function authenticateToken(req, res, next) {

    const authHeader =
        req.headers["authorization"];

    const token =
        authHeader &&
        authHeader.split(" ")[1];

    if (!token) {
        return res.sendStatus(401);
    }

    jwt.verify(
        token,
        process.env.ACCESS_TOKEN_SECRET,
        (err, user) => {

            if (err) {
                return res.sendStatus(403);
            }

            req.user = user;

            next();
        }
    );
}

app.get("/",(req,res)=>{
    res.json({
        message: "Server working"
    })
});

app.listen(process.env.PORT, () => {
    console.log(
        `Server running on port ${process.env.PORT}`
    );
});

