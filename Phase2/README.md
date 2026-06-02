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
# JWT Secret Key in Distributed Systems

## Question

**So secret will be common for every request in JWT?**

## Answer

Yes, if you're using **symmetric signing** (e.g., HS256), then the **same secret key** is used for:

1. Signing the JWT when it is created.
2. Verifying the JWT when it is received.

### Example

```text
Secret Key = "my_super_secret_key"

Server creates JWT
    ↓
JWT = Header + Payload + Signature
```

Later, for every request:

```text
Client
  ↓ JWT
Server
  ↓
Verify signature using same secret key
```

All servers that need to verify the token must know this secret.

---

## How JWT Signature Verification Works

Suppose the payload is:

```json
{
  "user_id": 123,
  "role": "admin"
}
```

The server computes:

```text
Signature =
HMACSHA256(
    Header + Payload,
    SecretKey
)
```

When the JWT comes back:

```text
JWT Received
    ↓
Recompute Signature using SecretKey
    ↓
Match?
```

If yes:

```text
Token is authentic
```

If not:

```text
Token was tampered with
```

---

## JWT in Distributed Systems

Suppose you have:

```text
Server A
Server B
Server C
```

All of them must have:

```text
JWT_SECRET=my_super_secret_key
```

so any server can verify the JWT independently.

### Flow

```text
Client
   ↓ JWT
Load Balancer
   ↓
 ┌─────────┬─────────┬─────────┐
 │Server A │Server B │Server C │
 └─────────┴─────────┴─────────┘
        ↓
Verify using same secret
```

Since every server knows the secret key, no central session lookup is required.

---

## Another Approach: Public/Private Keys (RS256)

Large systems often use **RS256** instead of HS256.

Here:

```text
Private Key
    ↓
Signs JWT

Public Key
    ↓
Verifies JWT
```

### Benefits

- Only the authentication server has the private key.
- All other services only need the public key.
- If a service is compromised, attackers still cannot create valid tokens.

### Architecture

```text
Auth Server
   │ Private Key
   ▼
Creates JWT

Service A ─┐
Service B ─┼─ Public Key
Service C ─┘
```

---

## HS256 vs RS256

| Feature | HS256 | RS256 |
|----------|--------|--------|
| Signing Key | Shared Secret | Private Key |
| Verification Key | Same Shared Secret | Public Key |
| Can Services Create Tokens? | Yes (if they know secret) | No |
| Better for Large Microservices? | Usually No | Yes |
| Easier to Set Up? | Yes | No |

---

## Key Takeaway

### HS256

```text
One Secret Key
     ↓
Sign JWT
Verify JWT
```

Every server that verifies JWTs must know the same secret.

### RS256

```text
Private Key
     ↓
Sign JWT

Public Key
     ↓
Verify JWT
```

Only the authentication server can create valid JWTs, while all other services can verify them safely.

For small applications, **HS256** is common.

For large distributed systems and microservices, **RS256** is usually preferred.

---
# Are JWTs Generated for Every Login?

## Question

**So JWT will be for every login?**

## Answer

Yes. Typically, a **new JWT is generated whenever a user logs in successfully**.

---

## Login Flow

```text
User enters username/password
            ↓
Authentication Server verifies credentials
            ↓
Creates JWT
            ↓
Returns JWT to client
```

Example:

```text
Login at 10:00 AM
      ↓
JWT #1 issued
```

The token may contain:

```json
{
  "sub": "123",
  "name": "admin",
  "role": "user",
  "iat": 1748858400,
  "exp": 1748859300
}
```

where:

- `sub` = User ID
- `iat` = Issued At timestamp
- `exp` = Expiration timestamp

---

## What Happens If the User Logs In Again?

Suppose the user logs out and logs in again:

```text
Login at 2:00 PM
      ↓
JWT #2 issued
```

Usually JWT #2 is different from JWT #1 because:

- New issue time (`iat`)
- New expiration time (`exp`)
- Possibly a new token identifier (`jti`)

Even for the same user, tokens are generally not identical.

---

## Multiple Devices

A user can have multiple valid JWTs at the same time.

Example:

```text
Phone Login
    ↓
JWT_A

Laptop Login
    ↓
JWT_B

Tablet Login
    ↓
JWT_C
```

All three tokens may remain valid simultaneously.

---

## JWTs with Refresh Tokens

A common production setup:

```text
Login
   ↓
Access Token (15 minutes)
Refresh Token (30 days)
```

When the access token expires:

```text
Refresh Token
      ↓
Request New Access Token
      ↓
New Access Token Issued
```

The user does not need to enter credentials again.

---

## Does Every Request Get a New JWT?

No.

The JWT is usually created once at login and reused for multiple requests.

```text
Login
   ↓
JWT issued once
   ↓
Request 1 → Use same JWT
Request 2 → Use same JWT
Request 3 → Use same JWT
...
```

The same access token is sent until it expires.

---

## Example Timeline

```text
10:00 Login
   ↓
Access Token A issued

10:05 GET /profile
   ↓
Use Token A

10:10 GET /orders
   ↓
Use Token A

10:14 GET /settings
   ↓
Use Token A

10:15 Token expires
   ↓
Refresh Token used
   ↓
Access Token B issued

10:16 GET /profile
   ↓
Use Token B
```

---

## Complete Authentication Flow

```text
User Login
    ↓
Generate JWT
    ↓
Store JWT on Client
    ↓
Send JWT with Every Request
    ↓
Server Verifies JWT
    ↓
Access Granted

(Token Expires)
    ↓
Use Refresh Token
    ↓
Generate New JWT
    ↓
Continue Using Application
```

---

## Key Takeaway

- A **new JWT is usually generated at login**.
- The **same JWT is reused across many requests**.
- A **new JWT is not generated for every request**.
- A **new JWT is typically generated when:**
  - The user logs in again.
  - The access token expires and is refreshed.
  - The server intentionally rotates or reissues tokens.
 
---

# Access Token vs Refresh Token

## Why Do We Need Tokens?

When a user logs in, we don't want them to send their username and password with every request.

Instead:

```text
User Login
    ↓
Server verifies credentials
    ↓
Server issues tokens
    ↓
Client stores tokens
```

These tokens prove that the user has already authenticated.

---

# Access Token

An **Access Token** is a short-lived token used to access protected APIs and resources.

Think of it as your **temporary entry pass**.

Example:

```text
Access Token
      ↓
Used to call APIs
```

API Request:

```http
GET /profile
Authorization: Bearer ACCESS_TOKEN
```

Server:

```text
Verify Token
     ↓
Valid?
     ↓
Yes → Return Data
```

---

## Characteristics of Access Tokens

- Short-lived (typically 5–60 minutes)
- Sent with almost every API request
- Contains user identity and permissions
- Can be verified quickly
- If stolen, damage is limited because it expires soon

Example payload:

```json
{
  "sub": "123",
  "name": "admin",
  "role": "user",
  "exp": 1748859300
}
```

---

# Refresh Token

A **Refresh Token** is a long-lived token used to obtain new Access Tokens.

Think of it as a **renewal pass**.

It is NOT used to access APIs directly.

---

## Why Do We Need Refresh Tokens?

Suppose Access Tokens lasted forever.

```text
Access Token
Valid for 1 year
```

If an attacker steals it:

```text
Attacker gains access for 1 year
```

Not good.

Instead:

```text
Access Token
Valid for 15 minutes
```

Now if stolen:

```text
Attacker gains access for only 15 minutes
```

Much safer.

But then the user would have to log in every 15 minutes.

Refresh Tokens solve this problem.

---

# Login Flow

When the user logs in:

```text
User Login
     ↓
Server verifies credentials
     ↓
Issue Access Token
Issue Refresh Token
```

Example:

```json
{
  "access_token": "abc123",
  "refresh_token": "xyz789"
}
```

---

# Using the Access Token

Client makes API requests:

```http
GET /profile
Authorization: Bearer abc123
```

Server:

```text
Verify Access Token
      ↓
Valid?
      ↓
Yes → Return Data
```

---

# Access Token Expires

Suppose:

```text
Access Token Lifetime
      ↓
15 minutes
```

After expiration:

```http
GET /profile
Authorization: Bearer abc123
```

Server:

```text
Token Expired
     ↓
401 Unauthorized
```

---

# Using the Refresh Token

Instead of asking the user to log in again:

```text
Access Token Expired
         ↓
Send Refresh Token
         ↓
Get New Access Token
```

Request:

```http
POST /refresh
{
    "refresh_token": "xyz789"
}
```

Server:

```text
Verify Refresh Token
        ↓
Valid?
        ↓
Yes
        ↓
Generate New Access Token
```

Response:

```json
{
    "access_token": "new_abc456"
}
```

User continues normally.

---

# Real-Life Analogy

Imagine a hotel.

## Access Token = Room Key

```text
Room Key
    ↓
Open Room
```

Characteristics:

- Used frequently
- Expires after checkout
- Needed for daily access

---

## Refresh Token = Reception Slip

```text
Reception Slip
       ↓
Get New Room Key
```

Characteristics:

- Kept safely
- Rarely used
- Cannot open the room directly
- Can be exchanged for a new room key

---

# Complete Flow

```text
Login
  ↓
+----------------------+
| Access Token         |
| Valid for 15 minutes |
+----------------------+

+----------------------+
| Refresh Token        |
| Valid for 30 days    |
+----------------------+
```

User makes requests:

```text
Request
   ↓
Use Access Token
```

After 15 minutes:

```text
Access Token Expired
        ↓
Use Refresh Token
        ↓
Receive New Access Token
        ↓
Continue Using App
```

---

# Why Not Use Only Refresh Tokens?

Refresh Tokens are powerful.

If someone steals one:

```text
Refresh Token
      ↓
Generate Unlimited Access Tokens
```

Therefore:

- Refresh Tokens are stored more securely.
- They are not sent with every request.
- They are used only when a new Access Token is needed.

---

# Typical Lifetimes

| Token Type | Typical Lifetime |
|------------|------------------|
| Access Token | 5–60 minutes |
| Refresh Token | Days, Weeks, or Months |

Example:

```text
Access Token  → 15 minutes
Refresh Token → 30 days
```

---

# Key Takeaway

## Access Token

```text
Purpose:
Access APIs

Lifetime:
Short

Sent:
With almost every request
```

## Refresh Token

```text
Purpose:
Get new Access Tokens

Lifetime:
Long

Sent:
Only when Access Token expires
```

## Together

```text
Login
   ↓
Access Token + Refresh Token
   ↓
Use Access Token for API calls
   ↓
Access Token expires
   ↓
Use Refresh Token
   ↓
Get New Access Token
   ↓
Continue Using Application
```

This combination provides:

- Good security (short-lived access tokens)
- Good user experience (no frequent logins)
- Scalability for distributed systems
