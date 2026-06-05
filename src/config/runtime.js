const LOCAL_ADMIN_API_URL = "http://localhost:5000/api";
const API_URL_KEYS = ["VITE_API_URL", "VITE_ADMIN_API_URL"];

function normalizeBaseUrl(url) {
  return String(url).trim().replace(/\/+$/, "");
}

function getConfiguredBaseUrl() {
  for (const key of API_URL_KEYS) {
    const value = import.meta.env[key]?.trim();
    if (value) {
      return normalizeBaseUrl(value);
    }
  }

  return "";
}

export function getAdminApiBaseUrl() {
  const configuredUrl = getConfiguredBaseUrl();

  if (configuredUrl) {
    return configuredUrl;
  }

  if (import.meta.env.DEV) {
    return LOCAL_ADMIN_API_URL;
  }

  throw new Error(
    "Set VITE_API_URL (or VITE_ADMIN_API_URL) to your live API domain for the Cloudflare Pages admin panel, for example https://api.your-domain.com/api."
  );
}
