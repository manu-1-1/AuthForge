# AuthForge – Phase 0

## Objective

The objective of Phase 0 is to understand:

- Basic Node.js server setup
- Express.js installation and usage
- Running a local web server
- Understanding localhost
- Viewing HTTP requests using Chrome DevTools Network tab

---

# Project Setup

## 1. Initialize Node Project

Command used:

```bash
npm init
```

This creates a `package.json` file.

### Generated package.json

```json
{
  "name": "phase0",
  "version": "1.0.0",
  "description": "",
  "main": "server.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "author": "Manu",
  "license": "ISC"
}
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

## server.js / serer.js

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

```md
![Running Server](assets/starting_server.png)
```

Browser output:

```md
![Website Output](assets/website.png)
```

---

# Understanding the Code

## Import Express

```js
const express = require("express");
```

Imports the Express framework.

---

## Create Application Object

```js
const app = express();
```

Creates the Express application.

---

## Route Handling

```js
app.get("/", (req, res) => {
  res.send("This is a website");
});
```

### Meaning

- `GET` request
- `/` means homepage route
- `req` = request object
- `res` = response object

When user visits:

```txt
http://localhost:3000
```

the server sends:

```txt
This is a website
```

---

## Start Server

```js
app.listen(3000)
```

Starts the web server on port 3000.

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

# Observations

## Request Type

```txt
GET /
```

Browser sends GET request to server.

---

## Status Code

```txt
304 Not Modified
```

Meaning:

- Browser already has cached data
- Server says resource not modified
- Improves loading speed

---

## Important Request Headers

### Host

```txt
localhost:3000
```

Target local server.

---

### Accept

Defines content types browser can receive.

Example:

```txt
text/html
```

---

### Accept-Encoding

Compression methods supported:

```txt
gzip, br, zstd
```

---

### Connection

```txt
keep-alive
```

Keeps TCP connection open.


---

## Chrome DevTools Network Tab

Add screenshot here:

```md
![Network Tab](assets/open_dev_tools.png)
```

```md
![Message](assets/msg.png)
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

---


# Technologies Used

- Node.js
- Express.js
- Chrome DevTools