import React, { useEffect, useRef, useState } from 'react';
import { Lock, Eye, EyeOff, X, AlertCircle, CheckCircle } from 'lucide-react';
import { adminChangePassword } from '../api/adminApi';

interface ChangePasswordModalProps {
  onClose: () => void;
}

const MIN_LENGTH = 8;

/** 관리자 비밀번호 변경 모달 — 현재/새/확인 3필드 + 프론트 검증 + 백엔드 호출. */
export function ChangePasswordModal({ onClose }: ChangePasswordModalProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const firstFieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    firstFieldRef.current?.focus();
  }, []);

  // ESC 로 닫기
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  // ── 프론트 검증 규칙 ──────────────────────────────────────────────
  const lengthOk = newPassword.length >= MIN_LENGTH;
  const matchOk = confirmPassword.length > 0 && newPassword === confirmPassword;
  const sameAsCurrent = newPassword.length > 0 && newPassword === currentPassword;
  const canSubmit =
    currentPassword.length > 0 &&
    lengthOk &&
    matchOk &&
    !sameAsCurrent &&
    !submitting &&
    !success;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setError('');
    setSubmitting(true);
    try {
      await adminChangePassword(currentPassword, newPassword);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : '비밀번호 변경에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full pl-9 pr-10 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300 focus:border-gray-300 text-[14px]';

  const renderField = (
    id: string,
    label: string,
    value: string,
    onChange: (v: string) => void,
    show: boolean,
    toggle: () => void,
    ref?: React.RefObject<HTMLInputElement>,
    autoComplete?: string,
  ) => (
    <div>
      <label htmlFor={id} className="block text-[13px] text-gray-600 mb-1.5">
        {label}
      </label>
      <div className="relative">
        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 w-4 h-4" />
        <input
          id={id}
          ref={ref}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          disabled={success}
          className={inputClass}
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={toggle}
          aria-label={show ? '비밀번호 숨기기' : '비밀번호 표시'}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500"
        >
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* 배경 */}
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      {/* 카드 */}
      <div className="relative w-full max-w-sm bg-white rounded-xl border border-gray-200 shadow-xl">
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-gray-100">
          <h2 className="text-[16px] text-gray-900">비밀번호 변경</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-1 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-5">
          {success ? (
            <div className="text-center py-4">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-emerald-50 rounded-full mb-3">
                <CheckCircle className="w-6 h-6 text-emerald-500" />
              </div>
              <p className="text-[14px] text-gray-900">비밀번호가 변경되었습니다.</p>
              <p className="text-[12px] text-gray-400 mt-1">다음 로그인부터 새 비밀번호를 사용하세요.</p>
              <button
                type="button"
                onClick={onClose}
                className="w-full mt-5 py-2.5 bg-[#335FFF] text-white rounded-lg hover:bg-[#2a4fd9] transition-colors text-[14px]"
              >
                확인
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-100 rounded-lg">
                  <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                  <p className="text-[13px] text-red-600">{error}</p>
                </div>
              )}

              {renderField(
                'current-password',
                '현재 비밀번호',
                currentPassword,
                setCurrentPassword,
                showCurrent,
                () => setShowCurrent((v) => !v),
                firstFieldRef,
                'current-password',
              )}

              {renderField(
                'new-password',
                '새 비밀번호',
                newPassword,
                setNewPassword,
                showNew,
                () => setShowNew((v) => !v),
                undefined,
                'new-password',
              )}

              {renderField(
                'confirm-password',
                '새 비밀번호 확인',
                confirmPassword,
                setConfirmPassword,
                showConfirm,
                () => setShowConfirm((v) => !v),
                undefined,
                'new-password',
              )}

              {/* 인라인 검증 힌트 */}
              <div className="space-y-1">
                {newPassword.length > 0 && !lengthOk && (
                  <p className="text-[12px] text-amber-600">새 비밀번호는 최소 {MIN_LENGTH}자 이상이어야 합니다.</p>
                )}
                {sameAsCurrent && (
                  <p className="text-[12px] text-amber-600">현재 비밀번호와 다른 비밀번호를 사용하세요.</p>
                )}
                {confirmPassword.length > 0 && !matchOk && (
                  <p className="text-[12px] text-amber-600">새 비밀번호가 일치하지 않습니다.</p>
                )}
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors text-[14px]"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="flex-1 py-2.5 bg-[#335FFF] text-white rounded-lg hover:bg-[#2a4fd9] transition-colors text-[14px] disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {submitting ? '변경 중...' : '변경하기'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
