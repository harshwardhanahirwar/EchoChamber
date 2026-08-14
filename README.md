# Echo Chamber 🎙️✨

A premium real-time social audio platform built with **React, Node.js, and Agora**.

---

## ✨ Features

* 🎧 Real-time audio stages powered by **Agora RTC**
* 🏛️ Dynamic hallway for live public and private stage discovery
* 🙋 Audience interaction with hand-raise and admin promotion
* 🤖 Echo AI Assistant powered by rule-based mock service
* 🎨 Premium glassmorphic UI with light and dark themes
* 💬 Real-time stage chat via Socket.io

---

## 🛠️ Tech Stack

### Frontend

* React
* Redux Toolkit
* Framer Motion
* Lucide React
* Vite

### Backend

* Node.js
* Express
* Socket.io
* MongoDB
* JWT Authentication

### Streaming

* Agora RTC SDK

---

## 📁 Project Structure

```
root
 ├── backend
 └── frontend
```

---

## 🚀 Local Development Setup

### 1️⃣ Clone Repository

```
git clone https://github.com/harshwardhanahirwar/EchoChamber.git
cd EchoChamber
```

### 2️⃣ Backend Setup

```
cd backend
npm install
```

Create `.env` file using `.env.example`

```
npm run dev
```

### 3️⃣ Frontend Setup

```
cd ../frontend
npm install
npm run dev
```

Frontend runs on:

```
http://localhost:5173
```

Backend runs on:

```
http://localhost:5000
```

---

## 🌐 Production Deployment (Monolith)

### Build Frontend

```
cd frontend
npm run build
```

This generates `/frontend/dist`

### Configure Environment

Set on hosting:

```
NODE_ENV=production
```

Add all variables from:

```
backend/.env.example
```

### Start Server

```
cd backend
npm start
```

Server will serve frontend automatically from:

```
../frontend/dist
```

---

## 🔒 Environment Variables

Check:

```
backend/.env.example
```

Example variables:

```
MONGO_URI=
JWT_SECRET=
AGORA_APP_ID=
AGORA_APP_CERTIFICATE=
```

---

## 📌 Future Roadmap

* Stage recording & playback
* Payments & premium subscriptions
* AI voice moderation
* Push notifications
* Mobile app (React Native)

---

## 👨‍💻 Author

Harshwardhan Ahirwar
---

## ⭐ Support

If you like this project:

⭐ Star the repository
🍴 Fork it
🐛 Open issues for bugs

---
