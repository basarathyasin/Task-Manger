# Task Management System

A full-stack task management system built with the MERN stack.

## Tech Stack

- MongoDB
- Express
- React
- Node.js
- Tailwind CSS

## Project Structure

- `backend` - Express API with MongoDB and JWT auth
- `frontend` - React app with Tailwind CSS and drag-and-drop Kanban board

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create `.env` files using the included `.env.example` files:

- `backend/.env`
- `frontend/.env`

### 3. Run the application

```bash
npm run dev
```

## Default Flow

- Admin registers and creates projects
- Admin assigns a manager to each project
- Manager creates tasks and assigns them to members
- Member updates task status and adds comments
