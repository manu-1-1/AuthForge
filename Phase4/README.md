# Understanding OAuth by Building It Yourself

## Introduction

This is building OAuth from scratch.

Instead of using Google, GitHub, or any third-party provider, we build our own simplified OAuth system using three Node.js servers.

The goal is not to build a production-ready authentication system.

The goal is to understand:

* What OAuth is
* Why OAuth exists
* What an Authorization Code is
* What an Access Token is
* How applications authenticate users
* How applications access protected resources on behalf of users

By the end of this project, you should be able to understand how "Login with Google", "Login with GitHub", and similar systems work behind the scenes.

---

# What Problem Does OAuth Solve?

Imagine you are building a website called:

```text
MyNotes
```

Users need to log in.

One approach is:

```text
Email
Password
```

The user creates an account directly on your website.

In this model:

* You store passwords
* You reset passwords
* You handle security
* You handle multi-factor authentication

This works, but it is a lot of responsibility.

---

Instead, you can allow users to log in using:

```text
Login with Google
```

or

```text
Login with GitHub
```

In this case:

* Google verifies the user
* GitHub verifies the user
* Your application simply trusts the verification

This is where OAuth comes in.

OAuth allows one application to trust another application for authentication.

---

# The Main Actors in OAuth

There are usually four participants.

## 1. User

The person trying to log in.

Example:

```text
Admin
```

---

## 2. Client Application

The application the user wants to use.

Example:

```text
Notion
GitHub
Slack
```

In this project:

```text
client-server.js
```

acts as the Client Application.

---

## 3. Authorization Server

The server responsible for verifying identity.

Examples:

```text
Google
GitHub
Microsoft
```

In this project:

```text
auth-server.js
```

acts as the Authorization Server.

---

## 4. Resource Server

The server that contains protected data.

Examples:

```text
Google Drive API
GitHub API
Microsoft Graph API
```

In our project:

```text
resource-server.js
```

acts as the Resource Server.

---

# Project Architecture

This project contains three servers.

```text
Client App
(3001)

      |
      |
      v

Authorization Server
(3000)

      |
      |
      v

Resource Server
(3002)
```

---

# Understanding Authorization

Before understanding OAuth, we must understand authorization.

Imagine a hotel.

When you check in:

1. Reception verifies your identity.
2. Reception gives you a room key.
3. You use the room key to access your room.

You do not show your passport every time.

You simply show the room key.

OAuth follows the same idea.

---

# Authorization Code

One of the most important concepts in OAuth is:

```text
Authorization Code
```

Think of it as a temporary receipt.

Example:

```text
ABC123XYZ
```

Characteristics:

* Temporary
* One-time use
* Cannot access APIs
* Can be exchanged for an Access Token

---

# Access Token

An Access Token is the actual permission key.

Example:

```text
TOKEN987
```

Characteristics:

* Represents permission
* Used to access protected resources
* Usually expires
* More powerful than an Authorization Code

---

# Why Not Give Access Tokens Immediately?

Imagine Google directly gives an Access Token to the browser.

A malicious script could steal it.

Instead Google first gives:

```text
Authorization Code
```

Then the backend exchanges it for:

```text
Access Token
```

This improves security.

---

# The Flow We Built

The complete flow looks like this:

```text
User
 |
 v

Client Application
 |
 v

Authorization Server
 |
 v

Authorization Code
 |
 v

Client Application
 |
 v

Access Token
 |
 v

Resource Server
 |
 v

Protected Data
```

---

# Step 1 - User Opens Client Application

URL:

```text
http://localhost:3001
```

The client application displays:

```text
Login With OAuth
```

At this point the user is not authenticated.

---

# Step 2 - User Clicks Login

The client application redirects the user to:

```text
http://localhost:3000/login
```

along with:

```text
client_id
redirect_uri
```

Example:

```text
client_id=client123
redirect_uri=http://localhost:3001/callback
```

---

# What is client_id?

A Client ID identifies the application.

Example:

```text
client123
```

In real OAuth:

```text
Google issues Client IDs
```

to registered applications.

The Authorization Server uses this ID to determine:

```text
Which application is requesting access?
```

---

# What is redirect_uri?

The redirect URI tells the Authorization Server where to send the user after login.

Example:

```text
http://localhost:3001/callback
```

After successful login:

```text
Authorization Server
        |
        v
redirects user here
```

---

# Step 3 - User Logs In

The Authorization Server displays:

```text
Username
Password
```

Example credentials:

```text
Username: admin
Password: 1234
```

The Authorization Server verifies them.

---

# Step 4 - Generate Authorization Code

After successful login:

```text
ABC123XYZ
```

is generated.

This code is stored temporarily.

Example:

```text
ABC123XYZ
|
+-- User ID: 1
+-- Client ID: client123
```

---

# Why Store the Code?

Later the client says:

```text
I have code ABC123XYZ
```

The Authorization Server must verify:

```text
Was this code really issued by me?
```

Without storage this verification would not be possible.

---

# Step 5 - Redirect Back to Client

The Authorization Server redirects:

```text
http://localhost:3001/callback?code=ABC123XYZ
```

Now the Client Application has the Authorization Code.

Notice:

```text
The client does NOT yet have an Access Token.
```

---

# Step 6 - Exchange Code for Access Token

The Client Application sends:

```text
POST /token
```

to the Authorization Server.

It provides:

```text
Authorization Code
Client ID
```

Example:

```text
code=ABC123XYZ
client_id=client123
```

---

# Step 7 - Verify Authorization Code

The Authorization Server checks:

1. Does the code exist?
2. Is it valid?
3. Does it belong to this client?

If everything is correct:

```text
Access Token
```

is generated.

Example:

```text
TOKEN987
```

---

# Why Delete the Authorization Code?

After creating the Access Token:

```text
Authorization Code
```

is deleted.

This ensures:

```text
One Code
=
One Use
```

Exactly like real OAuth.

---

# Step 8 - Access Token Issued

The Authorization Server returns:

```json
{
  "access_token": "TOKEN987"
}
```

Now the Client Application can access protected resources.

---

# Step 9 - Access Protected Resource

The Client Application sends:

```text
Authorization: Bearer TOKEN987
```

to the Resource Server.

This means:

```text
I possess a valid access token.
```

---

# What Does Bearer Mean?

Bearer means:

```text
Whoever possesses the token
can use the token.
```

Similar to a movie ticket.

The cinema does not care who bought it.

It only checks whether the ticket is valid.

---

# Step 10 - Validate Access Token

The Resource Server receives:

```text
TOKEN987
```

But it cannot trust it immediately.

So it asks the Authorization Server:

```text
Is this token valid?
```

---

# Step 11 - Authorization Server Validates Token

The Authorization Server checks:

```text
TOKEN987
```

inside its token store.

Example:

```text
TOKEN987
|
+-- User ID: 1
```

If found:

```text
Valid
```

Otherwise:

```text
Invalid
```

---

# Step 12 - Return Protected Data

After validation:

The Resource Server returns:

```json
{
  "userId": 1,
  "name": "admin",
  "role": "Developer"
}
```

The user now receives protected information.

---

# What Did We Learn?

This project teaches the core OAuth concepts.

---

## Authorization Code

Temporary receipt.

Example:

```text
ABC123XYZ
```

Purpose:

```text
Exchange for Access Token
```

---

## Access Token

Permission key.

Example:

```text
TOKEN987
```

Purpose:

```text
Access protected resources
```

---

## Client Application

The application the user wants to use.

In our project:

```text
client-server.js
```

---

## Authorization Server

The identity provider.

In our project:

```text
auth-server.js
```

In real life:

```text
Google
GitHub
Microsoft
```

---

## Resource Server

The server that contains protected data.

In our project:

```text
resource-server.js
```

In real life:

```text
Google Drive
GitHub API
Microsoft Graph
```

---

The real implementation is more secure and more complex.

It includes:

* JWTs
* Refresh Tokens
* PKCE
* Consent Screens
* Scopes
* Expiration Times

However, the core idea remains exactly the same.

---

# Final Mental Model

Always remember:

```text
Password
   |
   v

Authorization Code
   |
   v

Access Token
   |
   v

Protected Resource
```

This sequence is the heart of OAuth.

---
## Refresh Tokens

A Refresh Token allows a client application to obtain a new Access Token after the current one expires, without requiring the user to log in again. This improves user experience while maintaining security by keeping Access Tokens short-lived.

### Example Response

When a user first logs in:

```json
{
  "access_token": "TOKEN987",
  "refresh_token": "REFRESH123",
  "expires_in": 3600
}
```

After the Access Token expires, the client sends the Refresh Token to the Authorization Server and receives a new Access Token:

```json
{
  "access_token": "NEW_TOKEN456",
  "expires_in": 3600
}
```

This process happens automatically, allowing users to stay logged in without repeatedly entering their credentials.

---

If you understand this flow, you understand the fundamental idea behind Google Login, GitHub Login, Microsoft Login, and most modern authentication systems.
