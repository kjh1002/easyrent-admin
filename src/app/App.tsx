import React, { useState, useEffect, useCallback } from 'react';
import { LoginPage } from './components/LoginPage';
import { AdminLayout } from './components/AdminLayout';
import {
  AUTH_EXPIRED_EVENT,
  clearStoredToken,
  getStoredToken,
  isTokenExpired,
} from './api/client';
import { loadAdminData } from './data/mockData';
import easyrentLogo from './assets/brand-easyrent.png';

// 화이트라벨: easyrent 빌드면 브라우저 탭 제목/파비콘을 이지렌트로 교체. (기본 제때는 index.html 값 유지)
if (import.meta.env.VITE_BRAND === 'easyrent') {
  document.title = '이지렌트 Admin';
  let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  link.type = 'image/png';
  link.href = easyrentLogo;
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [adminName, setAdminName] = useState('');
  /** 백엔드에서 members/transactions/contracts 한 번에 가져왔는지. 로그인 직후 한 번만. */
  const [dataReady, setDataReady] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const handleLogout = useCallback(() => {
    setIsLoggedIn(false);
    setAdminName('');
    setDataReady(false);
    setDataError(null);
    localStorage.removeItem('adminLoggedIn');
    localStorage.removeItem('adminName');
    clearStoredToken();
  }, []);

  // 로그인 직후 / 새로고침 직후 1회: 백엔드에서 admin 데이터 부트스트랩.
  useEffect(() => {
    if (!isLoggedIn || dataReady) return;
    let cancelled = false;
    loadAdminData()
      .then(() => {
        if (!cancelled) setDataReady(true);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setDataError(e instanceof Error ? e.message : String(e));
      });
    return () => {
      cancelled = true;
    };
  }, [isLoggedIn, dataReady]);

  // 초기 진입: localStorage 로그인 상태 + JWT 만료 모두 검증.
  useEffect(() => {
    const loggedIn = localStorage.getItem('adminLoggedIn');
    const name = localStorage.getItem('adminName');
    const token = getStoredToken();
    if (loggedIn === 'true' && name && token && !isTokenExpired(token)) {
      setIsLoggedIn(true);
      setAdminName(name);
    } else if (loggedIn === 'true' || token) {
      handleLogout();
    }
  }, [handleLogout]);

  // API 호출 중 토큰 만료/401 감지 시 강제 로그아웃 이벤트.
  useEffect(() => {
    const onAuthExpired = () => handleLogout();
    window.addEventListener(AUTH_EXPIRED_EVENT, onAuthExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onAuthExpired);
  }, [handleLogout]);

  const handleLogin = (name: string) => {
    setIsLoggedIn(true);
    setAdminName(name);
    localStorage.setItem('adminLoggedIn', 'true');
    localStorage.setItem('adminName', name);
  };

  if (!isLoggedIn) {
    return <LoginPage onLogin={handleLogin} />;
  }

  if (dataError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white border border-red-200 rounded-xl p-6 max-w-md text-center">
          <p className="text-red-600 text-[14px] mb-3">관리자 데이터 로드 실패</p>
          <p className="text-[12px] text-gray-500 mb-4">{dataError}</p>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-gray-900 text-white rounded-lg text-[13px]"
          >
            다시 로그인
          </button>
        </div>
      </div>
    );
  }

  if (!dataReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-[13px] text-gray-400">
        관리자 데이터 불러오는 중...
      </div>
    );
  }

  return <AdminLayout adminName={adminName} onLogout={handleLogout} />;
}
