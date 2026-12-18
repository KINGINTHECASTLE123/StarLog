# StarLog

StarLog is a personal astronomy journal where you can record and manage your observations of the night sky.

## Features

- Create an account and log in.
- Create, edit and delete personal observations.
- Record astronomical objects, categories, notes and observation dates.
- View observations with the newest first.
- Receive live notifications when other users create observations using Socket.IO.
- Delete your account and associated observations.
- Read the application's privacy policy.

## Tech stack

- **Frontend:** Svelte 5 and Vite
- **Backend:** Node.js and Express
- **Database:** SQLite using `node:sqlite`
- **Authentication:** Express sessions and bcrypt password hashing
- **Real-time:** Socket.IO
- **Styling:** Pico CSS
- **Security:** Helmet, express-rate-limit and CORS

Node.js 22.13 or newer is required.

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

3. Add a secret session key to `server/.env`:

   ```env
   SESSION_KEY=your_secret_key
   ```

4. Start the application:

   ```bash
   npm run dev
   ```

5. Open http://localhost:5173.

The frontend runs on port 5173 and the backend on port 9090.

## Database

StarLog uses SQLite with two tables:

- **users:** Stores user IDs, email addresses and hashed passwords.
- **observations:** Stores user observations, including the associated user ID, object, category, notes and timestamp.

The database and tables are created automatically when the server starts.

To inspect the database, use the SQLite command-line tool:

```bash
sqlite3 server/StarLog.db
```

## API endpoints

| Method | Endpoint                | Description                               |
| ------ | ----------------------- | ----------------------------------------- |
| POST   | `/api/signup`           | Creates a user account.                   |
| POST   | `/api/login`            | Authenticates a user.                     |
| POST   | `/api/logout`           | Ends the current session.                 |
| GET    | `/api/profile`          | Returns the current user's profile.       |
| GET    | `/api/observations`     | Retrieves the user's observations.        |
| POST   | `/api/observations`     | Creates an observation.                   |
| PUT    | `/api/observations/:id` | Updates an observation.                   |
| DELETE | `/api/observations/:id` | Deletes an observation.                   |
| DELETE | `/api/users/me`         | Deletes the account and its observations. |

All endpoints except signup, login and logout require authentication.

## Security

- Passwords are hashed using bcrypt.
- Sessions are used to authenticate users.
- Login and signup are rate-limited to 10 failed attempts per 15 minutes.
- Helmet adds security-related HTTP headers.
- CORS allows requests from `http://localhost:5173` with credentials enabled.
- Users can only access and modify their own observations.

## Project structure

```text
StarLog/
├── server/
│   ├── app.js
│   ├── database/
│   ├── middleware/
│   ├── routers/
│   └── util/
│       ├── passwordUtil.js
│       └── validation.js
├── client/
│   ├── public/
│   │   └── images/
│   └── src/
│       ├── components/
│       ├── pages/
│       └── stores/
├── package.json
└── README.md
```

## Image credits

All images are sourced from NASA and are in the public domain:

- Moon — NASA.
- Pillars of Creation — NASA, ESA, CSA and STScI.
- Sun — NASA/Goddard/SDO.
- Pinwheel Galaxy — NASA and ESA.
- Solar system planets — NASA.
