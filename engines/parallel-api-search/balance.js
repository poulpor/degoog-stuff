import { existsSync, readFileSync, writeFileSync } from "fs";
import {
  BALANCE_URL,
  DEFAULT_TOKEN_TTL_S,
  REQUEST_TIMEOUT_MS,
  TOKEN_EXPIRY_MARGIN_MS,
  TOKEN_URL,
} from "./const/oauth.js";

const FILE = new URL("./oauth-token.json", import.meta.url);

const load = () => {
  try {
    if (existsSync(FILE)) return JSON.parse(readFileSync(FILE, "utf8")) ?? {};
  } catch {
    // corrupted file: start again from the configured token
  }
  return {};
};

const stored = load();
let access = null;
let pending = null;

const save = () => {
  try {
    writeFileSync(FILE, JSON.stringify(stored));
  } catch {
    // write failed: the rotated token stays in memory only
  }
};

// Parallel rotates refresh tokens, so the saved one wins until the settings change.
const syncSettings = (clientId, configuredToken) => {
  if (stored.clientId === clientId && stored.configuredToken === configuredToken) return;
  stored.clientId = clientId;
  stored.configuredToken = configuredToken;
  stored.refreshToken = configuredToken;
  access = null;
  save();
};

const refresh = async () => {
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { Accept: "application/json" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      client_id: stored.clientId,
      refresh_token: stored.refreshToken,
    }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data.access_token) {
    throw new Error(
      `Token refresh failed (${data.error ?? response.status}). Generate a new refresh token.`
    );
  }

  if (data.refresh_token) {
    stored.refreshToken = data.refresh_token;
    save();
  }

  access = {
    token: data.access_token,
    expiresAt: Date.now() + (Number(data.expires_in) || DEFAULT_TOKEN_TTL_S) * 1000,
  };
  return access.token;
};

const getAccessToken = (force = false) => {
  if (!force && access && Date.now() < access.expiresAt - TOKEN_EXPIRY_MARGIN_MS) {
    return Promise.resolve(access.token);
  }
  // Concurrent callers share one refresh so a rotated token is never sent twice.
  pending ??= refresh().finally(() => {
    pending = null;
  });
  return pending;
};

const requestBalance = (token) =>
  fetch(BALANCE_URL, {
    headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

export const fetchBalance = async (clientId, refreshToken) => {
  syncSettings(clientId, refreshToken);

  let response = await requestBalance(await getAccessToken());
  if (response.status === 401) response = await requestBalance(await getAccessToken(true));
  if (!response.ok) throw new Error(`Balance request failed (${response.status}).`);

  const data = await response.json();
  return {
    creditBalanceCents: Number(data?.credit_balance_cents) || 0,
    pendingDebitCents: Number(data?.pending_debit_balance_cents) || 0,
    willInvoice: Boolean(data?.will_invoice),
  };
};
