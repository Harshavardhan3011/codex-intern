import { createServerClient, type CookieMethodsServer } from "@supabase/ssr";
import type { centralConfig } from "./config";

export function centralClient(config: NonNullable<ReturnType<typeof centralConfig>>, cookies: CookieMethodsServer) {
  return createServerClient(config.url, config.key, {
    cookies,
    cookieOptions: { name: "codexa-intern-session", httpOnly: true, secure: config.secure, sameSite: "lax", path: "/" },
    global: {
      fetch: (input, init) => fetch(input, {
        ...init, cache: "no-store", redirect: "error",
        signal: AbortSignal.timeout(8000),
      }),
    },
  });
}
