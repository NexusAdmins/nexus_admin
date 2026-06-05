const apiUrl =
  process.env.VITE_ADMIN_API_URL?.trim() || process.env.VITE_API_URL?.trim() || "";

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
const isLocalhost =
  hostname === "localhost" ||
  hostname === "127.0.0.1" ||
  hostname === "0.0.0.0" ||
  hostname.endsWith(".local");

if (parsedUrl.protocol !== "https:" || isLocalhost) {
  console.error(
    "Cloudflare admin build requires a live HTTPS API URL, not localhost."
  );
  process.exit(1);
}

