# My Server Manager

An AI-powered dashboard for viewing your Hostinger account and VPS data. Ask questions in plain English, and a LangChain agent reads the relevant information and builds a dashboard with charts, tables, and status widgets.

Built as a practical LangChain project with React, Express, Hostinger AI Router, and the Hostinger MCP server.

[Getting started](#getting-started) · [Configuration](#configuration) · [Usage](#usage) · [Build and run](#build-and-run) · [Troubleshooting](#troubleshooting)

## Features

- **Conversational dashboard:** ask about your servers and receive streamed AI responses.
- **Hostinger account data:** view subscriptions, VPS instances, metrics, backups, recent server actions, domains, and websites.
- **Six widget types:** metrics, status cards, tables, line charts, expiry trackers, and activity timelines.
- **Dashboard editing through chat:** add, resize, rename, filter, reorder, and remove widgets.
- **Saved layout:** widget configuration persists in `server/canvas.json` across restarts.
- **Optional password protection:** enable HTTP Basic authentication with `APP_PASSWORD`.

The agent's Hostinger operations read account data. Its editing tools update the local dashboard layout.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 8, CSS |
| Backend | Node.js, Express 5 |
| AI agent | LangChain, `@langchain/openai` |
| Model provider | Hostinger AI Router; currently configured with `glm-5.3` |
| Hostinger integration | `@langchain/mcp-adapters`, `hostinger-api-mcp` |
| Tool schemas | Zod |
| Chat transport | Newline-delimited JSON over HTTP |
| Layout storage | Local JSON file |

## Getting started

### 1. Prerequisites

- **Node.js 22.19 or newer** and npm.
- A Hostinger account and an API token for the resources you want to view.
- A Hostinger AI Router API key with access to the configured model and sufficient credits.
- At least one Hostinger VPS to use server metrics, backups, and recent server actions.

Check your local tools:

```powershell
node --version
npm --version
```

Run the following commands from the project root, which contains `client`, `server`, and `app.js`.

### 2. Install dependencies

```powershell
npm --prefix server install
npm --prefix client install
```

### 3. Configure your keys

For a fresh setup, copy the environment template:

```powershell
Copy-Item server/.env.example server/.env
```

If you already configured a root `.env` or `server/.env`, edit that file instead of copying over it. On macOS or Linux, use `cp` instead of `Copy-Item`.

Replace the placeholders with your actual credentials:

```dotenv
HOSTINGER_AI_KEY=your_hostinger_ai_router_key
HOSTINGER_API_TOKEN=your_hostinger_api_token
```

These credentials serve different purposes:

| Variable | Used for | Where to get it |
| --- | --- | --- |
| `HOSTINGER_AI_KEY` | AI model requests through Hostinger AI Router | Hostinger dashboard → AI Router; see the [AI Router setup guide](https://www.hostinger.com/support/what-is-hostinger-ai-router-and-how-to-get-started/) |
| `HOSTINGER_API_TOKEN` | Reading Hostinger account and VPS data through MCP | Hostinger dashboard → API; see the [Hostinger API guide](https://www.hostinger.com/support/10840865-what-is-hostinger-api/) |

Hostinger AI Router keys start with `sk-hstgr-`. Use the AI Router key for `HOSTINGER_AI_KEY`, and keep both credentials in the backend environment. `.env` files are ignored by Git.

### 4. Start the backend

In your first terminal:

```powershell
npm --prefix server run dev
```

The backend starts at [http://localhost:3001](http://localhost:3001) and watches server source files for changes. MCP startup messages are expected.

### 5. Start the frontend

In a second terminal, also at the project root:

```powershell
npm --prefix client run dev
```

Open the URL printed by Vite, normally [http://localhost:5173](http://localhost:5173). The frontend forwards `/api` requests to the backend on port `3001`.

### 6. Check the backend

With `APP_PASSWORD` unset, run:

```powershell
Invoke-RestMethod -Uri http://localhost:3001/api/health
```

The endpoint returns:

```json
{ "ok": true }
```

This confirms that the backend is responding. It does not validate your AI key or permission to access Hostinger resources; a chat request and a data request exercise those separately.

## Configuration

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `HOSTINGER_AI_KEY` | Yes | None | Hostinger AI Router API key. |
| `HOSTINGER_API_TOKEN` | Yes | None | Hostinger API token passed to the MCP process as `API_TOKEN`. |
| `PORT` | No | `3001` | Backend HTTP port. |
| `APP_PASSWORD` | No | Unset | Enables HTTP Basic authentication on all backend routes, including the health endpoint. |

Environment values are loaded in this order, with the first defined value taking priority:

1. Existing process or system environment variables.
2. `server/.env`.
3. The project root `.env`.

A blank value in a higher-priority location also takes precedence. Required values must be nonblank. **Restart the backend after changing environment variables.**

The model and provider URL are configured in [server/src/model.js](server/src/model.js). The current provider URL is `https://router.hostinger.com/v1`.

If you change `PORT` during development, also update the `/api` proxy target in [client/vite.config.js](client/vite.config.js).

## Usage

Try these prompts in the dashboard:

- "What needs my attention?"
- "Is my server running?"
- "Show my CPU usage as a chart."
- "List my domains and their expiry dates."
- "Show my recent backups."
- "Move the server status widget to the top."
- "Make the CPU chart larger."
- "Remove the backups widget."

The agent reads account data, selects suitable widgets, and streams text and layout updates to the browser. Each widget fetches its own data from the backend.

### Current behavior

- Metrics, backups, and recent server actions use the **first VPS returned by the Hostinger API**. There is no server picker yet.
- Server metrics cover the previous **24 hours**.
- The saved canvas is shared by everyone using the same backend instance.
- Chat history lives in the current browser session and resets when the page reloads.
- Widget data loads when a widget mounts or its data source changes; there is no periodic polling.

## Build and run

From the project root:

```powershell
npm run build
npm start
```

`npm run build` installs both sets of dependencies and builds the frontend into `client/dist`. `npm start` launches `app.js`, which switches to the `server` directory and starts Express. Express then serves both the built frontend and the API at [http://localhost:3001](http://localhost:3001), unless `PORT` is changed.

For a hosted setup, configure the environment variables on the host and use `app.js` as the entry point. Set `APP_PASSWORD` to enable the login prompt and serve the app over HTTPS. The current authentication checks the password only; the username is not validated.

The backend needs a writable `server` directory to save `canvas.json`. Preserve that file between deployments if you want to retain the dashboard layout.

## Available commands

All commands below run from the project root.

| Command | Purpose |
| --- | --- |
| `npm --prefix server run dev` | Start the backend with Node.js watch mode. |
| `npm --prefix client run dev` | Start the Vite development server. |
| `npm --prefix client run lint` | Run Oxlint on the frontend. |
| `npm --prefix client run build` | Build only the frontend. |
| `npm run build` | Install frontend/backend dependencies and build the frontend. |
| `npm start` | Serve the built application and API together. |

## Project structure

```text
.
├── app.js                    # Application entry point for hosting
├── package.json              # Root build and start commands
├── client/
│   ├── vite.config.js        # React plugin and development API proxy
│   └── src/
│       ├── App.jsx           # Dashboard and chat composition
│       ├── components/       # Canvas, widget wrapper, and chat input
│       ├── lib/api.js        # API requests and chat stream parsing
│       └── widgets/          # Six dashboard widget components
└── server/
    ├── .env.example          # Backend environment template
    ├── playground.js         # MCP exploration script
    └── src/
        ├── index.js          # Express routes and optional authentication
        ├── env.js            # Environment loading and required-key checks
        ├── model.js          # AI model and provider configuration
        ├── mcp.js            # Hostinger MCP connection
        ├── agent.js          # LangChain agent and instructions
        ├── tools.js          # Hostinger data operations
        ├── views.js          # API response formatting for widgets
        ├── canvas.js         # Widget tools and layout persistence
        └── stream.js         # Newline-delimited JSON response stream
```

`server/canvas.json` is created when the layout is first saved and is ignored by Git.

## API reference

| Method | Endpoint | Response |
| --- | --- | --- |
| `GET` | `/api/health` | Backend health: `{ "ok": true }`. |
| `GET` | `/api/canvas` | Current widget configuration. |
| `GET` | `/api/data/:source` | Hostinger data formatted for a widget. |
| `POST` | `/api/chat` | Streamed `text`, `tool`, and `canvas` events as newline-delimited JSON. |

Supported data sources: `subscriptions`, `servers`, `serverMetrics`, `backups`, `serverActions`, `domains`, and `websites`. Unknown sources return `404`.

Example request body for `/api/chat`:

```json
{
  "messages": [
    { "role": "user", "content": "Is my server running?" }
  ]
}
```

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| `Missing HOSTINGER_AI_KEY` or `Missing HOSTINGER_API_TOKEN` | Fill in the named variable in `.env` or `server/.env`. Check environment precedence and restart the backend. |
| `AuthenticationError: 401` / `MODEL_AUTHENTICATION` during chat | Hostinger AI Router rejected the AI credential. Verify or replace `HOSTINGER_AI_KEY` using the AI Router dashboard, then restart. See the [AI Router setup guide](https://www.hostinger.com/support/what-is-hostinger-ai-router-and-how-to-get-started/). |
| Hostinger data requests fail with an authorization error | Verify `HOSTINGER_API_TOKEN` and its access to the requested Hostinger resources. |
| The browser or API returns `Password required` | `APP_PASSWORD` is enabled. Supply that password through HTTP Basic authentication. |
| Frontend cannot reach `/api` | Start the backend and check that the Vite proxy target matches its port. |
| `EADDRINUSE` | The configured port is already in use. Stop the other process or choose another port; update the development proxy if necessary. |
| Metrics, backups, or recent server actions fail | Confirm that the account has a VPS. These operations currently use the first server returned by the API. |
| The built UI is unavailable at port `3001` | Run `npm run build`, then `npm start` from the project root. During development, open the Vite URL instead. |

Successful MCP startup and a passing health check do not guarantee that AI authentication is valid. The AI Router key is checked when the app sends a model request.

