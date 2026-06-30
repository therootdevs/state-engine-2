export function getDocumentUrl(url: string) {
  if (!url) return '#';

  if (
    url.startsWith('http://') ||
    url.startsWith('https://')
  ) {
    return url;
  }

  const API_URL =
    process.env.NEXT_PUBLIC_API_URL ||
    'http://localhost:5000';

  return `${API_URL}${url.startsWith('/') ? url : `/${url}`}`;
}