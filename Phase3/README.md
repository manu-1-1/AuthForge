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

## Why You Don't See This In Postman

Postman is not a frontend application.

When Postman receives:

```http
403 Forbidden
```

it simply displays the error and stops.

Postman does **not automatically**:

1. Call `/token`
2. Obtain a new access token
3. Replace the expired token
4. Retry the original request

unless custom scripts are written to perform those actions.

---

## Key Takeaway

The refresh token mechanism is a collaboration between the **client** and the **server**:

- **Server**
  - Validates tokens
  - Issues new access tokens
  - Revokes refresh tokens on logout

- **Client**
  - Detects expired access tokens
  - Sends refresh token requests
  - Stores new access tokens
  - Retries failed requests automatically

This is why users often remain logged in for days or weeks without being asked to enter their credentials again.

---