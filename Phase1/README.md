# Session-Based Authentication Using Express.js

## Introduction

HTTP is a stateless protocol.

This means the server does not automatically remember anything about previous requests after sending a response.

Example:

```http
Request 1 → Login
Request 2 → Open Dashboard
```

Without sessions, the server cannot determine whether both requests came from the same user.

To solve this problem, sessions were introduced.

A session allows the server to remember a user across multiple HTTP requests.

This mechanism is widely used in:
- Banking applications
- E-commerce websites
- Admin dashboards
- Social media platforms
- Authentication systems

---

# How Sessions Work

A session system mainly consists of two components:

| Component | Stored Where |
|---|---|
| Session Data | Server |
| Session ID | Browser Cookie |

---

## Important Concept

The browser does **not** store the actual session data.

The browser only stores a **Session ID**.

Actual user data is stored on the server.

---

# Session Authentication Flow

## Step 1 — User Logs In

The browser sends a login request:

```http
POST /login

username=name
password=123
```

The server checks whether the credentials are valid.

---

## Step 2 — Middleware Runs First

Before the login route executes:

```javascript
app.post("/login", ...)
```

the session middleware runs automatically.

It checks:

```text
Does this request already contain a session cookie?
```

---

## Step 3 — If No Session Exists

If no session cookie exists, the middleware automatically:

### 1. Generates a Session ID

Example:

```text
abc123xyz
```

We do not manually write code for this.

---

### 2. Creates an Empty Session Object

The middleware creates:

```javascript
req.session = {}
```

Now the route can store data inside the session.

---

## Step 4 — Login Route Executes

Example:

```javascript
app.post("/login", (req, res) => {

    if(validUser){

        req.session.user = "name";

    }

});
```

The application stores user information inside the session.

---

## Step 5 — Middleware Saves Session

After the route finishes execution, the middleware runs again internally.

It now sees:

```javascript
req.session = {
   user: "name"
}
```

The middleware automatically stores this session data.

Example internal session store:

```javascript
{
   "abc123xyz": {
      user: "name"
   }
}
```

The session data may be stored in:
- Memory
- Redis
- MongoDB
- MySQL
- PostgreSQL

depending on the configuration.

---

## Step 6 — Cookie Is Sent To Browser

The middleware automatically sends:

```http
Set-Cookie: connect.sid=abc123xyz
```

The browser stores this cookie automatically.

---

# Understanding The Session Cookie

```text
connect.sid=abc123xyz
```

This is a cookie.

More specifically:

| Part | Meaning |
|---|---|
| `connect.sid` | Cookie Name |
| `abc123xyz` | Session ID Value |

---

# Next Request Flow

On future requests, the browser automatically sends:

```http
Cookie: connect.sid=abc123xyz
```

---

## Middleware Runs Again

The middleware:

1. Reads the cookie
2. Extracts the Session ID
3. Searches the session store
4. Finds stored session data

Example:

```javascript
{
   user: "name"
}
```

---

## Session Is Loaded

The middleware automatically recreates:

```javascript
req.session = {
   user: "name"
}
```

before the route executes.

Now inside routes:

```javascript
req.session.user
```

already exists.

---

# Middleware Used In The Project

---

# 1. express.urlencoded()

```javascript
app.use(express.urlencoded({ extended: true }));
```

## Purpose

- Parses HTML form data
- Creates `req.body`

---

## Example

Incoming form data:

```text
username=admin&password=admin
```

becomes:

```javascript
req.body = {
   username: "admin",
   password: "admin"
}
```

---

# 2. express-session Middleware

```javascript
app.use(
    session({
        secret: "mysecret",
        resave: false,
        saveUninitialized: false,
        cookie: {
            maxAge: 1000 * 60 * 60
        }
    })
);
```

---

# Purpose Of Session Middleware

The middleware automatically handles:

- Session creation
- Session ID generation
- Session storage
- Cookie handling
- Session loading
- Authentication persistence

---

# Session Configuration

---

## secret

```javascript
secret: "mysecret"
```

Used to securely sign session cookies.

---

## resave

```javascript
resave: false
```

Prevents unnecessary session saving when session data has not changed.

---

## saveUninitialized

```javascript
saveUninitialized: false
```

Prevents creation of empty sessions.

---

## cookie.maxAge

```javascript
maxAge: 1000 * 60 * 60
```

Session cookie expires after 1 hour.

---

# Application Workflow

---

# 1. User Opens Login Page

```javascript
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "login.html"));
});
```

The server sends the login page to the browser.

---

# 2. User Submits Login Form

HTML form:

```html
<form action="/login" method="POST">
```

The browser sends:

```http
POST /login
```

with form data.

---

# 3. Form Data Parsing

The `express.urlencoded()` middleware parses incoming form data and creates:

```javascript
req.body
```

---

# 4. Authentication

Example:

```javascript
if(username === "admin" && password === "admin")
```

The server validates the credentials.

---

# 5. Session Creation

After successful login:

```javascript
req.session.user = username;
```

Session data is stored on the server.

Example:

```javascript
{
   "abc123xyz": {
      user: "admin"
   }
}
```

---

# 6. Session Cookie

The middleware sends:

```text
connect.sid=abc123xyz
```

The browser stores this cookie automatically.

---

# 7. Protected Dashboard

Example:

```javascript
if(req.session.user)
```

The application checks whether a valid session exists.

If valid:
- Dashboard is shown

Otherwise:
- User is redirected to login

---

# 8. Logout

Example:

```javascript
req.session.destroy()
```

The session is removed from the session store.

The user becomes logged out.

---

# Session Store

By default, Express uses:

```text
MemoryStore
```

This means sessions are stored in server RAM.

Example:

```javascript
{
   "abc123xyz": {
      user: "admin"
   }
}
```

---

# Limitations Of MemoryStore

MemoryStore is not recommended for production because:

- Sessions disappear when the server restarts
- Memory usage increases over time
- Difficult to scale across multiple servers

---

# Production Session Stores

Common production-grade session stores include:

- [Redis](https://redis.io/?utm_source=chatgpt.com)
- MongoDB
- MySQL
- PostgreSQL

---

# Complete Internal Authentication Flow

```text
User opens website
        ↓
Server sends login page
        ↓
User submits credentials
        ↓
Form data parsed
        ↓
Credentials validated
        ↓
Session created
        ↓
Session stored on server
        ↓
Session ID cookie sent to browser
        ↓
Browser stores cookie
        ↓
Future requests automatically send cookie
        ↓
Server identifies user using Session ID
        ↓
Session loaded into req.session
        ↓
Protected routes allow access
```
### Screenshots

![Starting the server](./assets/Starting_the_Server.png)

![Login page](./assets/Login_page.png)

![Entering credentials](./assets/Entering_credentials.png)

![Dev Tools Network Tab](./assets/network_tab_in_dev_tools.png)

![Cookie](./assets/cookie_stored.png)

![Dashboard](./assets/dahsboard.png)

![Logout Page](./assets/Logout_page.png)

---

# Technologies Used
- Node.js
- Express.js
- express-session
- HTML
---

# Conclusion

This project demonstrates how session-based authentication works internally using Express.js.

It explains:
- How HTTP is stateless
- How sessions maintain user state
- How cookies store Session IDs
- How middleware manages sessions
- How protected authentication systems work

This architecture forms the foundation of many real-world web applications.
