import React, { useState, useRef, useEffect } from 'react';
import { Bell, LogOut, ChevronDown, FileText, CreditCard, UserPlus, AlertCircle, CheckCircle, Clock, KeyRound, Activity } from 'lucide-react';
import type { PageType } from '../types';
import { fetchAdminNotifications, type AdminNotification } from '../api/adminApi';
import { ChangePasswordModal } from './ChangePasswordModal';
import { SessionTimer } from './SessionTimer';
import { isViewer } from '../data/mockData';

type Notification = AdminNotification;

interface HeaderProps {
  adminName: string;
  onLogout: () => void;
  currentPage: PageType;
  onNavigate: (page: PageType) => void;
}

const pageLabels: Record<PageType, string> = {
  dashboard: '대시보드',
  members: '회원 관리',
  transactions: '거래 내역',
  'today-transfers': '오늘 송금건',
  'cancel-requests': '취소 요청',
  contracts: '계약서 검수',
  'member-detail': '회원 상세',
  'ops-status': '서버 현황',
  'admin-accounts': '관리자 계정',
  complexes: '단지 관리',
};

// 알림 읽음 상태는 백엔드에 저장소가 없어 클라이언트(localStorage)에 보관.
// 읽은 알림 id 집합을 저장해 새로고침/재로그인 후에도 유지한다.
const READ_NOTIF_KEY = 'adminReadNotifications';

function loadReadIds(): Set<string> {
  try {
    const raw = localStorage.getItem(READ_NOTIF_KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

function saveReadIds(ids: Set<string>): void {
  try {
    localStorage.setItem(READ_NOTIF_KEY, JSON.stringify([...ids]));
  } catch {
    /* 저장 실패는 무시 (용량 초과 등) */
  }
}

export function Header({ adminName, onLogout, currentPage, onNavigate }: HeaderProps) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    let active = true;
    fetchAdminNotifications()
      .then(data => {
        if (!active) return;
        // 백엔드가 read=true 이거나, 이전에 사용자가 읽음 처리한 id 면 읽음으로 머지.
        const readIds = loadReadIds();
        setNotifications(data.map(n => (readIds.has(n.id) ? { ...n, read: true } : n)));
      })
      .catch(() => {
        if (active) setNotifications([]);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = (notif: Notification) => {
    setNotifications(prev =>
      prev.map(n => n.id === notif.id ? { ...n, read: true } : n)
    );
    const ids = loadReadIds();
    ids.add(notif.id);
    saveReadIds(ids);
    setShowNotifications(false);
    onNavigate(notif.navigateTo);
  };

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    const ids = loadReadIds();
    notifications.forEach(n => ids.add(n.id));
    saveReadIds(ids);
  };

  const getNotifIcon = (type: Notification['type']) => {
    switch (type) {
      case 'contract':
        return <FileText className="w-4 h-4 text-blue-500" />;
      case 'transaction':
        return <CreditCard className="w-4 h-4 text-emerald-500" />;
      case 'member':
        return <UserPlus className="w-4 h-4 text-violet-500" />;
      case 'system':
        return <AlertCircle className="w-4 h-4 text-amber-500" />;
    }
  };

  const getNotifIconBg = (type: Notification['type']) => {
    switch (type) {
      case 'contract': return 'bg-blue-50';
      case 'transaction': return 'bg-emerald-50';
      case 'member': return 'bg-violet-50';
      case 'system': return 'bg-amber-50';
    }
  };

  return (
    <header className="h-14 bg-white border-b border-gray-200/80 flex items-center justify-between px-6 sticky top-0 z-20">
      <div className="flex items-center gap-2 text-sm text-gray-400">
        <span>관리자</span>
        <span>/</span>
        <span className="text-gray-800">{pageLabels[currentPage]}</span>
      </div>

      <div className="flex items-center gap-4">
        {/* 서버 현황 — 최고·운영 관리자만 */}
        {!isViewer() && (
          <button
            type="button"
            onClick={() => onNavigate('ops-status')}
            aria-current={currentPage === 'ops-status' ? 'page' : undefined}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[13px] transition-colors ${
              currentPage === 'ops-status'
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
          >
            <Activity className="w-4 h-4" />
            서버 현황
          </button>
        )}
        <SessionTimer onExpire={onLogout} />

        {/* 알림 */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-1.5 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100 transition-colors"
          >
            <Bell className="w-[18px] h-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center px-1">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-[380px] bg-white rounded-xl shadow-lg border border-gray-200 z-30 overflow-hidden">
              {/* 알림 헤더 */}
              <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[14px] text-gray-900">알림</span>
                  {unreadCount > 0 && (
                    <span className="text-[11px] bg-red-500 text-white px-1.5 py-0.5 rounded-full">{unreadCount}</span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-[12px] text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    모두 읽음
                  </button>
                )}
              </div>

              {/* 알림 목록 */}
              <div className="max-h-[400px] overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="py-10 text-center">
                    <Bell className="w-5 h-5 text-gray-300 mx-auto mb-2" />
                    <p className="text-[13px] text-gray-400">알림이 없습니다</p>
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <button
                      key={notif.id}
                      onClick={() => handleNotificationClick(notif)}
                      className={`w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-b-0 ${
                        !notif.read ? 'bg-blue-50/30' : ''
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${getNotifIconBg(notif.type)}`}>
                        {getNotifIcon(notif.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`text-[13px] ${!notif.read ? 'text-gray-900' : 'text-gray-600'}`}>
                            {notif.title}
                          </span>
                          {!notif.read && (
                            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full flex-shrink-0"></span>
                          )}
                        </div>
                        <p className="text-[12px] text-gray-400 mt-0.5 truncate">{notif.description}</p>
                        <p className="text-[11px] text-gray-300 mt-1">{notif.time}</p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="w-px h-6 bg-gray-200"></div>

        {/* 사용자 메뉴 */}
        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-2 py-1 hover:bg-gray-50 rounded-md px-2 transition-colors"
          >
            <div className="w-7 h-7 bg-[#335FFF] rounded-md flex items-center justify-center text-white">
              <span className="text-[11px]">{adminName.charAt(0)}</span>
            </div>
            <span className="text-sm text-gray-700 hidden md:block">{adminName}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-150 ${showDropdown ? 'rotate-180' : ''}`} />
          </button>

          {showDropdown && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setShowDropdown(false)}
              ></div>
              <div className="absolute right-0 mt-1.5 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20">
                <div className="px-3 py-2.5 border-b border-gray-100">
                  <p className="text-sm text-gray-900">{adminName}</p>
                  <p className="text-[11px] text-gray-400 mt-0.5">administrator</p>
                </div>
                <button
                  onClick={() => {
                    setShowDropdown(false);
                    setShowChangePassword(true);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <KeyRound className="w-3.5 h-3.5 text-gray-400" />
                  비밀번호 변경
                </button>
                <div className="my-1 border-t border-gray-100" />
                <button
                  onClick={() => {
                    setShowDropdown(false);
                    onLogout();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  로그아웃
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {showChangePassword && (
        <ChangePasswordModal onClose={() => setShowChangePassword(false)} />
      )}
    </header>
  );
}