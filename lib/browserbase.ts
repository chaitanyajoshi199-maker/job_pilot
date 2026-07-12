import Browserbase from "@browserbasehq/sdk";

const apiKey = process.env.BROWSERBASE_API_KEY;
if (!apiKey) {
  throw new Error("BROWSERBASE_API_KEY environment variable is not set.");
}

export const browserbase = new Browserbase({
  apiKey,
});
