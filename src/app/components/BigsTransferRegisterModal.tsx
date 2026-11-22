import React, { useEffect, useState } from 'react';
import { X, Send, Check, AlertCircle, Loader2 } from 'lucide-react';
import type { Transaction } from '../types';
import { fetchTransferOperators, registerBigsTransfer } from '../api/adminApi';
import { isSuperAdmin } from '../data/mockData';

const OPERATOR_STORAGE_KEY = 'bigsTransferOperator';

type RowState =
  | { phase: 'idle' }
  | { phase: 'running' }
  | { phase: 'done'; amount: number }
  | { phase: 'error'; message: string };

interface BigsTransferRegisterModalProps {
  transactions: Transaction[];
  memberNames: Record<string, string>;
  onClose: (registeredIds: string[]) => void;
}

function readStoredOperator(): string | null {
  try {
    return localStorage.getItem(OPERATOR_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function BigsTransferRegisterModal({ transactions, memberNames, onClose }: BigsTransferRegisterModalProps) {
  const [operators, setOperators] = useState<string[]>([]);
  const [operator, setOperator] = useState('');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [rows, setRows] = useState<Record<string, RowState>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    fetchTransferOperators()
      .then((res) => {
        if (!alive) return;
        setEnabled(res.enabled);
        if (!isSuperAdmin()) return;
        setOperators(res.operators);
        const stored = readStoredOperator();
        const adminName = localStorage.getItem('adminName') ?? '';
        setOperator(
          res.operators.find((name) => name === stored) ??
            res.operators.find((name) => name === adminName) ??
            res.operators[0] ??
            '',
        );
      })
      .catch((e) => {
        if (alive) setLoadError(e instanceof Error ? e.message : '요청자 목록을 불러오지 못했습니다.');
      });
    return () => {
      alive = false;
    };
  }, []);

  const stateOf = (id: string): RowState => rows[id] ?? { phase: 'idle' };
  const registeredIds = transactions.filter((tx) => stateOf(tx.id).phase === 'done').map((tx) => tx.id);
  const remaining = transactions.filter((tx) => stateOf(tx.id).phase !== 'done');
  const failedCount = transactions.filter((tx) => stateOf(tx.id).phase === 'error').length;
  const needsOperator = operators.length > 0 && !operator;
  const canSubmit = enabled === true && !busy && remaining.length > 0 && !needsOperator;

  const close = () => {
    if (!busy) onClose(registeredIds);
  };

  const selectOperator = (name: string) => {
    setOperator(name);
    try {
      localStorage.setItem(OPERATOR_STORAGE_KEY, name);
    } catch {
      /* 저장 실패는 선택 동작에 영향 없음 */
    }
  };

  const handleRegister = async () => {
    setBusy(true);
    for (const tx of remaining) {
      setRows((prev) => ({ ...prev, [tx.id]: { phase: 'running' } }));
      try {
        const res = await registerBigsTransfer(tx.id, operator || undefined);
        setRows((prev) => ({ ...prev, [tx.id]: { phase: 'done', amount: res.amount } }));
      } catch (e) {
        const message = e instanceof Error ? e.message : '이체 등록에 실패했습니다.';
        setRows((prev) => ({ ...prev, [tx.id]: { phase: 'error', message } }));
      }
    }
    setBusy(false);
  };

  const renderResult = (state: RowState) => {
    switch (state.phase) {
      case 'running':
        return (
          <span className="inline-flex items-center gap-1 text-[12px] text-gray-500">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            등록 중
          </span>
        );
      case 'done':
        return (
          <span className="inline-flex items-center gap-1 text-[12px] text-emerald-600">
            <Check className="w-3.5 h-3.5" />
            등록됨 · 이체 {state.amount.toLocaleString()}원
          </span>
        );
      case 'error':
        return (
          <span className="inline-flex items-start gap-1 text-[12px] text-rose-600">
            <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            {state.message}
          </span>
        );
      default:
        return <span className="text-[12px] text-gray-400">대기</span>;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={close}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="bigs-transfer-title"
        className="bg-white rounded-xl max-w-xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <h2 id="bigs-transfer-title" className="text-[17px] text-gray-900">이체 등록</h2>
            <span className="text-[12px] text-gray-400">{transactions.length}건</span>
          </div>
          <button
            onClick={close}
            disabled={busy}
            aria-label="닫기"
            className="p-1.5 hover:bg-gray-100 rounded-md transition-colors disabled:opacity-40"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 bg-gray-50 p-6 space-y-4">
          {loadError && (
            <div className="bg-rose-50 border border-rose-100 rounded-lg px-4 py-3 text-[13px] text-rose-600">{loadError}</div>
          )}
          {enabled === false && (
            <div className="bg-amber-50 border border-amber-100 rounded-lg px-4 py-3 text-[13px] text-amber-700">
              이체 연동이 설정되지 않아 등록할 수 없습니다.
            </div>
          )}

          {operators.length > 0 && (
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <p className="text-[12px] text-gray-400 mb-2">이체 요청자</p>
              <div role="radiogroup" aria-label="이체 요청자" className="inline-flex gap-1 bg-gray-100 rounded-lg p-1">
                {operators.map((name) => {
                  const isActive = operator === name;
                  return (
                    <button
                      key={name}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      disabled={busy}
                      onClick={() => selectOperator(name)}
                      className={`px-3.5 py-1.5 rounded-md text-[13px] transition-colors disabled:cursor-not-allowed ${
                        isActive ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-200'
                      }`}
                    >
                      {name}
                    </button>
                  );
                })}
              </div>
              <p className="text-[12px] text-gray-400 mt-2">선택한 사람의 이체 서비스 계정으로 요청이 등록됩니다.</p>
            </div>
          )}

          <div className="bg-white rounded-lg border border-gray-200 divide-y divide-gray-100">
            {transactions.map((tx) => (
              <div key={tx.id} className="px-4 py-3 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[13px] text-gray-900">{memberNames[tx.memberCode] ?? '-'}</span>
                    <span className="text-[11px] text-gray-400 font-mono">{tx.memberCode}</span>
                    {tx.preSettlement && (
                      <span className="text-[11px] text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded">선정산</span>
                    )}
                  </div>
                  <div className="text-[12px] text-gray-500 mt-0.5">
                    결제 {tx.amount.toLocaleString()}원{tx.dueDate ? ` · 송금일 ${tx.dueDate}` : ''}
                  </div>
                </div>
                <div className="text-right max-w-[55%]">{renderResult(stateOf(tx.id))}</div>
              </div>
            ))}
          </div>

          <p className="text-[12px] text-gray-500 leading-relaxed">
            등록하면 노드코퍼레이션 담당자가 확인 후 송금을 실행합니다. 송금이 끝나면 자동으로 &lsquo;송금 완료&rsquo;로 바뀝니다.
          </p>
        </div>

        <div className="border-t border-gray-200 px-6 py-4 flex items-center justify-between gap-3 flex-shrink-0">
          <span className="text-[12px] text-gray-500">
            {registeredIds.length > 0 && `등록 ${registeredIds.length}건`}
            {registeredIds.length > 0 && failedCount > 0 && ' · '}
            {failedCount > 0 && <span className="text-rose-600">실패 {failedCount}건</span>}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={close}
              disabled={busy}
              className="px-4 py-2 rounded-lg text-[13px] text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-40"
            >
              닫기
            </button>
            {remaining.length > 0 && (
              <button
                onClick={handleRegister}
                disabled={!canSubmit}
                className="flex items-center gap-1.5 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-700 transition-colors text-[13px] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Send className="w-3.5 h-3.5" />
                {failedCount > 0 ? `실패 ${remaining.length}건 다시 등록` : `${remaining.length}건 등록`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
