import React, { useState } from 'react';
import { askConfirm, showAlert } from './AppDialog';
import { X, Send, Eye, Loader2, AlertCircle } from 'lucide-react';
import { previewMarketingSms, sendMarketingSms, type MarketingSmsResult } from '../api/adminApi';

const SUBJECT_MAX = 20;
const MESSAGE_MAX = 950;

const isQuietHoursKst = () => {
  const hour = Number(new Date().toLocaleString('en-US', { timeZone: 'Asia/Seoul', hour: 'numeric', hour12: false })) % 24;
  return hour >= 21 || hour < 8;
};

interface MarketingSmsModalProps {
  selectedCodes: string[];
  onClose: () => void;
  onSent: () => void;
}

export function MarketingSmsModal({ selectedCodes, onClose, onSent }: MarketingSmsModalProps) {
  const [mode, setMode] = useState<'selected' | 'all'>(selectedCodes.length > 0 ? 'selected' : 'all');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [preview, setPreview] = useState<MarketingSmsResult | null>(null);
  const [busy, setBusy] = useState(false);
  const quiet = isQuietHoursKst();

  const body = () => ({
    subject: subject.trim(),
    message: message.trim(),
    sendToAll: mode === 'all',
    targetMemberCodes: mode === 'selected' ? selectedCodes : undefined,
  });

  const run = async (action: () => Promise<void>, failMessage: string) => {
    setBusy(true);
    try {
      await action();
    } catch (e) {
      showAlert(`${failMessage}\n${e instanceof Error && e.message ? e.message : '다시 시도해주세요.'}`);
    } finally {
      setBusy(false);
    }
  };

  const handlePreview = () =>
    run(async () => setPreview(await previewMarketingSms(body())), '미리보기에 실패했습니다.');

  const handleSend = async () => {
    if (!preview || !await askConfirm(`${preview.targetCount}명에게 광고 문자를 발송합니다. 발송 후에는 취소할 수 없습니다.`)) return;
    run(async () => {
      const result = await sendMarketingSms(body());
      showAlert(`${result.targetCount}명에게 발송을 요청했습니다.`);
      onSent();
    }, '발송에 실패했습니다.');
  };

  const edit = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setPreview(null);
  };

  const canPreview = subject.trim() && message.trim() && (mode === 'all' || selectedCodes.length > 0);
  const canSend = !!preview && preview.targetCount > 0 && !quiet && !busy;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-xl w-full max-w-[560px] max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div>
            <h2 className="text-[16px] text-gray-900">광고 문자 발송</h2>
            <p className="text-[12px] text-gray-400 mt-0.5">광고성 정보 수신에 동의한 활성 회원에게만 발송됩니다.</p>
          </div>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md" aria-label="닫기">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto">
          {quiet && (
            <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-100 rounded-lg text-[12px] text-amber-700">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              오후 9시부터 다음 날 오전 8시까지는 광고 문자를 보낼 수 없습니다. 미리보기만 가능합니다.
            </div>
          )}

          <div>
            <label className="block text-[12px] text-gray-500 mb-1.5">발송 대상</label>
            <div className="flex gap-2">
              <button
                onClick={() => edit(setMode)('selected')}
                disabled={selectedCodes.length === 0}
                className={`flex-1 px-3 py-2 rounded-lg text-[13px] border transition-colors disabled:opacity-40 ${mode === 'selected' ? 'bg-gray-900 text-white border-gray-900' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
              >
                선택한 회원 {selectedCodes.length}명
              </button>
              <button
                onClick={() => edit(setMode)('all')}
                className={`flex-1 px-3 py-2 rounded-lg text-[13px] border transition-colors ${mode === 'all' ? 'bg-gray-900 text-white border-gray-900' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
              >
                수신 동의자 전체
              </button>
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1.5">
              <label className="text-[12px] text-gray-500">제목</label>
              <span className="text-[11px] text-gray-400">{subject.length}/{SUBJECT_MAX}</span>
            </div>
            <input
              value={subject}
              maxLength={SUBJECT_MAX}
              onChange={(e) => edit(setSubject)(e.target.value)}
              placeholder="문자 제목"
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-[13px] focus:outline-none focus:ring-1 focus:ring-gray-300"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1.5">
              <label className="text-[12px] text-gray-500">본문</label>
              <span className="text-[11px] text-gray-400">{message.length}/{MESSAGE_MAX}</span>
            </div>
            <textarea
              value={message}
              maxLength={MESSAGE_MAX}
              onChange={(e) => edit(setMessage)(e.target.value)}
              rows={7}
              placeholder="(광고) 표기와 무료 수신거부 번호는 자동으로 붙습니다."
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-[13px] resize-none focus:outline-none focus:ring-1 focus:ring-gray-300"
            />
          </div>

          {preview && (
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <p className="text-[12px] text-gray-500 mb-2">
                발송 대상 <span className="text-gray-900">{preview.targetCount}명</span> · 실제 발송 문구
              </p>
              <pre className="whitespace-pre-wrap text-[13px] text-gray-800 font-sans">{preview.text}</pre>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-200">
          <button
            onClick={handlePreview}
            disabled={!canPreview || busy}
            className="flex items-center gap-1.5 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 text-[13px] disabled:opacity-40"
          >
            {busy && !preview ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Eye className="w-3.5 h-3.5" />}
            미리보기
          </button>
          <button
            onClick={handleSend}
            disabled={!canSend}
            className="flex items-center gap-1.5 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 text-[13px] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {busy && preview ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            발송
          </button>
        </div>
      </div>
    </div>
  );
}
