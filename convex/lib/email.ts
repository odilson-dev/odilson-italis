export const HELLO_ADDRESS = "hello@odilsonitalis.com";
export const HELLO_FROM = "Odilson Italis <hello@odilsonitalis.com>";
export const FORWARD_ADDRESS = "italisodilsonwoodly@gmail.com";
/** Verified recovery mailbox for the single admin account. */
export const RECOVERY_EMAIL = FORWARD_ADDRESS;

export const CONTACT_COOLDOWN_MS = 2 * 60 * 1000;
export const MAX_NAME_LENGTH = 120;
export const MAX_EMAIL_LENGTH = 254;
export const MAX_MESSAGE_LENGTH = 5000;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value) && value.length <= MAX_EMAIL_LENGTH;
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function normalizeAddress(value: string): string {
  const trimmed = value.trim().toLowerCase();
  const match = trimmed.match(/<([^>]+)>/);
  return match ? match[1].trim() : trimmed;
}

export function addressesIncludeHello(addresses: string[]): boolean {
  return addresses.some((address) => normalizeAddress(address) === HELLO_ADDRESS);
}
