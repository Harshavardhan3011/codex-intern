import "server-only";
import domains from "./domains.json";
import { centralConfig } from "./config";

const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

type EnrollmentRow = {
  intern_reference: string;
  activated_at: string;
  portal_user_id: string | null;
  application: {
    name: string | null;
    status: string;
    account: { user_id: string; enabled: boolean };
    offer: { decision: string; intern_reference: string };
    batch: {
      name: string; domain_code: string; starts_at: string | null; ends_at: string | null; mentor: string | null;
    };
  };
};

export async function activeEnrollment(userId: string) {
  if (!uuid.test(userId)) return null;
  const config = centralConfig();
  const key = process.env.CODEXA_SUPABASE_SECRET_KEY?.trim();
  if (!config || !key) throw new Error("Enrollment service unavailable");

  const url = new URL("/rest/v1/codexa_intern_access", config.url);
  const selection = [
    "intern_reference,activated_at,portal_user_id,",
    'application:codexa_applications!inner(status,name:responses->>"Full name",',
    "account:codexa_applicant_accounts!inner(user_id,enabled),",
    "offer:codexa_offer_letters!inner(decision,intern_reference),",
    "batch:codexa_admission_batches!inner(name,domain_code,starts_at,ends_at,mentor))",
  ].join("");
  // The inner embeds keep the identity, approval, and activation predicates in one database statement.
  url.search = new URLSearchParams({
    select: selection,
    activated_at: "lte." + new Date().toISOString(),
    "application.status": "in.(selected,complete)",
    "application.account.user_id": "eq." + userId,
    "application.account.enabled": "eq.true",
    "application.offer.decision": "eq.accepted",
    or: "(portal_user_id.is.null,portal_user_id.eq." + userId + ")",
    limit: "2",
  }).toString();

  const headers = new Headers({ apikey: key });
  if (!key.startsWith("sb_secret_")) headers.set("Authorization", "Bearer " + key);
  const response = await fetch(url, {
    headers, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("Enrollment service unavailable");
  const rows = await response.json() as EnrollmentRow[];
  if (rows.length !== 1) return null;

  const { intern_reference, activated_at, portal_user_id, application } = rows[0];
  const { account, offer, batch, name, status } = application;
  const domain = domains.find(({ code }) => code === batch.domain_code);
  if (!domain || !intern_reference || !["selected", "complete"].includes(status) ||
      account.user_id !== userId || !account.enabled ||
      offer.decision !== "accepted" || offer.intern_reference !== intern_reference ||
      (portal_user_id !== null && portal_user_id !== userId) ||
      !Number.isFinite(Date.parse(activated_at)) || Date.parse(activated_at) > Date.now()) return null;

  return {
    name: name?.trim() || "CodeXa intern",
    id: intern_reference,
    domain: domain.name,
    batch: batch.name,
    start: batch.starts_at,
    end: batch.ends_at,
    mentor: batch.mentor,
  };
}
