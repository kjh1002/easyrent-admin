import React, { useCallback, useEffect, useState } from 'react';
import { SelectBox } from './FormControls';
import { Plus, X } from 'lucide-react';
import {
  fetchAdminAccounts,
  fetchMyAdminId,
  createAdminAccount,
  updateAdminRole,
  setAdminEnabled,
  resetAdminPassword,
  updateAdminComplex,
  type AdminAccount,
  type AdminRole,
} from '../api/adminApi';
import { mockComplexes, useAdminDataVersion } from '../data/mockData';

const ROLE_LABEL: Record<AdminRole, string> = {
  SUPER_ADMIN: '최고 관리자',
  OPERATOR: '운영 관리자',
  VIEWER: '조회 전용',
};
const ROLES = Object.keys(ROLE_LABEL) as AdminRole[];
const MIN_PW = 8;

const inputCls =
  'w-full h-10 px-3 rounded-lg border border-gray-300 text-[14px] text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/20 focus:border-gray-500';
const btnCls =
  'px-2.5 py-1.5 rounded-md border border-gray-200 text-[13px] text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed';

/** 관리자 계정 관리 — 최고 관리자 전용. 권한 검사는 서버가 한다. */
export function AdminAccountsPage() {
  useAdminDataVersion();
  const [accounts, setAccounts] = useState<AdminAccount[]>([]);
  const [myId, setMyId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [creating, setCreating] = useState(false);
  const [resetTarget, setResetTarget] = useState<AdminAccount | null>(null);
  const [disableTarget, setDisableTarget] = useState<AdminAccount | null>(null);

  const load = useCallback(() => {
    fetchAdminAccounts()
      .then(setAccounts)
      .catch((e) => setError(e?.message || '목록을 불러오지 못했습니다.'));
  }, []);

  useEffect(() => {
    load();
    fetchMyAdminId().then(setMyId).catch(() => {});
  }, [load]);

  // 실패하면 오류를 보여 주고, 성공하면 안내 문구를 띄운 뒤 목록을 다시 읽는다.
  const run = async (action: () => Promise<unknown>, done: string) => {
    setError('');
    setNotice('');
    try {
      await action();
      setNotice(done);
      load();
      return true;
    } catch (e: any) {
      setError(e?.message || '처리하지 못했습니다.');
      return false;
    }
  };

  return (
    <div className="p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-[13px] text-gray-600">
          관리자 {accounts.length}명 · 변경 내역은 감사 기록에 남습니다.
        </p>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gray-900 text-white text-[13px] hover:bg-gray-800"
        >
          <Plus className="w-4 h-4" />
          관리자 추가
        </button>
      </div>

      {error && <p role="alert" className="px-4 py-2.5 rounded-lg bg-red-50 text-red-700 text-[13px]">{error}</p>}
      {notice && <p role="status" className="px-4 py-2.5 rounded-lg bg-green-50 text-green-800 text-[13px]">{notice}</p>}

      <div className="bg-white rounded-xl border border-gray-200/80 overflow-x-auto">
        <table className="w-full text-[14px]">
          <thead className="bg-gray-100 text-gray-600 text-[13px] text-left">
            <tr>
              <th className="px-5 py-3 font-medium">아이디</th>
              <th className="px-5 py-3 font-medium">이름</th>
              <th className="px-5 py-3 font-medium">권한</th>
              <th className="px-5 py-3 font-medium">담당 단지</th>
              <th className="px-5 py-3 font-medium">OTP</th>
              <th className="px-5 py-3 font-medium">상태</th>
              <th className="px-5 py-3 font-medium">마지막 로그인</th>
              <th className="px-5 py-3 font-medium text-right">관리</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {accounts.map((a) => {
              const isMe = a.id === myId;
              return (
                <tr key={a.id} className={a.enabled ? '' : 'bg-gray-50 text-gray-500'}>
                  <td className="px-5 py-3 text-gray-900">
                    {a.username}
                    {isMe && <span className="ml-1.5 text-[12px] text-gray-500">(나)</span>}
                  </td>
                  <td className="px-5 py-3">{a.name}</td>
                  <td className="px-5 py-3">
                    <SelectBox
                      ariaLabel={`${a.username} 권한`}
                      value={a.role}
                      disabled={isMe}
                      options={ROLES.map((r) => ({ value: r, label: ROLE_LABEL[r] }))}
                      onChange={(role) => run(() => updateAdminRole(a.id, role), `${a.username} 권한을 ${ROLE_LABEL[role]}(으)로 바꿨습니다.`)}
                    />
                  </td>
                  <td className="px-5 py-3">
                    {a.role === 'VIEWER' ? (
                      <SelectBox
                        ariaLabel={`${a.username} 담당 단지`}
                        value={String(a.complexId ?? 'none')}
                        options={[{ value: 'none', label: '미지정 (조회 불가)' }, ...mockComplexes.map((c) => ({ value: String(c.id), label: c.name }))]}
                        onChange={(v) => run(() => updateAdminComplex(a.id, v === 'none' ? null : Number(v)), `${a.username} 담당 단지를 바꿨습니다.`)}
                      />
                    ) : (
                      <span className="text-gray-400">전체</span>
                    )}
                  </td>
                  <td className="px-5 py-3">{a.totpEnabled ? '사용' : '미설정'}</td>
                  <td className="px-5 py-3">{a.enabled ? '사용 중' : '중지됨'}</td>
                  <td className="px-5 py-3 text-gray-600">
                    {a.lastLoginAt ? new Date(a.lastLoginAt).toLocaleString('ko-KR') : '-'}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-2">
                      <button type="button" className={btnCls} onClick={() => setResetTarget(a)}>
                        비밀번호 초기화
                      </button>
                      <button
                        type="button"
                        className={btnCls}
                        disabled={isMe}
                        onClick={() =>
                          a.enabled
                            ? setDisableTarget(a)
                            : run(() => setAdminEnabled(a.id, true), `${a.username} 계정을 다시 켰습니다.`)
                        }
                      >
                        {a.enabled ? '사용 중지' : '다시 사용'}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {creating && (
        <CreateDialog
          onClose={() => setCreating(false)}
          onSubmit={async (body) => {
            if (await run(() => createAdminAccount(body), `${body.username} 계정을 만들었습니다.`)) setCreating(false);
          }}
        />
      )}
      {resetTarget && (
        <ResetDialog
          account={resetTarget}
          onClose={() => setResetTarget(null)}
          onSubmit={async (pw) => {
            if (await run(() => resetAdminPassword(resetTarget.id, pw), `${resetTarget.username} 비밀번호를 초기화했습니다.`))
              setResetTarget(null);
          }}
        />
      )}
      {disableTarget && (
        <Dialog title="계정 사용 중지" onClose={() => setDisableTarget(null)}>
          <p className="text-[14px] text-gray-700">
            {disableTarget.username}({disableTarget.name}) 계정을 중지합니다. 이 관리자는 더 이상 로그인할 수 없습니다.
          </p>
          <DialogButtons
            onClose={() => setDisableTarget(null)}
            submitLabel="사용 중지"
            onSubmit={async () => {
              await run(() => setAdminEnabled(disableTarget.id, false), `${disableTarget.username} 계정을 중지했습니다.`);
              setDisableTarget(null);
            }}
          />
        </Dialog>
      )}
    </div>
  );
}

function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="bg-white rounded-xl w-full max-w-md p-6 flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[16px] font-semibold text-gray-900">{title}</h2>
          <button type="button" aria-label="닫기" onClick={onClose} className="p-1 rounded hover:bg-gray-100">
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function DialogButtons({
  onClose,
  onSubmit,
  submitLabel,
  disabled,
}: {
  onClose: () => void;
  onSubmit?: () => void;
  submitLabel: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex justify-end gap-2 pt-1">
      <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-gray-200 text-[14px] text-gray-700 hover:bg-gray-50">
        취소
      </button>
      <button
        type={onSubmit ? 'button' : 'submit'}
        onClick={onSubmit}
        disabled={disabled}
        className="px-4 py-2 rounded-lg bg-gray-900 text-white text-[14px] hover:bg-gray-800 disabled:opacity-40"
      >
        {submitLabel}
      </button>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-[13px] text-gray-700">
      {label}
      {children}
    </label>
  );
}

function CreateDialog({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (body: { username: string; password: string; name: string; role: AdminRole }) => void;
}) {
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<AdminRole>('OPERATOR');
  const valid = username.trim() && name.trim() && password.length >= MIN_PW;
  return (
    <Dialog title="관리자 추가" onClose={onClose}>
      <form
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) onSubmit({ username: username.trim(), name: name.trim(), password, role });
        }}
      >
        <Field label="아이디">
          <input className={inputCls} value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="off" autoFocus />
        </Field>
        <Field label="이름">
          <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
        </Field>
        <Field label={`임시 비밀번호 (${MIN_PW}자 이상)`}>
          <input className={inputCls} type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
        </Field>
        <Field label="권한">
          <SelectBox className="w-full h-10" value={role} onChange={setRole} options={ROLES.map((r) => ({ value: r, label: ROLE_LABEL[r] }))} />
        </Field>
        <p className="text-[12px] text-gray-600">첫 로그인 때 OTP 등록을 거칩니다. 로그인 후 비밀번호를 바꾸도록 안내해 주세요.</p>
        <DialogButtons onClose={onClose} submitLabel="추가" disabled={!valid} />
      </form>
    </Dialog>
  );
}

function ResetDialog({
  account,
  onClose,
  onSubmit,
}: {
  account: AdminAccount;
  onClose: () => void;
  onSubmit: (password: string) => void;
}) {
  const [password, setPassword] = useState('');
  const valid = password.length >= MIN_PW;
  return (
    <Dialog title="비밀번호 초기화" onClose={onClose}>
      <form
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) onSubmit(password);
        }}
      >
        <p className="text-[14px] text-gray-700">
          {account.username}({account.name})의 비밀번호를 새 값으로 바꿉니다.
        </p>
        <Field label={`새 비밀번호 (${MIN_PW}자 이상)`}>
          <input className={inputCls} type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" autoFocus />
        </Field>
        <DialogButtons onClose={onClose} submitLabel="초기화" disabled={!valid} />
      </form>
    </Dialog>
  );
}
