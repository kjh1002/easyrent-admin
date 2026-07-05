export type ContractStatus = 'pending' | 'approved' | 'rejected';

export type PageType = 'dashboard' | 'members' | 'transactions' | 'contracts' | 'member-detail';

/**
 * 회원 상태.
 * - active: 정상 / suspended: 관리자 직권 정지(로그인 차단) / dormant: 미접속 자동 휴면 / withdrawn: 탈퇴
 * 정지(suspended)와 휴면(dormant)은 다른 개념. 관리자는 정지/활성/탈퇴만 설정 가능(휴면은 시스템 자동).
 */
export type MemberStatus = 'active' | 'suspended' | 'dormant' | 'withdrawn';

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
}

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
    | 'transfer_failed';
  cardNumber: string;
  memo?: string;
  type: 'payment' | 'refund';

  // 거래 상세 모달용 확장 필드 (백엔드 bootstrap 이 채워줌)
  paymentType?: string; // "정기 결제 (매월 자동)"
  approvalNumber?: string; // PG 승인번호
  paymentMethod?: string; // "하나은행 신용카드"
  paymentDay?: string; // "매월 5일"
  nextPaymentDate?: string; // "yyyy-MM-dd"
  rentAmount?: number; // 월세
  managementFee?: number; // 관리비
  serviceFee?: number; // 수수료
  tenantAddress?: string; // "우리집 (서울특별시 ...)"
  payeeName?: string; // 수취인(예금주)
  payeeBank?: string; // 수취 은행
  payeeAccount?: string; // 수취 계좌번호

  // 빅스페이먼츠 송금/이체확인증 증빙 상태 (백엔드 bootstrap 이 채워줌)
  canCompleteTransfer?: boolean; // 송금완료 처리 가능한 대기 상태 (계약 TRANSFERRING)
  transferCompleted?: boolean; // 임대인 송금 완료됨
  hasReceipt?: boolean; // 이체확인증 파일 첨부됨
  bigsPaymentCode?: string | null; // 빅스페이먼츠 결제코드
  receiptUploadedAt?: string | null; // 증빙 첨부 시각
}

export interface Contract {
  id: string;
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
  /**
   * 검수 단계: PENDING | AUTO_PASSED | AUTO_FAILED | MANUAL_APPROVED | MANUAL_REJECTED
   * AUTO_FAILED = 수동 검수 대상(승인/반려 가능), AUTO_PASSED = AI 자동 승인.
   */
  reviewStage?: string;
}