/**
 * 어드민 SPA(figma.site 디자인) 의 데이터 소스.
 *
 * 원본은 정적 mock 배열이었지만 — 동일한 모양 그대로 백엔드 응답으로 채워 넣음.
 * - `mockMembers / mockTransactions / mockContracts` 는 ESM live binding 으로 노출.
 *   `loadAdminData()` 가 재할당하면 import 한 컴포넌트도 새 배열을 보게 됨 (Vite/esbuild 가 보장).
 * - 페이지 컴포넌트는 그대로 두고, App.tsx 가 로그인 직후 한 번 `loadAdminData()` 호출 후 children 마운트.
 *
 * 백엔드 엔드포인트: GET /api/v1/admin/console/bootstrap → { members, transactions, contracts }
 */
import { useSyncExternalStore } from 'react';
import type { Member, Transaction, Contract, Complex } from '../types';
import { fetchAdminBootstrap } from '../api/adminApi';

export let mockMembers: Member[] = [];
export let mockTransactions: Transaction[] = [];
export let mockContracts: Contract[] = [];
export let mockComplexes: Complex[] = [];

export function syncContracts(contracts: Contract[]): void {
  mockContracts = contracts;
}

export function syncMembers(members: Member[]): void {
  mockMembers = members;
}

let dataVersion = 0;
const listeners = new Set<() => void>();

export function useAdminDataVersion(): number {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => dataVersion,
  );
}

let adminRole = '';
/** 단지 중간관리자(조회 전용) 여부 — 메뉴·버튼 표시용. 실제 차단은 서버가 한다. */
export const isViewer = (): boolean => adminRole === 'VIEWER';
export const isSuperAdmin = (): boolean => adminRole === 'SUPER_ADMIN';

export async function loadAdminData(): Promise<void> {
  const data = await fetchAdminBootstrap();
  adminRole = data.role ?? '';
  mockMembers = data.members;
  mockTransactions = data.transactions;
  mockContracts = data.contracts;
  mockComplexes = data.complexes ?? [];
  dataVersion += 1;
  listeners.forEach((listener) => listener());
}
