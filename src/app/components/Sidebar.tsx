import React from 'react';
import { LayoutDashboard, Users, Receipt, FileCheck, PanelLeftClose, PanelLeft } from 'lucide-react';
import type { PageType } from './AdminLayout';
import svgPaths from '../imports/svg-1gdbnbe3zj';
import easyrentLogo from '../assets/brand-easyrent.png';

// 화이트라벨: VITE_BRAND=easyrent 면 이지렌트 로고, 기본(미설정)은 제때.
const BRAND = import.meta.env.VITE_BRAND as string | undefined;

interface SidebarProps {
  currentPage: PageType;
  onPageChange: (page: PageType) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({ currentPage, onPageChange, isCollapsed, onToggleCollapse }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard' as PageType, icon: LayoutDashboard, label: '대시보드' },
    { id: 'contracts' as PageType, icon: FileCheck, label: '계약서 검수' },
    { id: 'members' as PageType, icon: Users, label: '회원 관리' },
    { id: 'transactions' as PageType, icon: Receipt, label: '거래 내역' },
  ];

  return (
    <div 
      className={`${
        isCollapsed ? 'w-[60px]' : 'w-60'
      } bg-[#111827] flex flex-col flex-shrink-0 transition-all duration-200 ease-in-out`}
    >
      {/* 로고 */}
      <div className={`h-14 flex items-center ${isCollapsed ? 'justify-center px-0' : 'px-5'} border-b border-white/[0.08] flex-shrink-0`}>
        <div className="flex items-center gap-2.5">
          {BRAND === 'easyrent' ? (
            <>
              <div className="w-7 h-7 rounded-lg flex-shrink-0 overflow-hidden bg-white flex items-center justify-center">
                <img src={easyrentLogo} alt="이지렌트" className="w-full h-full object-contain" />
              </div>
              {!isCollapsed && (
                <span className="text-white text-[15px] tracking-tight whitespace-nowrap">이지렌트 Admin</span>
              )}
            </>
          ) : (
            <>
              <div className="w-7 h-7 bg-[#335FFF] rounded-lg flex items-center justify-center flex-shrink-0 relative overflow-hidden">
                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 290 290" fill="none">
                  <rect fill="#335FFF" width="290" height="290" rx="57" />
                  <path d={svgPaths.p3ad87180} fill="white" />
                </svg>
              </div>
              {!isCollapsed && (
                <span className="text-white text-[15px] tracking-tight whitespace-nowrap">제때</span>
              )}
            </>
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
              title={isCollapsed ? item.label : undefined}
              className={`w-full flex items-center ${
                isCollapsed ? 'justify-center px-0' : 'px-3'
              } py-2 rounded-md transition-colors duration-100 ${
                isActive
                  ? 'bg-white/[0.12] text-white'
                  : 'text-gray-400 hover:bg-white/[0.06] hover:text-gray-200'
              }`}
            >
              <Icon className="w-[18px] h-[18px] flex-shrink-0" />
              {!isCollapsed && (
                <span className="ml-2.5 text-[13px] whitespace-nowrap">{item.label}</span>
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
