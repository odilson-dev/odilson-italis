import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Refresh Cloudflare edge traffic into the admin dashboard a few times a day.
crons.interval(
  "sync cloudflare traffic",
  { hours: 6 },
  internal.cloudflareTrafficActions.syncInternal,
  {},
);

export default crons;
