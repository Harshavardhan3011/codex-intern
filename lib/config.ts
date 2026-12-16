export function portalMode() {
  const mode = process.env.CODEXA_INTERN_MODE;
  if (mode === "live") return "live";
  return process.env.NODE_ENV === "development" && (!mode || mode === "preview") ? "preview" : "disabled";
}

export function centralConfig() {
  if (portalMode() !== "live") return null;
  const value = process.env.CODEXA_SUPABASE_URL?.trim();
  const key = process.env.CODEXA_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!value || !key || key.startsWith("sb_secret_")) return null;

  try {
    const url = new URL(value);
    const local = url.protocol === "http:" && ["127.0.0.1", "localhost"].includes(url.hostname);
    if ((url.protocol !== "https:" && !local) || url.username || url.password ||
        url.pathname !== "/" || url.search || url.hash) return null;
    return { url: url.origin, key, secure: !local };
  } catch {
    return null;
  }
}
