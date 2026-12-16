import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHmac } from "node:crypto";
import { once } from "node:events";
import { createServer } from "node:http";
import { test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";

const userId = "11111111-1111-4111-8111-111111111111";
const otherId = "22222222-2222-4222-8222-222222222222";
const factorId = "33333333-3333-4333-8333-333333333333";
const user = {
  id: userId, email: "intern@example.test", email_confirmed_at: "2026-01-01T00:00:00Z",
  aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {},
};
const row = {
  intern_reference: "CX-INTEGRATION-01",
  activated_at: "2026-01-01T00:00:00Z",
  portal_user_id: null,
  application: {
    name: "Test Intern",
    status: "selected",
    account: { user_id: userId, enabled: true },
    offer: { decision: "accepted", intern_reference: "CX-INTEGRATION-01" },
    batch: { name: "Test batch", domain_code: "dia", starts_at: null, ends_at: null, mentor: "Test Mentor" },
  },
};

function tokens(aal, expiresIn = 3600) {
  const now = Math.floor(Date.now() / 1000);
  const encode = data => Buffer.from(JSON.stringify(data)).toString("base64url");
  const payload = [
    encode({ alg: "HS256", typ: "JWT" }),
    encode({ sub: userId, exp: now + expiresIn, iat: now, aal, role: "authenticated" }),
  ].join(".");
  const signature = createHmac("sha256", "fixture-only").update(payload).digest("base64url");
  return {
    access_token: payload + "." + signature,
    refresh_token: "fixture-refresh",
    token_type: "bearer",
    expires_in: expiresIn,
    expires_at: now + expiresIn,
    user,
  };
}

async function listen(server) {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  return server.address().port;
}

test("only verified, approved and activated interns can open live data", { timeout: 60000 }, async t => {
  let enrollment = [row];
  let factors = [];
  let loggedOut = false;
  const queries = [];
  const auth = createServer((request, response) => {
    const url = new URL(request.url, "http://localhost");
    const json = (status, data) => {
      response.writeHead(status, { "content-type": "application/json" });
      response.end(JSON.stringify(data));
    };
    if (url.pathname === "/auth/v1/token") {
      loggedOut = false;
      return json(200, tokens("aal1"));
    }
    if (url.pathname === "/auth/v1/user") {
      const valid = ["aal1", "aal2"].some(aal => {
        const actual = request.headers.authorization?.split(".")[1];
        if (!actual) return false;
        const claims = JSON.parse(Buffer.from(actual, "base64url"));
        if (claims.sub !== userId || claims.aal !== aal) return false;
        const payload = request.headers.authorization.slice(7).split(".").slice(0, 2).join(".");
        const signature = createHmac("sha256", "fixture-only").update(payload).digest("base64url");
        return request.headers.authorization.endsWith("." + signature);
      });
      return valid && !loggedOut ? json(200, { ...user, factors }) : json(401, { message: "Invalid session" });
    }
    if (url.pathname === "/auth/v1/logout") {
      loggedOut = true;
      response.writeHead(204).end();
      return;
    }
    if (url.pathname === `/auth/v1/factors/${factorId}/challenge`) return json(200, { id: "challenge" });
    if (url.pathname === `/auth/v1/factors/${factorId}/verify`) return json(200, tokens("aal2"));
    if (url.pathname === "/rest/v1/codexa_intern_access") {
      queries.push({ params: url.searchParams, key: request.headers.apikey });
      return enrollment ? json(200, enrollment) : json(503, {});
    }
    return json(404, {});
  });
  const providerPort = await listen(auth);
  t.after(() => { auth.closeAllConnections(); auth.close(); });

  const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "0"], {
    env: { ...process.env, CODEXA_INTERN_MODE: "live", CODEXA_SUPABASE_URL: `http://127.0.0.1:${providerPort}`,
      CODEXA_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_fixture", CODEXA_SUPABASE_SECRET_KEY: "sb_secret_fixture" },
  });
  t.after(() => server.kill());
  let output = "";
  server.stdout.on("data", chunk => { output += chunk; });
  server.stderr.on("data", chunk => { output += chunk; });
  for (let i = 0; i < 100 && !output.includes("Ready") && server.exitCode === null; i++) await sleep(100);
  assert.match(output, /Ready/);
  const origin = output.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
  assert.ok(origin, output);

  const jar = new Map();
  async function visit(path, body) {
    const response = await fetch(origin + path, {
      method: body ? "POST" : "GET", body, redirect: "manual",
      headers: { Origin: origin, Cookie: [...jar].map(([key, value]) => `${key}=${value}`).join("; ") },
    });
    for (const header of response.headers.getSetCookie()) {
      const [nameValue] = header.split(";");
      const index = nameValue.indexOf("=");
      const name = nameValue.slice(0, index);
      const value = nameValue.slice(index + 1);
      if (value) jar.set(name, value);
      else jar.delete(name);
    }
    return { response, html: await response.text() };
  }

  function form(html, fields = {}) {
    const action = html.match(/name="(\$ACTION_ID_[^"]+)"/)?.[1];
    assert.ok(action);
    const body = new FormData();
    body.append(action, "");
    for (const [key, value] of Object.entries(fields)) body.append(key, value);
    return body;
  }

  assert.equal((await visit("/internship")).response.headers.get("location"), "/login");
  assert.equal(queries.length, 0);
  const login = await visit("/login");
  const signIn = await visit("/login", form(login.html, { email: user.email, password: "fixture" }));
  assert.equal(signIn.response.headers.get("location"), "/");
  assert.match(signIn.response.headers.getSetCookie().join(" "), /HttpOnly/i);
  const profile = await visit("/internship");
  assert.match(profile.html, /CX-INTEGRATION-01/);
  assert.match(profile.html, /Data Intelligence/);
  assert.doesNotMatch(profile.html, /Alex Rao|sb_secret_fixture/);
  assert.match(profile.response.headers.get("cache-control"), /no-store/);
  assert.equal(queries.at(-1).params.get("application.account.user_id"), "eq." + userId);
  assert.equal(queries.at(-1).params.get("application.account.enabled"), "eq.true");
  assert.equal(queries.at(-1).params.get("application.offer.decision"), "eq.accepted");
  assert.match(queries.at(-1).params.get("activated_at"), /^lte\./);
  assert.equal(queries.at(-1).key, "sb_secret_fixture");
  assert.equal((await visit("/classes")).response.status, 404);

  for (const blocked of [
    [],
    [row, row],
    [{ ...row, activated_at: null }],
    [{ ...row, portal_user_id: otherId }],
    [{ ...row, application: { ...row.application, account: { user_id: otherId, enabled: true } } }],
    [{ ...row, application: { ...row.application, account: { user_id: userId, enabled: false } } }],
    [{ ...row, application: { ...row.application, offer: { ...row.application.offer, decision: "declined" } } }],
  ]) {
    enrollment = blocked;
    const denied = await visit("/internship");
    assert.match(denied.html, /needs an approved, active internship enrollment/);
    assert.doesNotMatch(denied.html, /CX-INTEGRATION-01/);
  }
  enrollment = null;
  assert.match((await visit("/internship")).html, /couldn’t load your enrollment/);
  enrollment = [row];

  factors = [{ id: factorId, status: "verified", factor_type: "totp" }];
  assert.equal((await visit("/internship")).response.headers.get("location"), "/login");
  const challenge = await visit("/login");
  assert.match(challenge.html, /Verify your sign-in/);
  await visit("/login", form(challenge.html, { factor: factorId, code: "123456" }));
  const verified = await visit("/internship");
  assert.match(verified.html, /CX-INTEGRATION-01/);
  await visit("/internship", form(verified.html));
  assert.equal((await visit("/internship")).response.headers.get("location"), "/login");
});
