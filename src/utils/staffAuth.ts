const STATIC_STAFF_PIN_KEY = 'swad_static_staff_pin';

export interface VerifyStaffPinResult {
  ok: boolean;
  error?: string;
  staffToken?: string;
  isDefaultPin?: boolean;
  isStaticHost?: boolean;
}

export function getBasePrefix(): string {
  const raw = import.meta.env.BASE_URL || '/';
  return raw === '/' ? '' : raw.replace(/\/+$/, '');
}

export function getStaticPreviewPin(): string {
  try {
    const saved = window.localStorage.getItem(STATIC_STAFF_PIN_KEY);
    if (saved && /^\d{4,6}$/.test(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return '1234';
}

export function setStaticPreviewPin(pin: string): void {
  try {
    window.localStorage.setItem(STATIC_STAFF_PIN_KEY, pin);
  } catch {
    // Ignore storage access errors
  }
}

function verifyAgainstStaticPreview(candidate: string): VerifyStaffPinResult {
  const expected = getStaticPreviewPin();
  if (candidate !== expected) {
    return {
      ok: false,
      isStaticHost: true,
      error: 'Incorrect staff PIN. Please try again.',
    };
  }
  return {
    ok: true,
    isStaticHost: true,
    staffToken: 'static-preview',
    isDefaultPin: expected === '1234',
  };
}

async function fetchWithRetry(
  url: string,
  init: RequestInit
): Promise<Response> {
  try {
    const res = await fetch(url, init);
    if (res.status === 502 || res.status === 503 || res.status === 504) {
      await new Promise((r) => window.setTimeout(r, 450));
      return await fetch(url, init);
    }
    return res;
  } catch {
    await new Promise((r) => window.setTimeout(r, 450));
    return await fetch(url, init);
  }
}

export async function verifyStaffPinRequest(
  candidate: string
): Promise<VerifyStaffPinResult> {
  const trimmed = candidate.trim();
  if (!trimmed) {
    return { ok: false, error: 'Enter your staff PIN to continue.' };
  }

  const basePrefix = getBasePrefix();
  const endpoints = basePrefix
    ? [`${basePrefix}/api/staff/verify-pin`, '/api/staff/verify-pin']
    : ['/api/staff/verify-pin'];

  let lastNetworkError = false;

  for (const endpoint of endpoints) {
    try {
      const res = await fetchWithRetry(endpoint, {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ pin: trimmed }),
      });

      const ct = (res.headers.get('content-type') || '').toLowerCase();
      const rawText = await res.text();

      // Static hosting (GitHub Pages / Vite-only preview / HTML SPA fallback)
      if (
        res.status === 404 ||
        res.status === 405 ||
        !ct.includes('application/json')
      ) {
        // Retry once after a short delay in case an external proxy returned HTML during cold start
        if (res.status !== 404 && res.status !== 405) {
          await new Promise((r) => window.setTimeout(r, 500));
          const retryRes = await fetch(endpoint, {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({ pin: trimmed }),
          });
          const retryCt = (retryRes.headers.get('content-type') || '').toLowerCase();
          if (retryCt.includes('application/json')) {
            const retryData = (await retryRes.json()) as {
              ok?: boolean;
              error?: string;
              isDefaultPin?: boolean;
              staffToken?: string;
            };
            if (!retryRes.ok || !retryData.ok) {
              return {
                ok: false,
                error: retryData.error || 'Incorrect staff PIN. Please try again.',
              };
            }
            return {
              ok: true,
              isStaticHost: false,
              isDefaultPin: Boolean(retryData.isDefaultPin),
              staffToken: retryData.staffToken,
            };
          }
        }
        return verifyAgainstStaticPreview(trimmed);
      }

      let data: {
        ok?: boolean;
        error?: string;
        isDefaultPin?: boolean;
        staffToken?: string;
      } = {};
      try {
        data = JSON.parse(rawText);
      } catch {
        return verifyAgainstStaticPreview(trimmed);
      }

      if (!res.ok || !data.ok) {
        return {
          ok: false,
          error: data.error || 'Incorrect staff PIN. Please try again.',
        };
      }

      return {
        ok: true,
        isStaticHost: false,
        isDefaultPin: Boolean(data.isDefaultPin),
        staffToken: data.staffToken,
      };
    } catch {
      lastNetworkError = true;
    }
  }

  // If no backend server is reachable at all (e.g., offline / local static preview),
  // verify cleanly against local preview PIN when user didn't get a server rejection.
  if (lastNetworkError && typeof window !== 'undefined') {
    const isLocalStatic =
      window.location.protocol === 'file:' ||
      window.location.hostname.endsWith('.github.io');
    if (isLocalStatic) {
      return verifyAgainstStaticPreview(trimmed);
    }
  }

  return {
    ok: false,
    error: 'Unable to reach server to verify PIN. Refresh and try again.',
  };
}
