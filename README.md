# Learning Management System (LMS) — React, Node.js, Express, MongoDB

A full-stack **Learning Management System (LMS)** for online learning: course management, student and teacher portals, lessons, quizzes, assignments, and learning progress tracking, built with the **MERN stack** (MongoDB, Express, React, Node.js) and JavaScript.

> **Status: Frontend live, backend env pending.** The exact LMS frontend (`frontend/`) is deployed. The backend (`backend/`) is deployed as a serverless project, but login/API need `MONGO_URI` and `JWT_SECRET` set in the Vercel dashboard by the owner (never in chat or git) plus a privately seeded database. There are no public demo credentials.

Live LMS: https://lms-zabeeh.vercel.app

Backend API: https://lms-backend-zabeeh.vercel.app/api/health

## Overview

This education platform is designed to help teachers create and manage online courses and help students learn in one place: enroll in courses, watch lessons, attempt quizzes, submit assignments, and track progress through a student portal, while teachers manage content and results from a teacher dashboard.

## Planned Features

### Students
- Student portal with enrolled courses and progress tracking
- Lessons and course materials in a structured course player
- Quizzes with instant results and assignment submissions
- Grades, feedback, and completion tracking

### Teachers
- Teacher dashboard for course management
- Create courses, modules, and lessons
- Build quizzes and assignments, review submissions
- Track student enrollment, progress, and performance

### Admin
- Manage users, teachers, students, and courses
- Platform overview and content moderation controls

## Tech Stack

- **Frontend:** React, JavaScript, HTML, CSS
- **Backend:** Node.js, Express
- **Database:** MongoDB
- **Architecture:** Full-stack MERN web application with REST APIs

## Planned Modules

- Authentication and role-based access (student, teacher, admin)
- Course management (courses, modules, lessons)
- Enrollment and student progress tracking
- Quizzes and assessments
- Assignments and submissions
- Teacher dashboard and admin panel

## Getting Started

Never commit real secrets or a `.env` file. Set environment variables locally in
`backend/.env` / `frontend/.env`, and in production in the hosting dashboards
(Vercel / backend host). See `backend/.env.example` and `frontend/.env.example`.

Backend environment variables:

- `MONGO_URI` — MongoDB Atlas connection string
- `JWT_SECRET` — long random secret for signing tokens
- `CLIENT_URL` / `CLIENT_URLS` — frontend origin(s) allowed by CORS,
  comma-separated, for example the production frontend URL
- `NODE_ENV=production` in production
- `PORT` — local/traditional host only, not needed on Vercel
- Seed only: `SEED_ADMIN_PASSWORD`, `SEED_TEACHER_PASSWORD`,
  `SEED_STUDENT_PASSWORD` — strong unique passwords, at least 12 characters
  each. `npm run seed` fails clearly if any is missing; there are no
  default seed passwords.

Frontend environment variables:

- `VITE_API_URL` — backend API base URL including `/api`, for example
  `https://your-backend.vercel.app/api`

Local run:

```bash
cd backend && npm install && npm run seed && npm run dev
cd frontend && npm install && npm run dev
```

Warning: seed passwords were previously committed in this public repository,
so they remain in git history even after removal from the current tree.
Rotate/change the password of any account that was ever seeded with them,
and never reuse those passwords anywhere.

## Deployment Preparation

- Backend is Vercel-serverless-ready: deploy a Vercel project with Root
  Directory `backend/`; `backend/api/index.js` exports the Express app and
  `backend/vercel.json` rewrites requests to it. Local `npm start` still
  connects and listens normally. Health check: `GET /api/health`.
- Frontend: deploy a Vercel project with Root Directory `frontend/` and set
  `VITE_API_URL` to the deployed backend URL plus `/api`.
- After the frontend URL is known, set backend `CLIENT_URL`/`CLIENT_URLS`
  to that exact origin and redeploy the backend.
- Seed production only after setting the `SEED_*_PASSWORD` variables in a
  private environment; seeding deletes existing collections, so never run
  it against a database with real data.

## Keywords

Learning Management System, LMS, e-learning, online learning, education platform, course management, student portal, teacher dashboard, React, Node.js, Express, MongoDB, JavaScript, MERN stack, full-stack web development.

## Author

Built by [Zabeeh Ullah](https://github.com/Zabeeh-Ullah-Dev), full-stack / MERN developer.
