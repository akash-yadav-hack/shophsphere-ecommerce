import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  // Use same-origin in the browser. NEXT_PUBLIC_APP_URL is optional for non-browser/SSR contexts.
  baseURL: typeof window === "undefined" ? process.env.NEXT_PUBLIC_APP_URL : undefined,
});
