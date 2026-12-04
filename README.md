# VV Login

VV Login is split into two independently runnable applications:

- **Frontend:** React, TypeScript, and Vite (`frontend/`)
- **Backend:** Express, TypeScript, Bun, and Mongoose (`backend/`)
- **Database:** MongoDB Atlas

The app supports signup, login, profile editing, logout, and account deletion.

## Project structure

```text
backend/
  models/User.ts
  routes/auth.ts
  server.ts
  package.json
frontend/
  src/
    App.tsx
    AuthPage.tsx
    Dashboard.tsx
    api.ts
    styles.css
  index.html
  vite.config.ts
  package.json
shared/
  types.ts
.env.example
package.json
```

## Run locally

1. Install [Bun](https://bun.sh/) and create a MongoDB Atlas database.
2. From the project root, install all workspace dependencies:

   ```sh
   bun install
   ```

3. Copy `.env.example` to `.env` in the project root and set `MONGODB_URI`.
4. Start both applications:

   ```sh
   bun run dev
   ```

5. Open <http://localhost:5173>. Vite forwards `/api` requests to the backend at `http://localhost:3000`.

You can also run the applications separately in two terminals from the project root:

```sh
bun run dev:backend
bun run dev:frontend
```

The backend reads `MONGODB_URI`, `PORT` (defaults to `3000`), and `FRONTEND_ORIGIN` (defaults to `http://localhost:5173`) from the root `.env` file.

## Commands

| Command | Purpose |
| --- | --- |
| `bun run dev` | Start the backend and Vite frontend together |
| `bun run dev:backend` | Start only the Express API |
| `bun run dev:frontend` | Start only the React frontend |
| `bun run build` | Type-check and build the frontend |
| `bun run typecheck` | Type-check both projects |
| `bun run start` | Start the backend API |

## Separate deployments

Set `VITE_API_URL` in the frontend build environment to the backend's public URL. Set `FRONTEND_ORIGIN` in the backend environment to the frontend's origin. Multiple allowed frontend origins can be comma-separated. The Vite proxy is only used for local development.

Never commit `.env` files or put the MongoDB connection string in frontend variables.

## API routes

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/signup` | Create an account |
| `POST` | `/api/login` | Verify credentials and return public user data |
| `PUT` | `/api/profile` | Update profile after password confirmation |
| `DELETE` | `/api/account` | Permanently delete an account after password confirmation |

The frontend stores only public user details in browser local storage. Passwords are verified and hashed by the backend and are never included in the public user response.
