# GitForge 🔀

A GitHub-inspired code review platform built with Node.js + Express.

## Features
- **Repositories** — Browse, create, and manage code repositories
- **Pull Requests** — Open PRs with inline diff viewer
- **Code Review** — Leave inline comments on specific lines of code
- **Accept / Reject** — Merge or close PRs with one click
- **Dashboard** — Overview of all PRs across repositories

## Setup & Run

```bash
# Install dependencies
npm install

# Start the server
npm start
# or
node server.js
```

Then open http://localhost:3000 in your browser.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/repos | List repositories |
| POST | /api/repos | Create repository |
| GET | /api/repos/:id/pulls | List PRs for repo |
| POST | /api/repos/:id/pulls | Open new PR |
| GET | /api/pulls/:id | Get PR details |
| PATCH | /api/pulls/:id | Update PR status (merged/closed) |
| GET | /api/pulls/:id/comments | Get PR comments |
| POST | /api/pulls/:id/comments | Add comment / review |

## Data Storage
Data is persisted in `data.json` (auto-created on first run with seed data).
