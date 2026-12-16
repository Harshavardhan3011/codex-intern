"use server";

import { redirect } from "next/navigation";
import { sessionClient, verifiedSession } from "../../lib/session";

export async function signIn(form: FormData) {
  const email = form.get("email");
  const password = form.get("password");
  if (typeof email !== "string" || typeof password !== "string" ||
      !email.trim() || email.length > 254 || !password || password.length > 1024) redirect("/login?error=credentials");

  const client = await sessionClient(true);
  if (!client) redirect("/login");
  const { error } = await client.auth.signInWithPassword({ email: email.trim(), password });
  if (error?.status === 429) redirect("/login?error=rate-limit");
  if (error) redirect("/login?error=credentials");
  redirect("/");
}

export async function verifyCode(form: FormData) {
  const client = await sessionClient(true);
  if (!client) redirect("/login");
  const session = await verifiedSession(client).catch(() => null);
  if (session?.kind !== "mfa") redirect("/");
  const code = form.get("code");
  const factor = session.factors.find(({ id }) => id === form.get("factor"));
  if (!factor || typeof code !== "string" || !/^\d{6}$/.test(code)) redirect("/login?error=code");

  const { error } = await client.auth.mfa.challengeAndVerify({ factorId: factor.id, code });
  if (error?.status === 429) redirect("/login?error=rate-limit");
  if (error) redirect("/login?error=code");
  redirect("/");
}

export async function signOut() {
  const client = await sessionClient(true);
  if (client) {
    const { error } = await client.auth.signOut({ scope: "local" });
    if (error) redirect("/login?error=sign-out");
  }
  redirect("/login");
}
