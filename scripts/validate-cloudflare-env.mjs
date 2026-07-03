import fs from "node:fs";
import path from "node:path";

function readEnvFile() {
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) {
    return {};
  }

  const values = {};
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }
    const equalsAt = trimmed.indexOf("=");
    if (equalsAt <= 0) {
      continue;
    }
    const key = trimmed.slice(0, equalsAt).trim();
    const value = trimmed.slice(equalsAt + 1).trim().replace(/^"|"$/g, "");
    values[key] = value;
  }
  return values;
}

const envFile = readEnvFile();
const apiUrl =
  process.env.VITE_ADMIN_API_URL?.trim() ||
  process.env.VITE_API_URL?.trim() ||
  envFile.VITE_ADMIN_API_URL?.trim() ||
  envFile.VITE_API_URL?.trim() ||
  "";

if (!apiUrl) {
  console.error(
    "Cloudflare admin build requires VITE_API_URL or VITE_ADMIN_API_URL."
  );
  process.exit(1);
}

let parsedUrl;
try {
  parsedUrl = new URL(apiUrl);
} catch {
  console.error(`Invalid admin API URL: ${apiUrl}`);
  process.exit(1);
}

const hostname = parsedUrl.hostname.toLowerCase();
const unavailableHosts = new Set(["nexusapi-production-7262.up.railway.app"]);
const isLocalhost =
  hostname === "localhost" ||
  hostname === "127.0.0.1" ||
  hostname === "0.0.0.0" ||
  hostname.endsWith(".local");

if (parsedUrl.protocol !== "https:" || isLocalhost) {
  console.error(
    "Admin production build requires a live HTTPS API URL, not localhost."
  );
  process.exit(1);
}

if (unavailableHosts.has(hostname)) {
  console.warn(
    `Warning: ${hostname} has previously been marked unavailable. The admin UI build will continue, but update VITE_API_URL before deployment if this API is not live.`
  );
}