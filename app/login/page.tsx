import { redirect } from "next/navigation";
import { Access } from "../access";
import { sessionClient, verifiedSession } from "../../lib/session";
import { signIn, signOut, verifyCode } from "./actions";

export const dynamic = "force-dynamic";

const messages: Record<string, string> = {
  credentials: "Sign-in failed. Check your CodeXa email and password and try again.",
  code: "Verification failed. Enter the current code from your authenticator.",
  "rate-limit": "Too many attempts. Wait a few minutes and try again.",
  "sign-out": "Sign-out failed. Try again.",
};

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const client = await sessionClient();
  const session = client && await verifiedSession(client).catch(() => null);
  if (!session) return <Access title="Intern access"><p>Sign-in is currently unavailable.</p></Access>;
  const { error } = await searchParams;
  const message = error && Object.hasOwn(messages, error) ? messages[error] : null;

  if (session.kind === "verified") {
    if (error !== "sign-out") redirect("/");
    return <Access title="Sign out"><p role="alert">{message}</p>
      <form action={signOut}><button className="primary">Try again</button></form>
    </Access>;
  }

  if (session.kind === "mfa") {
    return <Access title="Verify your sign-in">
      {message && <p role="alert">{message}</p>}
      {session.factors.length ? <form className="access-form" action={verifyCode}>
        <label>Authenticator<select name="factor">
          {session.factors.map(({ id, friendly_name }, index) =>
            <option value={id} key={id}>{friendly_name || `Authenticator ${index + 1}`}</option>)}
        </select></label>
        <label>Verification code<input name="code" inputMode="numeric" autoComplete="one-time-code"
          pattern="[0-9]{6}" maxLength={6} required /></label>
        <button className="primary">Verify</button>
      </form> : <p>Your account’s verification method requires assistance from internship support.</p>}
      <form action={signOut}><button className="text-link">Sign out</button></form>
    </Access>;
  }

  return <Access title="Sign in to CodeXa Intern">
    <p>Use the email and password for your existing CodeXa account.</p>
    {message && <p role="alert">{message}</p>}
    <form className="access-form" action={signIn}>
      <label>Email address<input name="email" type="email" autoComplete="username" maxLength={254} required /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" maxLength={1024} required /></label>
      <button className="primary">Sign in</button>
    </form>
  </Access>;
}
