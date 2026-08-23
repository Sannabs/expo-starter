const rawApiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;

if (!rawApiBaseUrl) {
  throw new Error(
    "EXPO_PUBLIC_API_BASE_URL is not set. Add it to .env.local (dev) or the EAS build env before bundling."
  );
}

export const API_BASE_URL = rawApiBaseUrl.replace(/\/$/, "");
