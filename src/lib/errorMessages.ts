/**
 * Translates technical / network / HTTP errors into calm, clear Indonesian messages
 * so students and teachers never see raw English browser errors like "Failed to fetch".
 */
export function formatFriendlyError(
  err: unknown,
  fallback = 'Terjadi kendala saat memuat data. Silakan coba lagi.'
): string {
  const raw = extractErrorMessage(err).trim();
  if (!raw) return fallback;

  const lower = raw.toLowerCase();

  // Network / Offline errors
  if (
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    lower.includes('network error') ||
    lower.includes('load failed') ||
    lower.includes('err_internet_disconnected') ||
    lower.includes('err_network') ||
    lower.includes('err_connection') ||
    lower.includes('fetch failed') ||
    lower.includes('network request failed')
  ) {
    return 'Koneksi internet terganggu. Periksa jaringan Anda lalu coba lagi.';
  }

  // Timeout / Abort errors
  if (
    lower.includes('aborterror') ||
    lower.includes('the user aborted') ||
    lower.includes('signal is aborted') ||
    lower.includes('timed out') ||
    lower.includes('timeout')
  ) {
    return 'Waktu koneksi habis. Silakan coba lagi beberapa saat.';
  }

  // HTTP 401 Unauthorized
  if (
    /\b401\b/.test(lower) ||
    lower.includes('unauthorized') ||
    lower.includes('jwt expired') ||
    lower.includes('invalid jwt') ||
    lower.includes('session expired')
  ) {
    return 'Sesi Anda telah berakhir. Silakan masuk kembali untuk melanjutkan.';
  }

  // HTTP 403 Forbidden
  if (/\b403\b/.test(lower) || lower.includes('forbidden')) {
    return 'Akses ditolak. Anda tidak memiliki izin untuk tindakan ini.';
  }

  // HTTP 429 Rate Limit
  if (
    /\b429\b/.test(lower) ||
    lower.includes('too many requests') ||
    lower.includes('rate limit')
  ) {
    return 'Terlalu banyak permintaan dalam waktu singkat. Mohon tunggu sebentar lalu coba lagi.';
  }

  // HTTP 5xx Server Errors
  if (
    /\b50[0234]\b/.test(lower) ||
    lower.includes('internal server error') ||
    lower.includes('bad gateway') ||
    lower.includes('service unavailable') ||
    lower.includes('gateway timeout')
  ) {
    return 'Server sedang sibuk atau mengalami gangguan sementara. Silakan coba lagi nanti.';
  }

  // JSON / Syntax / Type errors (raw JS technical errors)
  if (
    lower.includes('unexpected token') ||
    lower.includes('syntaxerror') ||
    lower.includes('typeerror') ||
    lower.includes('referenceerror') ||
    lower.includes('json.parse') ||
    lower.includes('is not valid json')
  ) {
    return fallback;
  }

  return raw;
}

function extractErrorMessage(err: unknown): string {
  if (typeof err === 'string') return err;
  if (err instanceof Error) return err.message || '';
  if (err && typeof err === 'object') {
    const obj = err as Record<string, unknown>;
    if (typeof obj.message === 'string') return obj.message;
    if (typeof obj.error === 'string') return obj.error;
    if (typeof obj.status === 'number') return `HTTP ${obj.status}`;
  }
  return '';
}
