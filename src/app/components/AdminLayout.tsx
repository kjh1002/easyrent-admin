import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Dashboard } from './Dashboard';
import { MembersPage } from './MembersPage';
import { TransactionsPage } from './TransactionsPage';
import { ContractReviewPage } from './ContractReviewPage';
import { MemberDetailPage } from './MemberDetailPage';
import type { PageType } from '../types';

interface AdminLayoutProps {
  adminName: string;
  onLogout: () => void;
}

export type { PageType };
export function AdminLayout({ adminName, onLogout }: AdminLayoutProps) {
  const [currentPage, setCurrentPage] = useState<PageType>('dashboard');
  const [selectedMemberCode, setSelectedMemberCode] = useState<string | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const handleNavigateToMemberDetail = (memberCode: string) => {
    setSelectedMemberCode(memberCode);
    setCurrentPage('member-detail');
  };

  const handleBackFromMemberDetail = () => {
    setSelectedMemberCode(null);
    setCurrentPage('members');
  };

  return (
    <div className="h-screen bg-gray-50 flex overflow-hidden">
      {/* 사이드바 */}
      <Sidebar 
        currentPage={currentPage} 
        onPageChange={setCurrentPage} 
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />

      {/* 메인 컨텐츠 */}
      <div className="flex-1 flex flex-col min-w-0 transition-all duration-300">
        {/* 헤더 */}
        <Header adminName={adminName} onLogout={onLogout} currentPage={currentPage} onNavigate={setCurrentPage} />

        {/* 페이지 컨텐츠 */}
        <main className="flex-1 overflow-auto">
          {currentPage === 'dashboard' && <Dashboard onNavigate={setCurrentPage} />}
          {currentPage === 'members' && <MembersPage onViewDetail={handleNavigateToMemberDetail} />}
          {currentPage === 'transactions' && <TransactionsPage />}
          {currentPage === 'contracts' && <ContractReviewPage />}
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