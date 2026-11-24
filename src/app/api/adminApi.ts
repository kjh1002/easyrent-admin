/**
 * figma.site 디자인이 기대하는 데이터 모양 그대로 백엔드에서 가져오는 얇은 어댑터.
 *
 * 백엔드의 AdminFigmaController 가 변환 책임을 다 가지고 있어서 여기는 단순 fetch + 타입 단언만.
 */
import { api, ApiError } from './client';
import type { Member, Transaction, Contract, Complex, PageType } from '../types';

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string) || '/api/v1';

export interface AdminInfo {
  id: number;
  username: string;
  name: string;
  role: string;
  totpEnabled: boolean;
}

export interface AdminLoginResult {
  mfaRequired: boolean;
  setupRequired?: boolean;
  mfaToken?: string;
  setupToken?: string;
  /** 최종 로그인 성공 여부. 성공 시 서버가 httpOnly 쿠키(access_token)를 Set-Cookie 로 내려준다. */
  loggedIn?: boolean;
  admin?: AdminInfo;
}

export interface Admin2faSetup {
  secret: string;
  otpAuthUrl: string;
}

/** 백엔드 ErrorResponse 의 message 를 뽑아 throw (로그인 실패 사유 노출용). */
async function postAdminAuth(path: string, body: unknown): Promise<AdminLoginResult> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    // 성공 응답의 Set-Cookie(access_token) 를 저장하고, 중간단계 쿠키도 실리도록 include.
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (!res.ok) {
    throw new Error(data?.message || '요청 처리 중 오류가 발생했습니다.');
  }
  return data as AdminLoginResult;
}

/** 관리자 1차 로그인. 2FA 켜져 있으면 mfaRequired=true + mfaToken. */
export function adminLogin(username: string, password: string): Promise<AdminLoginResult> {
  return postAdminAuth('/admin/auth/login', { username, password });
}

/** 관리자 2FA OTP 검증 → accessToken 발급. */
export function adminVerifyOtp(mfaToken: string, otp: string): Promise<AdminLoginResult> {
  return postAdminAuth('/admin/auth/verify-otp', { mfaToken, otp });
}

/** 첫 로그인 2FA 강제 등록 시작 — 셋업 토큰으로 시크릿/otpauth URL 받기. */
export async function adminSetup2faFirst(setupToken: string): Promise<Admin2faSetup> {
  const res = await fetch(`${API_BASE}/admin/auth/2fa/setup-first`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ setupToken }),
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (!res.ok) throw new Error(data?.message || '2FA 설정 시작에 실패했습니다.');
  return data as Admin2faSetup;
}

/** 첫 로그인 2FA 등록 완료 — 셋업 토큰+OTP 검증 → 로그인 완료(Set-Cookie access_token). */
export function adminEnable2faFirst(setupToken: string, otp: string): Promise<AdminLoginResult> {
  return postAdminAuth('/admin/auth/2fa/enable-first', { setupToken, otp });
}

/** 관리자 로그아웃 — 서버가 httpOnly access_token 쿠키를 제거한다. (인증 필요) */
export function adminLogout(): Promise<unknown> {
  return api.post('/admin/auth/logout');
}

/** 현재 로그인 세션 만료 시각(epoch ms). */
export async function fetchAdminSessionExpiresAt(): Promise<number> {
  const me = await api.get<{ sessionExpiresAt: number }>('/admin/auth/me');
  return me.sessionExpiresAt;
}

/** 로그인 연장 — 남은 시간을 다시 1시간으로. 새 만료 시각(epoch ms) 반환. */
export async function extendAdminSession(): Promise<number> {
  const res = await api.post<{ sessionExpiresAt: number }>('/admin/auth/extend');
  return res.sessionExpiresAt;
}

/**
 * 관리자 비밀번호 변경. (인증 필요 — httpOnly 쿠키 자동 첨부)
 *
 * 주의: api.post 는 401/403 응답을 만나면 세션 만료로 간주해 강제 로그아웃시킨다.
 * 그런데 이 엔드포인트는 "현재 비밀번호 불일치" 를 401(ADMIN_LOGIN_FAILED)로 돌려주므로,
 * api.post 를 쓰면 비번만 틀려도 로그아웃돼 버린다. 그래서 여기서는 직접 fetch 하고
 * 401 을 로그아웃이 아니라 사용자에게 보여줄 에러 메시지로 처리한다.
 */
export async function adminChangePassword(
  currentPassword: string,
  newPassword: string,
): Promise<{ message: string }> {
  const res = await fetch(`${API_BASE}/admin/auth/change-password`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (!res.ok) {
    // status 를 보존해 호출부(모달)가 401(현재 비밀번호 불일치)을 필드 인라인 에러로 구분할 수 있게 한다.
    throw new ApiError(res.status, data?.message || '비밀번호 변경에 실패했습니다.', data?.error, data);
  }
  return data as { message: string };
}

export interface AdminBootstrapResponse {
  /** 로그인한 관리자 역할: SUPER_ADMIN | OPERATOR | VIEWER(단지 중간관리자) */
  role?: string;
  members: Member[];
  transactions: Transaction[];
  contracts: Contract[];
  complexes?: Complex[];
}

export function fetchAdminBootstrap(): Promise<AdminBootstrapResponse> {
  return api.get<AdminBootstrapResponse>('/admin/console/bootstrap');
}

/** Header 알림 벨이 기대하는 Notification 형태 (백엔드 AdminConsoleNotificationResponse 와 1:1). */
export interface AdminNotification {
  id: string;
  type: 'contract' | 'transaction' | 'member' | 'system';
  title: string;
  description: string;
  time: string;
  read: boolean;
  navigateTo: PageType;
}

/** 운영 알림 피드 — 최근 계약 검수대기 / 결제 실패 / 신규 가입. */
export function fetchAdminNotifications(): Promise<AdminNotification[]> {
  return api.get<AdminNotification[]>('/admin/console/notifications');
}

// ── 쓰기 액션 ─────────────────────────────────────────────────────────────
// 백엔드 AdminConsoleController 의 figma-호환 쓰기 엔드포인트를 호출하는 얇은 어댑터.

export type MemberStatusValue = 'active' | 'suspended' | 'withdrawn';

/** 회원 상태 변경 (active | suspended | withdrawn). */
export function updateMemberStatus(memberCode: string, status: MemberStatusValue): Promise<unknown> {
  return api.patch(`/admin/console/members/${encodeURIComponent(memberCode)}/status`, { status });
}

/** 계약서 파일 미리보기용 단기(5분) 서명 URL 발급. 호출 시 백엔드에 열람 감사 로그가 남는다. */
export interface ContractFileUrlResponse {
  url: string | null;
  available: boolean;
  expiresInSeconds?: number;
}

export function fetchContractFileUrl(
  contractId: string,
  type: 'lease' | 'business' | 'extension' = 'lease',
): Promise<ContractFileUrlResponse> {
  return api.get<ContractFileUrlResponse>(
    `/admin/console/contracts/${encodeURIComponent(contractId)}/file-url?type=${type}`,
  );
}

/** figma contract id("C00000001")에서 숫자 계약 ID 추출. */
export function contractNumericId(figmaContractId: string): number {
  const digits = figmaContractId.replace(/[^0-9]/g, '');
  return digits ? parseInt(digits, 10) : NaN;
}

export interface LandlordAccountResponse {
  accountNumber: string;
}

/**
 * 임대인 계좌번호 전체 값 조회.
 *
 * 목록/부트스트랩 응답에는 마스킹 값(landlordAccountMasked)만 들어 있고, 전체 값은 이 API 로만 나간다.
 * 호출 시 백엔드가 PII 열람 감사 로그(LANDLORD_ACCOUNT)를 남기므로 프론트에서 recordPiiAccess 를 중복 호출하지 않는다.
 */
export function fetchLandlordAccount(contractId: string): Promise<LandlordAccountResponse> {
  const id = contractNumericId(contractId);
  return api.get<LandlordAccountResponse>(`/admin/contracts/${id}/landlord-account`);
}

/** 계약 수동 검수 승인. 코멘트 선택. */
export function approveContract(contractId: string, comment?: string): Promise<unknown> {
  return api.post(
    `/admin/console/contracts/${encodeURIComponent(contractId)}/approve`,
    comment ? { comment } : {},
  );
}

export function deleteContract(contractId: string, reason: string): Promise<unknown> {
  return api.delete(`/admin/contracts/${contractNumericId(contractId)}`, { reason });
}

/** 계약 수동 검수 반려. 사유 필수. */
export function rejectContract(contractId: string, reason: string): Promise<unknown> {
  return api.post(`/admin/console/contracts/${encodeURIComponent(contractId)}/reject`, { reason });
}

/** 결제 강제 취소 (임대인 송금 전만 가능). 사유 선택. */
export function cancelTransaction(
  transactionId: string,
  reason?: string,
  pgAlreadyCanceled = false, // 다날이 메일 요청으로 이미 취소한 '취소 요청' 건 — 다날 API 호출 없이 마무리
): Promise<unknown> {
  return api.post(
    `/admin/console/transactions/${encodeURIComponent(transactionId)}/cancel`,
    { ...(reason ? { reason } : {}), ...(pgAlreadyCanceled ? { pgAlreadyCanceled: true } : {}) },
  );
}

// ── 민감정보(PII) 열람 감사 ────────────────────────────────────────────────
// 상세화면에서 블러 처리된 민감 섹션을 열람할 때 백엔드에 감사 로그를 남긴다. (PIPA 대응)

/** PII 열람 대상 유형 — 백엔드 AdminLog.PiiTargetType 과 1:1. */
export type PiiTargetType =
  | 'PAYMENT_DETAIL'
  | 'MEMBER_DETAIL'
  | 'CONTRACT'
  | 'LANDLORD_ACCOUNT'
  | 'TENANT_INFO'
  | 'MEMBER_EXPORT'
  | 'CONTRACT_EXPORT'
  | 'TRANSACTION_EXPORT';

export interface PiiAccessResult {
  recorded: boolean;
}

/**
 * 민감정보 열람 감사 기록.
 *
 * 어떤 관리자가 / 어떤 대상 데이터를(targetType+targetId) / 언제 열람했는지 서버에 남긴다.
 * IP·User-Agent·관리자명은 서버가 요청 컨텍스트에서 채운다.
 */
export function recordPiiAccess(
  targetType: PiiTargetType,
  targetId: string,
  fields?: string[],
): Promise<PiiAccessResult> {
  return api.post<PiiAccessResult>('/admin/audit/pii-access', { targetType, targetId, fields });
}

export interface MarketingSmsRequest {
  subject: string;
  message: string;
  sendToAll: boolean;
  targetMemberCodes?: string[];
}

export interface MarketingSmsResult {
  targetCount: number;
  text: string;
}

/** 광고 문자 미리보기 — 발송 없이 대상 수와 (광고)·수신거부 문구가 붙은 최종 본문. */
export function previewMarketingSms(body: MarketingSmsRequest): Promise<MarketingSmsResult> {
  return api.post<MarketingSmsResult>('/admin/notifications/marketing-sms/preview', body);
}

/** 광고 문자 발송 (광고성 수신 동의 회원만, 21시~08시 거부). */
export function sendMarketingSms(body: MarketingSmsRequest): Promise<MarketingSmsResult> {
  return api.post<MarketingSmsResult>('/admin/notifications/marketing-sms', body);
}

export function revealMember(memberCode: string): Promise<Member> {
  return api.get<Member>(`/admin/console/members/${encodeURIComponent(memberCode)}/pii`);
}

export function exportTransactionCards(
  ids: string[],
): Promise<{ rows: { id: string; cardNumber?: string | null; approvalNumber?: string | null }[] }> {
  return api.post('/admin/console/export/transactions', { ids });
}

export function exportMembers(): Promise<{ members: Member[] }> {
  return api.get<{ members: Member[] }>('/admin/console/export/members');
}

/** 엑셀 내보내기 감사 기록. 기록되지 않으면 예외를 던져 호출부가 내보내기를 중단하게 한다. */
export async function recordExport(
  targetType: 'MEMBER_EXPORT' | 'CONTRACT_EXPORT' | 'TRANSACTION_EXPORT',
  rows: Record<string, unknown>[],
): Promise<void> {
  const { recorded } = await recordPiiAccess(targetType, `rows=${rows.length}`, Object.keys(rows[0] ?? {}));
  if (!recorded) throw new Error('감사 로그를 기록하지 못했습니다.');
}

// ── 빅스페이먼츠 이체확인증(송금 증빙) ─────────────────────────────────────────
// 백엔드 AdminPaymentController(/api/v1/admin/payments/{numericId}/...) 를 호출한다.
// 프론트의 transaction.id 는 figma 포맷("T0000000001") 이므로 숫자 결제 ID 로 변환해 사용.

/** figma transaction id("T0000000001")에서 숫자 결제 ID 추출. */
export function paymentNumericId(figmaTransactionId: string): number {
  const digits = figmaTransactionId.replace(/[^0-9]/g, '');
  return digits ? parseInt(digits, 10) : NaN;
}

export interface ReceiptUploadUrlResponse {
  uploadUrl: string;
  fileUrl: string;
  objectName: string;
  expiresAt: string;
}

/** 이체확인증 업로드용 Presigned URL 발급 (계약서 업로드와 동일 패턴). */
export function fetchReceiptUploadUrl(
  transactionId: string,
  fileName: string,
): Promise<ReceiptUploadUrlResponse> {
  const id = paymentNumericId(transactionId);
  const q = fileName ? `?fileName=${encodeURIComponent(fileName)}` : '';
  return api.get<ReceiptUploadUrlResponse>(`/admin/payments/${id}/receipt-upload-url${q}`);
}

/**
 * 발급받은 PAR uploadUrl 로 파일을 직접 PUT 업로드 (OCI 비공개 버킷).
 * api client 를 쓰지 않는 이유: 외부(OCI) URL 이고 Authorization 헤더가 붙으면 안 되기 때문.
 */
export async function uploadFileToUrl(uploadUrl: string, file: File): Promise<void> {
  const res = await fetch(uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': file.type || 'application/octet-stream' },
    body: file,
  });
  if (!res.ok) {
    throw new Error('파일 업로드에 실패했습니다. 잠시 후 다시 시도해주세요.');
  }
}

export interface TransferCompleteResponse {
  message: string;
  paymentId: number;
  contractId: number;
  contractStatus: string;
  transferredAt: string;
  hasReceipt: boolean;
  bigsPaymentCode: string | null;
  receiptUploadedAt: string | null;
}

/** 송금 실패 처리 — 사용자에게 계좌 확인 알림이 발송된다. */
export function failTransfer(
  transactionId: string,
  reason: string,
): Promise<{ transferFailedAt: string }> {
  return api.post(`/admin/payments/${paymentNumericId(transactionId)}/transfer-fail`, { reason });
}

/** 송금 완료 처리 (+ 선택 이체확인증 URL/결제코드 첨부). */
export function completeTransfer(
  transactionId: string,
  body?: { transferReceiptUrl?: string; bigsPaymentCode?: string },
): Promise<TransferCompleteResponse> {
  const id = paymentNumericId(transactionId);
  return api.patch<TransferCompleteResponse>(`/admin/payments/${id}/transfer-complete`, body ?? {});
}

export interface TransferSheetItem {
  bankCode: string;
  accountNumber: string;
  accountHolder: string;
  amount: number;
  merchantName: string;
  receiverContent: string;
  clientNote: string;
}

/** 빅스페이먼츠 복수이체 양식 행 조회 (최대 10건, 계좌번호 평문 — 백엔드가 결제별 PII 열람 감사 로그를 남긴다). */
export function fetchTransferSheet(transactionIds: string[]): Promise<{ items: TransferSheetItem[] }> {
  return api.post<{ items: TransferSheetItem[] }>('/admin/payments/transfer-sheet', {
    paymentIds: transactionIds.map(paymentNumericId),
  });
}

export interface ReceiptAttachResponse {
  message: string;
  paymentId: number;
  hasReceipt: boolean;
  bigsPaymentCode: string | null;
  receiptUploadedAt: string | null;
}

/** 이미 송금완료된 결제에 이체확인증/결제코드 나중 첨부(교체). 최소 하나 필요. */
export function attachReceipt(
  transactionId: string,
  body: { transferReceiptUrl?: string; bigsPaymentCode?: string },
): Promise<ReceiptAttachResponse> {
  const id = paymentNumericId(transactionId);
  return api.patch<ReceiptAttachResponse>(`/admin/payments/${id}/receipt`, body);
}

export interface ReceiptUrlResponse {
  url: string | null;
  available: boolean;
  expiresInSeconds?: number;
  bigsPaymentCode?: string | null;
}

/** 이체확인증 열람용 단기 서명 URL 발급. 호출 시 백엔드에 열람 감사 로그가 남는다. */
export function fetchReceiptUrl(transactionId: string): Promise<ReceiptUrlResponse> {
  const id = paymentNumericId(transactionId);
  return api.get<ReceiptUrlResponse>(`/admin/payments/${id}/receipt-url`);
}

export interface TransferOperators {
  enabled: boolean;
  operators: string[];
}

/** 빅스 이체 요청자(TA 사용자) 이름 목록과 연동 활성 여부. */
export function fetchTransferOperators(): Promise<TransferOperators> {
  return api.get<TransferOperators>('/admin/payments/transfer/operators');
}

export interface BigsTransferRegisterResponse {
  message: string;
  transferRequestId: number;
  bigsRequestId: string;
  amount: number;
  bankCode: string;
}

/** 빅스페이먼츠 이체 등록 (접수 단계 — 실제 송금 결과는 웹훅으로 자동 반영된다). */
export function registerBigsTransfer(
  transactionId: string,
  operator?: string,
): Promise<BigsTransferRegisterResponse> {
  return api.post<BigsTransferRegisterResponse>(
    `/admin/payments/${paymentNumericId(transactionId)}/transfer/register`,
    operator ? { operator } : undefined,
  );
}

export function releaseBigsTransfer(transactionId: string): Promise<{ released: number }> {
  return api.post<{ released: number }>(
    `/admin/payments/${paymentNumericId(transactionId)}/transfer/release`,
  );
}

/** 서버 현황판 — 모니터링 서버가 15초마다 보내는 요약. 수집이 끊기면 { stale: true } 만 온다. */
export interface OpsStatus {
  stale?: boolean;
  ts?: number;
  targets?: { job: string; instance: string; up: boolean }[];
  app?: Record<string, { rps?: number; err5m?: number; latencyMs?: number; heap?: number; uptimeSec?: number; dbConn?: number }>;
  host?: Record<string, { cpu?: number; mem?: number; disk?: number }>;
  mysql?: { connections?: number | null };
  redis?: { clients?: number | null };
  watch?: { ok: boolean; detail?: string; subscribers?: number; alarms?: { name: string; enabled: boolean; state: string }[] };
}

export function fetchOpsStatus(): Promise<OpsStatus> {
  return api.get<OpsStatus>('/admin/ops/status');
}

// ── 관리자 계정 관리 (SUPER_ADMIN) ──────────────────────────────────────────
export type AdminRole = 'SUPER_ADMIN' | 'OPERATOR' | 'VIEWER';

export interface AdminAccount {
  id: number;
  username: string;
  name: string;
  role: AdminRole;
  totpEnabled: boolean;
  enabled: boolean;
  lastLoginAt: string | null;
  complexId?: number | null;
}

export const fetchAdminAccounts = () => api.get<AdminAccount[]>('/admin/accounts');
export const fetchMyAdminId = () => api.get<{ id: number }>('/admin/auth/me').then((m) => m.id);
export const createAdminAccount = (body: { username: string; password: string; name: string; role: AdminRole; complexId?: number | null }) =>
  api.post<AdminAccount>('/admin/accounts', body);
export const updateAdminRole = (id: number, role: AdminRole) => api.patch(`/admin/accounts/${id}/role`, { role });
export const setAdminEnabled = (id: number, enabled: boolean) => api.patch(`/admin/accounts/${id}/enabled`, { enabled });
export const resetAdminPassword = (id: number, newPassword: string) =>
  api.post(`/admin/accounts/${id}/reset-password`, { newPassword });

export const updateAdminComplex = (id: number, complexId: number | null) => api.patch(`/admin/accounts/${id}/complex`, { complexId });
export const createComplex = (body: { name: string; address?: string }) => api.post<Complex>('/admin/complexes', body);
export const updateComplex = (id: number, body: { name: string; address?: string }) => api.patch<Complex>(`/admin/complexes/${id}`, body);
export const assignContractComplex = (contractId: string, complexId: number | null) =>
  api.patch(`/admin/contracts/${contractNumericId(contractId)}/complex`, { complexId });
