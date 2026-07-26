import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@insforge/sdk/ssr/middleware";

export async function proxy(request: NextRequest) {
  const response = NextResponse.next({ request });

  // Update session cookies (handling auto-refresh of credentials)
  await updateSession({
    requestCookies: request.cookies as unknown as Parameters<typeof updateSession>[0]["requestCookies"],
    responseCookies: response.cookies as unknown as Parameters<typeof updateSession>[0]["responseCookies"],
  });

  const pathname = request.nextUrl.pathname;
  const protectedRoutes = ["/dashboard", "/profile", "/find-jobs"];
  
  const isProtected = protectedRoutes.some((route) => 
    pathname === route || pathname.startsWith(`${route}/`)
  );
  
  const hasToken = request.cookies.has("insforge_access_token");
  
  if (isProtected) {
    if (!hasToken) {
      const loginUrl = new URL("/login", request.url);
      return NextResponse.redirect(loginUrl);
    }
  } else if (pathname === "/login") {
    if (hasToken) {
      const dashboardUrl = new URL("/dashboard", request.url);
      return NextResponse.redirect(dashboardUrl);
    }
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - api routes
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - public folder files (images, logo.png, favicon.ico)
     */
    "/((?!api|_next/static|_next/image|images|favicon.ico|logo.png).*)",
  ],
};
