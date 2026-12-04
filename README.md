# Coy Discover

Coy Discover is a responsive, swipe-based dating discovery app built for Part B of the Coy SDE Intern Assignment. It pairs a React interface with an Express REST API and a persistent SQLite database.

## Features

- Discover one profile at a time with touch, pointer, and mouse dragging.
- Like or pass from the card or with the desktop and mobile action buttons.
- Saved decisions are removed from discovery and remain removed after refresh or server restart.
- Mutual likes create a match immediately and show a match dialog with both profile photos.
- Matches lists mutual matches only.
- One-sided incoming likes stay inside the API's matching transaction. No endpoint returns a list, count, flag, or status for incoming likes.
- Home is a simple placeholder. Main navigation has Home, Discover, and Matches.
- 36 realistic seeded profiles and four seeded incoming likes to demonstrate matching.
- Responsive desktop sidebar and mobile bottom navigation, loading states, error recovery, and empty states.

## Tech stack

| Area | Tools |
| --- | --- |
| Frontend | React 18, Vite, Tailwind CSS, React Router, Framer Motion, Lucide React |
| Backend | Node.js, Express |
| Database | SQLite via better-sqlite3 |
| API tests | Vitest and Supertest |

## Project structure

```text
coy-discover/
├── client/
│   └── src/
│       ├── components/       # Navigation, profile card, actions, modal, empty states
│       ├── pages/            # Home, Discover, Matches
│       ├── services/api.js   # REST client
│       ├── App.jsx
│       └── styles.css
├── server/
│   └── src/
│       ├── database/         # Schema, seed data, database lifecycle
│       ├── app.js            # Express routes and privacy boundary
│       ├── server.js
│       └── app.test.js
├── package.json             # npm workspaces and root commands
└── README.md
```

## Architecture and privacy

The browser calls `/feed`, `/swipe`, and `/matches`. `DEMO_USER_ID` supplies the single assumed logged-in account. Add authentication later by replacing this fixed ID with a trusted identity from authentication middleware; never accept a user ID from the request body.

`GET /feed` selects profiles for which the current user has no swipe row. Its result is identical whether or not a profile has liked the current user. `POST /swipe` inserts one unique decision in a SQLite transaction. A like checks for the reciprocal like in the same transaction and inserts a canonical, unique match only when both likes exist. The reciprocal row is never included in a response. `GET /matches` reads only the matches table.

The server enforces the invariant with foreign keys, action checks, uniqueness constraints, and indexes. Duplicate swipe requests return HTTP 409. SQLite transactions protect the swipe and match write as one operation.

## Database schema

- `users`: stable user IDs.
- `profiles`: public profile details and JSON-encoded interests, keyed to `users`.
- `swipes`: one row per directed user pair, with `like` or `pass` action and a unique `(from_user_id, to_user_id)` constraint.
- `matches`: mutual connections stored once in sorted user order, with a unique pair constraint.

The database is created and seeded automatically when the API starts. By default it is written to `server/data/coy.sqlite`; that generated file is ignored by Git. Seed inserts are idempotent, so restarting the server preserves swipes and matches.

## Run locally

Requirements: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

The frontend runs at <http://localhost:5173> and the API at <http://localhost:4000>. Vite proxies the API paths to Express. Stop both processes with Ctrl+C.

To run them separately:

```bash
npm run dev --workspace server
npm run dev --workspace client
```

For a production frontend build and API process:

```bash
npm run build
npm start
```

The API remains a separate process; serve `client/dist` from a static host or reverse proxy in a production deployment.

## Environment variables

Copy `server/.env.example` to `server/.env` if you want to override defaults:

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `4000` | Express listen port |
| `DATABASE_PATH` | `./data/coy.sqlite` | SQLite file path, resolved from the server working directory |
| `DEMO_USER_ID` | `user_demo` | Fixed signed-in user for this assignment |

## API

All routes are rooted at `/`. JSON errors have the shape `{ "success": false, "error": "..." }`.

### `GET /feed`

Returns profiles not yet swiped on by the demo user. Profiles who have already liked the demo user remain indistinguishable in this response.

```json
{
  "profiles": [
    {
      "id": "profile_01",
      "name": "Maya",
      "age": 24,
      "photo": "https://randomuser.me/api/portraits/women/44.jpg",
      "bio": "Usually looking for the long way home if the playlist is good. I make a strong Sunday pancake.",
      "city": "Brooklyn, NY",
      "interests": ["Live music", "Cooking", "Art walks"]
    }
  ]
}
```

### `POST /swipe`

Request body:

```json
{ "profileId": "profile_03", "action": "like" }
```

New one-sided like or pass:

```json
{ "success": true, "matched": false }
```

When the other user already liked the demo user, the response contains only the resulting mutual match:

```json
{
  "success": true,
  "matched": true,
  "match": {
    "id": "<generated-match-id>",
    "profile": {
      "id": "profile_03",
      "name": "Sofia",
      "age": 23,
      "photo": "https://randomuser.me/api/portraits/women/68.jpg",
      "bio": "I collect little moments: flea market finds, voice notes, and places with good light.",
      "city": "Austin, TX",
      "interests": ["Photography", "Thrifting", "Travel"]
    }
  }
}
```

Invalid profile/action returns 400 or 404. Repeating a swipe returns 409 and does not reveal whether that profile had liked the user.

### `GET /matches`

Returns mutual matches only:

```json
{
  "matches": [
    {
      "id": "<generated-match-id>",
      "profile": {
        "id": "profile_03",
        "name": "Sofia",
        "age": 23,
        "photo": "https://randomuser.me/api/portraits/women/68.jpg",
        "bio": "I collect little moments: flea market finds, voice notes, and places with good light.",
        "city": "Austin, TX",
        "interests": ["Photography", "Thrifting", "Travel"]
      }
    }
  ]
}
```

An empty result is `{ "matches": [] }`.

### `GET /health`

Returns `{ "success": true }` for a lightweight process health check.

Sample requests:

```bash
curl http://localhost:4000/feed
curl -X POST http://localhost:4000/swipe -H "Content-Type: application/json" -d '{"profileId":"profile_03","action":"like"}'
curl http://localhost:4000/matches
```

## Tests and build

```bash
npm test
npm run build
```

The API tests cover unswiped feeds, like/pass removal, mutual and one-sided likes, mutual-only matches, duplicate rejection, persistence after reopening SQLite, request validation, and the absence of incoming-like signals from API responses.

## Screenshots

The app includes the Discover card, empty feed state, match dialog, Matches list and empty state, plus the Home placeholder. Capture screenshots locally at desktop and mobile widths and add them under `docs/screenshots/` when preparing a portfolio or public repository release.

## Assumptions and design decisions

- Authentication is intentionally omitted. The server uses a fixed demo account and does not trust identity fields from clients.
- A swipe is final and unique per directed pair. There is no undo operation.
- Incoming likes are stored as normal `swipes` rows for reciprocal checking, but no incoming-like endpoint, response field, badge, or count exists.
- Four mock profiles have seeded likes for `user_demo`; liking one creates a real match. The app starts with no matches so the interaction can be demonstrated.
- Profile photos use stable Random User portrait URLs. The interface falls back to a local-safe remote portrait if an image fails to load.
- The UI is a standalone assignment implementation. Messaging, moderation, and real user accounts are outside this scope.
