const DEFAULT_PUBLIC_API_URL = 'http://localhost:8080';

export function getServerApiBaseUrl() {
  return process.env.BACKEND_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_PUBLIC_API_URL;
}

export function getClientApiBaseUrl() {
  if (typeof window === 'undefined') {
    return getServerApiBaseUrl();
  }
  return process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_PUBLIC_API_URL;
}

