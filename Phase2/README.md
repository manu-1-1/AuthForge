# JWT Authentication 

# What Is Authentication?

Authentication means:

```text
Checking whether user is really who they claim to be
```

Example:

```text
Username: admin
Password: 1234
```

Server checks if credentials are correct.

---

# Without JWT

Traditional authentication often uses sessions.

```text
User logs in
→ Server stores session
→ Browser stores session id
→ Every request uses session id
```

Problem:

```text
Server must store session data for every user
```

---

# With JWT

```text
User logs in
→ Server creates token
→ Client stores token
→ Client sends token every request
→ Server verifies token
```

JWT removes the need to store sessions on the server.
This is called stateless Authentication

---

# Full Authentication Flow

```text
REGISTER
--------
Client → username/password
Server → hash password
Server → save user

LOGIN
-----
Client → username/password
Server → verify password
Server → create JWT
Server → send JWT

PROTECTED REQUEST
-----------------
Client → sends JWT
Server → verify JWT
Server → allow access
```

---

# Basic Server Setup

## Import Packages

```javascript
const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
require("dotenv").config();
```

---

# What Each Package Does

## Express

```javascript
const express = require("express");
```

Express helps create web servers and APIs easily.

---

## JWT Library

```javascript
const jwt = require("jsonwebtoken");
```

Used for:

- Creating JWT tokens
- Verifying JWT tokens

---

## bcrypt

```javascript
const bcrypt = require("bcryptjs");
```

Used for password hashing.

Passwords should NEVER be stored as plain text.

---

## dotenv

```javascript
require("dotenv").config();
```

Loads environment variables from `.env` file.

Example:

```env
JWT_SECRET=mySecretKey
PORT=3000
```

---

# Create Server

```javascript
const app = express();
```

Creates Express server.

---

# Read JSON Body

```javascript
app.use(express.json());
```

Allows Express to read JSON request bodies.

Without this:

```json
{
  "username":"admin"
}
```

cannot be read properly.

---

# Temporary Database

```javascript
const users = [];
```

Temporary fake database.

Currently data is stored in RAM itself.

In production we usually use:

- MongoDB
- PostgreSQL
- MySQL

---

# Register Route

```javascript
app.post("/register", async (req, res) => {
```

Creates API endpoint:

```http
POST /register
```

---

# Extract Request Data

```javascript
const { username, password } = req.body;
```

Suppose request body:

```json
{
  "username":"admin",
  "password":"1234"
}
```

Then:

```javascript
username = "admin"
password = "1234"
```

---

# Check Existing User

```javascript
const existingUser = users.find(
    u => u.username === username
);
```

Checks whether username already exists.

---

# Password Hashing

```javascript
const hashedPassword =
    await bcrypt.hash(password, 10);
```

Suppose password:

```text
1234
```

bcrypt converts it into something like:

```text
$2a$10$Xjafkls...
```

Now actual password is hidden.

---

# Why Passwords Are Hashed

Suppose database leaks.

Without hashing:

| Username | Password |
|---|---|
| admin | 1234 |

Attacker immediately gets passwords.

With hashing:

| Username | Stored Value |
|---|---|
| admin | $2a$10$Xjafkls... |

Real password is hidden.

---

# Why Salt Is Required

Salt is random data added before hashing.

Purpose:

- Prevent same passwords from having same hashes
- Prevent rainbow table attacks
- Make password cracking harder

---

# Problem Without Salt

Suppose 2 users use same password:

```text
1234
```

Without salt:

| Password | Hash |
|---|---|
| 1234 | abc123 |
| 1234 | abc123 |

Attacker immediately knows both users share same password.

---

# With Salt

Suppose bcrypt generates random salt:

```text
ABCD
```

Then hashing becomes:

```text
HASH("1234" + "ABCD")
```

Another user gets another salt:

```text
PQRS
```

Then hash becomes:

```text
HASH("1234" + "PQRS")
```

Now hashes become completely different.

| Password | Salt | Hash |
|---|---|---|
| 1234 | ABCD | aaa111 |
| 1234 | PQRS | bbb222 |

Even though passwords are same.

---

# Why Same Salt Is Needed During Login

During login we must hash entered password again using SAME salt.

Otherwise generated hash becomes different.

---

# Example

## Register Time

```text
password = 1234
salt = ABCD
```

bcrypt computes:

```text
HASH("1234ABCD")
→ XYZ123
```

Stored in database:

```text
salt = ABCD
hash = XYZ123
```

---

## Login Time

User enters:

```text
1234
```

bcrypt extracts stored salt:

```text
ABCD
```

Then:

```text
HASH("1234ABCD")
→ XYZ123
```

Hashes match.

Password is correct.

---

# Important Thing About bcrypt

bcrypt automatically stores:

- algorithm
- salt
- cost factor
- final hash

inside one combined string.

Example:

```text
$2b$10$KYVbZ5JFVfqu0oV98LnF5eTk4QTe2e4PQG7QNYfhumEpGdi/867AO
```

During login:

```javascript
await bcrypt.compare(password, storedHash)
```

bcrypt automatically:

1. Extracts salt
2. Rehashes entered password using same salt
3. Compares hashes

---

# Why `async` and `await` Are Used

```javascript
app.post("/register", async (req, res) => {
```

bcrypt hashing takes time.

Hashing is asynchronous.

`await` pauses only current function until hashing completes.

But server itself continues handling other requests.

---

# Login Route

```javascript
app.post("/login", async (req, res) => {
```

Creates login API.

---

# Find User

```javascript
const user = users.find(
    u => u.username === username
);
```

Searches database.

---

# If User Does Not Exist

```javascript
if (!user)
```

Returns:

```javascript
return res.status(401)
```

401 means:

```text
Unauthorized
```

---

# Password Verification

```javascript
const validPassword =
    await bcrypt.compare(
        password,
        user.password
    );
```

Suppose:

```text
Entered password = 1234
Stored hash = $2a$10$...
```

bcrypt:

1. Extracts salt from stored hash
2. Rehashes entered password
3. Compares hashes

If hashes match:

```text
Password correct
```

---

# JWT Creation

```javascript
const token = jwt.sign(
```

Creates JWT token.

---

# JWT Payload

```javascript
{
   username: user.username
}
```

Data inside JWT is called payload.

---

# JWT Structure

JWT has 3 parts:

```text
HEADER.PAYLOAD.SIGNATURE
```

Example:

```text
aaaa.bbbb.cccc
```

---

# JWT Header

Contains metadata.

Example:

```json
{
  "alg": "HS256",
  "typ": "JWT"
}
```

Meaning:

```text
Algorithm = HS256
Type = JWT
```

---

# JWT Payload

Contains actual data.

Example:

```json
{
  "username":"admin",
  "exp":17232323
}
```

---

# Why JWT Secret Is Required

```javascript
process.env.JWT_SECRET
```

JWT secret is used to SIGN token.

Purpose:

```text
Prevent attackers from modifying or forging tokens
```

---

# How JWT Signature Works

Signature is generated using:

```text
HEADER + PAYLOAD + SECRET_KEY
```

Only server knows secret key.

---

# Example

Suppose original payload:

```json
{
   "username":"admin",
   "role":"user"
}
```

Attacker changes it to:

```json
{
   "username":"admin",
   "role":"admin"
}
```

Now old signature becomes invalid.

Server recalculates signature using secret key.

If signatures don't match:

```text
Token rejected
```

This prevents token tampering.

---

# Important JWT Concept

JWT payload is NOT encrypted.

Anyone can decode:

- header
- payload

But attackers cannot safely modify JWT because signature verification fails.

Never store:

- passwords
- secrets
- credit card data

inside JWT.

---

# Token Sent To Client

```javascript
res.json({
    token
});
```

Client receives token.

---

# Authentication Middleware

```javascript
function authenticateToken(req, res, next)
```

Middleware runs BEFORE protected route.

---

# Get Authorization Header

```javascript
const authHeader =
    req.headers["authorization"];
```

Reads:

```http
Authorization: Bearer eyJhbGc...
```

---

# Extract Token

```javascript
const token =
    authHeader && authHeader.split(" ")[1];
```

Splits:

```text
Bearer TOKEN
```

into:

```javascript
["Bearer", "TOKEN"]
```

Gets actual token part.

---

# Verify Token

```javascript
jwt.verify(
    token,
    process.env.JWT_SECRET,
```

Checks:

1. Signature valid?
2. Expired?
3. Modified?

If invalid:

```javascript
return res.sendStatus(403);
```

403 means:

```text
Forbidden
```

---

# Store Decoded User Data

```javascript
req.user = user;
```

Decoded payload becomes available.

Example:

```javascript
req.user = {
   username: "admin"
}
```

---

# next()

```javascript
next();
```

Moves request to next middleware or route.

Without `next()` request gets stuck.

---

# Protected Route

```javascript
app.get(
    "/profile",
    authenticateToken,
```

This route requires authentication.

Flow:

```text
Request
→ Middleware checks JWT
→ If valid
→ Route executes
```

---

# How To Send Requests

You can test APIs using:

- Postman
- Insomnia
- Browser frontend
- fetch()
- curl

---

# Example Register Request

```http
POST /register
Content-Type: application/json

{
  "username":"admin",
  "password":"1234"
}
```

---

# Example Login Request

```http
POST /login
Content-Type: application/json

{
  "username":"admin",
  "password":"1234"
}
```

Response:

```json
{
   "token":"eyJhbGc..."
}
```

---

# Example Protected Request

```http
GET /profile
Authorization: Bearer eyJhbGc...
```

---

# Final Summary

## Salt

Salt protects stored passwords.

It ensures:

- Same passwords produce different hashes
- Rainbow table attacks become difficult
- Password cracking becomes harder

---

## JWT Secret

JWT secret protects token authenticity.

It ensures:

- Tokens cannot be safely modified
- Attackers cannot forge admin tokens
- Server can trust received JWTs

---

