# Expo Starter

Expo SDK 57 · Expo Router · NativeWind 4 · TanStack Query 5 · Better Auth · Zustand · sonner-native.

## Setup

```bash
pnpm install
cp .env.example .env.local   # point EXPO_PUBLIC_API_BASE_URL at your API
pnpm start
```

The backend prints its LAN URL on boot — use that value on a physical device,
not `localhost`.

## Rename before you build

`app.json` ships as `expo-starter` / scheme `expostarter`. Change `name`, `slug`
and `scheme`, then mirror the scheme in `src/lib/auth-client.ts` — Better Auth
resolves deep-link callbacks against it, and a mismatch fails silently.

## Layout

```
src/
  app/       expo-router routes; _layout.tsx wires every provider
  lib/       env · axios · auth-client · toast · query-client
  hooks/     use-color-scheme · use-theme
  constants/ theme.ts
  store/     auth.store.ts (Better Auth flows: email, OTP, reset)
  types/     shared types
```

`src/lib/env.ts` is the single source for the API base URL and **throws at
import** when `EXPO_PUBLIC_API_BASE_URL` is unset — Metro inlines
`EXPO_PUBLIC_*` at build time, so a missing var otherwise ships as `undefined`
and fails as an opaque network error at runtime.

`pnpm-workspace.yaml` carries a `publicHoistPattern` for
`react-native-css-interop`. NativeWind's babel plugin injects that import into
your own files, and pnpm's strict linking won't resolve it without the hoist.
Changing that setting requires `CI=true pnpm install` to re-link.
