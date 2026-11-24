import React, { useState } from 'react';
import { showAlert } from './AppDialog';
import { Search, Download, CreditCard, FileSpreadsheet, Send } from 'lucide-react';
import { loadAdminData, mockMembers, mockTransactions, isViewer, isSuperAdmin } from '../data/mockData';
import { transferStatus, isTodayTransfer, isCancelRequested, type Transaction } from '../types';
import * as XLSX from 'xlsx';
import { TransactionDetailModal } from './TransactionDetailModal';
import { fetchTransferSheet, recordExport } from '../api/adminApi';
import { ReleaseTransferDialog } from './ReleaseTransferDialog';
import { BigsTransferRegisterModal } from './BigsTransferRegisterModal';

const TRANSFER_SHEET_MAX = 10;

// 정산방식별 출금 지급계좌(빅스). 환불 건은 송금 대상이 아니라 null.
const SETTLEMENTS = [
  { id: 'normal', label: '일반정산', badge: 'text-gray-600 bg-gray-100', accent: 'text-gray-900' },
  { id: 'pre', label: '선정산', badge: 'text-white bg-orange-500', accent: 'text-orange-600' },
] as const;
const settlementOf = (tx: Transaction) => (tx.type !== 'payment' ? null : tx.preSettlement ? 'pre' : 'normal');
// 임대인 송금액 = 월세 + 관리비 (백엔드 TransferService 의 이체 금액과 같은 기준, 결제금액·수수료 아님)
const transferAmount = (tx: Transaction) => (tx.rentAmount ?? 0) + (tx.managementFee ?? 0);

export function TransactionsPage({ todayOnly = false, cancelOnly = false }: { todayOnly?: boolean; cancelOnly?: boolean }) {
  const baseTransactions = cancelOnly
    ? mockTransactions.filter(isCancelRequested)
    : todayOnly ? mockTransactions.filter(isTodayTransfer) : mockTransactions;
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [settleFilter, setSettleFilter] = useState<string>('all');
  const matchesSettle = (t: Transaction) => settleFilter === 'all' || settlementOf(t) === settleFilter;
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [sheetIds, setSheetIds] = useState<string[]>([]);
  const [sheetBusy, setSheetBusy] = useState(false);
  const [showBigsRegister, setShowBigsRegister] = useState(false);

  const [releaseTarget, setReleaseTarget] = useState<Transaction | null>(null);

  const toggleSheetId = (id: string) => {
    if (sheetIds.includes(id)) {
      setSheetIds(sheetIds.filter(x => x !== id));
    } else {
      setSheetIds([...sheetIds, id]);
    }
  };

  const handleTransferSheet = async () => {
    setSheetBusy(true);
    try {
      const { items } = await fetchTransferSheet(sheetIds);
      const res = await fetch(`${import.meta.env.BASE_URL}templates/bigs-bulk-transfer.xlsx`);
      if (!res.ok) throw new Error('복수이체 양식 파일을 불러오지 못했습니다.');
      const wb = XLSX.read(await res.arrayBuffer());
      const banks = XLSX.utils
        .sheet_to_json<unknown[]>(wb.Sheets['은행명_Options'], { header: 1 })
        .map(row => String(row[0] ?? ''));
      const rows = items.map(item => {
        const bank = banks.find(b => b.endsWith(`/ ${item.bankCode}`));
        if (!bank) throw new Error(`양식 은행 목록에 없는 은행 코드입니다: ${item.bankCode} (${item.accountHolder})`);
        return [bank, item.accountNumber, item.accountHolder, item.amount, item.merchantName, item.receiverContent, item.clientNote];
      });
      const ws = wb.Sheets['양식'];
      XLSX.utils.sheet_add_aoa(ws, rows, { origin: 'A3' });
      const lastRow = 2 + rows.length;
      Object.keys(ws)
        .filter(key => !key.startsWith('!') && XLSX.utils.decode_cell(key).r >= lastRow)
        .forEach(key => delete ws[key]);
      ws['!ref'] = `A1:G${lastRow}`;
      ws['!cols'] = [16, 16, 10, 10, 14, 14, 28].map(wch => ({ wch }));
      XLSX.writeFile(wb, `송금관리_복수이체_${new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' })}.xlsx`);
      setSheetIds([]);
    } catch (e) {
      showAlert(e instanceof Error ? e.message : '복수이체 양식 생성에 실패했습니다.');
    } finally {
      setSheetBusy(false);
    }
  };

  const filteredTransactions = baseTransactions.filter(transaction => {
    const member = mockMembers.find(m => m.code === transaction.memberCode);
    
    const matchesSearch = 
      transaction.memberCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.cardNumber.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || transferStatus(transaction) === statusFilter;
    const matchesType = typeFilter === 'all' || transaction.type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType && matchesSettle(transaction);
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const isSelectable = (tx: Transaction) =>
    cancelOnly || (transferStatus(tx) === 'transferring' && tx.bigsTransferStatus !== 'REGISTERED');
  const selectableIds = filteredTransactions.filter(isSelectable).map((tx) => tx.id);
  const exportTargets = cancelOnly && sheetIds.length > 0
    ? filteredTransactions.filter((tx) => sheetIds.includes(tx.id))
    : filteredTransactions;

  const handleExport = async () => {
    const data: Record<string, string | number>[] = cancelOnly ? exportTargets.map((tx) => ({
      'CPID': tx.cpid ?? '',
      '원거래일자': tx.date.slice(0, 10),
      'TID': tx.approvalNumber ?? '',
      '승인번호': tx.cardApprovalNumber ?? '',
      '원거래금액': tx.amount,
      '취소요청금액': '전액',
    })) : exportTargets.map(tx => {
      const member = mockMembers.find(m => m.code === tx.memberCode);
      return {
        '거래일시': tx.date,
        '회원코드': tx.memberCode,
        '회원명': member?.name || '-',
        '거래유형': tx.type === 'payment' ? '결제' : '환불',
        '정산방식': tx.type === 'payment' ? (tx.preSettlement ? '선정산' : '일반정산') : '-',
        '송금예정일': tx.dueDate || '-',
        '금액': tx.amount.toLocaleString() + '원',
        '상태': getStatusText(transferStatus(tx)),
        '카드번호': tx.cardNumber,
        '승인번호': tx.cardApprovalNumber ?? '',
        '메모': tx.memo || ''
      };
    });

    try {
      await recordExport('TRANSACTION_EXPORT', data);
    } catch (e) {
      showAlert(`엑셀 내보내기를 중단했습니다.\n${e instanceof Error && e.message ? e.message : '감사 로그를 기록하지 못했습니다.'}`);
      return;
    }
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, cancelOnly ? '다날 취소 요청' : '거래내역');
    XLSX.writeFile(wb, `이지렌트_${cancelOnly ? '다날취소요청' : '거래내역'}_${new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' })}.xlsx`);
  };

  const getStatusText = (status: string): string => {
    switch (status) {
      case 'completed': return '송금 완료';
      case 'pending': return '대기중';
      case 'failed': return '실패';
      case 'transfer_pending': return '송금대기';
      case 'inspection_pending': return '검수대기';
      case 'registering': return '등록중';
      case 'unpaid': return '미결제';
      case 'transferring': return '송금 필요';
      case 'cancelled': return '취소됨';
      case 'transfer_failed': return '송금 실패';
      case 'cancel_requested': return '취소 요청';
      default: return status;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded text-[12px]">송금 완료</span>;
      case 'pending':
        return <span className="px-2 py-0.5 bg-amber-50 text-amber-600 rounded text-[12px]">대기중</span>;
      case 'failed':
        return <span className="px-2 py-0.5 bg-red-50 text-red-600 rounded text-[12px]">실패</span>;
      case 'transfer_pending':
        return <span className="px-2 py-0.5 bg-sky-50 text-sky-600 rounded text-[12px]">송금대기</span>;
      case 'inspection_pending':
        return <span className="px-2 py-0.5 bg-amber-50 text-amber-700 rounded text-[12px]">검수대기</span>;
      case 'registering':
        return <span className="px-2 py-0.5 bg-violet-50 text-violet-600 rounded text-[12px]">등록중</span>;
      case 'unpaid':
        return <span className="px-2 py-0.5 bg-red-50 text-red-600 rounded text-[12px]">미결제</span>;
      case 'transferring':
        return <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded text-[12px]">송금 필요</span>;
      case 'cancelled':
        return <span className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded text-[12px]">취소됨</span>;
      case 'transfer_failed':
        return <span className="px-2 py-0.5 bg-rose-50 text-rose-600 rounded text-[12px]">송금 실패</span>;
      case 'cancel_requested':
        return <span className="px-2 py-0.5 bg-red-500 text-white rounded text-[12px]">취소 요청</span>;
      default:
        return <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-[12px]">{status}</span>;
    }
  };

  // 정산방식 × (송금 필요 | 송금 완료) 건수·송금액. 현재 필터 결과 기준.
  const settleSummary = (kind: string, status: string) => {
    const rows = filteredTransactions.filter(tx => settlementOf(tx) === kind && transferStatus(tx) === status);
    return { count: rows.length, amount: rows.reduce((sum, tx) => sum + transferAmount(tx), 0) };
  };

  const statusTabs = [
    { id: 'all', label: '전체' },
    { id: 'registering', label: '등록중' },
    { id: 'unpaid', label: '미결제' },
    { id: 'inspection_pending', label: '검수대기' },
    { id: 'transferring', label: '송금 필요' },
    { id: 'completed', label: '송금 완료' },
    { id: 'pending', label: '대기중' },
    { id: 'failed', label: '실패' },
    { id: 'cancelled', label: '취소됨' },
    { id: 'transfer_failed', label: '송금 실패' },
    { id: 'cancel_requested', label: '취소 요청' },
  ];

  const typeTabs = [
    { id: 'all', label: '전체' },
    { id: 'payment', label: '결제' },
    { id: 'refund', label: '환불' },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-[1480px] mx-auto space-y-5 h-full flex flex-col">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] text-gray-900 tracking-[-0.3px]">{cancelOnly ? '취소 요청' : todayOnly ? '오늘 송금건' : '거래 내역'}</h1>
          <p className="text-[13px] text-gray-400 mt-1">{cancelOnly ? '사용자가 취소를 눌렀지만 다날 취소가 실패한 결제입니다. 건을 열어 취소를 재시도하고, 안 되면 다날에 메일로 요청하세요.' : todayOnly ? '송금일이 오늘이거나 지났는데 아직 송금하지 않은 결제입니다. 송금 실패 처리한 건은 여기서 빠지며, 거래 내역의 송금 실패 탭에서 열어 결제를 취소할 수 있습니다.' : '모든 결제 및 환불 내역을 실시간으로 확인하세요.'}</p>
        </div>
      </div>

      {/* 요약 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200/80 p-5">
          <p className="text-[12px] text-gray-400 mb-1">총 거래 건수</p>
          <p className="text-[24px] text-gray-900 tracking-tight">{filteredTransactions.length}<span className="text-[14px] text-gray-400 ml-0.5">건</span></p>
          <p className="text-[12px] text-gray-400 mt-2">
            {cancelOnly ? '취소 요청 금액 ' : '대기중 '}<span className="text-amber-600">{cancelOnly ? `${filteredTransactions.reduce((sum, tx) => sum + tx.amount, 0).toLocaleString()}원` : `${filteredTransactions.filter(tx => tx.status === 'pending').length}건`}</span>
          </p>
        </div>
        {!cancelOnly && SETTLEMENTS.map((s) => {
          const need = settleSummary(s.id, 'transferring');
          const done = settleSummary(s.id, 'completed');
          return (
            <div key={s.id} className={`bg-white rounded-xl border p-5 ${s.id === 'pre' ? 'border-orange-200' : 'border-gray-200/80'}`}>
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-[12px] px-2 py-0.5 rounded ${s.badge}`}>{s.label}</span>
              </div>
              <p className="text-[12px] text-gray-400 mt-2">송금 필요 {need.count}건</p>
              <p className={`text-[24px] tracking-tight ${s.accent}`}>{need.amount.toLocaleString()}<span className="text-[14px] text-gray-400 ml-0.5">원</span></p>
              <p className="text-[12px] text-gray-400 mt-2">
                송금 완료 {done.count}건 · <span className="text-gray-600">{done.amount.toLocaleString()}원</span>
              </p>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl border border-gray-200/80 flex flex-col flex-1 min-h-[calc(100vh-88px)]">
        {/* 필터 */}
        <div className="px-5 py-4 bg-gray-100 border-b border-gray-200 space-y-3">
          {/* 검색 + 엑셀 */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1 max-w-72">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-300 w-4 h-4" />
              <input
                type="text"
                placeholder="카드번호, 회원명 검색"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300 focus:border-gray-300 transition-colors text-[13px]"
              />
            </div>
            <button hidden={isViewer()}
              onClick={handleExport}
              className="flex items-center gap-1.5 px-3 py-2 bg-[#217346] text-white rounded-lg hover:bg-[#1a5c38] transition-colors text-[13px] whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              {cancelOnly ? '취소 요청' : todayOnly ? '오늘 송금건' : '거래 내역'} 다운로드{cancelOnly && sheetIds.length > 0 ? ` (${sheetIds.length})` : ''}
            </button>
            <button hidden={!isSuperAdmin() || cancelOnly}
              onClick={handleTransferSheet}
              disabled={sheetIds.length === 0 || sheetIds.length > TRANSFER_SHEET_MAX || sheetBusy}
              className="flex items-center gap-1.5 px-3 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-700 transition-colors text-[13px] whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              복수이체 양식 ({sheetIds.length}/{TRANSFER_SHEET_MAX})
            </button>
            <button hidden={isViewer() || cancelOnly}
              onClick={() => setShowBigsRegister(true)}
              disabled={sheetIds.length === 0 || sheetBusy}
              className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-[13px] whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Send className="w-3.5 h-3.5" />
              이체 등록하기 ({sheetIds.length})
            </button>
          </div>

          {/* 상태 필터 */}
          <div className={cancelOnly ? 'hidden' : 'flex items-center gap-2'}>
            <span className="text-[11px] text-gray-400 uppercase tracking-wider shrink-0">상태</span>
            <div className="w-px h-4 bg-gray-300 shrink-0" />
            <div className="overflow-x-auto">
              <div className="flex items-center gap-1 min-w-max">
                {statusTabs.map((tab) => {
                  const isActive = statusFilter === tab.id;
                  // 뱃지 수는 현재 켜진 유형 필터를 반영 — 클릭 시 실제 보이는 행 수와 일치.
                  const count = baseTransactions.filter(t =>
                    (tab.id === 'all' || transferStatus(t) === tab.id) &&
                    (typeFilter === 'all' || t.type === typeFilter) && matchesSettle(t)
                  ).length;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setStatusFilter(tab.id)}
                      className={`px-3 py-1.5 rounded-md text-[13px] transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                        isActive ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-200'
                      }`}
                    >
                      {tab.label}
                      <span className={`text-[11px] ${isActive ? 'text-gray-300' : 'text-gray-400'}`}>{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 유형 필터 */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-gray-400 uppercase tracking-wider shrink-0">유형</span>
            <div className="w-px h-4 bg-gray-300 shrink-0" />
            <div className="flex items-center gap-1">
              {typeTabs.map((tab) => {
                const isActive = typeFilter === tab.id;
                // 뱃지 수는 현재 켜진 상태 필터를 반영 — 클릭 시 실제 보이는 행 수와 일치.
                const count = baseTransactions.filter(t =>
                  (tab.id === 'all' || t.type === tab.id) &&
                  (statusFilter === 'all' || transferStatus(t) === statusFilter) && matchesSettle(t)
                ).length;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setTypeFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-md text-[13px] transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                      isActive ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-200'
                    }`}
                  >
                    {tab.label}
                    <span className={`text-[11px] ${isActive ? 'text-gray-300' : 'text-gray-400'}`}>{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 정산방식 필터 */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-gray-400 uppercase tracking-wider shrink-0">정산</span>
            <div className="w-px h-4 bg-gray-300 shrink-0" />
            <div className="flex items-center gap-1">
              {[{ id: 'all', label: '전체' }, ...SETTLEMENTS].map((tab) => {
                const isActive = settleFilter === tab.id;
                const count = baseTransactions.filter(t =>
                  (tab.id === 'all' || settlementOf(t) === tab.id) &&
                  (statusFilter === 'all' || transferStatus(t) === statusFilter) &&
                  (typeFilter === 'all' || t.type === typeFilter)
                ).length;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setSettleFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-md text-[13px] transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                      isActive ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-200'
                    }`}
                  >
                    {tab.label}
                    <span className={`text-[11px] ${isActive ? 'text-gray-300' : 'text-gray-400'}`}>{count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 거래 목록 */}
        <div className="overflow-auto flex-1 min-h-0">
          {filteredTransactions.length === 0 ? (
            <div className="py-16 text-center">
              <Search className="w-6 h-6 text-gray-300 mx-auto mb-3" />
              <p className="text-[14px] text-gray-500">검색 결과가 없습니다</p>
              <p className="text-[12px] text-gray-400 mt-1">다른 검색어로 시도해보세요.</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="sticky top-0 z-10 bg-white shadow-[0_1px_0_#f3f4f6]">
                <tr className="border-b border-gray-100">
                  <th className="pl-5 py-3 w-8">
                    {!isViewer() && selectableIds.length > 0 && (
                      <input
                        type="checkbox"
                        aria-label={cancelOnly ? '전체 선택' : '송금 대상 전체 선택'}
                        checked={selectableIds.every((id) => sheetIds.includes(id))}
                        onChange={(e) =>
                          setSheetIds(
                            e.target.checked
                              ? [...new Set([...sheetIds, ...selectableIds])]
                              : sheetIds.filter((id) => !selectableIds.includes(id)),
                          )
                        }
                        className="w-4 h-4 accent-gray-900 cursor-pointer"
                      />
                    )}
                  </th>
                  <th className="px-5 py-3 text-left text-[11px] text-gray-400 uppercase tracking-wider">거래 정보</th>
                  <th className="px-5 py-3 text-left text-[11px] text-gray-400 uppercase tracking-wider">회원</th>
                  <th className="px-5 py-3 text-left text-[11px] text-gray-400 uppercase tracking-wider">유형</th>
                  <th className="px-5 py-3 text-left text-[11px] text-gray-400 uppercase tracking-wider">정산</th>
                  <th className="px-5 py-3 text-left text-[11px] text-gray-400 uppercase tracking-wider">금액</th>
                  <th className="px-5 py-3 text-left text-[11px] text-gray-400 uppercase tracking-wider">상태</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredTransactions.map((transaction) => {
                  const member = mockMembers.find(m => m.code === transaction.memberCode);
                  const settle = SETTLEMENTS.find(s => s.id === settlementOf(transaction));
                  return (
                    <tr 
                      key={transaction.id} 
                      className="hover:bg-gray-50/50 cursor-pointer transition-colors"
                      onClick={() => setSelectedTransaction(transaction)}
                    >
                      <td className={`pl-4 py-3.5 border-l-4 ${settle?.id === 'pre' ? 'border-orange-400' : 'border-transparent'}`} onClick={(e) => e.stopPropagation()}>
                        {!isViewer() && isSelectable(transaction) && (
                          <input
                            type="checkbox"
                            aria-label={cancelOnly ? '선택' : '송금 대상으로 선택'}
                            checked={sheetIds.includes(transaction.id)}
                            onChange={() => toggleSheetId(transaction.id)}
                            className="w-4 h-4 accent-gray-900 cursor-pointer"
                          />
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            transaction.type === 'payment' ? 'bg-blue-50 text-blue-500' : 'bg-violet-50 text-violet-500'
                          }`}>
                            <CreditCard className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-[13px] text-gray-900">{transaction.date}</div>
                            <div className="text-[11px] text-gray-400 mt-0.5 font-mono">{transaction.cardNumber}</div>
                            {todayOnly && transaction.dueDate && (
                              <div className="text-[11px] text-gray-500 mt-0.5">송금일 {transaction.dueDate}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div>
                          <div className="text-[13px] text-gray-900">{member?.name || '-'}</div>
                          <div className="text-[11px] text-gray-400 font-mono">{transaction.memberCode}</div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        {transaction.type === 'payment' ? (
                          <span className="text-[12px] text-blue-600 bg-blue-50 px-2 py-0.5 rounded">결제</span>
                        ) : (
                          <span className="text-[12px] text-violet-600 bg-violet-50 px-2 py-0.5 rounded">환불</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        {settle ? (
                          <span className={`text-[12px] px-2 py-0.5 rounded whitespace-nowrap ${settle.badge}`}>{settle.label}</span>
                        ) : (
                          <span className="text-[12px] text-gray-300">-</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`text-[13px] ${transaction.type === 'payment' ? 'text-gray-900' : 'text-violet-600'}`}>
                          {transaction.type === 'payment' ? '+' : '-'}{transaction.amount.toLocaleString()}원
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                          {getStatusBadge(transferStatus(transaction))}
                          {transferStatus(transaction) === 'transferring' && transaction.bigsTransferStatus === 'REGISTERED' && (
                            <>
                              <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded text-[12px]">이체 대기</span>
                              <button hidden={!isSuperAdmin()}
                                type="button"
                                onClick={() => setReleaseTarget(transaction)}
                                className="text-[12px] text-gray-500 underline hover:text-gray-900"
                              >
                                등록 해제
                              </button>
                            </>
                          )}
                          {transferStatus(transaction) === 'transferring' && transaction.bigsTransferStatus === 'FAILED' && (
                            <span
                              className="px-2 py-0.5 bg-rose-50 text-rose-600 rounded text-[12px]"
                              data-tip={transaction.bigsTransferFailReason ?? undefined}
                            >
                              이체 실패{transaction.bigsTransferFailReason ? ` · ${transaction.bigsTransferFailReason}` : ''}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showBigsRegister && (
        <BigsTransferRegisterModal
          transactions={baseTransactions.filter((tx) => sheetIds.includes(tx.id))}
          memberNames={Object.fromEntries(mockMembers.map((m) => [m.code, m.name]))}
          onClose={(registeredIds) => {
            setSheetIds(sheetIds.filter((id) => !registeredIds.includes(id)));
            setShowBigsRegister(false);
            if (registeredIds.length > 0) void loadAdminData();
          }}
        />
      )}

      {releaseTarget && (
        <ReleaseTransferDialog
          transaction={releaseTarget}
          memberName={mockMembers.find((m) => m.code === releaseTarget.memberCode)?.name}
          onClose={() => setReleaseTarget(null)}
        />
      )}

      {selectedTransaction && (
        <TransactionDetailModal
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
        />
      )}
    </div>
  );
}