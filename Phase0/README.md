# AuthForge – Phase 0

## Objective

The objective of Phase 0 is to understand:

- Basic Node.js server setup
- Express.js installation and usage
- Running a local web server
- Understanding localhost
- Viewing HTTP requests using Chrome DevTools Network tab
- Understanding browser caching and status codes

---

# Project Setup

## 1. Initialize Node Project

Command used:

```bash
npm init
```

---

## 2. Install Express.js

Command used:

```bash
npm install express
```

Purpose:

- Express is a Node.js framework
- Used for creating web servers and APIs
- Simplifies HTTP request handling

---

# Server Creation

## server.js 

Code used:

```js
const express = require("express");

const app = express();

app.get("/", (req, res) => {
  res.send("This is a website");
});

app.listen(3000, () => {
  console.log("Server started on port 3000");
});
```

---

# Running the Server

Command used:

```bash
node server.js
```

---

# Output

The application runs on:

```txt
http://localhost:3000
```

Running server :

![Running Server](assets/starting_server.png)

Browser output:

![Website Output](assets/website.png)

---

# Chrome DevTools Network Analysis

## Purpose

The Network tab helps inspect:

- HTTP requests
- Response headers
- Status codes
- Files loaded by browser
- Request timing

---

## Chrome DevTools Network Tab

![Network Tab](assets/dev_tools.png)

---

# Browser Caching

Initially server sends:

```http
HTTP/1.1 200 OK
```

with HTML body.

Browser stores cached copy. For next reload browser asks:

```http
GET /
If-None-Match: "abc123"
```

Meaning:

> Has the webpage changed since last request?

If unchanged, server responds:

```http
HTTP/1.1 304 Not Modified
```

No HTML body is sent again.

Browser uses cached version.

---

# Why Browser Caching Exists

Caching reduces:

- bandwidth usage
- latency
- server load
- page loading time

Without caching browser would redownload every file on every refresh.

---

# ETag Explanation

ETag stands for Entity Tag. It acts like a fingerprint or hash of a resource.
Example: ETag: "abc123"
Used to check whether webpage content has changed.

---

# Cookies

Browser does NOT automatically create cookies unless:
- server sends `Set-Cookie`
- JavaScript creates cookies
- browser extensions create cookies

Example:

```http
Set-Cookie: sessionid=abc123
```
---

# Key Learnings

- Learned Node.js project initialization
- Learned Express.js installation
- Learned routing in Express
- Learned localhost and ports
- Learned HTTP GET requests
- Learned basic request/response cycle
- Learned browser network inspection
- Learned browser caching
- Learned HTTP status codes
- Learned ETag validation

---


# Technologies Used

- Node.js
- Express.js
- Chrome DevTools
