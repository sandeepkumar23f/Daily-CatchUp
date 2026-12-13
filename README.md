# Daily CatchUp

Daily CatchUp is a MERN-stack news briefing application. Users can search for a live news topic, choose a summary length, and receive an AI-generated overview with key takeaways and links to the source articles.

The repository contains a Next.js frontend and an Express API.

## Features

- User signup and login with bcrypt password hashing
- JWT authentication stored in an HTTP-only cookie
- MongoDB user storage
- Live news search through Tavily
- Structured AI summaries through Groq
- Brief, standard, and detailed summary modes
- Recent briefings saved in browser local storage
- Source links to original articles
- Same-origin frontend API proxy for local and deployed environments

## Tech Stack

### Frontend

- Next.js 16
- React 19
- TypeScript
- Axios
- CSS

### Backend

- Node.js
- Express 5
- MongoDB
- JSON Web Tokens
- bcryptjs
- Zod
- Groq SDK
- Tavily API

## Project Structure

```text
Daily CatchUp/
├── frontend/
│   ├── app/
│   │   ├── components/auth-form.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── lib/axios.ts
│   ├── types/index.ts
│   └── next.config.ts
└── backend/
    ├── src/
    │   ├── config/dbconfig.js
    │   ├── controllers/
    │   ├── routes/
    │   └── server.js
    └── package.json
```

## Requirements

- Node.js 20 or newer
- npm
- A MongoDB database
- A Groq API key
- A Tavily API key

## Environment Variables

Create `backend/.env` from `backend/.env.example`:

```text
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>/<database>
DB_NAME=DailyCatchUp
JWT_SECRET=replace-with-at-least-32-random-characters
FRONTEND_URL=http://localhost:3000,http://localhost:3010
GROQ_API_KEY=replace-with-your-groq-api-key
TAVILY_API_KEY=replace-with-your-tavily-api-key
```

Create `frontend/.env.local` from `frontend/.env.example` for a local setup:

```text
BACKEND_URL=http://localhost:5000
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

In normal Next.js development, `NEXT_PUBLIC_API_URL` is not required by the browser. Keep API calls on `/api`; Next.js rewrites them to `BACKEND_URL`.

Never commit real environment files or API credentials. If credentials have already been committed or shared, revoke and replace them.

## Local Setup

### 1. Install and start the backend

```powershell
cd backend
npm install
npm run dev
```

The API starts on `http://localhost:5000` by default.

### 2. Install and start the frontend

In another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`.

If the frontend runs on a port other than 3000, add that exact origin to `FRONTEND_URL` in `backend/.env`, then restart the backend.

## API Routes

All routes are under `/api`.

### Authentication

| Method | Route | Description |
| --- | --- | --- |
| POST | `/api/auth/signup` | Create a user and set an authentication cookie |
| POST | `/api/auth/login` | Authenticate a user and set an authentication cookie |

Signup and login require:

```json
{
  "email": "person@example.com",
  "password": "at-least-6-characters"
}
```

### News

| Method | Route | Description |
| --- | --- | --- |
| POST | `/api/news/summarize` | Search and summarize a live news topic |

Request body:

```json
{
  "topic": "Artificial intelligence",
  "mode": "standard"
}
```

`mode` accepts `brief`, `standard`, or `detailed`.

Success response:

```json
{
  "success": true,
  "data": {
    "title": "Summary headline",
    "executiveSummary": "A short overview",
    "bulletPoints": ["Key takeaway"],
    "sentiment": "Neutral",
    "sources": [
      {
        "title": "Source title",
        "url": "https://example.com/article"
      }
    ]
  }
}
```

## Data Storage

- MongoDB collection: `users`
- User fields: `email`, `password`, `createdAt`
- Passwords are bcrypt-hashed before storage
- Browser local storage key: `daily-catchup:briefings`
- The browser retains up to six recent briefings
- JWTs expire after five days

## Available Scripts

### Frontend

```powershell
cd frontend
npm run dev
npm run build
npm run start
npm run lint
```

### Backend

```powershell
cd backend
npm run dev
npm run start
```

## Production

1. Set `NODE_ENV=production`.
2. Set a unique `JWT_SECRET` of at least 32 characters.
3. Set `MONGO_URI`, `DB_NAME`, `GROQ_API_KEY`, and `TAVILY_API_KEY`.
4. Set `FRONTEND_URL` to the exact deployed frontend origin.
5. Set frontend `BACKEND_URL` to the exact deployed backend origin.
6. Build and start the frontend:

   ```powershell
   cd frontend
   npm run build
   npm run start
   ```

7. Start the backend with Node:

   ```powershell
   cd backend
   npm run start
   ```

In production, requests should use the same-origin `/api` proxy. The authentication cookie is set as HTTP-only and secure.

## Troubleshooting

- **MongoDB connection failure:** Verify `MONGO_URI`, database network access, and credentials.
- **Origin blocked:** Add the exact frontend origin to `FRONTEND_URL`.
- **No news found:** Try a broader or more specific topic and verify `TAVILY_API_KEY`.
- **AI summary failure:** Verify `GROQ_API_KEY` and Groq model availability.
- **Login or signup cookie issues:** Use the frontend through Next.js proxy, not a separate direct browser URL, and configure matching production origins.
- **Build or development type errors:** Run `npm run lint` and `npm run build` from `frontend`.
