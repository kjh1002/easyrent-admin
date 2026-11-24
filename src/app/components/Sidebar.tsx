import React from 'react';
import { LayoutDashboard, Users, Receipt, FileCheck, Send, Undo2, ShieldCheck, Building2, PanelLeftClose, PanelLeft } from 'lucide-react';
import { mockTransactions, isViewer, isSuperAdmin } from '../data/mockData';
import { isTodayTransfer, isCancelRequested } from '../types';
import type { PageType } from './AdminLayout';
import svgPaths from '../imports/svg-1gdbnbe3zj';
import easyrentLogo from '../assets/brand-easyrent.png';


interface SidebarProps {
  currentPage: PageType;
  onPageChange: (page: PageType) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({ currentPage, onPageChange, isCollapsed, onToggleCollapse }: SidebarProps) {
  const todayCount = mockTransactions.filter(isTodayTransfer).length;
  const VIEWER_PAGES: PageType[] = ['dashboard', 'contracts', 'members', 'transactions'];
  const allItems: { id: PageType; icon: typeof Send; label: string; count?: number }[] = [
    { id: 'dashboard', icon: LayoutDashboard, label: '대시보드' },
    { id: 'contracts', icon: FileCheck, label: '계약서 검수' },
    { id: 'members', icon: Users, label: '회원 관리' },
    { id: 'transactions', icon: Receipt, label: '거래 내역' },
    { id: 'today-transfers', icon: Send, label: '오늘 송금건', count: todayCount },
    { id: 'cancel-requests', icon: Undo2, label: '취소 요청', count: mockTransactions.filter(isCancelRequested).length },
  ];
  if (!isViewer()) allItems.push({ id: 'complexes', icon: Building2, label: '단지 관리' });
  if (isSuperAdmin()) allItems.push({ id: 'admin-accounts', icon: ShieldCheck, label: '관리자 계정' });
  const menuItems = isViewer() ? allItems.filter((item) => VIEWER_PAGES.includes(item.id)) : allItems;

  return (
    <div 
      className={`${
        isCollapsed ? 'w-[60px]' : 'w-60'
      } bg-[#111827] flex flex-col flex-shrink-0 transition-all duration-200 ease-in-out`}
    >
      {/* 로고 */}
      <div className={`h-14 flex items-center ${isCollapsed ? 'justify-center px-0' : 'px-5'} border-b border-white/[0.08] flex-shrink-0`}>
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg flex-shrink-0 overflow-hidden bg-white flex items-center justify-center">
            <img src={easyrentLogo} alt="이지렌트" className="w-full h-full object-contain" />
          </div>
          {!isCollapsed && (
            <span className="text-white text-[15px] tracking-tight whitespace-nowrap">이지렌트 Admin</span>
          )}
        </div>
      </div>

      {/* 메뉴 */}
      <nav className={`flex-1 ${isCollapsed ? 'px-2' : 'px-3'} py-3 overflow-y-auto space-y-0.5`}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              data-tip={isCollapsed ? item.label : undefined}
              aria-label={item.label}
              className={`w-full flex items-center ${
                isCollapsed ? 'justify-center px-0' : 'px-3'
              } py-2 rounded-md transition-colors duration-100 ${
                isActive
                  ? 'bg-white/[0.12] text-white'
                  : 'text-gray-400 hover:bg-white/[0.06] hover:text-gray-200'
              }`}
            >
              <span className="relative flex-shrink-0">
                <Icon className="w-[18px] h-[18px]" />
                {isCollapsed && !!item.count && (
                  <span className="absolute -top-1.5 -right-2 min-w-4 h-4 px-1 rounded-full bg-red-500 text-white text-[10px] leading-4 text-center">{item.count}</span>
                )}
              </span>
              {!isCollapsed && (
                <span className="ml-2.5 text-[13px] whitespace-nowrap">{item.label}</span>
              )}
              {!isCollapsed && item.count !== undefined && (
                <span className={`ml-auto min-w-5 h-5 px-1.5 rounded-full text-[11px] leading-5 text-center ${item.count > 0 ? 'bg-red-500 text-white' : 'bg-white/10 text-gray-400'}`}>{item.count}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* 토글 & 푸터 */}
      <div className="border-t border-white/[0.08] flex-shrink-0">
        <button
          onClick={onToggleCollapse}
          className={`w-full flex items-center ${isCollapsed ? 'justify-center' : 'px-3'} py-3 text-gray-500 hover:text-gray-300 transition-colors`}
        >
          {isCollapsed ? (
            <PanelLeft className="w-4 h-4" />
          ) : (
            <>
              <PanelLeftClose className="w-4 h-4 ml-3" />
              <span className="ml-2.5 text-[12px]">접기</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
