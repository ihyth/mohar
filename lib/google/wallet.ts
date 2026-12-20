import { createSign } from "node:crypto";
import { JWT } from "google-auth-library";
import type { PassView } from "../pass/service";

const API = "https://walletobjects.googleapis.com/walletobjects/v1";

export type GoogleConfig = { issuerId: string; clientEmail: string; privateKey: string; logoUrl: string };
/** Returns the HTTP status. Tests pass a fake one. */
export type GoogleApi = (method: "POST" | "PATCH", path: string, body: object) => Promise<number>;

/** Null until every key is set; the button stays hidden. */
export function googleConfig(env: Record<string, string | undefined> = process.env): GoogleConfig | null {
  const issuerId = env.GOOGLE_WALLET_ISSUER_ID;
  const clientEmail = env.GOOGLE_WALLET_CLIENT_EMAIL;
  const privateKey = env.GOOGLE_WALLET_PRIVATE_KEY?.replaceAll("\\n", "\n");
  const logoUrl = env.GOOGLE_WALLET_LOGO_URL;
  return issuerId && clientEmail && privateKey && logoUrl ? { issuerId, clientEmail, privateKey, logoUrl } : null;
}

export function googleApi(config: GoogleConfig): GoogleApi {
  const client = new JWT({
    email: config.clientEmail,
    key: config.privateKey,
    scopes: ["https://www.googleapis.com/auth/wallet_object.issuer"],
  });
  return async (method, path, body) => {
    const { token } = await client.getAccessToken();
    const response = await fetch(`${API}/${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok && response.status !== 409) {
      throw new Error(`Google Wallet ${method} ${path}: ${response.status} ${(await response.text()).slice(0, 300)}`);
    }
    return response.status;
  };
}

const classId = (config: GoogleConfig, view: PassView) => `${config.issuerId}.card_${view.card.id}`;
export const objectId = (config: GoogleConfig, serial: string) => `${config.issuerId}.${serial}`;

export function loyaltyClass(config: GoogleConfig, view: PassView) {
  return {
    id: classId(config, view),
    issuerName: view.card.cafe,
    programName: view.card.title,
    programLogo: { sourceUri: { uri: config.logoUrl } },
    hexBackgroundColor: view.card.colour,
    reviewStatus: "UNDER_REVIEW",
  };
}

export function loyaltyObject(config: GoogleConfig, view: PassView) {
  const { reward, count } = view.card;
  return {
    id: objectId(config, view.serial),
    classId: classId(config, view),
    state: "ACTIVE",
    barcode: { type: "QR_CODE", value: view.serial },
    loyaltyPoints: { label: "Stamps", balance: { string: `${view.visits.length} of ${count}` } },
    textModulesData: [
      { id: "reward", header: "Reward", body: view.full ? `${reward}. Show this to staff.` : reward },
    ],
  };
}

/** Creates or refreshes the card at Google. 409 means it already exists. */
export async function saveToGoogle(config: GoogleConfig, api: GoogleApi, view: PassView) {
  await api("POST", "loyaltyClass", loyaltyClass(config, view));
  const object = loyaltyObject(config, view);
  if ((await api("POST", "loyaltyObject", object)) === 409) {
    await api("PATCH", `loyaltyObject/${object.id}`, object);
  }
  return object.id;
}

export async function updateGoogle(config: GoogleConfig, api: GoogleApi, view: PassView) {
  const object = loyaltyObject(config, view);
  await api("PATCH", `loyaltyObject/${object.id}`, { ...object, notifyPreference: "NOTIFY_ON_UPDATE" });
}

/** The signed "Add to Google Wallet" link. Holds only ids, to stay short. */
export function saveUrl(config: GoogleConfig, view: PassView, now = new Date()) {
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const unsigned = `${encode({ alg: "RS256", typ: "JWT" })}.${encode({
    iss: config.clientEmail,
    aud: "google",
    typ: "savetowallet",
    iat: Math.floor(now.getTime() / 1000),
    payload: { loyaltyObjects: [{ id: objectId(config, view.serial), classId: classId(config, view) }] },
  })}`;
  const signature = createSign("RSA-SHA256").update(unsigned).sign(config.privateKey, "base64url");
  return `https://pay.google.com/gp/v/save/${unsigned}.${signature}`;
}
