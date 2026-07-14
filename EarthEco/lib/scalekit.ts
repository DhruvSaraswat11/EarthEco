import { ScalekitClient } from "@scalekit-sdk/node";

const envUrl = process.env.SCALEKIT_ENVIRONMENT_URL;
const clientId = process.env.SCALEKIT_CLIENT_ID;
const clientSecret = process.env.SCALEKIT_CLIENT_SECRET;

let client: ScalekitClient | null = null;

/**
 * Lazily creates a singleton Scalekit client. Lazy so that a missing/misconfigured
 * env var doesn't crash the whole server at import time -- only the auth routes
 * that actually need it.
 */
export function getScalekit(): ScalekitClient {
  if (!client) {
    if (!envUrl || !clientId || !clientSecret) {
      throw new Error(
        "Scalekit is not configured. Set SCALEKIT_ENVIRONMENT_URL, SCALEKIT_CLIENT_ID, and SCALEKIT_CLIENT_SECRET in .env.local (see .env.local.example)."
      );
    }
    client = new ScalekitClient(envUrl, clientId, clientSecret);
  }
  return client;
}

/**
 * Mirrors Scalekit's internal `TemplateType` proto enum (SIGNIN = 1, SIGNUP = 2).
 * Passed as a plain number to avoid depending on the SDK's internal/generated
 * proto module path, which isn't part of its public export surface.
 */
export const PASSWORDLESS_TEMPLATE = {
  SIGNIN: 1,
  SIGNUP: 2,
} as const;
