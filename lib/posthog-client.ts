import posthog from "posthog-js";

if (typeof window !== "undefined") {
  posthog.init(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN!, {
    api_host: "/ingest",
    ui_host: "https://us.posthog.com",
    capture_pageview: false, // manual pageview tracking
    capture_exceptions: true,
    debug: process.env.NODE_ENV === "development",
  });
}

export { posthog };
