const LOCAL_ADMIN_API_URL = "https://nexusapi-production-7262.up.railway.app/api";
const API_URL_KEYS = ["VITE_API_URL", "VITE_ADMIN_API_URL"];
const LOCAL_URL_PATTERN = /^https?:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.2)(:\d+)?(\/|$)/i;

function normalizeBaseUrl(url) {
  return String(url).trim().replace(/\/+$/, "");
}

function isLocalUrl(url) {
  return LOCAL_URL_PATTERN.test(normalizeBaseUrl(url));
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
    if (!import.meta.env.DEV && isLocalUrl(configuredUrl)) {
      throw new Error(
        "Production admin panel must not use a localhost API URL. Set VITE_API_URL or VITE_ADMIN_API_URL to your live API domain."
      );
    }
    return configuredUrl;
  }

  if (import.meta.env.DEV) {
    return LOCAL_ADMIN_API_URL;
  }

  throw new Error(
    "Set VITE_API_URL (or VITE_ADMIN_API_URL) to your live API domain for the production admin panel."
  );
}
