const fs = require("fs");
const path = require("path");
const { createClient } = require("@insforge/sdk");

// Load environment variables from .env.local
try {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, "utf-8");
    envContent.split("\n").forEach((line) => {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        const key = match[1];
        let value = match[2] || "";
        if (value.startsWith('"') && value.endsWith('"')) {
          value = value.slice(1, -1);
        } else if (value.startsWith("'") && value.endsWith("'")) {
          value = value.slice(1, -1);
        }
        process.env[key] = value.trim();
      }
    });
  }
} catch (e) {
  console.warn("Could not read .env.local file", e);
}

async function listFiles() {
  const insforge = createClient({
    baseUrl: process.env.NEXT_PUBLIC_INSFORGE_URL,
    anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY,
  });

  try {
    console.log("Listing objects in resumes bucket...");
    const { data, error } = await insforge.storage.from("resumes").list();
    if (error) {
      throw error;
    }

    console.log("Objects in bucket resumes:");
    console.log(JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("List files failed:", error.message || error);
  }
}

listFiles();
