# Board frontend

Pages of a small post and comment board: sign in with a user name, read posts, search them and filter them by category, comment on them, and write, edit and delete your own posts and comments. Next.js (App Router), React and Tailwind CSS.

Written in May 2025 as a test assignment, together with [board_backend](https://github.com/kasidit-wansudon/board_backend). It is kept as an example of that work and is **not maintained**. In December 2026 it was repaired so that it installs, builds and runs again, and the buttons that had no function were finished: the category menu, and "Edit" and "Delete" of a comment. The search no longer runs HTML that somebody wrote into a post.

## Run

Needs Node 20.19 or newer and a running [board_backend](https://github.com/kasidit-wansudon/board_backend).

```bash
git clone https://github.com/kasidit-wansudon/board_frontend
cd board_frontend
npm install
cp .env.example .env      # address of the backend, http://localhost:30001
npm run dev               # http://localhost:3000
```

`npm run build && npm start` runs the production version, `npm run lint` checks the code.

The browser only talks to the routes in `src/app/api`, which pass the calls on to the backend.

## Test

```bash
npm test
```

The tests cover the category menu together with the search, and changing and deleting a comment. They need no backend. Signing in and writing posts are not tested automatically.

## What it does not do

- No real login: the user name is enough, there is no password. The page shows "Edit" and "Delete" only on your own posts and comments, but the backend does not check who asks. Do not put it on the internet.
- The profile pictures are random placeholders from pravatar.cc.
