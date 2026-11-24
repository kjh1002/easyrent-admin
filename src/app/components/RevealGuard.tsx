import React, { useState } from 'react';
import { showAlert } from './AppDialog';
import { Eye, Loader2, ShieldAlert } from 'lucide-react';
import { recordPiiAccess, type PiiTargetType } from '../api/adminApi';

interface RevealGuardProps {
  /** 감사 대상 유형 (백엔드 AdminLog.PiiTargetType 과 매칭). */
  targetType: PiiTargetType;
  /** 감사 대상 식별자 (거래 id, 회원 code 등). */
  targetId: string;
  /** 열람하는 민감 필드 목록 (감사 로그 상세용, 선택). */
  fields?: string[];
  /** 오버레이 안내 문구. */
  label?: string;
  /** 블러 처리할 민감 콘텐츠. */
  children: React.ReactNode;
}

/**
 * 민감정보(PII/금융) 보호 래퍼.
 *
 * 미열람 상태에서는 children 을 블러 처리하고 가운데 "열람" 버튼을 띄운다.
 * 버튼 클릭 → 백엔드에 열람 감사 로그를 남긴 뒤(성공 시) 블러를 해제하고 실제 값을 노출한다.
 *
 * 열람 상태는 컴포넌트 로컬 상태라, 페이지/모달 재진입(리마운트) 시 다시 블러되어 재열람도 감사에 남는다.
 */
export function RevealGuard({ targetType, targetId, fields, label = '민감정보', children }: RevealGuardProps) {
  const [revealed, setRevealed] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleReveal = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (loading) return;
    setLoading(true);
    try {
      await recordPiiAccess(targetType, targetId, fields);
      setRevealed(true);
    } catch {
      // 감사 기록 호출이 인증 만료 등으로 실패하면 열람을 허용하지 않는다(보안 우선).
      showAlert('열람 기록에 실패했습니다. 잠시 후 다시 시도해주세요.');
    } finally {
      setLoading(false);
    }
  };

  if (revealed) {
    return <>{children}</>;
  }

  return (
    <div className="relative">
      {/* 블러된 실제 콘텐츠 — 미열람 시 클릭/선택 불가 */}
      <div className="pointer-events-none select-none blur-[6px]" aria-hidden="true">
        {children}
      </div>
      {/* 열람 오버레이 — 클릭이 하위 요소로 전파되지 않도록 막는다 */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-lg bg-gray-50/60"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleReveal}
          disabled={loading}
          className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-[13px] shadow-sm disabled:opacity-60"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Eye className="w-4 h-4" />}
          열람
        </button>
        <p className="flex items-center gap-1 text-[11px] text-gray-500">
          <ShieldAlert className="w-3 h-3" />
          {label} · 열람 시 감사 로그가 기록됩니다
        </p>
      </div>
    </div>
  );
}
