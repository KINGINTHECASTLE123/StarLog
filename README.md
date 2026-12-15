# StarLog

StarLog is a personal astronomy journal where users can record and manage their observations of the night sky. Users can create an account, keep track of astronomical objects they have observed, and receive live notifications when other users make new observations.

## Features

- Create an account and log in securely.
- Create, edit and delete personal observations.
- Store an astronomical object and optional notes for each observation.
- Receive live notifications when other users create observations using Socket.IO.
- Delete your account and all associated observations.
- View a privacy policy explaining how personal data is handled.

## Tech stack

- **Frontend:** Svelte 5 and Vite
- **Backend:** Node.js and Express
- **Database:** SQLite using Node's built-in `node:sqlite`
- **Authentication:** Sessions with `express-session`; passwords hashed with `bcrypt`
- **Real-time communication:** Socket.IO
- **Styling:** Pico CSS
- **Security:** `helmet` for security headers and `express-rate-limit` for request rate limiting.

## Requirements

Node.js 22.13 or newer is required for the built-in `node:sqlite` module.

## Getting started

Run all commands from the project root.

1. Install dependencies:

   ```bash
   npm install
   npm install --prefix server
   npm install --prefix client
   ```

2. Create the environment file:

   ```bash
   cp server/.env.example server/.env
   ```

3. Open `server/.env` and add a secret session key:

   ```env
   SESSION_KEY=your_secret_key
   ```

4. Start both the backend and frontend:

   ```bash
   npm run dev
   ```

5. Open the application at http://localhost:5173.

The backend runs on port 9090, while the Vite development server forwards API requests to the backend.

## Database

StarLog uses SQLite and contains two tables:

- **users:** Stores user IDs, email addresses and hashed passwords.
- **observations:** Stores observations, including the associated user ID, astronomical object, notes and observation timestamp.

The database and tables are created automatically when the server starts.

You can inspect the database by installing the SQLite extension or using the SQLite command-line tool:

```bash
sqlite3 server/StarLog.db
```

## API endpoints

| Method | Endpoint                | Description                                             |
| ------ | ----------------------- | ------------------------------------------------------- |
| POST   | `/api/signup`           | Creates a new user account.                             |
| POST   | `/api/login`            | Checks credentials and starts a session.                |
| POST   | `/api/logout`           | Ends the current session.                               |
| GET    | `/api/profile`          | Returns the logged-in user's profile.                   |
| GET    | `/api/observations`     | Retrieves the logged-in user's observations.            |
| POST   | `/api/observations`     | Creates a new observation.                              |
| PATCH  | `/api/observations/:id` | Updates an existing observation.                        |
| DELETE | `/api/observations/:id` | Deletes an observation.                                 |
| DELETE | `/api/users/me`         | Deletes the user's account and associated observations. |

All endpoints except signup, login and logout require authentication.

## Security

Login and signup endpoints are rate-limited to 5 failed attempts per 15 minutes to help prevent brute-force attacks.

## Project structure

```text
StarLog/
├── server/
│   ├── app.js
│   ├── database/
│   │   ├── connection.js
│   │   └── createDatabase.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── routers/
│   │   ├── authRouter.js
│   │   └── observationsRouter.js
│   └── util/
│       └── passwordUtil.js
│
├── client/
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── App.svelte
│       ├── app.css
│       ├── components/
│       │   └── PrivateRoute/
│       ├── pages/
│       │   ├── Home/
│       │   ├── Login/
│       │   ├── Signup/
│       │   └── Privacy/
│       └── stores/
│           └── user.js
│
├── package.json
└── README.md
```
