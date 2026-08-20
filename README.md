# Twitter Reply Bot

An automated Twitter (X) reply bot built with Node.js and TypeScript. The bot monitors selected accounts for recent tweets, generates contextual replies using OpenAI, and posts them on your behalf via the Twitter API v2.

**Repository:** [github.com/soladdev/twitter-reply-bot](https://github.com/soladdev/twitter-reply-bot)

## Features

- **Twitter OAuth 1.0a authentication** — Connect and authorize user accounts securely
- **Automated tweet monitoring** — Polls target accounts on a configurable cron schedule
- **AI-powered replies** — Generates short, human-like responses with OpenAI
- **Duplicate prevention** — Tracks replied tweets in MongoDB to avoid double replies
- **User watchlist management** — Add and manage Twitter accounts to monitor
- **Start / stop controls** — Run the monitor on demand via REST API

## Tech Stack

| Layer | Technology |
|-------|------------|
| Runtime | Node.js, TypeScript (ESM) |
| API server | Express |
| Database | MongoDB (Mongoose) |
| Twitter API | OAuth 1.0a, Twitter API v2 |
| AI | OpenAI Chat Completions |
| Scheduling | node-cron |

## Prerequisites

Before running the project, ensure you have:

- **Node.js** 18 or later
- **MongoDB** instance (local or Atlas)
- **Twitter Developer account** with API v2 access
- **OpenAI API key**

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/soladdev/twitter-reply-bot.git
cd twitter-reply-bot
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
# Server
PORT=3000

# MongoDB
DB_USERNAME=your_db_username
DB_PASSWORD=your_db_password
DB_HOST=your_cluster.mongodb.net
DB_NAME=twitter_reply_bot

# Twitter OAuth (app credentials)
CONSUMER_API_KEY=your_consumer_api_key
CONSUMER_API_KEY_SECRET=your_consumer_api_key_secret
BEARER_TOKEN=your_bearer_token

# Twitter app access tokens (for user lookup)
ACCESS_TOKEN=your_access_token
ACCESS_TOKEN_SECRET=your_access_token_secret

# OpenAI
OPENAI_KEY=your_openai_api_key
```

### 4. Run the server

**Development (with hot reload):**

```bash
npm run dev
```

**Development (single run):**

```bash
npm run local
```

**Production:**

```bash
npm run build
npm start
```

The server starts at `http://localhost:3000` by default.

## API Reference

All endpoints are prefixed with `/api`.

### Health Check

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/` | Returns server health status |

### Authentication

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/v1/auth/twitter/reverse` | Initiate Twitter OAuth (request token) |
| `POST` | `/api/v1/auth/twitter?oauth_token=&oauth_verifier=` | Complete OAuth and store user credentials |

### User Management

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/search-users?user_id=` | List monitored accounts for a user |
| `GET` | `/api/add-users?user_id=&username=` | Add a Twitter account to the watchlist |

### Bot Control

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/start` | Start the reply monitor |
| `GET` | `/api/stop` | Stop the reply monitor |
| `GET` | `/api/status` | Check whether the monitor is running |
| `GET` | `/api/tweets` | Get today's reply count |

#### Start monitor — request body

```json
{
  "user_id": "twitter_user_id",
  "access_token": "oauth_access_token",
  "access_token_secret": "oauth_access_token_secret",
  "selected_users": ["account_to_monitor_1", "account_to_monitor_2"],
  "keyword": "crypto",
  "adjustment": "keep replies short and motivational",
  "time": "2026-01-01T00:00:00.000Z"
}
```

## Project Structure

```
src/
├── app.ts                 # Express application setup
├── index.ts               # Server entry point
├── config/
│   ├── config.ts          # Environment configuration
│   └── database.ts        # MongoDB connection
├── constants.ts           # App-wide constants
├── lib/
│   ├── oauth.ts           # Shared OAuth client
│   └── parse-oauth-body.ts
├── models/                # Mongoose schemas
├── routes/
│   ├── auth.routes.ts     # Twitter OAuth routes
│   ├── users.routes.ts    # Watchlist management
│   └── bot.routes.ts      # Monitor control
└── services/
    ├── twitter-auth.service.ts
    ├── twitter.service.ts
    ├── openai.service.ts
    └── bot.service.ts
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server with nodemon |
| `npm run local` | Run with tsx (no build step) |
| `npm run build` | Compile TypeScript to `build/` |
| `npm start` | Run compiled production build |
| `npm test` | Run Jest test suite |
| `npm run check` | Lint and format check |
| `npm run format` | Auto-fix lint and formatting |

## How It Works

1. **Authenticate** — A user completes Twitter OAuth; credentials are stored in MongoDB.
2. **Configure watchlist** — Target Twitter usernames are added via the API.
3. **Start monitor** — A cron job runs every 3 minutes (configurable in `constants.ts`).
4. **Search tweets** — The bot fetches recent tweets from watched accounts using Twitter API v2.
5. **Generate reply** — OpenAI produces a contextual reply based on the tweet and your adjustment prompt.
6. **Post reply** — The bot replies via Twitter API v2 and records the tweet ID to prevent duplicates.

## License

This project is licensed under the [MIT License](LICENSE).

## Author

[soladdev](https://github.com/soladdev)
