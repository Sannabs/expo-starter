import type { authClient } from "@/lib/auth-client";

/**
 * Better Auth owns the session shape — derive it rather than restating it, so
 * plugin and schema changes surface as type errors instead of runtime surprises.
 */
export type SessionUser = NonNullable<
  Awaited<ReturnType<typeof authClient.getSession>>["data"]
>["user"];

/**
 * Your API's extended profile — Better Auth's user plus whatever your own
 * `/me` endpoint adds. Fetch it separately; it is not what a session returns.
 */
export interface User {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  role: string;
  createdAt: string;
  updatedAt: string;
}