# Rule30

Rule30 is a clean, minimal challenge-based self-discipline app (iOS-first development on Windows).

## Requirements
- Node.js (LTS recommended)
- iPhone with **Expo Go** installed

## Run (development)
From this folder:

```bash
npm start
```

Then in **Expo Go** on your iPhone:
- Scan the QR code (same Wi‑Fi works best), or
- If LAN discovery is flaky, use a tunnel:

### Tunnel mode (PowerShell)

```powershell
$env:CI=1
npx expo start --tunnel
```

## What’s included (WIP)
- Clean navigation + minimal UI primitives
- Local-first storage
- Challenge flow (welcome → create → today → progress → settings)

