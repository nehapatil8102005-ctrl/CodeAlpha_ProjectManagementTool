# CodeAlpha Project Management Tool

Task 3 of the CodeAlpha Full Stack Development Internship.

A simple project management tool (Trello style) where users can create projects, add team members, create tasks, assign tasks, move them between To Do / In Progress / Done, and comment on tasks.

## Features
- User registration and login (JWT authentication)
- Create projects and add members by email
- Create, assign, update and delete tasks
- Task status board: To Do, In Progress, Done
- Comments on tasks

## Tech Stack
- Node.js, Express
- MongoDB Atlas, Mongoose
- HTML, CSS, JavaScript (frontend)

## Setup
1. Clone the repo and run `npm install`
2. Create a `.env` file with PORT, MONGO_URI (your MongoDB Atlas connection string) and JWT_SECRET
3. Start the server: `npx nodemon server.js`
4. Open http://localhost:5000

## API Endpoints
- `POST /api/auth/register`, `POST /api/auth/login`
- `POST /api/projects`, `GET /api/projects`, `GET /api/projects/:id`
- `PUT /api/projects/:id/members`, `DELETE /api/projects/:id`
- `POST /api/tasks/project/:projectId`, `GET /api/tasks/project/:projectId`
- `PUT /api/tasks/:id`, `DELETE /api/tasks/:id`
- `POST /api/tasks/:id/comments`