import React, { useEffect, useState } from 'react';
import { AlertCircle, Info, PencilLine, XCircle } from 'lucide-react';

type Kind = 'alert' | 'confirm' | 'prompt';
type Request = { kind: Kind; message: string; resolve: (value: string | boolean | null) => void };

let enqueue: ((request: Request) => void) | null = null;

function open<T extends string | boolean | null>(kind: Kind, message: string, fallback: () => T): Promise<T> {
  if (!enqueue) return Promise.resolve(fallback());
  return new Promise((resolve) => enqueue!({ kind, message, resolve: resolve as Request['resolve'] }));
}

export const showAlert = (message: string) =>
  open<boolean>('alert', message, () => {
    window.alert(message);
    return true;
  });
export const askConfirm = (message: string) => open<boolean>('confirm', message, () => window.confirm(message));
export const askPrompt = (message: string) => open<string | null>('prompt', message, () => window.prompt(message));

const ERROR_PATTERN = /에 실패|중단했|불러올 수 없|입력해주세요/;

export function AppDialogHost() {
  const [queue, setQueue] = useState<Request[]>([]);
  const [text, setText] = useState('');
  const current = queue[0];

  useEffect(() => {
    enqueue = (request) => setQueue((q) => [...q, request]);
    return () => {
      enqueue = null;
    };
  }, []);

  if (!current) return null;

  const close = (value: string | boolean | null) => {
    current.resolve(value);
    setText('');
    setQueue((q) => q.slice(1));
  };
  const cancel = () => close(current.kind === 'prompt' ? null : current.kind === 'alert');
  const accept = () => {
    if (current.kind === 'prompt') {
      if (text.trim()) close(text);
      return;
    }
    close(true);
  };

  const isError = current.kind === 'alert' && ERROR_PATTERN.test(current.message);
  const [Icon, iconBox, iconColor] =
    current.kind === 'prompt'
      ? [PencilLine, 'bg-blue-50', 'text-blue-600']
      : current.kind === 'confirm'
        ? [AlertCircle, 'bg-amber-50', 'text-amber-500']
        : isError
          ? [XCircle, 'bg-red-50', 'text-red-500']
          : [Info, 'bg-gray-100', 'text-gray-600'];

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-[100] p-4"
      onClick={cancel}
      onKeyDown={(e) => e.key === 'Escape' && cancel()}
    >
      <div role="alertdialog" aria-modal="true" className="bg-white rounded-xl max-w-md w-full p-7 shadow-xl flex flex-col items-center space-y-4" onClick={(e) => e.stopPropagation()}>
        <div className={`w-12 h-12 ${iconBox} rounded-full flex items-center justify-center`}>
          <Icon className={`w-6 h-6 ${iconColor}`} />
        </div>
        <p className="w-full text-center text-[15px] leading-relaxed text-gray-800 whitespace-pre-line break-keep [text-wrap:balance]">{current.message.replace(/ (\(예:)/, '\n$1')}</p>
        {current.kind === 'prompt' && (
          <input
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.nativeEvent.isComposing && accept()}
            className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-[14px] text-gray-900 focus:outline-none focus:border-gray-900"
          />
        )}
        <div className="flex gap-2 w-full">
          {current.kind !== 'alert' && (
            <button type="button" onClick={cancel} className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors text-[14px]">
              취소
            </button>
          )}
          <button
            type="button"
            autoFocus={current.kind !== 'prompt'}
            onClick={accept}
            disabled={current.kind === 'prompt' && !text.trim()}
            className="flex-1 px-4 py-2.5 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors text-[14px] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
}
