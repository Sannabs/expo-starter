# Expo Starter

Expo SDK 58 · Expo Router · NativeWind 4 · TanStack Query 5 · Better Auth · Zustand · sonner-native · Roboto embedded with the expo-font plugin · pnpm.

## Setup

The app needs a development build. Expo Go can't load the embedded fonts.

```bash
pnpm install
cp .env.example .env.local       # point EXPO_PUBLIC_API_BASE_URL at your API
pnpm expo run:ios --device       # build with Xcode and install on a cabled iPhone
pnpm expo run:android --device   # same for Android (needs the Android SDK)
pnpm expo start                  # day to day, once the dev build is on the phone
```

The backend prints its LAN URL on boot — use that value on a physical device,
not `localhost`.

Rebuild after adding a package with native code, or after changing plugins or
fonts in `app.json`. JavaScript changes reload without a rebuild.

## Rename before you build

- `app.json` ships as `expo-starter` / scheme `expostarter`. Change `name`,
  `slug` and `scheme`, then mirror the scheme in `src/lib/auth-client.ts` —
  Better Auth resolves deep-link callbacks against it, and a mismatch fails
  silently.
- There is no bundle ID or Android package yet. The first `expo run:ios|android`
  asks for one and writes it into `app.json`. Use a `.dev` suffix for
  development builds so the production ID stays free for the client's own
  store account.
- There is no EAS project. Run `pnpm dlx eas-cli@latest init` once; it adds
  `owner` and `extra.eas.projectId` to `app.json`. Never copy those from
  another app — builds go to whichever project the ID names.

## Fonts

Roboto 400/500/700 is a placeholder. Each weight is its own family, named the
same on iOS (PostScript name) and Android (expo-font family), so a face never
depends on `fontWeight` resolving across platforms. To swap it, change all
four together:

1. `pnpm expo install @expo-google-fonts/<font>` and remove Roboto.
2. The `expo-font` plugin paths and family names in `app.json`.
3. `fontFamily` in `tailwind.config.js` (`font-sans`, `font-sans-medium`, `font-sans-bold`).
4. `Fonts` in `src/constants/theme.ts`, which `ThemedText` reads.

Then rebuild — fonts are native, not JavaScript.

`metro.config.js` sets NativeWind's `inlineRem` to 16 (its native default is
14), so Tailwind spacing stays on the 4px grid: `p-1` = 4, `p-4` = 16.

## EAS builds

`eas.json` holds the development profiles. Run the CLI as
`pnpm dlx eas-cli@latest`.

```bash
pnpm dlx eas-cli@latest device:create                                         # once per iPhone: register it for internal builds
pnpm dlx eas-cli@latest build -p ios --profile development                    # cloud build, install from the QR code
pnpm dlx eas-cli@latest build -p ios --profile development --local            # same build on this Mac with Xcode, no build minutes
pnpm dlx eas-cli@latest build -p ios --profile development-simulator --local  # simulator build
pnpm dlx eas-cli@latest build -p android --profile development                # APK, install from the QR code
```

- Install a local `.ipa` by dragging it onto the phone in Xcode → Window →
  Devices and Simulators.
- The iPhone needs Settings → Privacy & Security → Developer Mode turned on.

## Checks

```bash
pnpm exec tsc --noEmit
pnpm dlx expo-doctor
```

ESLint isn't set up yet. The first `pnpm expo lint` installs it.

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
