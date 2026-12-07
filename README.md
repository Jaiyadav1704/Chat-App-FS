# Real-Time Chat App

A full-stack real-time messaging application built with React, Node.js, Express, PostgreSQL, and Socket.IO. Users can register, log in, find other users, and exchange messages with real-time conversation updates.

## Live Demo

- **App:** https://chat-app-fs.vercel.app/
- **API:** https://chat-app-fs-backend-three.vercel.app

To try it out, register two accounts (for example in two different browsers) and send messages between them.

> The backend runs on a free tier, so the first request after a period of inactivity can take a few seconds while the server and database wake up.

## Features

- User registration and login
- JWT-based authentication
- Password hashing with bcryptjs
- Real-time messaging updates using Socket.IO, with a polling fallback so messages still arrive if a socket event is missed
- User list that refreshes automatically, so new users appear without logging out
- Persistent users, conversations, and messages in PostgreSQL
- REST API for authentication and chat functionality
- React-based frontend with client-side routing, loading states, and automatic scroll to the latest message

## Tech Stack

**Frontend**
- React
- Vite
- React Router
- Axios
- Socket.IO Client

**Backend**
- Node.js
- Express
- Socket.IO
- JSON Web Tokens (JWT)
- bcryptjs

**Database**
- PostgreSQL
- `pg` (node-postgres)

## Deployment

- Frontend and backend are deployed on Vercel
- PostgreSQL is hosted on Neon
- The Socket.IO client connects over WebSocket only, because Vercel does not support HTTP long-polling for Socket.IO

## Prerequisites

Install the following before running the application:

- Node.js and npm
- PostgreSQL
- Git

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Jaiyadav1704/Chat-App.git
cd Chat-App
```

### 2. Configure the backend

```bash
cd Backend
npm install
```

Create your environment file from the example:

```bash
cp .env.example .env
```

Update `Backend/.env` with your own PostgreSQL credentials and a strong JWT secret.

### 3. Set up the PostgreSQL database

Create a PostgreSQL database named `Chat_app`, or choose another name and update `DB_NAME` in your `.env` file.

Run the SQL statements provided in `Backend/src/config/sql.txt` against that database to create the required tables:

- `users`
- `conversations`
- `messages`

### 4. Start the backend

From the `Backend` directory, run:

```bash
npm run dev
```

The backend and Socket.IO server run at `http://localhost:5001`.

Keep this terminal running.

### 5. Start the frontend

Open a second terminal from the project root:

```bash
cd Frontend
npm install
```

Create a `Frontend/.env` file with the backend URL:

```env
VITE_API_URL=http://localhost:5001
VITE_SOCKET_URL=http://localhost:5001
```

Then start the app:

```bash
npm run dev
```

Open the local URL printed by Vite in your terminal.

## Environment Variables

**Backend** (`Backend/.env`):

| Variable | Description |
|---|---|
| `JWT_SECRET` | Secret used to sign and verify authentication tokens |
| `DB_USER` | PostgreSQL username |
| `DB_HOST` | PostgreSQL host, usually `localhost` for local development |
| `DB_NAME` | PostgreSQL database name |
| `DB_PASSWORD` | PostgreSQL password |
| `DB_PORT` | PostgreSQL port, usually `5432` |

**Frontend** (`Frontend/.env`):

| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the backend API (without `/api`) |
| `VITE_SOCKET_URL` | URL of the Socket.IO server |

**Security:** Never commit your actual `.env` files or expose database passwords and JWT secrets in a public repository.

## Known Limitations

- On serverless hosting, a message sent between two users on different server instances may not arrive instantly through Socket.IO. The app refreshes the open conversation every few seconds as a fallback.

## Future Improvements

- Add the Socket.IO Redis adapter so real-time delivery works reliably across server instances
- Restrict CORS to the deployed frontend origin
- Add message delivery and read status indicators
- Add an account deletion option
- Enhance the responsive design

## Project Structure

```text
Chat-App/
├── Backend/
│   ├── src/
│   │   ├── Controller/
│   │   ├── Middleware/
│   │   ├── Model/
│   │   ├── Route/
│   │   ├── config/
│   │   ├── utils/
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── Frontend/
│   ├── src/
│   └── package.json
└── README.md
```
