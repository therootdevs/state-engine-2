export function safeJsonParse<T = unknown>(
  text: string,
): { ok: true; value: T } | { ok: false; error: string } {
  try {
    return { ok: true, value: JSON.parse(text) as T };
  } catch (error: any) {
    return {
      ok: false,
      error: error?.message || 'Invalid JSON',
    };
  }
}

