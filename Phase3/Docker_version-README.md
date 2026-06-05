### Build Image

```bash
docker build -t jwt-demo .
```

This command reads the `Dockerfile` in the current directory and creates a Docker image named `jwt-demo`.

---

### Run Container

```bash
docker run -p 3000:3000 --env-file .env jwt-demo
```

This command:

- Creates a container from the `jwt-demo` image
- Maps host port `3000` to container port `3000`
- Loads environment variables from the `.env` file
- Starts the Node.js server inside the container

---

### Verify the Container is Running

```bash
docker ps
```

Expected output:

```text
CONTAINER ID   IMAGE      PORTS                    NAMES
abcd1234       jwt-demo   0.0.0.0:3000->3000/tcp  <container_name>
```

---
