const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

/** 인증 만료/실패 시 App 에서 강제 로그아웃 처리하도록 발사하는 글로벌 이벤트. */
export const AUTH_EXPIRED_EVENT = 'admin:auth-expired';

/**
 * 액세스 토큰은 httpOnly 쿠키(access_token)에 있어 JS 가 읽을 수 없다.
 * 여기서는 서버 401 응답 기반으로만 세션 만료를 감지하고,
 * UI 힌트 플래그(adminLoggedIn/adminName)만 정리 후 이벤트를 발사한다.
 */
function notifyAuthExpired(): void {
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
  // 502/503/504 는 대개 배포·재시작 중인 nginx 의 HTML 응답 — 본문은 사용자에게 보여주지 않는다.
  let message =
    status >= 502 && status <= 504
      ? '서버가 잠시 응답하지 않습니다. 잠시 후 다시 시도해 주세요.'
      : `요청 처리 중 오류가 발생했습니다. (${status})`;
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
      /* JSON 이 아닌 본문(HTML 에러 페이지 등)은 노출하지 않는다 */
    }
  }
  return new ApiError(status, message, code, body);
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    // 액세스 토큰이 httpOnly 쿠키라 모든 요청에 쿠키를 자동 첨부한다.
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });
  // 403 은 로그인은 유효하지만 권한이 없는 경우(단지 중간관리자) — 로그아웃시키지 않고 오류로만 알린다.
  if (res.status === 401) {
    notifyAuthExpired();
    throw buildApiError(res.status, await res.text().catch(() => ''));
  }
  if (!res.ok) {
    throw buildApiError(res.status, await res.text().catch(() => ''));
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
