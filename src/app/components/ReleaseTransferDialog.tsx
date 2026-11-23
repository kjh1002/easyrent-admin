import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import { loadAdminData } from '../data/mockData';
import type { Transaction } from '../types';
import { releaseBigsTransfer } from '../api/adminApi';

export function ReleaseTransferDialog({ transaction, memberName, onClose }: { transaction: Transaction; memberName?: string; onClose: () => void }) {
  const [step, setStep] = useState<'confirm' | 'done' | 'error'>('confirm');
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const release = async () => {
    setBusy(true);
    try {
      await releaseBigsTransfer(transaction.id);
      await loadAdminData();
      setStep('done');
    } catch (e) {
      setError(e instanceof Error ? e.message : '등록 해제에 실패했습니다.');
      setStep('error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => !busy && onClose()}>
      <div role="dialog" aria-modal="true" className="bg-white rounded-xl max-w-md w-full p-7 shadow-xl" onClick={(e) => e.stopPropagation()}>
        {step === 'confirm' && (
          <div className="flex flex-col items-center space-y-4">
            <div className="w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-amber-500" />
            </div>
            <div className="text-center">
              <h3 className="text-[18px] font-bold text-gray-900 mb-1">이체 대기 표시를 풀까요?</h3>
              <p className="text-[13px] text-gray-400">
                {[memberName, `${transaction.amount.toLocaleString()}원`, transaction.dueDate && `송금일 ${transaction.dueDate}`].filter(Boolean).join(' · ')}
              </p>
            </div>
            <ul className="w-full space-y-2.5 text-[14px] text-gray-700 list-disc pl-5">
              <li>이지렌트의 이체 대기 표시만 풀려, 이 건을 다시 등록할 수 있게 됩니다.</li>
              <li>빅스 전산에 등록된 건은 지워지지 않습니다. 빅스 관리 화면(계좌 &gt; API 이체)에서 먼저 삭제해 주세요.</li>
              <li className="text-red-600 font-medium">빅스에 건이 남은 채로 다시 등록하면 임대인에게 이중 송금될 수 있습니다.</li>
            </ul>
            <p className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3.5 py-3 text-[13px] text-gray-600">
              송금에 실패한 건이라면 해제하지 마세요. 건을 열어 송금 실패 처리를 하면 됩니다.
            </p>
            <label className="w-full flex items-center gap-2.5 text-[14px] font-medium text-gray-900 cursor-pointer">
              <input type="checkbox" className="w-5 h-5 accent-gray-900" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
              빅스에서 이 건을 삭제한 것을 확인했습니다
            </label>
            <div className="flex gap-2 w-full">
              <button type="button" onClick={onClose} disabled={busy} className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors text-[14px]">
                취소
              </button>
              <button type="button" onClick={release} disabled={!checked || busy} className="flex-1 px-4 py-2.5 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors text-[14px] disabled:opacity-40 disabled:cursor-not-allowed">
                {busy ? '해제 중...' : '등록 해제'}
              </button>
            </div>
          </div>
        )}
        {step === 'done' && (
          <div className="flex flex-col items-center space-y-4">
            <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-emerald-500" />
            </div>
            <div className="text-center">
              <h3 className="text-[18px] font-bold text-gray-900 mb-1">이체 대기 표시를 풀었습니다</h3>
              <p className="text-[14px] text-gray-600">이제 이 건을 다시 등록할 수 있습니다.</p>
            </div>
            <p className="w-full bg-amber-50 border border-amber-200 rounded-lg px-3.5 py-3 text-[13px] text-amber-800">
              빅스 전산의 건은 지워지지 않았습니다. 빅스에 건이 남아 있다면 다시 등록하지 마세요.
            </p>
            <button type="button" onClick={onClose} className="w-full px-4 py-2.5 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors text-[14px]">
              확인
            </button>
          </div>
        )}
        {step === 'error' && (
          <div className="flex flex-col items-center space-y-4">
            <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center">
              <XCircle className="w-6 h-6 text-red-500" />
            </div>
            <div className="text-center">
              <h3 className="text-[18px] font-bold text-gray-900 mb-1">등록 해제에 실패했습니다</h3>
              <p className="text-[14px] text-gray-600">이체 대기 표시는 그대로입니다.</p>
            </div>
            <p className="w-full bg-red-50 border border-red-200 rounded-lg px-3.5 py-3 text-[13px] text-red-700">{error}</p>
            <button type="button" onClick={onClose} className="w-full px-4 py-2.5 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors text-[14px]">
              확인
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
