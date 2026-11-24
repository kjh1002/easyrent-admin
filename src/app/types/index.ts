export type ContractStatus = 'pending' | 'approved' | 'rejected';

export type PageType = 'dashboard' | 'members' | 'transactions' | 'today-transfers' | 'cancel-requests' | 'contracts' | 'member-detail' | 'ops-status' | 'admin-accounts' | 'complexes';

/**
 * 회원 상태.
 * - active: 정상 / suspended: 관리자 직권 정지(로그인 차단) / withdrawn: 탈퇴
 */
export type MemberStatus = 'active' | 'suspended' | 'withdrawn';

export interface Member {
  code: string;
  name: string;
  email: string;
  phone: string;
  status: MemberStatus;
  joinDate: string;
  birthDate?: string;
  loginType?: 'email' | 'naver' | 'kakao';
  withdrawalDate?: string;
  marketingAgreed?: boolean;
}

export const transferStatus = (tx: Transaction): Transaction['status'] => {
  if (tx.type === 'refund') return 'cancelled';
  if (tx.status !== 'completed') return tx.status;
  if (tx.cancelRequested) return 'cancel_requested';
  if (tx.transferCompleted) return 'completed';
  return tx.transferFailedAt ? 'transfer_failed' : 'transferring';
};

export const isCancelRequested = (tx: Transaction): boolean => transferStatus(tx) === 'cancel_requested';

export const isTodayTransfer = (tx: Transaction): boolean => {
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
  return transferStatus(tx) === 'transferring' && !!tx.dueDate && tx.dueDate <= today;
};

export interface Transaction {
  id: string;
  memberCode: string;
  amount: number;
  date: string;
  // 핵심 3상태(백엔드 bootstrap)에 더해, Figma Make UI 가 표시하는 세부 상태들을 포함(superset).
  status:
    | 'completed'
    | 'pending'
    | 'failed'
    | 'transfer_pending'
    | 'inspection_pending'
    | 'registering'
    | 'unpaid'
    | 'transferring'
    | 'cancelled'
    | 'cancel_requested'
    | 'transfer_failed';
  cardNumber: string;
  memo?: string;
  type: 'payment' | 'refund';

  // 거래 상세 모달용 확장 필드 (백엔드 bootstrap 이 채워줌)
  paymentType?: string; // "정기 결제 (매월 자동)"
  approvalNumber?: string; // PG 승인번호
  cardApprovalNumber?: string | null;
  paymentMethod?: string; // "하나은행 신용카드"
  paymentDay?: string; // "매월 5일"
  nextPaymentDate?: string; // "yyyy-MM-dd"
  rentAmount?: number; // 월세
  managementFee?: number; // 관리비
  serviceFee?: number; // 수수료
  tenantAddress?: string; // "우리집 (서울특별시 ...)"
  depositorName?: string;
  preSettlement?: boolean;
  dueDate?: string;
  payeeName?: string; // 수취인(예금주)
  payeeBank?: string; // 수취 은행
  payeeAccount?: string; // 수취 계좌번호

  // 빅스페이먼츠 송금/이체확인증 증빙 상태 (백엔드 bootstrap 이 채워줌)
  canCompleteTransfer?: boolean; // 송금완료 처리 가능한 대기 상태 (계약 TRANSFERRING)
  transferCompleted?: boolean; // 임대인 송금 완료됨
  transferFailedAt?: string | null;
  transferFailReason?: string | null;
  hasReceipt?: boolean; // 이체확인증 파일 첨부됨
  bigsPaymentCode?: string | null; // 빅스페이먼츠 결제코드
  receiptUploadedAt?: string | null; // 증빙 첨부 시각
  bigsTransferStatus?: 'REGISTERED' | 'SUCCESS' | 'FAILED' | 'CANCELED' | null;
  bigsTransferFailReason?: string | null;

  // 사용자 취소 요청이 다날 취소 실패로 보류된 건 — 취소 재시도 또는 다날 메일 요청 대상
  cancelRequested?: boolean;
  cancelRequestedAt?: string | null;
  cpid?: string | null; // 다날 CPID (cancelRequested 건에만)
}

export interface Complex {
  id: number;
  name: string;
  address?: string | null;
}

export interface Contract {
  id: string;
  complexId?: number | null;
  memberCode: string;
  contractType: 'lease' | 'extension' | 'business';
  lessorName: string;
  lesseeName: string;
  propertyAddress: string;
  monthlyRent: number;
  managementFee: number;
  contractStartDate: string;
  contractEndDate: string;
  submittedAt: string;
  status: ContractStatus;
  reviewedAt?: string;
  rejectReason?: string;
  fileName: string;
  businessFileName?: string | null;
  extensionFileName?: string | null;
  /**
   * 검수 단계: PENDING | AUTO_PASSED | AUTO_FAILED | MANUAL_APPROVED | MANUAL_REJECTED
   * AUTO_FAILED = 수동 검수 대상(승인/반려 가능), AUTO_PASSED = AI 자동 승인.
   */
  reviewStage?: string;

  // ── 검수 상세 모달용 사용자 입력 항목 (백엔드 AdminConsoleContractResponse 와 1:1) ──

  /** 입금 은행명 */
  landlordBankName?: string | null;
  /** 예금주명 (임대인과 다를 수 있음) */
  landlordDepositorName?: string | null;
  /** 임대인 계좌번호 — 마스킹 값. 전체 값은 fetchLandlordAccount() 로만 조회(감사 로그 기록됨). */
  landlordAccountMasked?: string | null;
  /** 임대인 연락처 — 마스킹 값 */
  landlordPhone?: string | null;
  /** 상세주소 (예: 104동 102호) */
  propertyAddressDetail?: string | null;
  /** 주소 별칭 원값: home | store | etc */
  propertyAddressAlias?: string | null;
  /** 납부 유형: RECURRING(정기) | ONE_TIME(1회) */
  paymentType?: string | null;
  /** 정기 납부일 (1~28) */
  paymentDay?: number | null;
  /** 다음 납부 예정일 (yyyy-MM-dd) */
  nextPaymentDate?: string | null;
  /** 계약서 상 월세 (실제 청구 월세와 다를 수 있음). 미입력 시 null. */
  contractRentAmount?: number | null;
  /** 사업자 여부 */
  isCorporate?: boolean | null;
  /** 계약 연장 여부 */
  isExtended?: boolean | null;
}