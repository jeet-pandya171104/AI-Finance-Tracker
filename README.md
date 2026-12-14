# AI Finance Tracker

AI Finance Tracker is a full-stack personal finance application for recording income and expenses, organizing transactions, managing budgets, and viewing spending summaries. It also includes an AI-assisted transaction entry flow that turns a natural-language description into a suggested transaction.

The project is organized as a monorepo:

- `client/` — React single-page application built with Vite.
- `server/` — Express REST API and Prisma data layer.

## Features

- **Account access** — Create an account and sign in to access your own finance data.
- **Dashboard** — Review income and expenses, cash flow, category breakdowns, recent activity, and budget alerts.
- **Transaction management** — Add and browse income and expense transactions, with filtering and pagination.
- **AI-assisted entry** — Describe a transaction in plain language and get suggested transaction details, including amount, type, category, description, merchant, and date.
- **Categories** — Organize transactions with categories, including default categories created for a new account.
- **Budgets** — Set category budgets on weekly, monthly, quarterly, or yearly periods and monitor progress.
- **Responsive interface** — React-based interface with charts and reusable UI components.

## Technology

| Area | Technologies |
| --- | --- |
| Frontend | React, React Router, Vite, Tailwind CSS, Recharts |
| Backend | Node.js, Express |
| Database | MySQL 8+, Prisma ORM |
| Authentication | JSON Web Tokens and bcrypt |
| AI transaction parsing | Groq API through its OpenAI-compatible API |

## Requirements

- Node.js (Node.js 22 LTS recommended) and npm
- MySQL 8 or a compatible MySQL server
- A Groq API key for the AI-assisted transaction entry feature

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/<your-repository>.git
cd <your-repository>
```

Replace the GitHub URL and directory with the repository you create.

### 2. Install dependencies

From the repository root, install dependencies for the root project, API, and client:

```bash
npm run install:all
```

### 3. Create a MySQL database

Create an empty database in your MySQL server, for example:

```sql
CREATE DATABASE ai_finance_tracker;
```

### 4. Configure the API environment

Copy `server/.env.example` to `server/.env` and set the values:

```dotenv
NODE_ENV=development
PORT=5000
DATABASE_URL="mysql://<db-user>:<db-password>@localhost:3306/ai_finance_tracker"
JWT_SECRET=<random-secret-at-least-32-characters>
JWT_EXPIRES_IN=7d
GROQ_API_KEY=<your-groq-api-key>
GROQ_MODEL=qwen/qwen3.8-27b
CLIENT_URL=http://localhost:5173
```

Use your own database username and password. URL-encode any special characters in the database credentials. Generate a strong, private JWT secret; for example, with Node.js:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

The API validates its required configuration at startup. `DATABASE_URL`, `JWT_SECRET`, and `GROQ_API_KEY` must be set. `PORT`, `JWT_EXPIRES_IN`, `GROQ_MODEL`, and `CLIENT_URL` have defaults, but set `CLIENT_URL` to the frontend origin when using a different host or port.

### 5. Apply database migrations

Run this from the repository root:

```bash
npm run prisma:migrate
```

Prisma will create the database tables from the migrations in `server/prisma/migrations`. The configured seed script contains default category templates that are provisioned for each user during registration; it does not need to be run separately.

### 6. Start the application

From the repository root, start both the API and frontend development servers:

```bash
npm run dev
```

- Frontend: <http://localhost:5173>
- API: <http://localhost:5000>
- API health check: <http://localhost:5000/api/health>

The frontend uses `http://localhost:5000/api` as its API base URL by default. To use another API URL, create `client/.env` with:

```dotenv
VITE_API_BASE_URL=http://localhost:5000/api
```

Vite exposes variables prefixed with `VITE_` to browser code. Never put secrets such as the Groq API key or database credentials in the client environment file.

## Available Commands

Run these commands from the repository root unless noted otherwise.

| Command | Description |
| --- | --- |
| `npm run dev` | Start the API and frontend in development mode. |
| `npm run dev:server` | Start only the API in development mode. |
| `npm run dev:client` | Start only the Vite frontend. |
| `npm run install:all` | Install dependencies in the root, server, and client packages. |
| `npm run prisma:migrate` | Create/apply a Prisma development migration. |
| `npm run prisma:studio` | Open Prisma Studio to inspect database records. |

Additional package-specific commands:

```bash
# API (run from server/)
npm start
npm run prisma:generate
npm run prisma:reset

# Frontend (run from client/)
npm run build
npm run preview
npm run lint
```

`prisma:reset` is destructive: it resets the configured database. Do not use it on a database containing data you need to keep.

## API Overview

The API is mounted under `/api`. Available route groups include:

| Route | Purpose |
| --- | --- |
| `GET /api/health` | Health check. |
| `/api/auth` | Registration and authentication. |
| `/api/transactions` | Transaction operations. |
| `/api/categories` | Category operations. |
| `/api/budgets` | Budget operations. |
| `POST /api/ai/parse-receipt` | Authenticated AI-assisted transaction parsing from text. |

Protected API routes require a valid access token. The AI parsing endpoint sends the submitted description to Groq for processing; do not submit sensitive financial or personal information unless you are comfortable with that third-party data processing.

## Project Structure

```text
.
├── client/
│   ├── public/
│   └── src/
│       ├── components/     # UI, dashboard, transaction, budget, and category components
│       ├── context/        # Authentication context
│       ├── hooks/          # Data and authentication hooks
│       ├── pages/          # Login, registration, dashboard, and finance pages
│       └── services/       # API and feature service clients
└── server/
    ├── prisma/
    │   ├── migrations/
    │   └── schema.prisma
    └── src/
        ├── config/         # Environment and Prisma configuration
        ├── controllers/
        ├── middleware/
        ├── routes/
        ├── services/
        └── validators/
```

## Data and Privacy

This application stores account and financial records in the MySQL database configured by the operator. Keep `server/.env` private, use a strong JWT secret, and do not commit environment files or API keys. The repository ignores local environment files by default. AI-assisted parsing uses the configured Groq service; other transaction data is handled by the application and database.

This is a software project, not financial, tax, or investment advice. Review AI-generated transaction details before saving them.

## Contributing

Contributions are welcome:

1. Fork the repository and create a focused branch.
2. Make and test your changes.
3. Open a pull request with a clear description of the change.

Before submitting frontend changes, run the client linter and production build:

```bash
cd client
npm run lint
npm run build
```

## License

No project license is currently specified. Until a license is added to the repository, all rights remain with the copyright holder and reuse is not automatically granted.