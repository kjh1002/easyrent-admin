import React, { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Dashboard } from './Dashboard';
import { MembersPage } from './MembersPage';
import { TransactionsPage } from './TransactionsPage';
import { ContractReviewPage } from './ContractReviewPage';
import { MemberDetailPage } from './MemberDetailPage';
import { OpsStatusPage } from './OpsStatusPage';
import { ComplexesPage } from './ComplexesPage';
import { AdminAccountsPage } from './AdminAccountsPage';
import type { PageType } from '../types';
import { loadAdminData, useAdminDataVersion, isViewer, isSuperAdmin } from '../data/mockData';

const REFRESH_INTERVAL_MS = 60_000;

let refreshing = false;
function refreshAdminData() {
  if (refreshing) return;
  refreshing = true;
  loadAdminData()
    .catch(() => {})
    .finally(() => {
      refreshing = false;
    });
}

interface AdminLayoutProps {
  adminName: string;
  onLogout: () => void;
}

export type { PageType };
export function AdminLayout({ adminName, onLogout }: AdminLayoutProps) {
  const [currentPage, setCurrentPage] = useState<PageType>('dashboard');
  const [selectedMemberCode, setSelectedMemberCode] = useState<string | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // 브라우저 히스토리 동기화.
  // 이 어드민은 라우터 없이 currentPage state 로 화면을 바꾸므로, 그대로 두면 페이지 전환이
  // 히스토리에 안 쌓여 뒤로가기가 앱 밖(이전 사이트)으로 나가버린다.
  // navigate() 로 전환할 때마다 pushState 로 항목을 쌓고, popstate(뒤로/앞으로 가기) 때는
  // push 없이 state 만 복원해 직전 어드민 페이지로 돌아가게 한다. 자식 컴포넌트 시그니처는 그대로.
  useAdminDataVersion();

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') refreshAdminData();
    };
    const timer = window.setInterval(onVisible, REFRESH_INTERVAL_MS);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  const navigate = useCallback((page: PageType, memberCode: string | null = null) => {
    // 단지 중간관리자는 계약서 검수·송금·취소 화면에 들어갈 수 없다(대시보드 카드·알림 링크 포함).
    if (isViewer() && ['today-transfers', 'cancel-requests', 'ops-status', 'complexes'].includes(page)) return;
    if (page === 'admin-accounts' && !isSuperAdmin()) return;
    refreshAdminData();
    const cur = window.history.state as { page?: PageType; memberCode?: string | null } | null;
    // 같은 화면 재클릭(사이드바 현재 메뉴 등)은 히스토리 중복 방지.
    if (cur && cur.page === page && (cur.memberCode ?? null) === memberCode) return;
    setCurrentPage(page);
    setSelectedMemberCode(memberCode);
    window.history.pushState({ page, memberCode }, '');
  }, []);

  useEffect(() => {
    // 초기 진입 화면을 히스토리에 심어 첫 뒤로가기 대상이 존재하게 한다.
    window.history.replaceState({ page: 'dashboard', memberCode: null }, '');
    const onPopState = (e: PopStateEvent) => {
      const state = e.state as { page?: PageType; memberCode?: string | null } | null;
      if (state && state.page) {
        setCurrentPage(state.page);
        setSelectedMemberCode(state.memberCode ?? null);
      } else {
        // state 없는 히스토리 항목으로 돌아온 경우 대시보드로 복원.
        setCurrentPage('dashboard');
        setSelectedMemberCode(null);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleNavigateToMemberDetail = (memberCode: string) => {
    navigate('member-detail', memberCode);
  };

  // 상세 화면의 뒤로가기 버튼은 브라우저 뒤로가기와 동일하게 히스토리를 pop 한다.
  const handleBackFromMemberDetail = () => {
    window.history.back();
  };

  return (
    <div className="h-screen bg-gray-50 flex overflow-hidden">
      {/* 사이드바 */}
      <Sidebar
        currentPage={currentPage}
        onPageChange={navigate}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />

      {/* 메인 컨텐츠 */}
      <div className="flex-1 flex flex-col min-w-0 transition-all duration-300">
        {/* 헤더 */}
        <Header adminName={adminName} onLogout={onLogout} currentPage={currentPage} onNavigate={navigate} />

        {/* 페이지 컨텐츠 */}
        <main className="flex-1 overflow-auto">
          {currentPage === 'dashboard' && <Dashboard onNavigate={navigate} />}
          {currentPage === 'members' && <MembersPage onViewDetail={handleNavigateToMemberDetail} />}
          {currentPage === 'transactions' && <TransactionsPage key="all" />}
          {currentPage === 'today-transfers' && <TransactionsPage key="today" todayOnly />}
          {currentPage === 'cancel-requests' && <TransactionsPage key="cancel" cancelOnly />}
          {currentPage === 'contracts' && <ContractReviewPage />}
          {currentPage === 'ops-status' && <OpsStatusPage />}
          {currentPage === 'complexes' && !isViewer() && <ComplexesPage />}
          {currentPage === 'admin-accounts' && isSuperAdmin() && <AdminAccountsPage />}
          {currentPage === 'member-detail' && selectedMemberCode && (
            <MemberDetailPage 
              memberCode={selectedMemberCode} 
              onBack={handleBackFromMemberDetail}
            />
          )}
        </main>
      </div>
    </div>
  );
}