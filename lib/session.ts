import "server-only";
import { cookies } from "next/headers";
import { centralClient } from "./auth-client";
import { centralConfig } from "./config";

export async function sessionClient(write = false) {
  const config = centralConfig();
  if (!config || !process.env.CODEXA_SUPABASE_SECRET_KEY?.trim()) return null;
  const store = await cookies();
  return centralClient(config, {
    getAll: () => store.getAll(),
    setAll(values) {
      if (write) for (const { name, value, options } of values) store.set(name, value, options);
    },
  });
}

type Client = NonNullable<Awaited<ReturnType<typeof sessionClient>>>;

export async function verifiedSession(client: Client) {
  const { data: { user }, error } = await client.auth.getUser();
  if (error && (error.status === 0 || (error.status ?? 0) >= 500)) throw error;
  if (error || !user?.email_confirmed_at || user.is_anonymous) return { kind: "signed-out" } as const;

  const factors = user.factors?.filter(({ status }) => status === "verified") ?? [];
  if (factors.length) {
    const { data, error: claimsError } = await client.auth.getClaims();
    if (claimsError) throw claimsError;
    if (data?.claims.sub !== user.id || data.claims.aal !== "aal2") {
      return { kind: "mfa", factors: factors.filter(({ factor_type }) => factor_type === "totp") } as const;
    }
  }

  return { kind: "verified", id: user.id } as const;
}
