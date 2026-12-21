import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import { pathToFileURL } from "url";

let validToken;
let refreshCalls;

// Fake Parallel: rotates the refresh token and rejects old ones, like the real API.
globalThis.fetch = async (url, opts) => {
  if (!String(url).includes("/token")) return Response.json({ credit_balance_cents: 420 });

  refreshCalls++;
  if (new URLSearchParams(opts.body).get("refresh_token") !== validToken) {
    return Response.json({ error: "invalid_grant" }, { status: 400 });
  }
  validToken = `rt${refreshCalls}`;
  return Response.json({ access_token: "at", expires_in: 1, refresh_token: validToken });
};

// Each import gets its own module state, like a fresh server process.
const loadBalance = (dir, run) => import(`${pathToFileURL(join(dir, "balance.js"))}?run=${run}`);

let dir;
beforeEach(() => {
  validToken = "rt0";
  refreshCalls = 0;
  dir = mkdtempSync(join(tmpdir(), "parallel-balance-"));
  cpSync(new URL(".", import.meta.url), dir, { recursive: true });
});

test("token given once keeps working across rotations and restarts", async () => {
  const first = await loadBalance(dir, 1);
  for (let i = 0; i < 3; i++) {
    const balance = await first.fetchBalance("client", "rt0");
    assert.equal(balance.creditBalanceCents, 420);
  }

  const restarted = await loadBalance(dir, 2);
  const balance = await restarted.fetchBalance("client", "rt0");
  assert.equal(balance.creditBalanceCents, 420);
  assert.equal(refreshCalls, 4);
});

test("concurrent calls share one refresh", async () => {
  const { fetchBalance } = await loadBalance(dir, 3);
  await Promise.all([fetchBalance("client", "rt0"), fetchBalance("client", "rt0")]);
  assert.equal(refreshCalls, 1);
});

test("dead refresh token reports an error", async () => {
  const { fetchBalance } = await loadBalance(dir, 4);
  await assert.rejects(fetchBalance("client", "dead"), /invalid_grant/);
});
