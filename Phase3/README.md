# JWT Authentication: Access Tokens and Refresh Tokens

## Problem JWT Tries to Solve

### Traditional Session-Based Authentication

```text
Client ---- Login ----> Server

Server creates session:
    session_id = xyz123

Server stores:
    xyz123 -> user information

Client stores:
    xyz123 cookie
```

Every request:

```text
Client ---- xyz123 ----> Server

Server:
    lookup xyz123 in session store
```

The server must maintain session data for every logged-in user.

---

## JWT Approach

Instead of storing sessions:

Server creates a token containing user information:

```json
{
  "username": "admin"
}
```

The server signs it with a secret key.

Result:

```text
eyJhbGciOi...
```

This is the JWT.

The server does not need to store session data.

Every request:

```text
Client ---> JWT ---> Server
```

Server verifies the token signature.

If valid:

```text
User = admin
```

No session lookup is required.

---

## New Problem

Suppose the access token lifetime is:

```text
24 hours
```

A user logs in.

An attacker steals the token after 1 minute.

The attacker can continue using that token for:

```text
23 hours 59 minutes
```

This is a security risk.

---

## Solution: Short-Lived Access Tokens

Make access tokens expire quickly.

Examples:

```text
15 minutes
```

or in our demo:

```text
120 seconds
```

Now, even if an attacker steals the token, it becomes useless shortly after.

However, another problem appears.

---

## User Experience Problem

If access tokens expire every 15 minutes:

```text
User must login again
```

This creates a poor user experience.

---

## Refresh Token Solution

When a user logs in, the server creates:

- Access Token
- Refresh Token

Example:

```text
Access Token:
    15 minutes

Refresh Token:
    7 days
```

The access token is used for API requests.

The refresh token is used only to obtain new access tokens.

---

## Login Flow

User sends:

```json
{
  "username": "admin",
  "password": "password123"
}
```

Server verifies the credentials.

Then:

```javascript
const accessToken = generateAccessToken(user);

const refreshToken = jwt.sign(
    { username: user.username },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: "1d" }
);
```

Two JWTs are created.

---

## What Happens Next?

Server returns:

```json
{
  "accessToken": "AAA",
  "refreshToken": "BBB"
}
```

Client stores them.

Example:

```text
Browser Storage

Access Token  -> AAA
Refresh Token -> BBB
```

> In production, refresh tokens are usually stored in HttpOnly cookies rather than Local Storage.

---

## Accessing Protected Routes

User requests:

```http
GET /profile
```

Header:

```http
Authorization: Bearer AAA
```

---

## Authentication Middleware

```javascript
function authenticateToken(req, res, next)
```

This middleware runs before accessing protected routes such as:

```text
/profile
```

### Step 1: Read Authorization Header

```javascript
const authHeader = req.headers["authorization"];
```

Suppose:

```http
Authorization: Bearer AAA
```

### Step 2: Extract Token

```javascript
const token =
    authHeader &&
    authHeader.split(" ")[1];
```

Result:

```text
AAA
```

### Step 3: Verify Token

```javascript
jwt.verify(
    token,
    process.env.ACCESS_TOKEN_SECRET,
    ...
);
```

JWT checks:

| Check | Result |
|--------|--------|
| Signature Valid? | Yes |
| Expired? | No |
| Modified? | No |

If everything is valid:

```javascript
req.user = user;
next();
```

The request proceeds to the protected route.

---

## Access Token Expiration

Our demo uses:

```javascript
expiresIn: "120s"
```

After 120 seconds:

```text
JWT expired
```

Now:

```javascript
jwt.verify(...)
```

returns an error.

Response:

```http
403 Forbidden
```

---

## Now Refresh Token Enters

Client notices:

```text
Access token expired
```

Instead of asking the user to log in again, the client sends:

```http
POST /token
```

Body:

```json
{
  "refreshToken": "BBB"
}
```

---

## Refresh Endpoint

```javascript
app.post("/token", ...)
```

Runs.

### Step 1: Get Refresh Token

```javascript
const { refreshToken } = req.body;
```

### Step 2: Check if Token Exists

```javascript
if (!refreshTokens.includes(refreshToken))
```

Why?

Because:

- User may have logged out.
- Token may have been revoked.
- Attacker may be sending a fake refresh token.

### Step 3: Verify Refresh Token

```javascript
jwt.verify(
    refreshToken,
    process.env.REFRESH_TOKEN_SECRET,
    ...
);
```

Checks:

| Check | Purpose |
|--------|---------|
| Signature Valid? | Verify authenticity |
| Expired? | Verify token is still active |
| Modified? | Detect tampering |

### Step 4: Generate New Access Token

```javascript
const accessToken =
    generateAccessToken({
        username: user.username
    });
```

Only the access token is recreated.

The refresh token remains unchanged.

Response:

```json
{
  "accessToken": "NEWAAA"
}
```

---

## Example Timeline

```text
10:00:00 User logs in
```

Receives:

```text
Access Token
Expires: 10:02:00

Refresh Token
Expires: Tomorrow
```

At:

```text
10:01:00
```

User accesses API.

```text
Access Token Valid
```

At:

```text
10:02:10
```

Access token has expired.

Request fails:

```http
403 Forbidden
```

Client sends:

```http
POST /token
```

with:

```text
Refresh Token
```

Server verifies refresh token and creates:

```text
New Access Token
```

User continues without logging in again.

---

## What Happens During Logout?

Client sends:

```http
DELETE /logout
```

Body:

```json
{
  "refreshToken": "BBB"
}
```

Server removes the refresh token:

```javascript
refreshTokens =
    refreshTokens.filter(
        token => token !== refreshToken
    );
```

Now:

```javascript
refreshTokens.includes(BBB)
```

returns:

```text
false
```

Future refresh requests are denied.

---

## Real Production Architecture

Instead of:

```javascript
let refreshTokens = [];
```

Use a persistent storage system:

- Redis
- PostgreSQL
- MongoDB

Example table:

| id | user | refresh_token | expiry |
|----|------|---------------|--------|
| 1 | admin | BBB | 2026-06-06 |

This allows token revocation, logout support, and scalability.

---

## Access Token vs Refresh Token

| Property | Access Token | Refresh Token |
|-----------|-------------|--------------|
| Lifetime | Short | Long |
| Sent on Every Request | Yes | No |
| Used to Access APIs | Yes | No |
| Used to Generate New Access Tokens | No | Yes |
| Damage if Stolen | Smaller | Larger |
| Stored Server-Side | Usually No | Usually Yes |
| Included in Authorization Header | Yes | No |
| Revoked on Logout | Not Usually | Yes |

---

## Key Idea

### Access Token

```text
"Can I access protected resources?"
```

Examples:

- GET /profile
- GET /orders
- POST /products

### Refresh Token

```text
"Can I obtain a new access token?"
```

Its only purpose is to request a new access token when the current one expires.

A refresh token should never be used directly to access protected resources.

---

## Summary

1. User logs in.
2. Server issues:
   - Access Token (short-lived)
   - Refresh Token (long-lived)
3. Access token is sent with every API request.
4. When access token expires:
   - Client sends refresh token.
   - Server validates refresh token.
   - Server issues a new access token.
5. User remains logged in without re-entering credentials.
6. Logout revokes the refresh token.
7. Refresh tokens provide convenience, while short-lived access tokens improve security.

---

## But How Does The Client Automatically Get A New Access Token?

The key point is:

> The server does **not** automatically send a new access token.

The **client application** is responsible for detecting that the access token has expired and then requesting a new one using the refresh token.

### What Happens In A Real Frontend?

Suppose the browser stores:

```text
Access Token  -> AAA
Refresh Token -> BBB
```

The user clicks:

```text
View Profile
```

The frontend sends:

```http
GET /profile
Authorization: Bearer AAA
```

The server checks the access token and finds that it has expired.

Response:

```http
403 Forbidden
```

---

### Frontend Detects The Error

The frontend receives:

```http
403 Forbidden
```

and recognizes that the access token is no longer valid.

Example:

```javascript
if (response.status === 403) {
    // Access token may have expired
}
```

Instead of forcing the user to log in again, the frontend automatically sends a refresh request.

---

### Frontend Calls The Refresh Endpoint

```http
POST /token
```

Body:

```json
{
  "refreshToken": "BBB"
}
```

---

### Server Generates A New Access Token

The server verifies the refresh token and returns:

```json
{
  "accessToken": "NEWAAA"
}
```

---

### Frontend Stores The New Access Token

```javascript
localStorage.setItem(
    "accessToken",
    data.accessToken
);
```

Now:

```text
Access Token  -> NEWAAA
Refresh Token -> BBB
```

---

### Frontend Retries The Original Request

The frontend automatically sends the original request again:

```http
GET /profile
Authorization: Bearer NEWAAA
```

This time the request succeeds.

---

## Complete Refresh Flow

```text
1. User logs in
   ├── Access Token  -> AAA
   └── Refresh Token -> BBB

2. User requests /profile
   └── Success

3. Access Token expires

4. User requests /profile again
   └── 403 Forbidden

5. Frontend sends refresh token to /token

6. Server validates refresh token
   └── Returns NEWAAA

7. Frontend stores NEWAAA

8. Frontend retries original request
   └── Success
```

---
