const rawApiBaseUrl = (
  import.meta.env.VITE_API_URL as string | undefined
)?.trim();

// Use empty base URL when not configured so same-origin deployments still work.
export const API_BASE_URL = rawApiBaseUrl
  ? rawApiBaseUrl.replace(/\/$/, "")
  : "";

export const buildApiUrl = (path: string): string => {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
};
