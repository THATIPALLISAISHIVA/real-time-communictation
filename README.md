# Real-Time Chat Application

A real-time chat application with a Spring Boot backend (using STOMP/SockJS WebSockets) and a Vite React frontend (Bootstrap-styled).

## Project Structure

```text
real-chat-communication/
├── app/                  # Spring Boot Backend (Maven)
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/chat/app/
│   │   │   │   ├── Controller/      # ChatController.java (Handles message routing)
│   │   │   │   ├── Model/           # ChatMessage.java (Data transfer model)
│   │   │   │   └── configuration/   # WebSocketConfig.java (WebSocket Broker configuration)
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   └── test/
│   └── pom.xml
│
└── frontend/             # React + Vite Frontend (JavaScript)
    ├── src/
    │   ├── App.jsx       # Main Chat Screen Component
    │   └── main.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js    # Dev proxy server configuration for WebSockets
```

---

## Getting Started

Follow these steps to run the application locally.

### Prerequisite
- **Java Development Kit (JDK)**: JDK 17 or higher.
- **Node.js**: Recommended Node.js version 20.x or higher.

---

### Step 1: Run the Backend

Navigate to the `app` folder and start the Spring Boot application using the Maven wrapper:

```bash
cd app
# Windows:
.\mvnw.cmd spring-boot:run

# macOS / Linux:
./mvnw spring-boot:run
```

The server will start on **`http://localhost:8080`**.

- **SockJS Endpoint**: `/chat` (Full URL: `http://localhost:8080/chat`)
- **Message Prefix (Client to Server)**: `/app/sendMessage`
- **Subscription Prefix (Server to Client)**: `/topic/messages`

---

### Step 2: Run the Frontend

Navigate to the `frontend` folder, install the dependencies, and start the development server:

```bash
cd frontend
npm install
npm run dev
```

The frontend will run on **`http://localhost:5173`**.

Open `http://localhost:5173` in multiple browser tabs, input a sender name, and start chatting in real time!

---

## Technical Details & Troubleshooting

### WebSocket Proxy Configuration
To avoid CORS issues and relative URL mismatches, the Vite development server is configured with a proxy routing `/chat` requests directly to the backend. This is set up in `vite.config.js`:
```javascript
server: {
  proxy: {
    '/chat': {
      target: 'http://localhost:8080',
      ws: true,
    },
  },
}
```

### Global Polyfill
`sockjs-client` expects a Node-like `global` object. To prevent `Uncaught ReferenceError: global is not defined` errors, Vite's `define` configuration is configured to map `global` to `window` at compile time:
```javascript
define: {
  global: 'window',
}
```

### Vite 5 Compatibility
If you run Node.js versions earlier than `20.19.0` (such as `20.13.x`), Vite 6+ will throw native-binding compatibility errors. The project dependencies are locked to **Vite 5** to ensure stability across older Node.js runtimes.
