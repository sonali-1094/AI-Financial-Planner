# AI Financial Planner

Full-stack personal finance planner with AI-powered insights, expense tracking, budget planning, and scenario simulation.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, Axios, Recharts
- Backend: Node.js, Express, MongoDB (Mongoose), JWT auth
- AI: OpenAI API (with rule-based fallback if no key is configured)

## Project Structure

```text
AI-Financial-Planner/
|- ai-finance-backend/
|- ai-finance-frontend/
|- README.md
```

## Features

- User signup/login with JWT authentication
- Add and track expenses by category
- Monthly finance profile (income + savings goal)
- Budget plan generation
- AI planner cards and chat assistant
- Next-month expense forecast
- Scenario simulator for cut percentages and extra income

## Prerequisites

- Node.js 18+
- npm
- MongoDB running locally or a MongoDB Atlas URI

## Setup

1. Clone the repository:

```bash
git clone https://github.com/sonali-1094/AI-Financial-Planner.git
cd AI-Financial-Planner
```

2. Install backend dependencies:

```bash
cd ai-finance-backend
npm install
```

3. Create `ai-finance-backend/.env`:

```env
MONGO_URI=mongodb://localhost:27017/ai_finance_planner
PORT=5000
JWT_SECRET=replace_with_strong_secret
OPENAI_API_KEY=your_openai_api_key
```

4. Install frontend dependencies:

```bash
cd ../ai-finance-frontend
npm install
```

## Run Locally

Start backend (Terminal 1):

```bash
cd ai-finance-backend
npm start
```

Start frontend (Terminal 2):

```bash
cd ai-finance-frontend
npm run dev
```

Open: `http://localhost:5173`

Backend API base URL: `http://localhost:5000/api`

## API Overview

- `GET /api/health`
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/expenses` (auth)
- `GET /api/expenses` (auth)
- `GET /api/expenses/summary` (auth)
- `POST /api/finance` (auth)
- `GET /api/finance` (auth)
- `GET /api/ai/planner` (auth)
- `POST /api/ai/ask` (auth)
- `GET /api/ai/forecast` (auth)
- `POST /api/ai/scenario` (auth)

## Available Scripts

Backend (`ai-finance-backend`):

- `npm start` - run server with nodemon

Frontend (`ai-finance-frontend`):

- `npm run dev` - start dev server
- `npm run build` - create production build
- `npm run preview` - preview production build
- `npm run lint` - run ESLint

## Notes

- If `OPENAI_API_KEY` is missing, planner features use rule-based responses.
- Keep `.env` private and never commit secrets.
