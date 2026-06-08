# AuthForge 🧪🛡️

Welcome to **AuthForge**, a progressive, full-stack authentication laboratory designed to teach the fundamentals of web authentication, session management, token-based systems, and OAuth 2.0.

By building and examining each authentication pattern from scratch, you will gain a deep understanding of browser security, stateless vs. stateful architectures, password hashing, token expiration strategies, and federated authorization models.

---

## 🗺️ Learning Path & Repository Architecture

AuthForge is structured in progressive phases. Each directory is a self-contained project demonstrating a specific authentication concept:

```text
AuthForge/
├── Phase0/           # Web Basics, Express Setup, HTTP caching, and DevTools
├── Phase1/           # Stateful session-based auth (express-session & cookies)
├── Phase2/           # Stateless JWT auth, user registration & bcrypt hashing
├── Phase3/           # Dual-token system (Access vs. Refresh token lifecycles)
└── Phase4/           # Custom OAuth 2.0 Authorization Code Grant Flow (3 servers)
```

---

## 🔍 Phase-by-Phase Breakdown

| Phase | Title | Key Concepts | Stored State | Core Dependencies |
| :--- | :--- | :--- | :--- | :--- |
| **[Phase 0](file:///d:/Projects/AuthForge/Phase0/README.md)** | **Web Basics & HTTP** | HTTP requests, status codes, browser caching, ETag validation, DevTools inspection | None (Stateless) | `express` |
| **[Phase 1](file:///d:/Projects/AuthForge/Phase1/README.md)** | **Session-Based Auth** | Stateful auth, session cookies, RAM memory store, user logins, cookie-based session tracking | Server RAM & Client Cookies | `express`, `express-session` |
| **[Phase 2](file:///d:/Projects/AuthForge/Phase2/README.md)** | **JWT & Password Security** | Stateless auth, password salting/hashing, JWT creation & verification, Authorization header middleware | Client-side memory / Storage | `express`, `jsonwebtoken`, `bcryptjs`, `dotenv` |
| **[Phase 3](file:///d:/Projects/AuthForge/Phase3/README.md)** | **Access & Refresh Tokens** | Token lifecycle management, short-lived tokens (120s), refresh endpoint (`/token`), token revocation | Server-side array (revocation) & Client Storage | `express`, `jsonwebtoken`, `cors`, `dotenv` |
| **[Phase 4](file:///d:/Projects/AuthForge/Phase4/README.md)** | **OAuth 2.0 from Scratch** | Authorization Code Grant, identity providers, client registration, resource protection | Server-side RAM database & stores | `express`, `axios` |

---

### 🟢 Phase 0: Web Basics & HTTP Fundamentals
* **Location**: [Phase0/](file:///d:/Projects/AuthForge/Phase0)
* **Entry Point**: [Phase0/server.js](file:///d:/Projects/AuthForge/Phase0/server.js)
* **Goal**: Establish a baseline understanding of Node.js, Express, and browser interactions.
* **Topics Covered**:
  * Initializing an Express server on `http://localhost:3000`.
  * Using Chrome DevTools Network tab to inspect request headers, response headers, and status codes.
  * Browser caching mechanics (`ETag` headers, conditional GETs with `If-None-Match`, and `304 Not Modified` responses).

### 🔵 Phase 1: Session-Based Authentication
* **Location**: [Phase1/](file:///d:/Projects/AuthForge/Phase1)
* **Entry Point**: [Phase1/server.js](file:///d:/Projects/AuthForge/Phase1/server.js)
* **Interface**: [Phase1/login.html](file:///d:/Projects/AuthForge/Phase1/login.html)
* **Goal**: Understand how traditional stateful web authentication bridges the gap on stateless HTTP.
* **Topics Covered**:
  * **Session Mechanism**: Why HTTP is stateless and how sessions store user state on the server.
  * **Cookie Management**: Writing a `Set-Cookie` header with a signed Session ID (`connect.sid`).
  * **Middleware**: Setting up form parsers (`express.urlencoded`) and `express-session`.
  * **Session Lifecycle**: Login, access control on `/dashboard`, session destruction on `/logout`, and the limitations of `MemoryStore` in production.

### 🟡 Phase 2: JWT Authentication & Password Hashing
* **Location**: [Phase2/](file:///d:/Projects/AuthForge/Phase2)
* **Entry Point**: [Phase2/server.js](file:///d:/Projects/AuthForge/Phase2/server.js)
* **Configuration**: [Phase2/.env](file:///d:/Projects/AuthForge/Phase2/.env)
* **Goal**: Transition to stateless authentication using cryptographically signed JSON Web Tokens.
* **Topics Covered**:
  * **Password Salting and Hashing**: Using `bcryptjs` to securely process user registrations.
  * **JWT Structure**: Deconstructing `Header.Payload.Signature` strings.
  * **Stateless Flow**: Generating tokens on `/login` and verifying them inside a custom `authenticateToken` middleware for `/profile`.
  * **Environment Configuration**: Storing secrets using `dotenv`.

### 🟠 Phase 3: Access Tokens & Refresh Tokens
* **Location**: [Phase3/](file:///d:/Projects/AuthForge/Phase3)
* **Entry Point**: [Phase3/server.js](file:///d:/Projects/AuthForge/Phase3/server.js)
* **Goal**: Mitigate the hijack window of JWTs using a dual-token strategy.
* **Topics Covered**:
  * **Short-Lived Access Tokens**: Configuring tokens that expire quickly (120 seconds in demo).
  * **Long-Lived Refresh Tokens**: Creating tokens for obtaining new access tokens securely.
  * **Revocation/Logout**: Removing refresh tokens from memory stores (`DELETE /logout`) to invalidate sessions.
  * **Client-Side Refresh Cycle**: Understanding how frontends intercept `403 Forbidden` responses, issue refresh requests to `/token`, update storage, and retry original requests seamlessly.

### 🔴 Phase 4: OAuth 2.0 From Scratch
* **Location**: [Phase4/](file:///d:/Projects/AuthForge/Phase4)
* **Goal**: Build a fully mocked, multi-server OAuth 2.0 Authorization Code flow without third-party libraries.
* **Architecture**: Runs 3 local servers interacting with each other:
  1. **Client Application** ([Phase4/client-server.js](file:///d:/Projects/AuthForge/Phase4/client-server.js) - Port `3001`): Initiates OAuth flow, handles redirect code callback, exchanges code for token, and contacts the resource server.
  2. **Authorization Server** ([Phase4/auth-server.js](file:///d:/Projects/AuthForge/Phase4/auth-server.js) - Port `3000`): Performs user authentication, manages client registration checks (`client_id`, `redirect_uri`), issues one-time auth codes, issues access tokens, and exposes a `/validate` endpoint.
  3. **Resource Server** ([Phase4/resource-server.js](file:///d:/Projects/AuthForge/Phase4/resource-server.js) - Port `3002`): Exposes protected user data API (`/profile`) guarded by Bearer token authorization checks validated against the Auth server.

```mermaid
sequenceDiagram
    autonumber
    actor User as User Browser
    participant Client as Client Server (3001)
    participant Auth as Auth Server (3000)
    participant Resource as Resource Server (3002)

    User->>Client: Open Homepage
    Client->>User: Redirect to Auth Server (/login?client_id=...)
    User->>Auth: Render login screen & submit credentials
    Note over Auth: Verify credentials in memory
    Auth->>User: Redirect back to Client with Auth Code (?code=XYZ)
    User->>Client: Request /callback?code=XYZ
    Client->>Auth: POST /token { code: XYZ, client_id }
    Note over Auth: Verify Code & delete it
    Auth-->>Client: Send JSON response { access_token }
    Client->>Resource: GET /profile (Authorization: Bearer Token)
    Resource->>Auth: GET /validate?token=Token
    Auth-->>Resource: Return User Details (ID: 1)
    Resource-->>Client: Return Protected JSON Data
    Client->>User: Display Success Screen with Data
```

---

## 🛠️ Installation & Getting Started

Each phase has its own configurations and scripts. To run them:

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v16+ recommended).

### Phase 0 & Phase 1 (Basic Setup)
Since these use standard packages, you can execute them directly. If dependencies are missing, navigate to the subfolder and install them:
```bash
# Running Phase 0
cd Phase0
npm install express
node server.js

# Running Phase 1
cd ../Phase1
npm install express express-session
node server.js
```

### Phase 2, 3, and 4 (Structured Node Projects)
These phases contain predefined `package.json` files and can be setup using:
```bash
# Navigate to the phase directory
cd Phase2

# Install local dependencies
npm install

# Set up environment variables (.env)
# Define PORT and JWT_SECRET
# e.g., PORT=3000, JWT_SECRET=supersecretkey

# Run the server
node server.js
```

For **Phase 4 (OAuth)**, you must run all three servers simultaneously. Open three terminals and start:
```bash
# Terminal 1: Auth Server
cd Phase4
node auth-server.js

# Terminal 2: Client Server
cd Phase4
node client-server.js

# Terminal 3: Resource Server
cd Phase4
node resource-server.js
```
Then visit `http://localhost:3001` in your browser.

---

## 📜 License
This project is licensed under the MIT License - see the [LICENSE](file:///d:/Projects/AuthForge/LICENSE) file for details.
