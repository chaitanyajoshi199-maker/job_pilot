import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createAuthActions } from "@insforge/sdk/ssr";
import { getPostHogClient, shutdownPostHog } from "@/lib/posthog-server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const insforgeCode = searchParams.get("insforge_code");
  
  const loginUrl = new URL("/login", request.url);
  
  if (!insforgeCode) {
    console.error("[callback] Missing insforge_code in request query");
    loginUrl.searchParams.set("error", "Missing authorization code");
    return NextResponse.redirect(loginUrl);
  }

  try {
    const cookieStore = await cookies();
    const codeVerifier = cookieStore.get("insforge_code_verifier")?.value;

    // Create the response redirecting to /dashboard
    const response = NextResponse.redirect(new URL("/dashboard", request.url));

    // Initialize auth actions with request and response cookies separately
    const auth = createAuthActions({
      requestCookies: cookieStore,
      responseCookies: response.cookies,
    });

    const { error } = await auth.exchangeOAuthCode(insforgeCode, codeVerifier);

    if (error) {
      console.error("[callback] OAuth exchange failed:", error);
      const posthog = getPostHogClient();
      posthog.capture({
        distinctId: "anonymous",
        event: "oauth_login_failed",
        properties: { error: error.message },
      });
      await shutdownPostHog();
      loginUrl.searchParams.set("error", error.message);
      return NextResponse.redirect(loginUrl);
    }

    // Clear code verifier cookie
    response.cookies.delete("insforge_code_verifier");

    const posthog = getPostHogClient();
    posthog.capture({
      distinctId: "anonymous",
      event: "oauth_login_completed",
    });
    await shutdownPostHog();

    return response;
  } catch (error) {
    console.error("[callback] Unexpected OAuth error:", error);
    const posthog = getPostHogClient();
    posthog.captureException(error as Error, "anonymous");
    await shutdownPostHog();
    loginUrl.searchParams.set("error", "An unexpected error occurred during login");
    return NextResponse.redirect(loginUrl);
  }
}
