# Nova AI Chatbot

A polished, responsive AI chat application with account authentication, private conversation history, saved preferences, and real-time updates across a user's connected browser sessions. AI replies come from the official OpenAI API; the backend returns a clear error when its API key is missing or the provider is unavailable.

**GitHub:** [https://github.com/adil01214/ai-chatbot](https://github.com/adil01214/ai-chatbot)

## Features

- Register and sign in with bcrypt-hashed passwords and seven-day, HTTP-only JWT cookies.
- Protected dashboard and user-owned conversations, with create, search, rename, delete, and automatic first-message titles.
- OpenAI-powered responses with recent conversation context, multiline input, loading and error states.
- Authenticated Socket.IO connection status and updates to other active sessions, without resubmitting messages on reconnect.
- Persistent light/dark theme, configurable assistant name, and per-response thumbs-up/down feedback.
- Responsive mobile sidebar, keyboard send (`Enter`) and newline (`Shift+Enter`), auto-scroll, and accessible form labels.
- Helmet, CORS allow-list, input validation, request-size limits, rate limits, and ownership-scoped database operations.

## Technology

- **Frontend:** Next.js App Router, React, Tailwind CSS, Lucide React, Socket.IO client.
- **Backend:** Node.js, Express, MongoDB Atlas, Mongoose, JWT, bcryptjs, Socket.IO, Zod, official OpenAI Node SDK.

## Architecture

The Next.js app runs on port `3000` and calls the Express API on port `5000`. Express owns authentication, validation, MongoDB persistence, and all OpenAI requests. Session cookies are HTTP-only and shared with Socket.IO authentication; the OpenAI API key is only read by the backend. Conversation updates are broadcast to authenticated sockets in that user's room.

```text
frontend/
  app/                 App Router pages and global styles
  components/          Auth, sidebar, chat, input, and message UI
  services/            API and Socket.IO clients
backend/
  src/config/          MongoDB connection
  src/controllers/     Auth, conversation, and AI request handlers
  src/middleware/      Authentication, database readiness, and errors
  src/models/          User and embedded conversation/message schemas
  src/routes/          REST API routes
  src/sockets/         Authenticated Socket.IO setup
  src/utils/           Request validation and title helper
  test/                Backend validation tests
```

## Prerequisites

- Node.js 22 or newer and npm.
- A MongoDB Atlas cluster and database user/network access.
- An OpenAI API key with access to the model you configure.

## Setup

From the project root:

```bash
npm install
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Edit `backend/.env` and set:

```dotenv
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<database>?retryWrites=true&w=majority
JWT_SECRET=<a-long-random-secret>
OPENAI_API_KEY=<your-real-openai-api-key>
OPENAI_MODEL=gpt-4o-mini
PORT=5000
FRONTEND_URL=http://localhost:3000
```

Replace the MongoDB placeholders with the connection string from **MongoDB Atlas → Connect → Drivers**. Create a database user, allow your development IP address under Network Access, and URL-encode special characters in the database password. Generate a strong JWT secret locally, for example with `openssl rand -base64 48`. Add the API key from your OpenAI account to `OPENAI_API_KEY`; never put it in a frontend variable or commit either `.env` file.

In `frontend/.env.local`, configure:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Keep the frontend and backend on the same site in production when using the default `SameSite=Lax` session cookie. Set `FRONTEND_URL` to the exact trusted frontend origin (or a comma-separated allow-list).

## Run locally

Open two terminals from the project root:

```bash
npm run dev:backend
```

```bash
npm run dev:frontend
```

Then open [http://localhost:3000](http://localhost:3000), create an account, and start chatting. The backend health endpoint is [http://localhost:5000/api/health](http://localhost:5000/api/health). It reports a degraded status until MongoDB connects.

If port `5000` is already in use, set `PORT=5517` in `backend/.env` and update `NEXT_PUBLIC_API_URL=http://localhost:5517` in `frontend/.env.local` before starting the apps.

For production builds:

```bash
npm run build
npm run start --workspace backend
npm run start --workspace frontend
```

## API

JSON errors use `{ "error": "..." }`. Protected endpoints require the HTTP-only session cookie (Bearer JWT is also accepted by the API).

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | API and MongoDB readiness |
| `POST` | `/api/auth/register` | Register with `name`, `email`, and `password` |
| `POST` | `/api/auth/login` | Sign in with `email` and `password` |
| `POST` | `/api/auth/logout` | Clear the session cookie |
| `GET` | `/api/auth/me` | Get the current profile |
| `PATCH` | `/api/auth/preferences` | Update `theme` and/or `chatbotName` |
| `POST` | `/api/conversations` | Create a conversation; optional `title` |
| `GET` | `/api/conversations` | List the signed-in user's conversations |
| `GET` | `/api/conversations/:id` | Load an owned conversation and messages |
| `PATCH` | `/api/conversations/:id` | Rename an owned conversation with `title` |
| `DELETE` | `/api/conversations/:id` | Delete an owned conversation |
| `POST` | `/api/chat/send` | Send `{ "conversationId": "...", "content": "..." }` |
| `POST` | `/api/chat/feedback` | Save `{ "conversationId": "...", "messageId": "...", "feedback": "up" }` (`down` or `null` also supported) |

Socket.IO authenticates the session cookie at connection time and broadcasts `chat:message` to the user's connected sessions. Clients deduplicate by message ID; reconnecting only restores the socket and never replays a chat request.

## Tests

```bash
npm test
npm run build
```

The backend tests cover registration/login/chat validation and generated conversation titles. Full registration, persistence, and AI tests require your MongoDB and OpenAI credentials to be configured.

## Screenshots

Screenshots can be added here after running the application locally.

## Repository

[adil01214/ai-chatbot](https://github.com/adil01214/ai-chatbot)
