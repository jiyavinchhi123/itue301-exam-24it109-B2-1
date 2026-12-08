# SwiftParcel — Courier Booking & Tracking System

ITUE301 Practical Examination Project (Frontend).

## Running the Frontend

```powershell
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Bundle Size Evidence (Task 2 — Lazy Loading `AgentPanel`)

| Build | Main JS bundle size |
| --- | --- |
| Before lazy loading | `273.08 kB` (`gzip: 86.15 kB`) — `dist/assets/index-BUNhEyKv.js` |
| After lazy loading | `274.05 kB` (`gzip: 86.65 kB`) — `dist/assets/index-kMsN1deM.js` (separate chunk: `dist/assets/AgentPanel-BgxnKx_n.js`, `1.10 kB` / `gzip: 0.50 kB`) |

## Required Screenshot Evidence (Manual Browser Capture)

1. **Build terminal output**: Capture `npm run build` output inside `frontend/` showing `dist/assets/AgentPanel-*.js` emitted as a separate chunk.
2. **Browser DevTools Network tab (Slow 3G)**:
   - Open Chrome DevTools → **Network** tab → set throttling to **Slow 3G**.
   - Open `http://localhost:5173` and sign in as an `agent` (or visit `/book` / `/my-parcels`).
   - Verify `AgentPanel-*.js` is **not** downloaded on initial load.
   - Navigate to `/agent` and capture the Network tab showing `AgentPanel-*.js` downloading on demand when the route is opened.
