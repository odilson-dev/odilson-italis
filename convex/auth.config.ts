import { convexAuthProvider } from "@convex-dev/auth/server";

const authConfig = {
  providers: [convexAuthProvider()],
};

export default authConfig;
