const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

/** 인증 만료/실패 시 App 에서 강제 로그아웃 처리하도록 발사하는 글로벌 이벤트. */
export const AUTH_EXPIRED_EVENT = 'admin:auth-expired';

export function getStoredToken(): string | null {
  return localStorage.getItem('adminToken');
}

export function setStoredToken(token: string): void {
  localStorage.setItem('adminToken', token);
}

export function clearStoredToken(): void {
  localStorage.removeItem('adminToken');
}

/** JWT exp 클레임 검증. 만료/파싱 실패 시 true. */
export function isTokenExpired(token: string | null): boolean {
  if (!token) return true;
  try {
    const payload = JSON.parse(atob(token.split('.')[1] || ''));
    if (typeof payload.exp !== 'number') return true;
    // exp 는 초 단위, Date.now() 는 ms 단위 — 10초 클럭 스큐 여유.
    return payload.exp * 1000 < Date.now() - 10_000;
  } catch {
    return true;
  }
}

function notifyAuthExpired(): void {
  clearStoredToken();
  localStorage.removeItem('adminLoggedIn');
  localStorage.removeItem('adminName');
  window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
}

/** 백엔드 ErrorResponse(`{ error, message, ... }`)를 담는 에러. message 는 사용자에게 그대로 노출 가능. */
export class ApiError extends Error {
  status: number;
  code?: string;
  body?: any;
  constructor(status: number, message: string, code?: string, body?: any) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.body = body;
  }
}

/** 응답 본문(JSON ErrorResponse 우선)에서 사람이 읽을 메시지를 뽑아 ApiError 로 변환. */
function buildApiError(status: number, text: string): ApiError {
  let message = `요청 처리 중 오류가 발생했습니다. (${status})`;
  let code: string | undefined;
  let body: any;
  if (text) {
    try {
      body = JSON.parse(text);
      if (body && typeof body.message === 'string' && body.message.trim()) {
        message = body.message.trim();
      }
      if (body && typeof body.error === 'string') code = body.error;
    } catch {
      message = text.slice(0, 200);
    }
  }
  return new ApiError(status, message, code, body);
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getStoredToken();
  // 요청 전 만료 체크 — 만료된 토큰으로 호출하지 않고 즉시 강제 로그아웃.
  if (token && isTokenExpired(token)) {
    notifyAuthExpired();
    throw new Error('API 401: token expired');
  }
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
    ...options,
  });
  if (res.status === 401 || res.status === 403) {
    notifyAuthExpired();
    const text = await res.text().catch(() => '');
    throw new Error(`API ${res.status}: ${text}`);
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`API ${res.status}: ${text}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : ({} as T);
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined }),
  delete: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'DELETE', body: body ? JSON.stringify(body) : undefined }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
};
