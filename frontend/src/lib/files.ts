export function getDocumentUrl(url: string) {
  if (!url) return '#';

  if (
    url.startsWith('http://') ||
    url.startsWith('https://')
  ) {
    return url;
  }

  const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    'http://localhost:5000/api/v1';

  return `${API_BASE_URL}${url.startsWith('/') ? url : `/${url}`}`;
}