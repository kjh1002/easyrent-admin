import React, { useState } from 'react';
import { X, AlertCircle, ChevronRight } from 'lucide-react';
import type { Transaction } from '../types';
import { mockMembers } from '../data/mockData';
import { cancelTransaction } from '../api/adminApi';
import { MemberDetailPage } from './MemberDetailPage';
import { RevealGuard } from './RevealGuard';

interface TransactionDetailModalProps {
  transaction: Transaction;
  onClose: () => void;
}

export function TransactionDetailModal({ transaction, onClose }: TransactionDetailModalProps) {
  const member = mockMembers.find(m => m.code === transaction.memberCode);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [showMemberDetail, setShowMemberDetail] = useState(false);

  React.useEffect(() => {
    const handleEscKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showCancelConfirm) {
          setShowCancelConfirm(false);
        } else if (showMemberDetail) {
          setShowMemberDetail(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleEscKey);
    return () => window.removeEventListener('keydown', handleEscKey);
  }, [showCancelConfirm, showMemberDetail, onClose]);

  // 백엔드가 계약서/결제에서 실제 분해 금액을 내려줌. 누락 시에만 합계 기준 보정.
  const monthlyRent = transaction.rentAmount ?? 0;
  const managementFee = transaction.managementFee ?? 0;
  const serviceFee = transaction.serviceFee ?? Math.max(transaction.amount - monthlyRent - managementFee, 0);

  const handleCancelPayment = async () => {
    try {
      await cancelTransaction(transaction.id);
      transaction.status = 'failed';
      alert('결제가 취소되었습니다.');
      setShowCancelConfirm(false);
      onClose();
    } catch (e) {
      alert('결제 취소에 실패했습니다. 이미 임대인에게 송금 완료된 결제는 취소할 수 없습니다.');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <span className="bg-blue-50 px-3 py-1.5 rounded-md text-blue-600 text-[13px]">결제 완료</span>;
      case 'pending':
        return <span className="bg-amber-50 px-3 py-1.5 rounded-md text-amber-600 text-[13px]">결제 대기</span>;
      case 'failed':
        return <span className="bg-red-50 px-3 py-1.5 rounded-md text-red-600 text-[13px]">결제 실패</span>;
      case 'transfer_pending':
        return <span className="bg-sky-50 px-3 py-1.5 rounded-md text-sky-600 text-[13px]">송금대기</span>;
      case 'inspection_pending':
        return <span className="bg-amber-50 px-3 py-1.5 rounded-md text-amber-700 text-[13px]">검수대기</span>;
      case 'registering':
        return <span className="bg-violet-50 px-3 py-1.5 rounded-md text-violet-600 text-[13px]">등록중</span>;
      case 'unpaid':
        return <span className="bg-red-50 px-3 py-1.5 rounded-md text-red-600 text-[13px]">미결제</span>;
      case 'transferring':
        return <span className="bg-blue-50 px-3 py-1.5 rounded-md text-blue-600 text-[13px]">송금중</span>;
      case 'cancelled':
        return <span className="bg-gray-100 px-3 py-1.5 rounded-md text-gray-500 text-[13px]">취소됨</span>;
      case 'transfer_failed':
        return <span className="bg-rose-50 px-3 py-1.5 rounded-md text-rose-600 text-[13px]">송금 실패</span>;
      default:
        return <span className="bg-gray-100 px-3 py-1.5 rounded-md text-gray-600 text-[13px]">{status}</span>;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
      <div 
        className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 헤더 */}
        <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <h2 className="text-[17px] text-gray-900">거래 상세 내역</h2>
            <span className="text-[12px] text-gray-400 font-mono">#{transaction.id}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 rounded-md transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 bg-gray-50 hide-scrollbar">
          <div className="p-6">
            {/* 금액 및 상태 */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 mb-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-[12px] text-gray-400 mb-1">총 결제 금액</p>
                  <p className="text-[28px] text-gray-900 tracking-tight">{transaction.amount.toLocaleString()}원</p>
                </div>
                {getStatusBadge(transaction.status)}
              </div>
              <div className="flex items-center gap-4 text-[13px] text-gray-500">
                <span>회원코드: <span className="text-gray-700 font-mono">{transaction.memberCode}</span></span>
                <span>회원명: <span className="text-gray-700">{member?.name || '-'}</span></span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* 왼쪽 */}
              <div className="space-y-5">
                <div className="bg-white rounded-lg p-5 border border-gray-200">
                  <h3 className="text-[14px] text-gray-900 mb-4 pb-3 border-b border-gray-100">결제 정보</h3>
                  <div className="space-y-2.5 text-[13px]">
                    <div className="flex justify-between"><span className="text-gray-500">결제 유형</span><span className="text-gray-900">{transaction.paymentType || '-'}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">승인 일시</span><span className="text-gray-900">{transaction.date}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">월세 납부일</span><span className="text-gray-900">{transaction.paymentDay || '-'}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">다음 결제일</span><span className="text-gray-900">{transaction.nextPaymentDate || '-'}</span></div>
                    {transaction.memo && (
                      <div className="flex justify-between items-start pt-2 border-t border-gray-50">
                        <span className="text-gray-500">메모</span>
                        <span className="text-gray-900 text-right">{transaction.memo}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-lg p-5 border border-gray-200">
                  <h3 className="text-[14px] text-gray-900 mb-4 pb-3 border-b border-gray-100">결제 수단</h3>
                  <RevealGuard
                    targetType="PAYMENT_DETAIL"
                    targetId={transaction.id}
                    fields={['paymentMethod', 'cardNumber', 'approvalNumber']}
                    label="결제 수단(카드정보)"
                  >
                    <div className="space-y-2.5 text-[13px]">
                      <div className="flex justify-between"><span className="text-gray-500">결제 방법</span><span className="text-gray-900">{transaction.paymentMethod || '-'}</span></div>
                      <div className="flex justify-between"><span className="text-gray-500">카드 번호</span><span className="text-gray-900 font-mono">{transaction.cardNumber}</span></div>
                      <div className="flex justify-between"><span className="text-gray-500">승인번호</span><span className="text-gray-900 font-mono">{transaction.approvalNumber || '-'}</span></div>
                    </div>
                  </RevealGuard>
                </div>

                <div className="bg-white rounded-lg p-5 border border-gray-200">
                  <h3 className="text-[14px] text-gray-900 mb-4 pb-3 border-b border-gray-100">금액 상세</h3>
                  <div className="space-y-2.5 text-[13px]">
                    <div className="flex justify-between"><span className="text-gray-500">월세</span><span className="text-gray-900">{monthlyRent.toLocaleString()}원</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">관리비</span><span className="text-gray-900">{managementFee.toLocaleString()}원</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">수수료 (3.5%)</span><span className="text-gray-900">{serviceFee.toLocaleString()}원</span></div>
                  </div>
                  <div className="pt-3 mt-3 border-t border-gray-100">
                    <div className="flex justify-between items-center">
                      <span className="text-[13px] text-gray-900">총 결제 금액</span>
                      <span className="text-[17px] text-blue-600">{transaction.amount.toLocaleString()}원</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 오른쪽 */}
              <div className="space-y-5">
                <div className="w-full bg-white rounded-lg p-5 border border-gray-200 group">
                  <button
                    onClick={() => setShowMemberDetail(true)}
                    className="w-full flex items-center justify-between mb-4 pb-3 border-b border-gray-100 text-left hover:text-blue-600 transition-colors"
                  >
                    <h3 className="text-[14px] text-gray-900 flex items-center gap-1.5">
                      임차인 정보
                      <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
                    </h3>
                  </button>
                  <RevealGuard
                    targetType="TENANT_INFO"
                    targetId={transaction.id}
                    fields={['name', 'email', 'phone', 'address']}
                    label="임차인 정보"
                  >
                    <div className="space-y-2.5 text-[13px]">
                      <div className="flex justify-between"><span className="text-gray-500">이름</span><span className="text-gray-900">{member?.name || '-'}</span></div>
                      <div className="flex justify-between"><span className="text-gray-500">이메일</span><span className="text-gray-900">{member?.email || '-'}</span></div>
                      <div className="flex justify-between"><span className="text-gray-500">전화번호</span><span className="text-gray-900">{member?.phone || '-'}</span></div>
                      <div className="flex justify-between items-start">
                        <span className="text-gray-500">주소</span>
                        <span className="text-gray-900 text-right max-w-xs">{transaction.tenantAddress || '-'}</span>
                      </div>
                    </div>
                  </RevealGuard>
                </div>

                <div className="bg-white rounded-lg p-5 border border-gray-200">
                  <h3 className="text-[14px] text-gray-900 mb-4 pb-3 border-b border-gray-100">수취인 정보</h3>
                  <RevealGuard
                    targetType="LANDLORD_ACCOUNT"
                    targetId={transaction.id}
                    fields={['payeeName', 'payeeBank', 'payeeAccount']}
                    label="수취인(임대인) 계좌"
                  >
                    <div className="space-y-2.5 text-[13px]">
                      <div className="flex justify-between gap-3"><span className="text-gray-500 flex-shrink-0">이름</span><span className="text-gray-900 text-right break-all min-w-0">{transaction.payeeName || '-'}</span></div>
                      <div className="flex justify-between gap-3"><span className="text-gray-500 flex-shrink-0">은행</span><span className="text-gray-900 text-right break-all min-w-0">{transaction.payeeBank || '-'}</span></div>
                      <div className="flex justify-between items-start gap-3"><span className="text-gray-500 flex-shrink-0 whitespace-nowrap">계좌번호</span><span className="text-gray-900 font-mono text-right break-all min-w-0">{transaction.payeeAccount || '-'}</span></div>
                    </div>
                  </RevealGuard>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 하단 */}
        {transaction.status === 'pending' && (
          <div className="border-t border-gray-200 px-6 py-4 flex justify-end gap-2 flex-shrink-0">
            <button
              onClick={onClose}
              className="px-5 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors text-[13px]"
            >
              닫기
            </button>
            <button
              onClick={() => setShowCancelConfirm(true)}
              className="px-5 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-[13px]"
            >
              결제 취소
            </button>
          </div>
        )}

        {showCancelConfirm && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setShowCancelConfirm(false)}>
            <div className="bg-white rounded-xl max-w-sm w-full p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
              <div className="flex flex-col items-center text-center space-y-3">
                <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-red-500" />
                </div>
                <div>
                  <h3 className="text-[16px] text-gray-900 mb-1">결제를 취소하시겠습니까?</h3>
                  <p className="text-[12px] text-gray-400">
                    결제 ID: {transaction.id}<br />
                    금액: {transaction.amount.toLocaleString()}원
                  </p>
                </div>
                <div className="flex gap-2 w-full pt-1">
                  <button
                    onClick={() => setShowCancelConfirm(false)}
                    className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors text-[13px]"
                  >
                    취소
                  </button>
                  <button
                    onClick={handleCancelPayment}
                    className="flex-1 px-4 py-2.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-[13px]"
                  >
                    확인
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {showMemberDetail && member && (
          <MemberDetailPage
            memberCode={member.code}
            onBack={() => setShowMemberDetail(false)}
            isModal={true}
          />
        )}
      </div>
    </div>
  );
}
