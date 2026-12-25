import type { Page } from "@playwright/test";

const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "*",
  "access-control-allow-methods": "*",
};

const user = {
  id: "00000000-0000-4000-8000-000000000001",
  aud: "authenticated",
  role: "authenticated",
  email: "demo@example.com",
  app_metadata: {},
  user_metadata: {},
  created_at: "2026-01-01T00:00:00Z",
};

/**
 * Signs in a made-up user and replaces the backend.
 * The AI parser always answers 503. Saving works unless saveFails is true.
 * Returns the tasks the app tried to save and how often it called the parser.
 */
export async function mockBackend(page: Page, { saveFails = false } = {}) {
  const calls = { parser: 0, saves: [] as Record<string, unknown>[] };

  const expiresAt = Math.floor(Date.now() / 1000) + 3600;
  const part = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const token = `${part({ alg: "HS256", typ: "JWT" })}.${part({ sub: user.id, exp: expiresAt })}.fake`;

  await page.addInitScript((session) => {
    localStorage.setItem("sb-supabase-auth-token", JSON.stringify(session));
    localStorage.setItem("zakki_tour_completed", "true");
    localStorage.setItem("zakki_checkin_date", new Date().toISOString().split("T")[0]);
  }, { access_token: token, refresh_token: "fake", token_type: "bearer", expires_in: 3600, expires_at: expiresAt, user });

  // Nothing leaves this computer except calls to the mock below.
  await page.route((url) => url.hostname !== "localhost", (route) => route.abort());
  await page.routeWebSocket(/supabase\.test/, () => {});

  await page.route("http://supabase.test/**", async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const reply = (status: number, json: unknown) => route.fulfill({ status, json, headers: cors });

    if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });

    if (path.endsWith("/parse-task-input")) {
      calls.parser += 1;
      return reply(503, { error: "AI service unavailable (mock)" });
    }

    if (path === "/rest/v1/tasks" && request.method() === "POST") {
      const task = request.postDataJSON();
      calls.saves.push(task);
      if (saveFails) return reply(500, { message: "Database unavailable (mock)" });
      return reply(201, { ...task, id: `task-${calls.saves.length}`, completed: false, created_at: new Date().toISOString() });
    }

    if (path.startsWith("/auth/v1/user")) return reply(200, user);
    const wantsOne = (request.headers()["accept"] ?? "").includes("pgrst.object");
    return wantsOne ? reply(406, { code: "PGRST116", message: "No rows (mock)" }) : reply(200, []);
  });

  return calls;
}
