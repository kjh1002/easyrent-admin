import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { askPrompt, showAlert } from './AppDialog';
import { createComplex, updateComplex } from '../api/adminApi';
import { loadAdminData, mockComplexes, mockContracts, useAdminDataVersion } from '../data/mockData';

const inputCls =
  'h-10 px-3 rounded-lg border border-gray-300 text-[14px] text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/20 focus:border-gray-500';

export function ComplexesPage() {
  useAdminDataVersion();
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (action: () => Promise<unknown>, failed: string) => {
    setBusy(true);
    try {
      await action();
      await loadAdminData();
      return true;
    } catch (e) {
      showAlert(`${failed}에 실패했습니다.\n${e instanceof Error && e.message ? e.message : '같은 이름의 단지가 있는지 확인해주세요.'}`);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showAlert('단지 이름을 입력해주세요.');
      return;
    }
    if (await run(() => createComplex({ name: name.trim(), address: address.trim() }), '단지 등록')) {
      setName('');
      setAddress('');
    }
  };

  const rename = async (id: number, current: string, currentAddress?: string | null) => {
    const next = await askPrompt(`'${current}'의 새 이름을 입력해주세요.`);
    if (!next || next.trim() === current) return;
    await run(() => updateComplex(id, { name: next.trim(), address: currentAddress ?? '' }), '단지 이름 수정');
  };

  return (
    <div className="p-6 flex flex-col gap-4">
      <p className="text-[13px] text-gray-600">
        단지 {mockComplexes.length}곳 · 계약서 검수의 계약 상세에서 계약을 단지에 넣고, 관리자 계정에서 조회 전용 관리자의 담당 단지를 정합니다.
      </p>

      <form noValidate onSubmit={add} className="bg-white rounded-xl border border-gray-200/80 p-4 flex flex-wrap items-center gap-2">
        <input aria-label="단지 이름" placeholder="단지 이름" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} className={`${inputCls} w-56`} />
        <input aria-label="단지 주소" placeholder="주소 (선택)" value={address} onChange={(e) => setAddress(e.target.value)} maxLength={255} className={`${inputCls} flex-1 min-w-[240px]`} />
        <button type="submit" disabled={busy} className="flex items-center gap-1.5 h-10 px-3 rounded-lg bg-gray-900 text-white text-[13px] hover:bg-gray-800 disabled:opacity-40">
          <Plus className="w-4 h-4" />
          단지 추가
        </button>
      </form>

      <div className="bg-white rounded-xl border border-gray-200/80 overflow-x-auto">
        <table className="w-full text-[14px]">
          <thead className="bg-gray-100 text-gray-600 text-[13px] text-left">
            <tr>
              <th className="px-5 py-3 font-medium">단지 이름</th>
              <th className="px-5 py-3 font-medium">주소</th>
              <th className="px-5 py-3 font-medium">계약 수</th>
              <th className="px-5 py-3 font-medium text-right">관리</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {mockComplexes.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-gray-400">
                  등록된 단지가 없습니다.
                </td>
              </tr>
            )}
            {mockComplexes.map((c) => (
              <tr key={c.id}>
                <td className="px-5 py-3 text-gray-900">{c.name}</td>
                <td className="px-5 py-3 text-gray-600">{c.address || '-'}</td>
                <td className="px-5 py-3">{mockContracts.filter((k) => k.complexId === c.id).length}건</td>
                <td className="px-5 py-3 text-right">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => rename(c.id, c.name, c.address)}
                    className="px-2.5 py-1.5 rounded-md border border-gray-200 text-[13px] text-gray-700 hover:bg-gray-50 disabled:opacity-40"
                  >
                    이름 수정
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
