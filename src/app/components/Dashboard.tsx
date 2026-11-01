import React from 'react';
import { ArrowRight, Receipt, TrendingUp, TrendingDown } from 'lucide-react';
import { mockMembers, mockTransactions, mockContracts } from '../data/mockData';
import type { PageType } from './AdminLayout';
import { TransactionDetailModal } from './TransactionDetailModal';
import type { Transaction } from '../types';
import { 
  MembersSmallIcon, 
  ContractsSmallIcon,
  TransactionsSmallIcon,
  AmountSmallIcon,
  ActiveMembersIcon, CautionIcon, WithdrawnIcon 
} from './DashboardIcons';

interface DashboardProps {
  onNavigate: (page: PageType) => void;
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const [selectedTransaction, setSelectedTransaction] = React.useState<Transaction | null>(null);
  
  const activeMembers = mockMembers.filter(m => m.status === 'active').length;
  const suspendedMembers = mockMembers.filter(m => m.status === 'suspended').length;
  const withdrawnMembers = mockMembers.filter(m => m.status === 'withdrawn').length;
  const completedTransactions = mockTransactions.filter(tx => tx.status === 'completed');
  const totalAmount = completedTransactions.reduce((sum, tx) => sum + tx.amount, 0);
  const pendingTransactions = mockTransactions.filter(tx => tx.status === 'pending').length;
  const pendingContracts = mockContracts.filter(c => c.status === 'pending').length;

  const recentTransactions = mockTransactions
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const stats = [
    {
      label: '총 회원',
      value: mockMembers.length,
      unit: '명',
      sub: `활성 ${activeMembers}명`,
      icon: <MembersSmallIcon />,
      iconBg: 'bg-blue-600',
      change: '+3',
      changeType: 'up' as const,
      onClick: () => onNavigate('members'),
    },
    {
      label: '계약서 검수대기',
      value: pendingContracts,
      unit: '건',
      sub: '즉시 확인 필요',
      icon: <ContractsSmallIcon />,
      iconBg: 'bg-orange-500',
      change: pendingContracts > 0 ? `${pendingContracts}건 대기` : '없음',
      changeType: pendingContracts > 0 ? 'warn' as const : 'neutral' as const,
      onClick: () => onNavigate('contracts'),
    },
    {
      label: '완료된 거래',
      value: completedTransactions.length,
      unit: '건',
      sub: `대기 ${pendingTransactions}건`,
      icon: <TransactionsSmallIcon />,
      iconBg: 'bg-emerald-600',
      change: '+12',
      changeType: 'up' as const,
      onClick: () => onNavigate('transactions'),
    },
    {
      label: '총 거래액',
      value: `${(totalAmount / 10000).toFixed(0)}만`,
      unit: '원',
      sub: '이번 달',
      icon: <AmountSmallIcon />,
      iconBg: 'bg-violet-600',
      change: '+8.2%',
      changeType: 'up' as const,
      onClick: () => onNavigate('transactions'),
    },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-[1480px] mx-auto space-y-6">
      {/* 페이지 헤더 */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-[22px] text-gray-900 tracking-[-0.3px]">대시보드</h1>
          <p className="text-[13px] text-gray-400 mt-1">이지렌트 서비스의 핵심 지표를 한눈에 확인하세요.</p>
        </div>
        <span className="text-[13px] text-gray-400">
          {new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' })}
        </span>
      </div>

      {/* 통계 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <button
            key={stat.label}
            onClick={stat.onClick}
            className="bg-white rounded-xl border border-gray-200/80 p-5 hover:border-gray-300 transition-colors text-left group"
          >
            <div className="flex items-center justify-between mb-4">
              <p className="text-[13px] text-gray-500">{stat.label}</p>
              <div className={`w-8 h-8 ${stat.iconBg} rounded-lg flex items-center justify-center text-white p-1.5 shrink-0`}>
                {stat.icon}
              </div>
            </div>
            <div className="flex items-end justify-between">
              <div>
                <span className="text-[24px] text-gray-900 tracking-[-0.5px]">{stat.value}</span>
                <span className="text-[14px] text-gray-400 ml-0.5">{stat.unit}</span>
              </div>
              <span className="text-[12px] text-gray-400">{stat.sub}</span>
            </div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 최근 거래 내역 */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200/80 flex flex-col">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-[15px] text-gray-900">최근 거래 내역</h2>
            <button
              onClick={() => onNavigate('transactions')}
              className="text-[13px] text-gray-400 hover:text-blue-600 flex items-center gap-0.5 transition-colors"
            >
              전체보기
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex-1 overflow-hidden">
            <div className="divide-y divide-gray-50">
              {recentTransactions.map((transaction) => {
                const member = mockMembers.find(m => m.code === transaction.memberCode);
                return (
                  <button
                    key={transaction.id}
                    onClick={() => setSelectedTransaction(transaction)}
                    className="w-full px-5 py-3.5 hover:bg-gray-50/60 transition-colors text-left flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        transaction.status === 'completed' ? 'bg-blue-50 text-blue-500' :
                        transaction.status === 'pending' ? 'bg-amber-50 text-amber-500' : 'bg-red-50 text-red-500'
                      }`}>
                        <Receipt className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[14px] text-gray-900">{member?.name}</p>
                        <p className="text-[11px] text-gray-400 mt-0.5 font-mono">{transaction.cardNumber} · {transaction.date}</p>
                      </div>
                    </div>
                    
                    <div className="text-right flex items-center gap-3">
                      <span className="text-[14px] text-gray-900">{transaction.amount.toLocaleString()}원</span>
                      <span className={`inline-flex px-2 py-0.5 rounded text-[11px] ${
                        transaction.status === 'completed'
                          ? 'bg-emerald-50 text-emerald-600'
                          : transaction.status === 'pending'
                          ? 'bg-amber-50 text-amber-600'
                          : 'bg-red-50 text-red-600'
                      }`}>
                        {transaction.status === 'completed' ? '결제 완료' : transaction.status === 'pending' ? '대기' : '실패'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 회원 현황 */}
        <div className="bg-white rounded-xl border border-gray-200/80 flex flex-col">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-[15px] text-gray-900">회원 현황</h2>
            <button
              onClick={() => onNavigate('members')}
              className="text-[13px] text-gray-400 hover:text-blue-600 flex items-center gap-0.5 transition-colors"
            >
              관리
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="p-5 flex-1 flex flex-col gap-3">
            {/* 활성 회원 */}
            <div className="flex items-center justify-between p-4 bg-emerald-50/60 rounded-lg border border-emerald-100/80">
              <div>
                <p className="text-[12px] text-gray-500 mb-1">활성 회원</p>
                <p className="text-[28px] text-gray-900 tracking-tight">{activeMembers}<span className="text-[15px] text-gray-400 ml-0.5">명</span></p>
              </div>
              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-emerald-600 border border-emerald-100">
                <ActiveMembersIcon />
              </div>
            </div>

            <div className="flex gap-3">
              {/* 정지된 회원 */}
              <div className="flex-1 p-4 bg-gray-50 rounded-lg border border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-amber-500">
                    <CautionIcon />
                  </div>
                  <span className="text-[11px] text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-100">주의</span>
                </div>
                <p className="text-[11px] text-gray-400">정지</p>
                <p className="text-[18px] text-gray-900 mt-0.5 tracking-tight">{suspendedMembers}명</p>
              </div>

              {/* 탈퇴 회원 */}
              <div className="flex-1 p-4 bg-gray-50 rounded-lg border border-gray-100">
                <div className="flex items-center mb-2 h-5">
                  <div className="text-gray-400">
                    <WithdrawnIcon />
                  </div>
                </div>
                <p className="text-[11px] text-gray-400">탈퇴</p>
                <p className="text-[18px] text-gray-900 mt-0.5 tracking-tight">{withdrawnMembers}명</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {selectedTransaction && (
        <TransactionDetailModal
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
        />
      )}
    </div>
  );
}
