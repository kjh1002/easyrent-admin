import React, { useState } from 'react';
import { askConfirm, askPrompt, showAlert } from './AppDialog';
import { X, AlertCircle, ChevronRight, Upload, FileText, CheckCircle2, Loader2 } from 'lucide-react';
import { transferStatus, type Transaction } from '../types';
import { mockMembers, isViewer } from '../data/mockData';
import { failTransfer,
  cancelTransaction,
  completeTransfer,
  attachReceipt,
  fetchReceiptUploadUrl,
  fetchReceiptUrl,
  uploadFileToUrl,
} from '../api/adminApi';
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

  // ── 빅스페이먼츠 이체확인증(송금 증빙) 상태 — 액션 후 즉시 반영 위해 로컬 미러링 ──────────────
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [bigsCode, setBigsCode] = useState('');
  const [receiptBusy, setReceiptBusy] = useState(false);
  const [canComplete, setCanComplete] = useState(!!transaction.canCompleteTransfer);
  const [transferDone, setTransferDone] = useState(!!transaction.transferCompleted);
  const [hasReceipt, setHasReceipt] = useState(!!transaction.hasReceipt);
  const [savedCode, setSavedCode] = useState<string | null>(transaction.bigsPaymentCode ?? null);
  const [uploadedAt, setUploadedAt] = useState<string | null>(transaction.receiptUploadedAt ?? null);
  const [failedAt, setFailedAt] = useState<string | null>(transaction.transferFailedAt ?? null);
  const [failReason, setFailReason] = useState<string | null>(transaction.transferFailReason ?? null);

  const handleFailTransfer = async () => {
    const reason = (await askPrompt('송금 실패 사유를 입력해주세요. (예: 계좌번호 오류, 예금주 불일치)'))?.trim();
    if (!reason) return;
    if (transaction.bigsTransferStatus === 'REGISTERED' && !await askConfirm('이체가 등록되어 대기 중인 건입니다.\n이체가 실패했거나 삭제된 것을 확인한 경우에만 진행하세요. 대기 중인 이체가 남아 있으면 나중에 송금될 수 있습니다.\n계속할까요?')) return;
    if (!await askConfirm('송금 실패로 처리하면 사용자가 계좌를 수정하기 전까지 이 계약은 결제할 수 없고, 사용자에게 송금 실패·계좌 수정 요청 알림이 갑니다.\n결제(카드)는 자동으로 취소되지 않습니다. 환불하려면 처리 후 이 창 위쪽의 결제 취소를 누르세요. 진행할까요?')) return;
    setReceiptBusy(true);
    try {
      const res = await failTransfer(transaction.id, reason);
      transaction.transferFailedAt = String(res.transferFailedAt).replace('T', ' ').slice(0, 19);
      transaction.transferFailReason = reason;
      transaction.canCompleteTransfer = false;
      showAlert("송금 실패 처리했습니다. 사용자에게 계좌 수정 요청 알림을 보냈습니다.\n환불하려면 이 창 위쪽의 결제 취소를 누르세요.");
      onClose();
    } catch (e) {
      showAlert(e instanceof Error ? e.message : '송금 실패 처리에 실패했습니다.');
    } finally {
      setReceiptBusy(false);
    }
  };

  // 파일이 선택돼 있으면 업로드하고 저장용 fileUrl 반환. 없으면 undefined.
  const uploadReceiptIfNeeded = async (): Promise<string | undefined> => {
    if (!receiptFile) return undefined;
    const { uploadUrl, fileUrl } = await fetchReceiptUploadUrl(transaction.id, receiptFile.name);
    await uploadFileToUrl(uploadUrl, receiptFile);
    return fileUrl;
  };

  const applyReceiptResult = (res: {
    hasReceipt: boolean;
    bigsPaymentCode: string | null;
    receiptUploadedAt: string | null;
  }) => {
    // prop 객체도 갱신 — 목록(mockTransactions live binding) 재오픈 시 반영.
    transaction.hasReceipt = res.hasReceipt;
    transaction.bigsPaymentCode = res.bigsPaymentCode;
    transaction.receiptUploadedAt = res.receiptUploadedAt;
    setHasReceipt(res.hasReceipt);
    setSavedCode(res.bigsPaymentCode);
    setUploadedAt(res.receiptUploadedAt);
    setReceiptFile(null);
    setBigsCode('');
  };

  const handleCompleteTransfer = async () => {
    setReceiptBusy(true);
    try {
      const fileUrl = await uploadReceiptIfNeeded();
      const body: { transferReceiptUrl?: string; bigsPaymentCode?: string } = {};
      if (fileUrl) body.transferReceiptUrl = fileUrl;
      if (bigsCode.trim()) body.bigsPaymentCode = bigsCode.trim();
      const res = await completeTransfer(
        transaction.id,
        Object.keys(body).length ? body : undefined,
      );
      transaction.canCompleteTransfer = false;
      transaction.transferCompleted = true;
      transaction.transferFailedAt = null;
      setFailedAt(null);
      setCanComplete(false);
      setTransferDone(true);
      applyReceiptResult(res);
      showAlert('송금 완료 처리되었습니다.');
    } catch (e) {
      showAlert(e instanceof Error ? e.message : '송금 완료 처리에 실패했습니다.');
    } finally {
      setReceiptBusy(false);
    }
  };

  const handleAttachReceipt = async () => {
    if (!receiptFile && !bigsCode.trim()) {
      showAlert('이체확인증 파일 또는 이체 거래번호를 입력해주세요.');
      return;
    }
    setReceiptBusy(true);
    try {
      const fileUrl = await uploadReceiptIfNeeded();
      const body: { transferReceiptUrl?: string; bigsPaymentCode?: string } = {};
      if (fileUrl) body.transferReceiptUrl = fileUrl;
      if (bigsCode.trim()) body.bigsPaymentCode = bigsCode.trim();
      const res = await attachReceipt(transaction.id, body);
      applyReceiptResult(res);
      showAlert('이체확인증이 첨부되었습니다.');
    } catch (e) {
      showAlert(e instanceof Error ? e.message : '이체확인증 첨부에 실패했습니다.');
    } finally {
      setReceiptBusy(false);
    }
  };

  const handleViewReceipt = async () => {
    try {
      const res = await fetchReceiptUrl(transaction.id);
      if (res.available && res.url) {
        window.open(res.url, '_blank', 'noopener');
      } else {
        showAlert('이체확인증을 불러올 수 없습니다.');
      }
    } catch {
      showAlert('이체확인증 열람에 실패했습니다.');
    }
  };

  // 파일/결제코드 입력 폼 (송금완료·첨부·교체 공용).
  const receiptInputs = (
    <div className="space-y-2.5">
      <label className="flex items-center gap-2 px-3 py-2.5 border border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-400 transition-colors text-[13px] text-gray-600">
        <Upload className="w-4 h-4 text-gray-400" />
        <span className="truncate">{receiptFile ? receiptFile.name : '이체확인증 파일 선택 (선택)'}</span>
        <input
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.heic,.pdf,image/*,application/pdf"
          className="hidden"
          disabled={receiptBusy}
          onChange={(e) => setReceiptFile(e.target.files?.[0] ?? null)}
        />
      </label>
      <input
        type="text"
        value={bigsCode}
        disabled={receiptBusy}
        onChange={(e) => setBigsCode(e.target.value)}
        placeholder="이체 거래번호 (선택)"
        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-[13px] text-gray-900 focus:outline-none focus:border-blue-400"
      />
    </div>
  );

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
      showAlert('결제가 취소되었습니다.');
      setShowCancelConfirm(false);
      onClose();
    } catch (e) {
      showAlert('결제 취소에 실패했습니다. 이미 임대인에게 송금 완료된 결제는 취소할 수 없습니다.');
    }
  };

  // 다날 취소 요청 메일 양식 (CPID / 원거래일자 / TID / 승인번호 / 원거래금액 / 취소요청금액). 전액 취소만 지원.
  const danalMailText = [
    '안녕하세요, 노드코퍼레이션입니다.',
    '아래 거래 건의 결제 취소를 요청드립니다.',
    '',
    `CPID: ${transaction.cpid ?? ''}`,
    `원거래일자: ${transaction.date.slice(0, 10)}`,
    `TID: ${transaction.approvalNumber ?? ''}`,
    `승인번호: ${transaction.cardApprovalNumber ?? ''}`,
    `원거래금액: ${transaction.amount.toLocaleString()}원`,
    `취소요청금액: ${transaction.amount.toLocaleString()}원 (전액)`,
    '',
    '감사합니다.',
  ].join('\n');

  const finishCancel = async (pgAlreadyCanceled: boolean) => {
    if (pgAlreadyCanceled && !await askConfirm('다날에서 이 결제가 실제로 취소된 것을 확인하셨나요?\n다날 API 호출 없이 취소 완료 처리하고 사용자에게 취소 알림을 보냅니다.')) return;
    try {
      await cancelTransaction(transaction.id, undefined, pgAlreadyCanceled);
      showAlert('결제가 취소되었습니다. 사용자에게 취소 알림이 발송됩니다.');
      window.location.reload();
    } catch (e) {
      showAlert('다날 취소에 실패했습니다. 다날 요청 문구를 복사해 메일로 취소를 요청하세요.');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <span className="bg-blue-50 px-3 py-1.5 rounded-md text-blue-600 text-[13px]">송금 완료</span>;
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
        return <span className="bg-blue-50 px-3 py-1.5 rounded-md text-blue-600 text-[13px]">송금 필요</span>;
      case 'cancelled':
        return <span className="bg-gray-100 px-3 py-1.5 rounded-md text-gray-500 text-[13px]">취소됨</span>;
      case 'transfer_failed':
        return <span className="bg-rose-50 px-3 py-1.5 rounded-md text-rose-600 text-[13px]">송금 실패</span>;
      case 'cancel_requested':
        return <span className="bg-red-500 px-3 py-1.5 rounded-md text-white text-[13px]">취소 요청</span>;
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
                {getStatusBadge(transferStatus(transaction))}
              </div>
              {['cancel_requested', 'transfer_failed'].includes(transferStatus(transaction)) && (
                <div className="mb-3 rounded-lg border border-red-200 bg-red-50 p-4 space-y-3">
                  <p className="text-[13px] text-red-700">
                    {transaction.transferFailedAt
                      ? `임대인 송금에 실패해 환불이 필요한 건입니다 (실패 처리 ${transaction.transferFailedAt}${transaction.transferFailReason ? ` · 사유: ${transaction.transferFailReason}` : ''}). 먼저 결제 취소를 누르고, 안 되면 아래 문구로 다날에 메일을 보내세요.`
                      : `사용자가 취소를 요청했지만 다날 취소가 실패한 건입니다${transaction.cancelRequestedAt ? ` (요청 ${transaction.cancelRequestedAt})` : ''}. 임대인 송금은 막혀 있습니다. 먼저 취소를 재시도하고, 안 되면 아래 문구로 다날에 메일을 보내세요.`}
                  </p>
                  <pre className="whitespace-pre-wrap rounded bg-white border border-red-100 p-3 text-[12px] text-gray-700 font-mono">{danalMailText}</pre>
                  <div className="flex flex-wrap gap-2" hidden={isViewer()}>
                    <button onClick={() => finishCancel(false)} className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 text-[13px]">{transaction.transferFailedAt ? '결제 취소' : '취소 재시도'}</button>
                    <button onClick={() => navigator.clipboard.writeText(danalMailText).then(() => showAlert('복사되었습니다.'))} className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-[13px]">다날 요청 문구 복사</button>
                    <button onClick={() => finishCancel(true)} className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-[13px]">다날 취소 확인 후 완료 처리</button>
                  </div>
                </div>
              )}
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
                    {transaction.type === 'payment' && (
                      <div className="flex justify-between"><span className="text-gray-500">정산 방식</span><span className={transaction.preSettlement ? 'text-orange-600' : 'text-gray-900'}>{transaction.preSettlement ? '선정산' : '일반정산'}</span></div>
                    )}
                    {transaction.type === 'payment' && (
                      <div className="flex justify-between"><span className="text-gray-500">송금 예정일</span><span className="text-gray-900">{transaction.dueDate || '-'}</span></div>
                    )}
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
                      <div className="flex justify-between"><span className="text-gray-500">승인번호</span><span className="text-gray-900 font-mono">{transaction.cardApprovalNumber || '-'}</span></div>
                      <div className="flex justify-between"><span className="text-gray-500">다날 거래번호</span><span className="text-gray-900 font-mono">{transaction.approvalNumber || '-'}</span></div>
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
                    fields={['name', 'depositorName', 'email', 'phone', 'address']}
                    label="임차인 정보"
                  >
                    <div className="space-y-2.5 text-[13px]">
                      <div className="flex justify-between"><span className="text-gray-500">이름</span><span className="text-gray-900">{member?.name || '-'}</span></div>
                      <div className="flex justify-between"><span className="text-gray-500">입금자명</span><span className="text-gray-900">{transaction.depositorName || '-'}</span></div>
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

                {/* 송금 증빙 (빅스페이먼츠 이체확인증) */}
                {!isViewer() && (canComplete || transferDone) && (
                  <div className="bg-white rounded-lg p-5 border border-gray-200">
                    <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
                      <h3 className="text-[14px] text-gray-900">송금 증빙</h3>
                      {transferDone && (
                        <span className="flex items-center gap-1 text-[12px] text-blue-600">
                          <CheckCircle2 className="w-4 h-4" /> 송금 완료
                        </span>
                      )}
                    </div>

                    {hasReceipt ? (
                      // 증빙 있음: 결제코드 + 이체확인증 보기 + 교체
                      <div className="space-y-3">
                        <div className="space-y-2.5 text-[13px]">
                          <div className="flex justify-between"><span className="text-gray-500">이체 거래번호</span><span className="text-gray-900 font-mono">{savedCode || '-'}</span></div>
                          {uploadedAt && (
                            <div className="flex justify-between"><span className="text-gray-500">첨부일시</span><span className="text-gray-900">{uploadedAt}</span></div>
                          )}
                        </div>
                        <button
                          onClick={handleViewReceipt}
                          className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-[13px]"
                        >
                          <FileText className="w-4 h-4" /> 이체확인증 보기
                        </button>
                        <details className="pt-1">
                          <summary className="text-[12px] text-gray-400 cursor-pointer hover:text-gray-600">증빙 교체</summary>
                          <div className="mt-3 space-y-3">
                            {receiptInputs}
                            <button
                              onClick={handleAttachReceipt}
                              disabled={receiptBusy}
                              className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-[13px] disabled:opacity-60"
                            >
                              {receiptBusy && <Loader2 className="w-4 h-4 animate-spin" />} 증빙 교체
                            </button>
                          </div>
                        </details>
                      </div>
                    ) : canComplete ? (
                      // 송금 대기: 증빙(선택) 첨부 + 송금완료 처리
                      <div className="space-y-3">
                        {failedAt && (
                          <div className="p-3 bg-rose-50 border border-rose-100 rounded-lg text-[12px] text-rose-700 space-y-1">
                            <p>송금 실패 처리됨 · {failedAt}</p>
                            {failReason && <p>사유: {failReason}</p>}
                            <p className="text-rose-500">이전 방식으로 실패 처리된 건입니다. 아래 버튼을 다시 누르면 사용자는 계좌를 수정하기 전까지 결제할 수 없습니다.</p>
                          </div>
                        )}
                        {!failedAt && (
                          <>
                            <p className="text-[12px] text-gray-400">
                              이체확인증/이체 거래번호는 선택입니다. 없이도 송금완료 처리할 수 있고 나중에 첨부할 수 있습니다.
                            </p>
                            {receiptInputs}
                            <button
                              onClick={handleCompleteTransfer}
                              disabled={receiptBusy}
                              className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-[13px] disabled:opacity-60"
                            >
                              {receiptBusy && <Loader2 className="w-4 h-4 animate-spin" />} 송금 완료 처리
                            </button>
                          </>
                        )}
                        <button
                          onClick={handleFailTransfer}
                          disabled={receiptBusy}
                          className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 bg-white border border-rose-200 text-rose-600 rounded-lg hover:bg-rose-50 transition-colors text-[13px] disabled:opacity-60"
                        >
                          송금 실패 처리
                        </button>
                      </div>
                    ) : (
                      // 송금완료됐지만 증빙 없음: 나중 첨부
                      <div className="space-y-3">
                        <p className="text-[12px] text-gray-400">아직 첨부된 이체확인증이 없습니다.</p>
                        {receiptInputs}
                        <button
                          onClick={handleAttachReceipt}
                          disabled={receiptBusy}
                          className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-[13px] disabled:opacity-60"
                        >
                          {receiptBusy && <Loader2 className="w-4 h-4 animate-spin" />} 이체확인증 첨부
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 하단 */}
        {!isViewer() && transaction.status === 'pending' && (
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
