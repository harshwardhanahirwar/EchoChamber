# Echo Chamber - Full Project Documentation 🎙️✨

Echo Chamber is a premium real-time social audio platform designed for seamless group conversations, similar to Clubhouse. This documentation provides a comprehensive overview of the project's working, architecture, and directory structure.

## 🏗️ System Architecture

Echo Chamber follows a **Client-Server architecture** using a modern MERN-like stack with real-time capabilities.

-   **Frontend**: A React application that manages the user interface, global state, and real-time audio/chat interactions.
-   **Backend**: A Node.js/Express server that handles business logic, authentication, database interactions, and real-time event orchestration.
-   **Streaming Provider**: **Agora RTC** is used for low-latency, high-quality audio streaming between participants.
-   **Real-time Communication**: **Socket.io** is used for synchronizing room state (participants, hand raises, chat) across all clients.

---

## 📁 Project Structure

### Root Directory
```text
EchoChamber/
├── backend/            # Express Server
├── frontend/           # React Application (Vite-based)
├── package.json        # Root workspace configuration
└── README.md           # High-level overview
```

### 📂 Backend Breakdown (`/backend`)
Handles API requests, real-time socket events, and data persistence.

-   `index.js`: Main entry point. Configures Express, Socket.io, and connects to MongoDB.
-   `controllers/`: Contains the logic for processing requests.
    -   `authController.js`: Registration, Login, Profile updates.
    -   `roomController.js`: Room lifecycle (create, fetch, delete) and Agora token generation.
    -   `aiController.js`: Logic for the mock AI assistant (Echo AI).
-   `models/`: Mongoose schemas.
    -   `User.js`: User profiles and authentication data.
    -   `Room.js`: Metadata for audio rooms (topic, host, speakers, listeners).
-   `routes/`: API endpoint definitions.
-   `socket/`: Real-time handlers.
    -   `roomHandler.js`: Manages `join-room`, `leave-room`, `raise-hand`, and `promote-to-speaker` events.
-   `utils/`: Helper functions and third-party integrations (e.g., `agora.js` for token generation).

### 📂 Frontend Breakdown (`/frontend/src`)
A modern React application using Redux Toolkit for state management.

-   `App.jsx`: Main router configuration.
-   `pages/`: Full-page components.
    -   `Hallway.jsx`: Discovery page where users find and join public rooms.
    -   `Room.jsx`: The core experience. Manages audio streams, participant lists, and chat.
-   `components/`: Reusable UI elements (`Navbar`, `AIChat`, `Footer`).
-   `store/`: Redux Toolkit setup.
    -   `slices/authSlice.js`: Manages user authentication state and localStorage tokens.
    -   `slices/roomSlice.js`: Manages current room data and hallway listings.
-   `socket.js`: Global Socket.io client instance.

---

## 🚀 Core Workflows

### 1. Authentication Flow
1.  **Sign Up/Login**: User sends credentials to `/api/auth`.
2.  **JWT**: Backend validates and returns a JSON Web Token (JWT).
3.  **State**: Frontend stores the user object and token in Redux and `localStorage`.

### 2. Room Management & Discovery
-   **Hallway**: Fetches active **public** rooms from the database.
-   **Creation**: Users can start a stage as a "Public" or "Private" room.
-   **Private Rooms**: These do not appear in the hallway and are only accessible via a direct link.

### 3. Real-time Audio Stage (Agora + Socket.io)
When a user joins a room:
1.  **Socket Join**: The client emits `join-room` to synchronize the participant list.
2.  **Agora Join**: The client fetches an Agora token from the backend and joins the RTC channel using the `roomId`.
3.  **Speakers & Listeners**: The system tracks who is on "Stage" (Speakers) and who is in the "Audience" (Listeners).
4.  **Hand Raising**: Listeners can "Raise Hand". The Host receives a socket notification and can "Promote" them to Speaker.
5.  **Muting**: Speakers can toggle their local audio track via Agora SDK.

### 4. Echo AI Assistant
-   The `AIChat` component provides a floating assistant.
-   It sends user queries to the backend (`/api/ai/query`).
-   The backend uses a rule-based matching system to provide help with navigation, features, and controls.

---

## 🛠️ Security & Performance
-   **Helmet**: Secures Express headers.
-   **Compression**: Gzip compression for faster API responses.
-   **Bcrypt**: Salts and hashes passwords before storage.
-   **JWT Middleware**: Protects sensitive routes (requires a valid `Authorization` header).

---

## 📝 Setup Guide

### Prerequisites
-   Node.js & NPM
-   MongoDB Atlas account
-   Agora.io developer account (App ID & Secret)

### Installation
1.  Clone the repo.
2.  **Backend**: `cd backend && npm install`. Create `.env` with `MONGODB_URI`, `JWT_SECRET`, `AGORA_APP_ID`, and `AGORA_APP_CERTIFICATE`.
3.  **Frontend**: `cd frontend && npm install`.
4.  **Run**: Start backend with `npm run dev` (port 5000) and frontend with `npm run dev` (port 5173).
