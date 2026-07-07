"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createAuthActions } from "@insforge/sdk/ssr";
import { getPostHogClient, shutdownPostHog } from "@/lib/posthog-server";

export async function getOAuthUrl(provider: "google" | "github") {
  try {
    const cookieStore = await cookies();
    const auth = createAuthActions({ cookies: cookieStore });
    
    const origin = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const redirectTo = `${origin}/callback`;
    
    const { data, error } = await auth.signInWithOAuth(provider, {
      redirectTo,
      skipBrowserRedirect: true,
    });
    
    if (error) {
      return { success: false, error: error.message };
    }
    
    if (!data?.url) {
      return { success: false, error: "No redirect URL returned from auth provider" };
    }
    
    if (data.codeVerifier) {
      cookieStore.set("insforge_code_verifier", data.codeVerifier, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 600, // 10 minutes
      });
    }
    
    return { success: true, url: data.url };
  } catch (error) {
    console.error("[actions/auth] getOAuthUrl error:", error);
    return { success: false, error: "An unexpected error occurred." };
  }
}

export async function signOutAction() {
  try {
    const cookieStore = await cookies();
    const auth = createAuthActions({ cookies: cookieStore });
    await auth.signOut();
    cookieStore.delete("insforge_access_token");
    cookieStore.delete("insforge_refresh_token");

    const posthog = getPostHogClient();
    posthog.capture({
      distinctId: "anonymous",
      event: "user_signed_out",
    });
    await shutdownPostHog();
  } catch (error) {
    console.error("[actions/auth] signOutAction error:", error);
  }
  redirect("/login");
}
