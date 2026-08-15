# TaskCollab — Full-Stack Team & Project Workspace

TaskCollab is a premium team collaboration, task tracking, and project planning dashboard built using React, Express, and MongoDB. It provides real-time workspace updates, monthly deadline views, and interactive task discussions.

---

## Features

- **Real Auth System:** Secure JWT cookie-based session management, password hashing (bcryptjs), and protected resource routes.
- **Project Spaces:** Manage workspace folders, assign members, and view live percentage progress bars derived dynamically from task states.
- **Task Management:** Create, update, filter, sort, and search tasks. Custom fields include priority badges, status controls, tags, and checklist subtasks.
- **Task Discussions:** Add and delete comments dynamically inside a visual timeline.
- **Interactive Calendar:** A monthly view that translates task due dates into event chips. Double-clicking any event triggers the task editor modal.
- **Team Directory:** Browse workspace members, filter by roles/status, search by name/email, and simulate email invites.
- **Rich Aesthetics:** Sleek modern interface, glassmorphism card widgets, dark modes, and subtle entrance motion.

---

## Tech Stack

### Frontend
- **Framework:** React + Vite (React 18)
- **Styling:** Vanilla CSS (Custom properties & CSS variables)
- **Animation:** Framer Motion (page entries & card hovers)
- **Icons:** Lucide React

### Backend
- **Server:** Node.js + Express
- **Database:** MongoDB + Mongoose ODM
- **Authentication:** JSON Web Tokens (JWT) & Bcryptjs

---

## Architecture & Folder Structure

```text
I2_P3/
├── client/                     # React + Vite Frontend
│   ├── src/
│   │   ├── components/         # Reusable components & modals
│   │   ├── context/            # Shared contexts (AuthContext, WorkspaceContext)
│   │   ├── layouts/            # Page layouts
│   │   ├── pages/              # Page views (Dashboard, Tasks, Calendar, Settings, etc.)
│   │   ├── services/           # Axios API services (auth, projects, tasks)
│   │   ├── styles/             # Modular CSS stylesheets
│   │   └── App.jsx             # React routing configurations
│   ├── .env.example            # Client env template
│   └── package.json
│
├── server/                     # Node.js + Express Backend
│   ├── config/                 # DB connection configs
│   ├── controllers/            # Request controllers (tasks, comments, auth, projects)
│   ├── middleware/             # Route protectors & error controllers
│   ├── models/                 # Mongoose schemas (User, Project, Task, TaskComment)
│   ├── routes/                 # Express router routes (auth, projects, tasks, users)
│   ├── tests/                  # Node.js runner integration tests (in-memory MongoDB)
│   └── server.js               # Express listener port configurations
│
├── .gitignore                  # Ignored envs & build directories
└── package.json                # Root concurrently runner settings
```

---

## Environment Variables

### Backend (`server/.env`)
Create a `.env` file in the `server/` directory:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/taskcollab
JWT_SECRET=your_jwt_signing_secret_key
CLIENT_URL=http://localhost:5173
```

### Frontend (`client/.env`)
Create a `.env` file in the `client/` directory:
```env
VITE_API_URL=http://localhost:5000/api
```

---

## Local Setup & Commands

### 1. Root Installation
Run from the repository root:
```bash
npm install
```
This installs the root dependencies (`concurrently`), then run:
```bash
# Install server packages
cd server && npm install

# Install client packages
cd ../client && npm install
```

### 2. Running the Application
From the repository root, run:
```bash
# Run client and server concurrently
npm run dev

# Run client only
npm run client

# Run server only
npm run server
```

---

## API Overview

### Authentication
- `POST /api/auth/register`: Create user account.
- `POST /api/auth/login`: Authenticate and sign session cookie.
- `POST /api/auth/logout`: Clear JWT session cookie.
- `GET /api/auth/me`: Resolve current active session user.

### Users
- `GET /api/users`: List team directory.

### Projects
- `GET /api/projects`: List projects user belongs to.
- `POST /api/projects`: Create project.
- `GET /api/projects/:id`: Get detailed project object.
- `PUT /api/projects/:id`: Edit project.
- `DELETE /api/projects/:id`: Archive/delete project.

### Tasks & Comments
- `GET /api/tasks`: List/filter tasks.
- `POST /api/tasks`: Create new task.
- `PUT /api/tasks/:id`: Edit task attributes.
- `DELETE /api/tasks/:id`: Delete task.
- `PATCH /api/tasks/:id/status`: Edit status.
- `PATCH /api/tasks/:id/priority`: Edit priority.
- `POST /api/tasks/:id/comments`: Add discussion comment.
- `DELETE /api/tasks/:id/comments/:commentId`: Delete comment.

---

## Testing & Build

### Running Backend Integration Tests
Tests utilize an in-memory database server (`mongodb-memory-server`) to isolate execution without needing a running database instance:
```bash
cd server && npm test
```

### Building for Production
To bundle the frontend Vite assets:
```bash
cd client && npm run build
```

---

## Known Limitations
- **Simulated Email Invitations:** The Team page "Invite Member" action simulates addition to the database locally for demo purposes; there is currently no background SMTP email server configuration.
- **Activity Logs:** Dashboard activities are cached in-memory/local state and reset upon logging out.
