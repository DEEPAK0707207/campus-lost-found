# Campus Lost and Found Portal

A full-stack web app to report lost and found items, search listings and manage claims.

**Live app:** https://campus-lost-found-hurb.onrender.com/
## Features
- Register, log in, log out; protected pages and APIs
- Lost and found reports with an optional image
- Keyword search and filters by type, category and location
- Additional feature: sort by date (needs instructor approval)
- Claims: submit, approve, reject; an admin can revoke an approval
- User dashboard and admin dashboard with statistics

## Tech stack
HTML5, CSS3, JavaScript (ES modules), Node.js, Express, MongoDB (Mongoose), JWT, bcrypt

## Run locally
Needs Node.js 20+ and a MongoDB database (local, or a MongoDB Atlas cluster).

1. `npm install`
2. Copy `.env.example` to `.env` and fill in your own values
3. `npm run seed` (creates the admin and 12 sample items)
4. `npm start`, then open http://localhost:3000

## Deploy (MongoDB Atlas + Render)
Check that your instructor approves this hosting platform.

1. In Atlas, create a free cluster and a database user, allow your host's IP addresses under Network Access, and copy the connection string. Add `/lostfound` as the database name.
2. Run `npm run seed` on your computer with that connection string in `.env`.
3. Push this folder to GitHub. Never commit `.env`.
4. In Render, create a Web Service from the repository. Build command: `npm install`. Start command: `npm start`.
5. Add the environment variables `MONGODB_URI` and `JWT_SECRET`. Do not set `PORT`.

## API
| Method | Route | Access |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Public |
| GET | /api/auth/me | Logged in |
| GET | /api/items, /api/items/:id, /api/items/categories | Public |
| GET | /api/items/mine | Logged in |
| POST | /api/items | Logged in |
| PUT, DELETE | /api/items/:id | Owner or admin |
| POST | /api/claims | Logged in |
| GET | /api/claims/mine, /api/claims/received | Logged in |
| PATCH | /api/claims/:id | Listing owner or admin |
| GET | /api/admin/stats, /api/admin/claims | Admin |

## Postman testing
Import `postman/LostFound.postman_collection.json`, set the `baseUrl` collection variable to your local or deployed URL, and run the whole collection in order.

## Known limitations
No rate limiting, email notifications, password reset or pagination (lists show up to 100 items). The login token is kept in localStorage. Images are stored in the database.

## AI assistance disclosure
Claude (an AI assistant by Anthropic) generated the initial source code, Postman collection and README, and guided me through setup, deployment and troubleshooting.
