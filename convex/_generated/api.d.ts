/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as analytics from "../analytics.js";
import type * as auth from "../auth.js";
import type * as authLinkEmail from "../authLinkEmail.js";
import type * as certifications from "../certifications.js";
import type * as cloudflareTraffic from "../cloudflareTraffic.js";
import type * as cloudflareTrafficActions from "../cloudflareTrafficActions.js";
import type * as community from "../community.js";
import type * as crons from "../crons.js";
import type * as dashboard from "../dashboard.js";
import type * as editorial from "../editorial.js";
import type * as emailTemplates from "../emailTemplates.js";
import type * as emails from "../emails.js";
import type * as experiences from "../experiences.js";
import type * as files from "../files.js";
import type * as http from "../http.js";
import type * as lib_activity from "../lib/activity.js";
import type * as lib_auth from "../lib/auth.js";
import type * as lib_email from "../lib/email.js";
import type * as lib_emailTemplates from "../lib/emailTemplates.js";
import type * as lib_i18n from "../lib/i18n.js";
import type * as lib_media from "../lib/media.js";
import type * as projects from "../projects.js";
import type * as sendEmails from "../sendEmails.js";
import type * as settings from "../settings.js";
import type * as showcaseLogos from "../showcaseLogos.js";
import type * as skills from "../skills.js";
import type * as testimonials from "../testimonials.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  analytics: typeof analytics;
  auth: typeof auth;
  authLinkEmail: typeof authLinkEmail;
  certifications: typeof certifications;
  cloudflareTraffic: typeof cloudflareTraffic;
  cloudflareTrafficActions: typeof cloudflareTrafficActions;
  community: typeof community;
  crons: typeof crons;
  dashboard: typeof dashboard;
  editorial: typeof editorial;
  emailTemplates: typeof emailTemplates;
  emails: typeof emails;
  experiences: typeof experiences;
  files: typeof files;
  http: typeof http;
  "lib/activity": typeof lib_activity;
  "lib/auth": typeof lib_auth;
  "lib/email": typeof lib_email;
  "lib/emailTemplates": typeof lib_emailTemplates;
  "lib/i18n": typeof lib_i18n;
  "lib/media": typeof lib_media;
  projects: typeof projects;
  sendEmails: typeof sendEmails;
  settings: typeof settings;
  showcaseLogos: typeof showcaseLogos;
  skills: typeof skills;
  testimonials: typeof testimonials;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  auth: import("@convex-dev/auth/_generated/component.js").ComponentApi<"auth">;
  authPassword: import("@convex-dev/auth/components/password/_generated/component.js").ComponentApi<"authPassword">;
  authUsername: import("@convex-dev/auth/components/username/_generated/component.js").ComponentApi<"authUsername">;
  authEmail: import("@convex-dev/auth/components/email/_generated/component.js").ComponentApi<"authEmail">;
  resend: import("@convex-dev/resend/_generated/component.js").ComponentApi<"resend">;
};
