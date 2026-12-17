import type { Network } from "@/types";

/**
 * What the user typed in the USDC recipient field. Matches the WhatsApp chat:
 * a Stellar or Celo address, or a name — a BANJEE @username or saved contact.
 * The server resolves names; this only decides the network and catches typos early.
 */
export type UsdcRecipient =
  | { kind: "stellar-address"; value: string; network: "stellar" }
  | { kind: "celo-address"; value: string; network: "celo" }
  | { kind: "name"; value: string; network: null };

const STELLAR = /^G[A-Z2-7]{55}$/;
const CELO = /^0x[a-fA-F0-9]{40}$/;
/** Same pattern the chat accepts for usernames and contact aliases (USERNAME_DEST_RE). */
const NAME = /^@?[a-zA-Z0-9_]{3,20}$/;

export function parseUsdcRecipient(input: string): UsdcRecipient | null {
  const raw = input.trim();
  if (!raw) return null;
  if (STELLAR.test(raw.toUpperCase())) {
    return { kind: "stellar-address", value: raw.toUpperCase(), network: "stellar" };
  }
  if (CELO.test(raw)) return { kind: "celo-address", value: raw, network: "celo" };
  // A long run of digits is a phone or account number, which the chat doesn't accept.
  if (NAME.test(raw) && !/^\d{7,}$/.test(raw))
    return { kind: "name", value: raw.replace(/^@/, ""), network: null };
  return null;
}

export function networkLabel(network: Network | null | undefined): string {
  return network === "celo" ? "Celo" : network === "stellar" ? "Stellar" : "—";
}
