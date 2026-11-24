import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { extendAdminSession, fetchAdminSessionExpiresAt } from '../api/adminApi';

/** 로그인 남은 시간 표시 + 연장(다시 1시간). 0 이 되면 로그아웃. */
// ponytail: 클라이언트 시계 기준이라 PC 시계가 크게 틀리면 표시도 틀린다(실제 만료는 서버가 판단).
export function SessionTimer({ onExpire }: { onExpire: () => void }) {
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [extending, setExtending] = useState(false);

  useEffect(() => {
    fetchAdminSessionExpiresAt().then(setExpiresAt).catch(() => {});
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const remaining = expiresAt == null ? null : Math.max(0, Math.floor((expiresAt - now) / 1000));

  useEffect(() => {
    if (remaining === 0) onExpire();
  }, [remaining, onExpire]);

  if (remaining == null) return null;

  const handleExtend = async () => {
    setExtending(true);
    try {
      setExpiresAt(await extendAdminSession());
    } catch {
      /* 401 이면 client 가 로그아웃 처리 */
    } finally {
      setExtending(false);
    }
  };

  const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');
  const urgent = remaining < 300;

  return (
    <div className="flex items-center gap-2">
      <span
        className={`flex items-center gap-1 text-[13px] tabular-nums ${urgent ? 'text-red-500' : 'text-gray-500'}`}
        data-tip="자동 로그아웃까지 남은 시간"
      >
        <Clock className="w-3.5 h-3.5" />
        {mm}:{ss}
      </span>
      <button
        onClick={handleExtend}
        disabled={extending}
        className="px-2 py-1 text-[12px] text-gray-600 border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-50 transition-colors"
      >
        연장
      </button>
    </div>
  );
}
