import posthog from "posthog-js";

if (typeof window !== "undefined") {
  try {
    if (process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN) {
      posthog.init(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN, {
        api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "/ingest",
        ui_host: "https://us.posthog.com",
        capture_pageview: false,
        capture_exceptions: true,
        debug: false,
      });
    }
  } catch (err) {
    console.warn("[PostHog] Initialization error:", err);
  }
}

export function safeCapture(event: string, properties?: Record<string, any>) {
  try {
    if (typeof window !== "undefined" && posthog && typeof posthog.capture === "function") {
      posthog.capture(event, properties);
    }
  } catch (err) {
    console.warn("[PostHog] capture error:", err);
  }
}

export { posthog };

