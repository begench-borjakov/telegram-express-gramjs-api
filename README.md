# telegram-express-gramjs-api

REST API service using **Express + TypeScript + GramJS** to send Telegram messages using a **file-based session** (`session.txt`).

## Features

- Auto authorization on startup if `session.txt` exists
- Interactive authorization in terminal if `session.txt` is missing
- No database (only file-based session)
- Endpoints:
    - `GET /auth/status`
    - `POST /messages/send`
    - `POST /messages/send/username`

## Requirements

- Node.js 18+ (works on Node 22 as well)
- Telegram `api_id` and `api_hash` from `https://my.telegram.org`

## Setup

### 1) Install dependencies

```bash
npm install


Where to get TG_API_ID and TG_API_HASH:

Go to https://my.telegram.org

Login → API development tools

Create an application (if needed) and copy api_id and api_hash

3) Build and start
npm run build
npm start
2FA password (if enabled)

On the first run (when session.txt does not exist), the app will ask in terminal:

phone number (E.164)

Telegram login code


After successful login, session.txt is saved and next restarts will not require a code.



Notes

Session is stored in session.txt in the project root.

If you delete session.txt, the next start will require authorization again.
```
