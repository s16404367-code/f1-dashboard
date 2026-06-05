# 🏎 F1 Live Dashboard

A polished, real-time Formula 1 dashboard with a timing tower, track map, weather, pit stop feed, mini TV panel, and a full replay engine — all running free on GitHub + Cloudflare.

> **Works immediately in Mock Mode** — no API keys or account needed to see the dashboard.

---

## What you get

| Feature | Details |
|---|---|
| Timing Tower | All 20 drivers, positions, gaps, tyre type & age, DRS |
| Track Map | 2D Monaco SVG with live car positions, hover tooltips |
| Weather Panel | Air/track temps, wind, rain risk |
| Pit Stop Feed | Live rolling log of stops |
| Mini F1 TV | Placeholder ready for a legal stream URL |
| Replay Engine | Record, scrub, bookmark & export session data |
| Mock Mode | Works offline, no keys required |
| 5-min Buffer | Configurable delay so "live" data matches broadcast |

---

## Complete Deploy Checklist (copy-paste steps)

### PART A — Upload files to GitHub

**Step 1.** Go to https://github.com and sign in.

**Step 2.** Click the **+** button (top-right) → **New repository**.

**Step 3.** Fill in:
- Repository name: `f1-dashboard`
- Visibility: **Public**
- Click **Create repository**

**Step 4.** On the next page, click **"uploading an existing file"** (the link in the middle of the page).

**Step 5.** Drag-and-drop the entire contents of the `f1-dashboard-scaffold` folder into the upload box (all files and folders together). Then click **Commit changes**.

---

### PART B — Create the Cloudflare Worker

**Step 6.** Go to https://dash.cloudflare.com and sign in (free account).

**Step 7.** In the left sidebar click **Workers & Pages** → **Create** → **Create Worker**.

**Step 8.** Name it exactly: `f1-dashboard-worker` → click **Deploy**.

**Step 9.** On the Worker page, click **Edit Code** (pencil icon).

**Step 10.** Delete all the existing code in the editor. Then paste the entire contents of the `worker/index.ts` file from this project.

**Step 11.** Click **Deploy** (blue button, top-right).

**Step 12.** Copy the Worker URL shown at the top — it looks like:
`https://f1-dashboard-worker.YOUR-NAME.workers.dev`

---

### PART C — Create the KV Namespace

**Step 13.** In the Cloudflare sidebar, click **Workers & Pages** → **KV**.

**Step 14.** Click **Create namespace**. Name it: `F1_KV` → click **Add**.

**Step 15.** Copy the **Namespace ID** (a long string of letters and numbers).

**Step 16.** Go back to your Worker → **Settings** → **Bindings** → **Add binding**.
- Type: **KV Namespace**
- Variable name: `F1_KV`
- KV namespace: select `F1_KV` from the dropdown
- Click **Save**

---

### PART D — Connect GitHub to Cloudflare Pages

**Step 17.** In Cloudflare sidebar, click **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.

**Step 18.** Click **Connect GitHub** and authorise Cloudflare to access your GitHub account.

**Step 19.** Select the `f1-dashboard` repository → click **Begin setup**.

**Step 20.** Fill in the build settings exactly:
| Field | Value to paste |
|---|---|
| Project name | `f1-dashboard` |
| Production branch | `main` |
| Framework preset | `Vite` |
| Build command | `cd frontend && npm install && npm run build` |
| Build output directory | `frontend/dist` |

**Step 21.** Click **Environment variables (advanced)** and add:

| Variable name | Value |
|---|---|
| `VITE_SSE_URL` | `https://f1-dashboard-worker.YOUR-NAME.workers.dev/sse` |

(Replace `YOUR-NAME` with your Cloudflare username from the Worker URL you copied in Step 12.)

**Step 22.** Click **Save and Deploy**. Wait about 2 minutes.

**Step 23.** When it says "Success", click the link shown (e.g. `f1-dashboard.pages.dev`) — your dashboard is live! 🎉

---

### PART E — Add GitHub Secrets (for automatic re-deploys)

Every time you push changes to GitHub, it will rebuild automatically. For that to work:

**Step 24.** Go to your GitHub repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**.

Add these three secrets one at a time:

| Secret name | Where to find the value |
|---|---|
| `CLOUDFLARE_API_TOKEN` | Cloudflare → My Profile → API Tokens → Create Token → "Edit Cloudflare Workers" template |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare → any page → right sidebar shows Account ID |
| `VITE_SSE_URL` | `https://f1-dashboard-worker.YOUR-NAME.workers.dev/sse` |

---

## Toggling Mock Mode

The dashboard starts in **Mock Mode** by default — it uses simulated data and works without any setup.

To turn it off (once your Worker is deployed):

1. Open the dashboard in your browser
2. Click the ⚙ gear icon (top-right)
3. Toggle **Mock Mode** to OFF
4. Paste your Worker SSE URL in the **Worker SSE URL** field
5. Click **SAVE & CLOSE**

---

## Keyboard Shortcuts

| Key | Action |
|---|---|
| `Space` | Play / Pause replay |
| `←` | Scrub back 1 frame |
| `→` | Scrub forward 1 frame |

---

## Optional: Add a Legal Stream

1. Click ⚙ Settings
2. Paste a legal stream embed URL into **Legal Stream Embed URL**
3. The Mini TV panel will display the stream

**Note:** F1TV requires a paid subscription. This dashboard does not provide or host any stream.

---

## Optional: Real Weather Data

1. Sign up free at https://openweathermap.org/api
2. Copy your API key
3. In Cloudflare Pages → your project → Settings → Environment variables
4. Add: `VITE_WEATHER_KEY` = your key
5. Trigger a new deploy (push any change to GitHub)

---

## Observability (optional)

To view your Worker's live logs:

1. Install Node.js (https://nodejs.org)
2. Open Terminal and run:
   ```
   npx wrangler tail f1-dashboard-worker
   ```
3. You'll see live log output from the Worker

The `/health` endpoint is always available:
`https://f1-dashboard-worker.YOUR-NAME.workers.dev/health`

---

## Limitations

This dashboard uses publicly available data from the Ergast API (historical race results) and generates derived/simulated telemetry for live-style display — it does **not** have access to official Formula 1 live timing, real-time telemetry, or video. Live car positions are approximations based on lap progress calculations, not GPS data. No F1 branding, logos, or copyrighted assets are used. To access genuine live telemetry and video in the future, an official F1TV Pro subscription and the F1 Live Timing API (currently not publicly available) would be required; alternatively, watch for Anthropic or third-party integrations with the official F1 data partner (STATS Perform / AWS) if they become publicly accessible.

---

## Project structure

```
f1-dashboard-scaffold/
├── frontend/                  ← React + Vite + TypeScript + Tailwind
│   ├── src/
│   │   ├── components/        ← UI components
│   │   ├── hooks/             ← SSE, replay, keyboard shortcuts
│   │   ├── lib/               ← Mock data generator
│   │   ├── types/             ← TypeScript types
│   │   └── __tests__/         ← Unit tests
│   ├── package.json
│   └── vite.config.ts
├── worker/
│   └── index.ts               ← Cloudflare Worker (paste into editor)
├── .github/workflows/
│   └── deploy.yml             ← Auto-deploy on push
├── wrangler.toml              ← Worker config
├── .env.example               ← Environment variable template
└── README.md
```
