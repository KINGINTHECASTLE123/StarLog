# StarLog

StarLog is a personal astronomy journal where users can record and manage their observations of the night sky. Users can create an account, keep track of astronomical objects they have observed, and receive live notifications when other users make new observations.

## Features

- Create an account and log in securely.
- Create, edit and delete personal observations.
- Store an astronomical object, category and optional notes for each observation.
- Categorize observations as planets, moons, stars, galaxies or nebulae, with a corresponding image and observation date.
- Display observations with the newest first.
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
- **Security:** `helmet` for security headers, `express-rate-limit` for request rate limiting and `cors` for cross-origin communication.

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

The frontend runs on port 5173, while the backend runs on port 9090. The frontend communicates directly with the backend using its base URL. Express CORS middleware allows requests from the frontend origin, including requests that send session cookies. Socket.IO uses the same CORS configuration for real-time communication.

## Database

StarLog uses SQLite and contains two tables:

- **users:** Stores user IDs, email addresses and hashed passwords.
- **observations:** Stores observations, including the associated user ID, astronomical object, category, notes and observation timestamp.

The database and tables are created automatically when the server starts.

You can inspect the database by installing the SQLite extension or using the SQLite command-line tool:

```bash
sqlite3 server/StarLog.db
```

## API endpoints

| Method | Endpoint                | Description                                              |
| ------ | ----------------------- | -------------------------------------------------------- |
| POST   | `/api/signup`           | Creates a new user account.                              |
| POST   | `/api/login`            | Checks credentials and starts a session.                 |
| POST   | `/api/logout`           | Ends the current session.                                |
| GET    | `/api/profile`          | Returns the logged-in user's profile.                    |
| GET    | `/api/observations`     | Retrieves the logged-in user's observations.             |
| POST   | `/api/observations`     | Creates a new observation, including its category.       |
| PUT    | `/api/observations/:id` | Updates an existing observation, including its category. |
| DELETE | `/api/observations/:id` | Deletes an observation.                                  |
| DELETE | `/api/users/me`         | Deletes the user's account and associated observations.  |

All endpoints except signup, login and logout require authentication.

## Security

Login and signup endpoints are rate-limited to 10 failed attempts per 15 minutes to help prevent brute-force attacks.

The backend uses Express CORS middleware to allow requests from `http://localhost:5173`. Credentials are enabled so that session cookies can be included in cross-origin requests. Socket.IO uses a matching CORS configuration.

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
│   ├── public/
│   │   └── images/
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
│           ├── generalStore.js
│           └── user.js
│
├── package.json
└── README.md
```

## Image credits

All images are sourced from NASA:

- Moon (near side), NASA (public domain).
- Pillars of Creation, NASA, ESA, CSA, STScI (public domain).
- Sun image, NASA/Goddard/SDO (public domain).
- Pinwheel galaxy (M101), NASA, ESA (public domain).
- Solar system planets, NASA (public domain).
