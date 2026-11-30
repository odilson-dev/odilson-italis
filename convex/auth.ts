import { setupConvexAuth } from "@convex-dev/auth/server";
import { setupUsernamePassword } from "@convex-dev/auth/methods/username-password/server";
import { setupEmailPassword } from "@convex-dev/auth/methods/email-password/server";
import { components, internal } from "./_generated/api";
import { env } from "./_generated/server";

const auth = setupConvexAuth({ component: components.auth });

export const { signOut, refreshSession, isAuthenticated } = auth;

export const {
  signUpWithUsernamePassword,
  signInWithUsernamePassword,
  changePassword,
} = setupUsernamePassword(auth, {
  component: components.authPassword,
  usernameComponent: components.authUsername,
}).attachUserCallbacks({
  createUser: internal.users.createUserUsernamePassword,
});

const SITE_URL = env.SITE_URL ?? "https://odilsonitalis.com";
const SENDER_EMAIL = env.SENDER_EMAIL ?? "hello@odilsonitalis.com";
const SENDER_NAME = env.SENDER_NAME ?? "Odilson Italis";

/**
 * Email+password method is mounted only for password recovery (and to reuse
 * the same authPassword hashes as username login). Email sign-up stays disabled.
 */
export const {
  startPasswordRecovery,
  checkPasswordRecovery,
  completePasswordRecovery,
} = setupEmailPassword(auth, {
  component: components.authEmail,
  passwordComponent: components.authPassword,
  emailSender: {
    kind: "resend",
    sendEmail: components.resend.lib.sendEmail,
    apiKey: env.RESEND_API_KEY ?? "",
    from: `${SENDER_NAME} <${SENDER_EMAIL}>`,
  },
  urls: {
    signUp: `${SITE_URL}/admin/login`,
    changeEmail: `${SITE_URL}/admin/settings`,
    recovery: `${SITE_URL}/admin/reset-password`,
  },
}).attachUserCallbacks({
  createUser: internal.users.rejectEmailPasswordSignUp,
});
