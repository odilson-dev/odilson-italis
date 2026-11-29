import type { NextRequest } from "next/server";
import {
  convexAuthNextjsProxy,
  nextjsProxyRedirect,
} from "@/lib/convexAuth";

const publicAdminAuthPaths = new Set(["/admin/login"]);

const authProxy = convexAuthNextjsProxy(async (request, { isAuthenticated }) => {
  const path = request.nextUrl.pathname;
  const isPublicAdminAuth = publicAdminAuthPaths.has(path);
  const isAdminArea = path.startsWith("/admin");
  const authed = await isAuthenticated();

  if (isAdminArea && !isPublicAdminAuth && !authed) {
    return nextjsProxyRedirect(request, "/admin/login");
  }

  if (path === "/admin/login" && authed) {
    return nextjsProxyRedirect(request, "/admin");
  }
});

export function proxy(request: NextRequest) {
  return authProxy(request);
}

export const config = {
  matcher: [
    "/((?!auth(?:/|$)|_next/static|_next/image|favicon.ico|images|models).*)",
  ],
};
