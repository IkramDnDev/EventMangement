# 1337 Event Management Platform

A full-stack web application for scheduling and managing events at **1337 School**, built during an internship.
Students sign in with their school account, browse a shared calendar, create events and join the ones they are
interested in. Administrators get a back-office to manage users, events and participants.

![Sign in](docs/screenshots/01-auth.png)

> **About the images.** The screenshots in this README are *previews* rendered from the application's real
> layout, colors and components using made-up sample data (names, events). They are illustrations of the UI,
> not captures of a live deployment.

---

## Table of contents

- [Features](#features)
- [Preview](#preview)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Database](#database)
- [REST API](#rest-api)
- [Getting started](#getting-started)
- [Business rules](#business-rules)
- [Known limitations and roadmap](#known-limitations-and-roadmap)
- [Author](#author)

---

## Features

**For students**
- Register and sign in; registration is restricted to `@student.1337.ma` addresses.
- Shared **calendar** (month / week / day views) with every event on campus.
- **Create events** by clicking a day, with title, description, start and end date.
- Click an event to **view** its details, **participate** in it, or, if you created it, **edit** it and see the
  **list of participants**.
- Toast notifications for success and error feedback.
- Contact page.

**For administrators**
- **Dashboard** with statistics, user-growth and participation charts, recent activity and alerts.
- **Users management:** list, edit (username, email, role) and delete users.
- **Events management:** list, search, add, edit and delete any event.
- **Participants management:** list the participants of an event, add or remove them.
- Admin-only routes, with automatic redirection to the login page for unauthorized visitors.

## Preview

| | |
|---|---|
| ![Calendar](docs/screenshots/02-calendar.png)<br>**Calendar**: month view with the events of the campus | ![Add event](docs/screenshots/03-add-event.png)<br>**Add event**: opened by clicking a day |
| ![Event actions](docs/screenshots/04-event-actions.png)<br>**Event actions**: View / Edit / List of participants for the creator | ![Participants](docs/screenshots/08-participants.png)<br>**Participants** of an event |
| ![Dashboard](docs/screenshots/05-admin-dashboard.png)<br>**Admin dashboard** | ![Manage events](docs/screenshots/06-manage-events.png)<br>**Admin: events** |

![Manage users](docs/screenshots/07-manage-users.png)
**Admin: users**

## Tech stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, React Router 6, styled-components, FullCalendar (day grid, time grid, interaction), Recharts, Axios, React Modal, React Toastify, Font Awesome / React Icons, Bootstrap |
| **Backend** | Node.js, Express 4, `mysql2`, `bcrypt`, `cors`, `body-parser`, Nodemon (dev) |
| **Database** | MySQL |

## Architecture

```
┌────────────────────┐     HTTP / JSON      ┌────────────────────┐        ┌───────────┐
│  React SPA (:3000) │  ─────────────────▶  │ Express API (:5000)│ ─────▶ │   MySQL   │
│  FullCalendar,     │  ◀─────────────────  │ validation, roles, │ ◀───── │ eventCalendar│
│  Recharts, Router  │                      │ bcrypt, queries    │        └───────────┘
└────────────────────┘                      └────────────────────┘
```

- The React app keeps the logged-in user in a context (`AuthContext`, persisted in `localStorage`).
- `ProtectedRoute` guards the home calendar for signed-in users and `AdminRoute` guards the `/admin/*` pages.
- The navigation bar switches between the user and admin versions depending on the role.
- The API validates input, hashes passwords with bcrypt and talks to MySQL with parameterized queries.

## Project structure

```
.
├── backend/
│   ├── index.js              # Express server: auth, users, events, participants
│   └── package.json
└── frontend/
    ├── public/
    └── src/
        ├── App.js            # Routes and layout
        ├── components/       # Auth (sign in / sign up), Calendar, NavBarUser, NavbarAdmin
        ├── context/          # AuthContext
        ├── pages/            # HomePage, EventDetails, Contact, ParticipantsPage,
        │                     # AdminDashboard, ManageUsers, ManageEvents
        ├── Routes/           # ProtectedRoute, AdminRoute
        ├── services/         # api.js, authService.js
        ├── styles/           # Shared styled-components
        └── assets/images/
```

## Database

The repository does not ship a SQL dump. The schema below was **reconstructed from the queries in
`backend/index.js`**; adjust the column types if your database differs.

```sql
CREATE DATABASE IF NOT EXISTS eventCalendar;
USE eventCalendar;

CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('user', 'admin') NOT NULL DEFAULT 'user'
);

CREATE TABLE events (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  title       VARCHAR(255) NOT NULL,
  description TEXT,
  start_time  DATETIME NOT NULL,
  end_time    DATETIME NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE participants (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  event_id INT NOT NULL,
  username VARCHAR(100) NOT NULL,
  email    VARCHAR(255) NOT NULL,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);
```

## REST API

Base URL: `http://localhost:5000`

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/register` | Create an account (school email and password rules enforced) |
| `POST` | `/login` | Sign in; returns the user and the page to redirect to |
| `GET` | `/users` | List users |
| `PUT` | `/users/:id` | Update a user (username, email, role) |
| `DELETE` | `/users/:id` | Delete a user |
| `GET` | `/admin` | Admin check (requires an admin `user_id`) |
| `GET` | `/events` | List all events with their creator |
| `GET` | `/events/:id` | Event details |
| `POST` | `/events` | Create an event |
| `PUT` | `/events/:id` | Edit an event (admin or creator) |
| `DELETE` | `/events/:id` | Delete an event (admin or creator) |
| `GET` | `/user-events?user_id=` | Events created by a user |
| `POST` | `/events/:eventId/participate` | Join an event (one registration per email) |
| `GET` | `/events/:id/participants` | Participants of an event |
| `DELETE` | `/events/:eventId/participants/:participantId` | Remove a participant |

## Getting started

### Prerequisites

- **Node.js** 16 or 18 (the frontend uses `react-scripts` 3; on Node 17+ start it with
  `NODE_OPTIONS=--openssl-legacy-provider`)
- **MySQL** 8 (or compatible)

### 1. Database

Create the database and tables with the [SQL above](#database). The backend connects with the credentials set at
the top of `backend/index.js` (`localhost`, user `root`, database `eventCalendar`); edit them to match your setup.

### 2. Backend

```bash
cd backend
npm install
npx nodemon index.js      # or: node index.js
```

The API listens on **http://localhost:5000** (override with the `PORT` environment variable).

**Admin account.** On startup the backend creates an administrator if none exists, using credentials taken from
environment variables. Without them, no admin account is created.

```bash
# Linux / macOS / Git Bash
ADMIN_EMAIL=admin@student.1337.ma ADMIN_PASSWORD='ChangeMe123' npx nodemon index.js

# Windows PowerShell
$env:ADMIN_EMAIL='admin@student.1337.ma'; $env:ADMIN_PASSWORD='ChangeMe123'; npx nodemon index.js
```

`ADMIN_USERNAME` is optional (default: `admin`). Choose your own strong password and never commit it.

### 3. Frontend

```bash
cd frontend
npm install
npm start
```

The app opens on **http://localhost:3000**. The API address is set in `src/services/api.js` and
`src/services/authService.js` (and a few components) as `http://localhost:5000`.

## Business rules

- Only addresses ending in **`@student.1337.ma`** can register.
- Passwords must contain at least one lowercase letter, one uppercase letter and one digit, and the confirmation
  must match.
- A user cannot schedule more than **2 hours of events per day** nor more than **4 hours per week** (checked in the
  calendar when saving an event).
- Only the **creator** of an event (or an administrator) can edit or delete it; other users can **participate**.
- A person can register only once per event.

## Known limitations and roadmap

This project was built as an internship exercise. Things worth improving before a production use:

- **Authentication and authorization:** replace the client-side session with token-based authentication
  (e.g. JWT or sessions) and check the role on the server from the token, not from a `user_id` sent by the client.
  Protect the `/users` routes.
- **Configuration:** move the database credentials and the API URL into environment variables (`.env`)
  instead of constants in the code. The admin account already comes from environment variables.
- **Admin dashboard:** the statistics and charts currently display sample data; wire them to real endpoints
  (the service functions in `src/services/api.js` are already prepared for it).
- **Validation:** enforce the 2 h/day and 4 h/week limits on the server as well, and check that an event's end is
  after its start.
- **Tooling:** add automated tests, a `start` script for the backend, and a SQL migration file.
- **Internationalization:** some messages are in French and others in English.

## Author

**Ikram Dahhan** ([@IkramDnDev](https://github.com/IkramDnDev)).
Built during an internship at 1337 School, as an events platform for the school.
