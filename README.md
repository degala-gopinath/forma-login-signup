# Forma — Login & Signup
A local full-stack UI/UX review demo. React + Tailwind + Vite, Express and SQLite. Node.js 22.13+ required (Node 24 LTS recommended). No separate database installation.

## Run in VS Code (Windows)
1. Extract the ZIP and open the `auth-studio` folder in VS Code.
2. Open Terminal > New Terminal. Run `node -v` to check Node.
3. Run `npm install` then `npm run setup` (internet needed for packages).
4. Run `npm run dev` from the root. Open http://localhost:5173.
5. Sign up with a new email and password, sign out, then sign in again. Stop with Ctrl+C.

Alternatively run `npm install` and `npm run dev` in each of frontend and backend in separate terminals. API port 4000; UI port 5173. The Vite proxy forwards /api calls. `npm run build` at root builds the frontend only.

## Review checklist
Signup, duplicate email, incorrect password, show/hide password, refresh while signed in, logout, mobile width, keyboard navigation. SQLite data persists in backend/data/auth.sqlite (automatically created). Do not commit this folder.

## Architecture
React form -> Vite proxy -> Express API -> SQLite. Passwords use salted scrypt hashes. Random session tokens are stored hashed in SQLite and sent in HttpOnly SameSite cookies. Login/signup requests are rate limited. The dashboard requires a valid server session.

## Scope
Local review demo, not production-ready. No email verification, password reset, MFA or OAuth. Before public deployment configure HTTPS/Secure cookies, production origin/CSRF policy, persistent storage, distributed rate limiting, monitoring, backups and security review. No real credentials included. The backend uses Node's built-in SQLite module, which may emit an experimental warning on Node 22. Dependencies are not bundled.
