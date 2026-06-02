# Testing of JWT Authentication Server (Node.js + Express)
---
Testing using postman

Downlaod postman and login
!["Login to postman"](./assets/postman.png)

Start server
```
GET http://localhost:3000/
```
!["Starting server"](./assets/start_server.png)

# API Endpoints

---

## Home Route

### GET /

```
GET http://localhost:3000/
```
!["Checking server connectivity"](./assets/checking_server_connectivity.png)

### Response:

```
Server working!
```

---

## Register User

### POST /register

```
POST http://localhost:3000/register
```

### Body (JSON):

```json
{
  "username": "manu",
  "password": "123456"
}
```

### Response:

```json
{
  "message": "User registered successfully"
}
```

!["Register user"](./assets/regsitering_user.png)

---

## Login User

### POST /login

```
POST http://localhost:3000/login
```

### Body (JSON):

```json
{
  "username": "manu",
  "password": "123456"
}
```

### Response:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6..."
}
```
!["Register user"](./assets/login.png)

---

## Protected Route
Uing JWT token received on login to access protected route

### GET /profile

```
GET http://localhost:3000/profile
```

### Headers:

```
Authorization: Bearer <your_token>
```
!["Chosing auth type"](./assets/chosing_auth_type.png)

### Response:

```json
{
  "message": "Protected data",
  "user": {
    "username": "manu",
    "iat": 1710000000,
    "exp": 1710003600
  }
}
```
!["Getting protected data"](./assets/accessing_data.png)

---

