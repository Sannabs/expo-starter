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
  app/                 expo-router routes only — thin, imports from features/
  features/<name>/     that feature's logic: hooks, store, types
  components/<name>/   that feature's UI
  components/ui/       domain-agnostic primitives (themed-text, themed-view)
  components/navigation/  app shell — native tabs, with a web variant
  lib/                 cross-cutting infra: env · axios · auth-client · toast · query-client
  hooks/               cross-cutting hooks (use-color-scheme, use-theme, use-debounce)
  constants/           theme.ts
```

Logic is co-located per feature, mirroring the backend's `modules/<domain>/`
with the same `<domain>.<layer>.ts` naming — `auth` ships as the worked example
(`auth.store.ts`, `auth.types.ts`). UI lives under `components/`, **subfoldered
by the same feature name**. A flat `components/` is the thing to avoid: at fifty
files you can no longer tell which screen owns what, or which components died
with a feature you deleted.

The prefixed filenames are deliberate. `Cmd+P "ferry.hooks"` finds one file;
twelve files named `hooks.ts` find nothing.

Server state lives in TanStack Query hooks beside its feature —
`features/auth/auth.hooks.ts` is the worked example, with the query keys in the
same file as the hooks and invalidations that use them. Never fetch server data
inside a Zustand store; Zustand is for auth/UI/draft state only.

`use-debounce` is the reference for what belongs in `hooks/`: it works in an app
that has no domains at all. Pair it with a search input before passing the value
to a query hook — debounce the input, reset `page` to `1`, and the query key
changes once instead of once per keystroke. A hook that names a domain
(`useFerries`) goes in that feature instead.

**Features never import from each other.** They import from `lib/`,
`components/ui/`, and `hooks/` only. When two features need the same thing, it
moves up into one of those — that promotion is the only sanctioned path, and
skipping it is how this layout quietly rots back into a flat one.

`components/navigation/app-tabs.tsx` uses `NativeTabs` from
`expo-router/unstable-native-tabs` — real platform tab bars, not a JS
reimplementation. The `.web.tsx` sibling swaps in `expo-router/ui` tabs, since
`NativeTabs` has no web equivalent. Metro picks the variant per platform; the
import site never changes. Tab icons live in `assets/images/tabIcons/`.

Don't add `index.ts` barrels to feature folders. They buy nothing, invite
circular imports, and hurt Metro's tree-shaking. Import the file directly.

`lib/` stays flat because it is infrastructure every feature consumes, the same
reason the backend keeps `lib/` and `config/` outside `modules/`.

`src/lib/env.ts` is the single source for the API base URL and **throws at
import** when `EXPO_PUBLIC_API_BASE_URL` is unset — Metro inlines
`EXPO_PUBLIC_*` at build time, so a missing var otherwise ships as `undefined`
and fails as an opaque network error at runtime.

`pnpm-workspace.yaml` carries a `publicHoistPattern` for
`react-native-css-interop`. NativeWind's babel plugin injects that import into
your own files, and pnpm's strict linking won't resolve it without the hoist.
Changing that setting requires `CI=true pnpm install` to re-link.
