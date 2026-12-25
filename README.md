# Board frontend

Pages of a small post and comment board: sign in with a user name, read and search posts, write, edit and delete your own, comment on others. Next.js (App Router), React and Tailwind CSS.

Written in May 2025 as a test assignment, together with [board_backend](https://github.com/kasidit-wansudon/board_backend). It is kept as an example of that work and is **not maintained**. In December 2026 it was only repaired so that it installs, builds and runs again; the search no longer runs HTML that somebody wrote into a post.

## Run

Needs Node 20 or newer and a running [board_backend](https://github.com/kasidit-wansudon/board_backend).

```bash
git clone https://github.com/kasidit-wansudon/board_frontend
cd board_frontend
npm install
cp .env.example .env      # address of the backend, http://localhost:30001
npm run dev               # http://localhost:3000
```

`npm run build && npm start` runs the production version, `npm run lint` checks the code. There are no automated tests.

The browser only talks to the routes in `src/app/api`, which pass the calls on to the backend.

## What it does not do

- No real login: the user name is enough, there is no password. Do not put it on the internet.
- The category menu beside the search does not filter the posts.
- The "Edit" and "Delete" buttons of a comment have no function yet.
- The profile pictures are random placeholders from pravatar.cc.
