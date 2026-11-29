import { Resend } from "@convex-dev/resend";
import { components } from "./_generated/api";

/**
 * Official Convex Resend client.
 * testMode must be false to deliver outside Resend test addresses.
 */
export const resend: Resend = new Resend(components.resend, {
  testMode: false,
});
