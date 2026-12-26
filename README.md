# Mini Social Post App (MERN)

Full Stack Internship Assignment, Task 1. A social feed inspired by the TaskPlanet Social page.

## Features
- Signup and login (bcrypt password hashing, JWT)
- Post text, image, or both
- Public feed with pagination; sort by latest, most liked, most commented
- Like and comment with usernames saved; instant UI updates
- Two MongoDB collections: `users` and `posts`

- Edit and delete your own posts
- Search posts and usernames
- Dark mode

## Tech
React (Vite), Material UI, Node.js, Express, MongoDB (Mongoose)

## Live links
- Frontend: ADD_VERCEL_URL
- Backend: ADD_RENDER_URL

## Run locally (Node 20.6+)
    cd backend && cp .env.example .env   # fill in values
    npm install && npm run dev

    cd frontend && cp .env.example .env
    npm install && npm run dev

## Deploy
1. **MongoDB Atlas**: create a free cluster and a database user. In Network Access allow `0.0.0.0/0`. Copy the connection string.
2. **Render**: New Web Service, pick this repo, Root Directory `backend`, Build `npm install`, Start `npm start`. Add `MONGO_URI` and `JWT_SECRET`.
3. **Vercel**: import the repo, Root Directory `frontend`. Add `VITE_API_URL` = your Render URL.
4. **Render**: add `CLIENT_URL` = your Vercel URL (no trailing slash) and redeploy.

## API
| Method | Route | Auth |
|---|---|---|
| POST | /api/auth/signup | No |
| POST | /api/auth/login | No |
| GET | /api/posts?page=1&sort=latest | No |
| POST | /api/posts | Yes |
| POST | /api/posts/:id/like | Yes |
| POST | /api/posts/:id/comments | Yes |

## Design notes
Images are compressed in the browser and stored in the post document, which keeps the two-collection rule. For a larger app, use cloud image storage.
