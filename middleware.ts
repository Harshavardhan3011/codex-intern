import { NextResponse, type NextRequest } from "next/server";
import { centralClient } from "./lib/auth-client";
import { centralConfig } from "./lib/config";

export async function middleware(request: NextRequest) {
  const config = centralConfig();
  if (!config) return NextResponse.next();

  let response = NextResponse.next({ request });
  const client = centralClient(config, {
    getAll: () => request.cookies.getAll(),
    setAll(values) {
      for (const { name, value } of values) request.cookies.set(name, value);
      response = NextResponse.next({ request });
      for (const { name, value, options } of values) response.cookies.set(name, value, options);
    },
  });
  // Refresh expired sessions where response cookies are writable. Pages still verify the user with Auth.
  await client.auth.getClaims().catch(() => {});
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/", "/login", "/internship", "/roadmap", "/classes", "/attendance", "/assignments", "/projects", "/announcements"],
};
