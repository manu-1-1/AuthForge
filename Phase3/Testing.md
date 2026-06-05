## Testing the Server Using Postman

### 1. Start the Server

Run the server:

```bash
node server.js
```

You should see:

```text
Server running on port 3000
```

![Starting server](./assets/starting_server.png)

Check connectivity

![Checking connectivity to server](./assets/verify_working_of_server.png)

---

### 2. Login and Obtain Tokens

#### Request

```http
POST http://localhost:3000/login
```

Body (**raw JSON**):

```json
{
  "username": "admin",
  "password": "password123"
}
```

#### Expected Response

```json
{
  "accessToken": "AAA",
  "refreshToken": "BBB"
}
```

Save both tokens for later use.

![Login Request](./assets/login.png)

---

### 3. Access a Protected Route

#### Request

```http
GET http://localhost:3000/profile
```

In the **Authorization** tab:

```text
Type: Bearer Token
Token: AAA
```

where `AAA` is the access token received from the login endpoint.

#### Expected Response

```json
{
  "message": "Protected data",
  "user": {
    "username": "admin"
  }
}
```

![Protected Route Success](./assets/acess_protected_using_first_access_key.png)

---

### 4. Wait for the Access Token to Expire

The demo access token is configured to expire after:

```text
120 seconds
```

Wait until the token expires and then send the same request again:

```http
GET http://localhost:3000/profile
```

#### Expected Response

```http
403 Forbidden
```

This indicates that the access token is no longer valid.

![Expired Access Token](./assets/on_expiry_of_token.png)

---

### 5. Request a New Access Token

#### Request

```http
POST http://localhost:3000/token
```

Body (**raw JSON**):

```json
{
  "refreshToken": "BBB"
}
```

where `BBB` is the refresh token received during login.

#### Expected Response

```json
{
  "accessToken": "NEWAAA"
}
```

Copy the newly generated access token.

![Refresh Token Request](./assets/requesting_for_second_access_token.png)

---

### 6. Retry the Protected Route

Replace the expired access token with the newly generated token.

#### Request

```http
GET http://localhost:3000/profile
```

Authorization:

```text
Bearer NEWAAA
```

#### Expected Response

```json
{
  "message": "Protected data",
  "user": {
    "username": "admin"
  }
}
```

The request succeeds because a fresh access token was issued using the refresh token.

![Protected Route With New Access Token](./assets/access_protected_using_second_access_key.png)

---
## Complete Test Flow

```text
Login
  ↓
Receive Access Token + Refresh Token
  ↓
Access Protected Route
  ↓
Access Token Expires
  ↓
403 Forbidden
  ↓
Use Refresh Token
  ↓
Receive New Access Token
  ↓
Access Protected Route Again
  ↓
Logout
  ↓
Refresh Token Revoked
  ↓
Cannot Generate New Access Tokens
```
