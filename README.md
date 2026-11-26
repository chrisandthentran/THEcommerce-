# THEcommerce

A full-stack (MERN) single-store e-commerce platform with JWT auth, Stripe
(test mode) checkout, a content-based recommendation engine, Redis caching,
and Docker. Built as a portfolio project.

## Tech stack
- Frontend: React (Vite)
- Backend: Node.js + Express
- Database: MongoDB (Atlas)
- Payments: Stripe (test mode)
- Cache: Redis
- Containerization: Docker

## Repository layout
This is an npm-workspaces monorepo:

    THEcommerce-/
    |-- client/        # React front-end (Milestone 0.4)
    |   `-- src/
    |-- server/        # Express API (Milestone 0.2)
    |   `-- src/
    |-- package.json   # workspace root + dev scripts
    `-- .gitignore

## Getting started
1. Install dependencies for all workspaces from the repo root:

       npm install

2. Copy the example env files and fill in values:
   - server/.env.example -> server/.env
   - client/.env.example -> client/.env

3. Run both apps together (active once Milestones 0.2 and 0.4 add entry points):

       npm run dev

## Build milestones
Current: Milestone 0 — scaffold.
