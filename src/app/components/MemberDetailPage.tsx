import React, { useState } from 'react';
import { ArrowLeft, CreditCard, FileText, AlertCircle, CheckCircle, X, XCircle, Eye, ShieldAlert } from 'lucide-react';
import { mockMembers, mockTransactions, mockContracts, isViewer } from '../data/mockData';
import { updateMemberStatus, revealMember } from '../api/adminApi';
import type { Member } from '../types';
import { TransactionDetailModal } from './TransactionDetailModal';
import { RevealGuard } from './RevealGuard';
import type { Transaction } from '../types';

interface MemberDetailPageProps {
  memberCode: string;
  onBack: () => void;
  isModal?: boolean;
}

export function MemberDetailPage({ memberCode, onBack, isModal = false }: MemberDetailPageProps) {
  const [revealed, setRevealed] = useState<Member | null>(null);
  const [revealing, setRevealing] = useState(false);
  const member = mockMembers.find(m => m.code === memberCode);
  const [showSuspendConfirm, setShowSuspendConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

  React.useEffect(() => {
    if (!isModal) return;
    
    const handleEscKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showSuspendConfirm) {
          setShowSuspendConfirm(false);
        } else if (showDeleteConfirm) {
          setShowDeleteConfirm(false);
        } else if (selectedTransaction) {
          setSelectedTransaction(null);
        } else {
          onBack();
        }
      }
    };
    window.addEventListener('keydown', handleEscKey);
    return () => window.removeEventListener('keydown', handleEscKey);
  }, [isModal, showSuspendConfirm, showDeleteConfirm, selectedTransaction, onBack]);

  if (!member) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">회원을 찾을 수 없습니다.</p>
        <button
          onClick={onBack}
          className="mt-4 px-5 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors text-[13px]"
        >
          돌아가기
        </button>
      </div>
    );
  }

  const memberTransactions = mockTransactions
    .filter(tx => tx.memberCode === memberCode)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const memberContracts = mockContracts.filter(c => c.memberCode === memberCode);

  const handleRevealMember = async () => {
    setRevealing(true);
    try {
      setRevealed(await revealMember(memberCode));
    } catch (e) {
      const reason = e instanceof Error && e.message ? e.message : '다시 시도해주세요.';
      alert(`개인정보 열람에 실패했습니다.\n${reason}`);
    } finally {
      setRevealing(false);
    }
  };

  const handleSuspend = async () => {
    try {
      await updateMemberStatus(memberCode, 'suspended');
      if (member) member.status = 'suspended';
      alert('회원이 정지되었습니다. 해당 계정은 로그인이 차단됩니다.');
      setShowSuspendConfirm(false);
    } catch (e) {
      const reason = e instanceof Error && e.message ? e.message : '다시 시도해주세요.';
      alert(`회원 정지에 실패했습니다.\n${reason}`);
    }
  };

  const handleDelete = async () => {
    try {
      await updateMemberStatus(memberCode, 'withdrawn');
      if (member) member.status = 'withdrawn';
      alert('회원 탈퇴 처리가 완료되었습니다.');
      setShowDeleteConfirm(false);
      onBack();
    } catch (e) {
      const reason = e instanceof Error && e.message ? e.message : '다시 시도해주세요.';
      alert(`회원 탈퇴 처리에 실패했습니다.\n${reason}`);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <span className="bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded text-[12px]">활성</span>;
      case 'suspended':
        return <span className="bg-amber-50 text-amber-600 px-2 py-0.5 rounded text-[12px]">정지</span>;
      case 'dormant':
        return <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded text-[12px]">휴면</span>;
      case 'withdrawn':
        return <span className="bg-gray-100 text-gray-500 px-2 py-0.5 rounded text-[12px]">탈퇴</span>;
      default:
        return null;
    }
  };

  const getTxIconClass = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-blue-50 text-blue-500';
      case 'pending': return 'bg-amber-50 text-amber-500';
      case 'failed': return 'bg-red-50 text-red-500';
      case 'transfer_pending': return 'bg-sky-50 text-sky-500';
      case 'inspection_pending': return 'bg-amber-50 text-amber-600';
      case 'registering': return 'bg-violet-50 text-violet-500';
      case 'unpaid': return 'bg-red-50 text-red-500';
      case 'transferring': return 'bg-blue-50 text-blue-500';
      case 'cancelled': return 'bg-gray-100 text-gray-400';
      case 'transfer_failed': return 'bg-rose-50 text-rose-500';
      default: return 'bg-gray-100 text-gray-400';
    }
  };

  const getTxStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <span className="px-2 py-0.5 rounded text-[11px] bg-emerald-50 text-emerald-600">완료</span>;
      case 'pending':
        return <span className="px-2 py-0.5 rounded text-[11px] bg-amber-50 text-amber-600">대기중</span>;
      case 'failed':
        return <span className="px-2 py-0.5 rounded text-[11px] bg-red-50 text-red-600">실패</span>;
      case 'transfer_pending':
        return <span className="px-2 py-0.5 rounded text-[11px] bg-sky-50 text-sky-600">송금대기</span>;
      case 'inspection_pending':
        return <span className="px-2 py-0.5 rounded text-[11px] bg-amber-50 text-amber-700">검수대기</span>;
      case 'registering':
        return <span className="px-2 py-0.5 rounded text-[11px] bg-violet-50 text-violet-600">등록중</span>;
      case 'unpaid':
        return <span className="px-2 py-0.5 rounded text-[11px] bg-red-50 text-red-600">미결제</span>;
      case 'transferring':
        return <span className="px-2 py-0.5 rounded text-[11px] bg-blue-50 text-blue-600">송금 필요</span>;
      case 'cancelled':
        return <span className="px-2 py-0.5 rounded text-[11px] bg-gray-100 text-gray-500">취소됨</span>;
      case 'transfer_failed':
        return <span className="px-2 py-0.5 rounded text-[11px] bg-rose-50 text-rose-600">송금 실패</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[11px] bg-gray-100 text-gray-500">{status}</span>;
    }
  };

  const getLoginTypeBadge = (loginType?: string) => {
    if (!loginType) return <span className="text-gray-400">-</span>;
    
    switch (loginType) {
      case 'naver':
        return <span className="bg-[#03c75a] text-white px-2.5 py-0.5 rounded text-[11px]">네이버</span>;
      case 'kakao':
        return <span className="bg-[#fee500] text-[#000000] px-2.5 py-0.5 rounded text-[11px]">카카오</span>;
      case 'email':
        return <span className="bg-blue-50 text-blue-600 px-2.5 py-0.5 rounded text-[11px]">이메일</span>;
      default:
        return <span className="text-gray-400">{loginType}</span>;
    }
  };

  const contentJSX = (
    <>
      {/* 헤더 */}
      {isModal ? (
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h1 className="text-[22px] text-gray-900 tracking-[-0.3px]">회원 상세 정보</h1>
            <p className="text-[13px] text-gray-400 mt-1">회원의 상세 정보 및 활동 내역을 확인하세요.</p>
          </div>
          <button
            onClick={onBack}
            className="p-1.5 hover:bg-gray-200 rounded-md transition-colors text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      ) : (
        <div className="mb-6 flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-1.5 hover:bg-white rounded-md transition-colors text-gray-400 hover:text-gray-600 border border-transparent hover:border-gray-200"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-[22px] text-gray-900 tracking-[-0.3px]">회원 상세 정보</h1>
            <p className="text-[13px] text-gray-400 mt-1">회원의 상세 정보 및 활동 내역을 확인하세요.</p>
          </div>
        </div>
      )}
      
      {/* 프로필 카드 */}
      <div className="bg-white rounded-xl p-6 mb-5 border border-gray-200/80">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 bg-[#335FFF] rounded-xl flex items-center justify-center text-white">
              <span className="text-[22px]">{member.name.charAt(0)}</span>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-[18px] text-gray-900">{member.name}</h2>
                {getStatusBadge(member.status)}
              </div>
              <div className="space-y-0.5">
                <p className="text-[12px] text-gray-400 flex items-center gap-2">
                  <span className="w-14 uppercase tracking-wider text-gray-400">Code</span>
                  <span className="font-mono text-gray-600">{member.code}</span>
                </p>
                <p className="text-[12px] text-gray-400 flex items-center gap-2">
                  <span className="w-14 uppercase tracking-wider text-gray-400">Joined</span>
                  <span className="font-mono text-gray-600">{member.joinDate}</span>
                </p>
                {member.status === 'withdrawn' && member.withdrawalDate && (
                  <p className="text-[12px] text-red-400 flex items-center gap-2">
                    <span className="w-14 uppercase tracking-wider">Left</span>
                    <span className="font-mono">{member.withdrawalDate}</span>
                  </p>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex gap-2 w-full md:w-auto">
            {(member.status === 'active' || member.status === 'dormant') && (
              <button hidden={isViewer()}
                onClick={() => setShowSuspendConfirm(true)}
                className="flex-1 md:flex-none px-4 py-2 bg-white border border-amber-200 text-amber-600 rounded-lg hover:bg-amber-50 transition-colors text-[13px]"
              >
                계정 정지
              </button>
            )}
            {member.status !== 'withdrawn' && (
              <button hidden={isViewer()}
                onClick={() => setShowDeleteConfirm(true)}
                className="flex-1 md:flex-none px-4 py-2 bg-white border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors text-[13px]"
              >
                회원 탈퇴
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        {/* 로그인 정보 */}
        <div className="bg-white rounded-xl border border-gray-200/80 p-6">
          <h3 className="text-[14px] text-gray-900 mb-4">로그인 정보</h3>
          <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
            <span className="text-[13px] text-gray-500">소셜 로그인</span>
            {getLoginTypeBadge(member.loginType || 'naver')}
          </div>
        </div>

        {/* 기본 정보 */}
        <div className="bg-white rounded-xl border border-gray-200/80 p-6">
          <h3 className="text-[14px] text-gray-900 mb-4">기본 정보</h3>
          <div className="space-y-3">
            {[
              { label: '이름', value: member.name || '정보 없음' },
              { label: '이메일', value: (revealed ?? member).email || '정보 없음' },
              { label: '휴대폰 번호', value: (revealed ?? member).phone || '정보 없음' },
              { label: '생년월일', value: (revealed ?? member).birthDate || '정보 없음' },
            ].map((item) => (
              <div key={item.label} className="flex justify-between items-center py-1.5 border-b border-gray-50 last:border-0">
                <span className="text-[13px] text-gray-500">{item.label}</span>
                <span className="text-[13px] text-gray-900">{item.value}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <p className="flex items-center gap-1 text-[11px] text-gray-400">
              <ShieldAlert className="w-3 h-3" />
              {revealed ? '전체 정보 열람 기록됨' : '전체 정보는 열람 시 감사 로그가 기록됩니다'}
            </p>
            {!revealed && !isViewer() && (
              <button
                type="button"
                onClick={handleRevealMember}
                disabled={revealing}
                className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-[12px] disabled:opacity-60"
              >
                <Eye className="w-3.5 h-3.5" />
                {revealing ? '불러오는 중…' : '열람'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 계약서 정보 */}
      <div className="bg-white rounded-xl border border-gray-200/80 mb-5 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-500" />
            <h3 className="text-[14px] text-gray-900">계약서 정보</h3>
          </div>
          <span className="text-[11px] text-gray-400">{memberContracts.length}건</span>
        </div>
        {memberContracts.length === 0 ? (
          <div className="p-10 text-center">
            <FileText className="w-6 h-6 text-gray-300 mx-auto mb-2" />
            <p className="text-[13px] text-gray-500">등록된 계약서가 없습니다</p>
          </div>
        ) : (
          <RevealGuard
            targetType="CONTRACT"
            targetId={member.code}
            fields={['propertyAddress', 'monthlyRent', 'contractType']}
            label="계약서 정보"
          >
          <div className="divide-y divide-gray-50">
            {memberContracts.map((contract) => (
              <div key={contract.id} className="px-5 py-4 hover:bg-gray-50/50 transition-colors">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`px-1.5 py-0.5 rounded text-[10px] uppercase tracking-wide ${
                      contract.contractType === 'lease' ? 'bg-blue-50 text-blue-600' : 
                      contract.contractType === 'extension' ? 'bg-violet-50 text-violet-600' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {contract.contractType === 'lease' ? 'Lease' : contract.contractType === 'extension' ? 'Extension' : 'Business'}
                    </span>
                    <p className="text-[13px] text-gray-900">{contract.propertyAddress}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[11px] ${
                    contract.status === 'approved'
                      ? 'bg-emerald-50 text-emerald-600'
                      : contract.status === 'pending'
                      ? 'bg-amber-50 text-amber-600'
                      : 'bg-red-50 text-red-600'
                  }`}>
                    {contract.status === 'approved' ? '승인' : contract.status === 'pending' ? '대기중' : '반려'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-gray-400">제출일: {contract.submittedAt}</span>
                  <span className="text-gray-700">월세 {contract.monthlyRent.toLocaleString()}원</span>
                </div>
              </div>
            ))}
          </div>
          </RevealGuard>
        )}
      </div>

      {/* 거래 내역 */}
      <div className="bg-white rounded-xl border border-gray-200/80 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-emerald-500" />
            <h3 className="text-[14px] text-gray-900">거래 내역</h3>
          </div>
          <span className="text-[11px] text-gray-400">{memberTransactions.length}건</span>
        </div>
        {memberTransactions.length === 0 ? (
          <div className="p-10 text-center">
            <CreditCard className="w-6 h-6 text-gray-300 mx-auto mb-2" />
            <p className="text-[13px] text-gray-500">거래 내역이 없습니다</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {memberTransactions.slice(0, 10).map((transaction) => (
              <button
                key={transaction.id}
                onClick={() => setSelectedTransaction(transaction)}
                className="w-full px-5 py-4 hover:bg-gray-50/50 transition-colors text-left"
              >
                <div className="flex items-start justify-between mb-1.5">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getTxIconClass(transaction.status)}`}>
                      {transaction.status === 'completed' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                    </div>
                    <div>
                      <p className="text-[13px] text-gray-900">월세 결제</p>
                      <p className="text-[11px] text-gray-400 font-mono mt-0.5">{transaction.cardNumber}</p>
                    </div>
                  </div>
                  {getTxStatusBadge(transaction.status)}
                </div>
                <div className="flex items-center justify-between text-[12px] pl-[42px]">
                  <span className="text-gray-400">{transaction.date}</span>
                  <span className="text-[15px] text-gray-900">{transaction.amount.toLocaleString()}원</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 정지 확인 */}
      {showSuspendConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setShowSuspendConfirm(false)}>
          <div className="bg-white rounded-xl max-w-sm w-full p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-amber-500" />
              </div>
              <div>
                <h3 className="text-[16px] text-gray-900 mb-1">계정을 정지하시겠습니까?</h3>
                <p className="text-[12px] text-gray-400">
                  {member.name}님의 계정이 정지되어 로그인이 차단됩니다.<br />
                  정지는 관리자가 다시 활성화하기 전까지 유지됩니다.<br />
                  회원코드: {member.code}
                </p>
              </div>
              <div className="flex gap-2 w-full pt-1">
                <button onClick={() => setShowSuspendConfirm(false)} className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors text-[13px]">취소</button>
                <button onClick={handleSuspend} className="flex-1 px-4 py-2.5 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors text-[13px]">정지</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 탈퇴 확인 */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setShowDeleteConfirm(false)}>
          <div className="bg-white rounded-xl max-w-sm w-full p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center">
                <XCircle className="w-6 h-6 text-red-500" />
              </div>
              <div>
                <h3 className="text-[16px] text-gray-900 mb-1">회원 탈퇴를 진행하시겠습니까?</h3>
                <p className="text-[12px] text-gray-400">
                  {member.name}님의 계정이 탈퇴 처리됩니다.<br />
                  이 작업은 되돌릴 수 없습니다.
                </p>
              </div>
              <div className="flex gap-2 w-full pt-1">
                <button onClick={() => setShowDeleteConfirm(false)} className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors text-[13px]">취소</button>
                <button onClick={handleDelete} className="flex-1 px-4 py-2.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-[13px]">탈퇴 처리</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedTransaction && (
        <TransactionDetailModal
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
        />
      )}
    </>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[60] p-4" onClick={onBack}>
        <style>{`
          .hide-scrollbar::-webkit-scrollbar { display: none; }
          .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        `}</style>
        <div 
          className="bg-gray-50 rounded-xl w-full max-w-7xl max-h-[90vh] overflow-y-auto shadow-xl hide-scrollbar"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-6">
            {contentJSX}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-[1200px] mx-auto">
      {contentJSX}
    </div>
  );
}
