import React, { useState } from 'react';
import { askConfirm, askPrompt, showAlert } from './AppDialog';
import { DateField, SelectBox } from './FormControls';
import { Search, Eye, CheckCircle, XCircle, Clock, Download, FileText, AlertCircle, Maximize2, ChevronLeft, ChevronRight, ShieldAlert, Trash2 } from 'lucide-react';
import { mockMembers, mockContracts, mockComplexes, syncContracts, useAdminDataVersion, isViewer, loadAdminData } from '../data/mockData';
import { approveContract, rejectContract, deleteContract, fetchContractFileUrl, fetchLandlordAccount, recordExport, assignContractComplex } from '../api/adminApi';
import type { Contract, ContractStatus } from '../types';
import * as XLSX from 'xlsx';
import { Document, Page, pdfjs } from 'react-pdf';

// pdf.js 워커 — react-pdf 가 쓰는 pdfjs 버전에 정확히 맞춰 CDN 에서 로드(번들 worker 불안정 회피).
// 내장 뷰어 대신 캔버스 렌더 → 다운로드/인쇄 툴바·우클릭 저장 차단.
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const PAGE_SIZE = 10;

const isImageFile = (name?: string) => /\.(png|jpe?g|gif|webp|bmp)$/i.test(name || '');

type DocType = 'lease' | 'business' | 'extension';

const contractDocs = (c: Contract): { type: DocType; label: string; fileName: string }[] => [
  { type: 'lease', label: '임대차계약서', fileName: c.fileName },
  ...(c.businessFileName ? [{ type: 'business' as const, label: '사업자등록증', fileName: c.businessFileName }] : []),
  ...(c.extensionFileName ? [{ type: 'extension' as const, label: '계약연장확인서', fileName: c.extensionFileName }] : []),
];

type ContractDoc = ReturnType<typeof contractDocs>[number];

function DocumentPreview({ contractId, doc }: { contractId: string; doc: ContractDoc }) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState('');
  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);

  const handlePreview = async () => {
    setPreviewLoading(true);
    setPreviewError('');
    try {
      const res = await fetchContractFileUrl(contractId, doc.type);
      if (res.available && res.url) setPreviewUrl(res.url);
      else setPreviewError(`연결된 ${doc.label} 파일이 없습니다.`);
    } catch (e) {
      const reason = e instanceof Error && e.message ? e.message : '다시 시도해주세요.';
      setPreviewError(`미리보기를 불러오지 못했습니다.\n${reason}`);
    } finally {
      setPreviewLoading(false);
    }
  };

  return (
    <div className="flex flex-col">
      <p className="text-[12px] text-gray-500 mb-1.5">{doc.label}</p>
      <div className="flex-1 bg-gray-100 rounded-lg border border-gray-200 overflow-hidden min-h-[280px] flex flex-col">
        {previewUrl ? (
          <>
            {/* pdf.js 캔버스 렌더 — 내장 뷰어/툴바 없음, 우클릭·텍스트선택 차단 (PII 보호) */}
            <div
              className="flex-1 overflow-auto bg-gray-100 flex justify-center p-2 select-none"
              onContextMenu={(e) => e.preventDefault()}
            >
              {isImageFile(doc.fileName) ? (
                <img
                  src={previewUrl}
                  alt={doc.label}
                  draggable={false}
                  className="max-w-full h-auto select-none pointer-events-none"
                />
              ) : (
                <Document options={PDF_OPTIONS}
                  file={previewUrl}
                  onLoadSuccess={({ numPages }) => setNumPages(numPages)}
                  loading={<p className="text-[12px] text-gray-400 p-6">불러오는 중…</p>}
                  error={<p className="text-[12px] text-red-500 p-6">미리보기를 불러오지 못했습니다.</p>}
                >
                  <Page
                    pageNumber={pageNumber}
                    width={440}
                    renderTextLayer={false}
                    renderAnnotationLayer={false}
                  />
                </Document>
              )}
            </div>
            <div className="px-3 py-2 text-[11px] text-gray-400 border-t border-gray-200 bg-white flex items-center justify-between gap-2">
              <span className="truncate">{doc.fileName}</span>
              <div className="flex items-center gap-2 flex-shrink-0">
                {!isImageFile(doc.fileName) && numPages > 1 && (
                  <span className="flex items-center gap-1 text-gray-500">
                    <button
                      onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
                      disabled={pageNumber <= 1}
                      className="p-0.5 disabled:opacity-30"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    {pageNumber}/{numPages}
                    <button
                      onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
                      disabled={pageNumber >= numPages}
                      className="p-0.5 disabled:opacity-30"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </span>
                )}
                <button
                  onClick={() => setFullscreen(true)}
                  className="flex items-center gap-1 text-gray-600 hover:text-gray-900"
                >
                  <Maximize2 className="w-3.5 h-3.5" /> 크게 보기
                </button>
                <span>5분 후 만료 · 다운로드 불가</span>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-10 text-center border border-dashed border-gray-200 rounded-lg">
            <div className="w-14 h-14 bg-white rounded-lg flex items-center justify-center mb-3 border border-gray-200">
              <FileText className="w-6 h-6 text-blue-500" />
            </div>
            <p className="text-[13px] text-gray-700 mb-0.5">{doc.fileName}</p>
            <p className="text-[11px] text-gray-400">{doc.label}에는 개인정보가 포함됩니다.</p>
            <p className="text-[11px] text-gray-400 mb-5">열람 기록이 남으며, 다운로드는 제공되지 않습니다.</p>
            {previewError && (
              <p className="text-[12px] text-red-500 mb-3 whitespace-pre-line">{previewError}</p>
            )}
            <button
              onClick={handlePreview}
              disabled={previewLoading}
              className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors text-[13px] flex items-center gap-1.5 disabled:opacity-50"
            >
              <Eye className="w-3.5 h-3.5" />
              {previewLoading ? '불러오는 중…' : `${doc.label} 미리보기`}
            </button>
          </div>
        )}
      </div>
      {/* 전체화면 미리보기 (크게 보기) — pdf.js 캔버스, 내장 뷰어/다운로드/우클릭 없음 */}
      {fullscreen && previewUrl && (
        <div
          className="fixed inset-0 z-[60] bg-black/85 flex flex-col items-center justify-center p-6"
          onContextMenu={(e) => e.preventDefault()}
          onClick={() => setFullscreen(false)}
        >
          <div className="absolute top-4 right-4 flex items-center gap-4 text-white text-[13px]">
            {!isImageFile(doc.fileName) && numPages > 1 && (
              <span className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => setPageNumber((p) => Math.max(1, p - 1))} disabled={pageNumber <= 1} className="disabled:opacity-30">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                {pageNumber}/{numPages}
                <button onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))} disabled={pageNumber >= numPages} className="disabled:opacity-30">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </span>
            )}
            <button onClick={() => setFullscreen(false)} className="flex items-center gap-1 hover:text-gray-300">
              <XCircle className="w-5 h-5" /> 닫기
            </button>
          </div>
          <div className="overflow-auto max-h-[88vh] select-none" onClick={(e) => e.stopPropagation()}>
            {isImageFile(doc.fileName) ? (
              <img src={previewUrl} alt={doc.label} draggable={false} className="max-h-[88vh] w-auto select-none pointer-events-none" />
            ) : (
              <Document file={previewUrl} options={PDF_OPTIONS} loading={<p className="text-white p-6">불러오는 중…</p>}>
                <Page
                  pageNumber={pageNumber}
                  width={Math.min(900, window.innerWidth - 120)}
                  renderTextLayer={false}
                  renderAnnotationLayer={false}
                />
              </Document>
            )}
          </div>
          <p className="absolute bottom-4 text-[11px] text-gray-300">보안상 5분 후 만료 · 다운로드/인쇄 불가</p>
        </div>
      )}
    </div>
  );
}

// 한글(CJK) PDF 글리프가 깨지지 않도록 cMap/표준폰트 제공 (pdfjs 버전과 일치).
const PDF_OPTIONS = {
  cMapUrl: `https://unpkg.com/pdfjs-dist@${pdfjs.version}/cmaps/`,
  cMapPacked: true,
  standardFontDataUrl: `https://unpkg.com/pdfjs-dist@${pdfjs.version}/standard_fonts/`,
};

/** 값이 비어 있으면 '-' 로 대체. 0 은 유효한 값이므로 살린다. */
const orDash = (value: string | number | null | undefined): string =>
  value === null || value === undefined || value === '' ? '-' : String(value);

/** 주소 별칭 원값(home/store/etc) → 한글. 사용자 앱과 동일한 매핑. */
const getAliasText = (alias?: string | null): string => {
  switch (alias) {
    case 'home': return '집';
    case 'store': return '가게';
    case 'etc': return '기타';
    default: return alias || '-';
  }
};

/** 납부 유형 → 한글. */
const getPaymentTypeText = (type?: string | null): string => {
  switch (type) {
    case 'RECURRING': return '정기 결제 (매월 자동)';
    case 'ONE_TIME': return '1회 결제';
    default: return type || '-';
  }
};

const getBooleanText = (value?: boolean | null): string => (value ? '예' : '아니오');

/** 상세 정보 항목 — 라벨 + 값(없으면 '-'). */
function DetailField({ label, value, className = '' }: { label: string; value: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label className="text-[11px] text-gray-400 uppercase tracking-wide">{label}</label>
      <div className="text-[13px] text-gray-900 mt-1 break-keep">{value}</div>
    </div>
  );
}

/**
 * 임대인 계좌번호 — 기본은 마스킹, '열람' 클릭 시 서버에서 전체 값을 받아 표시.
 *
 * 전체 계좌번호는 목록 응답에 없고 열람 API 로만 내려오며, 감사 로그는 그 API 가 서버에서 남긴다.
 * (RevealGuard 와 달리 값을 새로 받아와야 해서 별도 컴포넌트. recordPiiAccess 중복 호출 금지.)
 */
function LandlordAccountField({ contractId, masked }: { contractId: string; masked?: string | null }) {
  const [fullNumber, setFullNumber] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!masked) {
    return <DetailField label="계좌번호" value="-" />;
  }

  const handleReveal = async () => {
    if (loading) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetchLandlordAccount(contractId);
      setFullNumber(res.accountNumber);
    } catch (e) {
      const reason = e instanceof Error && e.message ? e.message : '잠시 후 다시 시도해주세요.';
      setError(reason);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <label className="text-[11px] text-gray-400 uppercase tracking-wide">계좌번호</label>
      <div className="mt-1 flex items-center gap-2 flex-wrap">
        <span className="text-[13px] text-gray-900 font-mono">{fullNumber ?? masked}</span>
        {fullNumber ? (
          <span className="flex items-center gap-1 text-[11px] text-gray-400">
            <ShieldAlert className="w-3 h-3" />
            열람 기록됨
          </span>
        ) : isViewer() ? null : (
          <button
            type="button"
            onClick={handleReveal}
            disabled={loading}
            className="flex items-center gap-1 px-2 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-[11px] disabled:opacity-60"
          >
            <Eye className="w-3 h-3" />
            {loading ? '불러오는 중…' : '열람'}
          </button>
        )}
      </div>
      {!fullNumber && (
        <p className="flex items-center gap-1 text-[11px] text-gray-400 mt-1">
          <ShieldAlert className="w-3 h-3" />
          열람 시 감사 로그가 기록됩니다
        </p>
      )}
      {error && <p className="text-[11px] text-red-500 mt-1">{error}</p>}
    </div>
  );
}

/** 백엔드 reviewedAt 포맷("yyyy-MM-dd HH:mm:ss")과 동일하게 현재 시각 문자열 생성. */
function nowStamp(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

export function ContractReviewPage() {
  const [contracts, setContracts] = useState<Contract[]>(mockContracts);
  const dataVersion = useAdminDataVersion();
  React.useEffect(() => setContracts(mockContracts), [dataVersion]);
  React.useEffect(() => syncContracts(contracts), [contracts]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<ContractStatus | 'all'>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const docs = selectedContract ? contractDocs(selectedContract) : [];

  React.useEffect(() => {
    const handleEscKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showModal) {
        setShowModal(false);
        setSelectedContract(null);
        setRejectReason('');
      }
    };
    window.addEventListener('keydown', handleEscKey);
    return () => window.removeEventListener('keydown', handleEscKey);
  }, [showModal]);

  const filteredContracts = contracts.filter(contract => {
    const member = mockMembers.find(m => m.code === contract.memberCode);

    const matchesSearch =
      contract.memberCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contract.propertyAddress.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || contract.status === statusFilter;
    // 제출일시 날짜부만 비교.
    const day = (contract.submittedAt || '').slice(0, 10);
    const matchesDate = (!dateFrom || day >= dateFrom) && (!dateTo || day <= dateTo);

    return matchesSearch && matchesStatus && matchesDate;
  }).sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());

  React.useEffect(() => {
    setPage(1);
  }, [searchTerm, statusFilter, dateFrom, dateTo]);

  const totalPages = Math.max(1, Math.ceil(filteredContracts.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedContracts = filteredContracts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const handleApprove = async (contractId: string) => {
    if (!await askConfirm('이 계약서를 승인하시겠습니까?')) return;
    try {
      await approveContract(contractId);
      setContracts(prev =>
        prev.map(contract =>
          contract.id === contractId
            ? { ...contract, status: 'approved', reviewedAt: nowStamp() }
            : contract
        )
      );
      setShowModal(false);
      setSelectedContract(null);
    } catch (e) {
      const reason = e instanceof Error && e.message ? e.message : '수동 검수 대상이 아닐 수 있습니다.';
      showAlert(`계약 승인에 실패했습니다.\n${reason}`);
    }
  };

  const handleDelete = async (contractId: string) => {
    const reason = (await askPrompt('이 계약을 삭제합니다. 삭제 사유를 입력해주세요.'))?.trim();
    if (!reason) return;
    try {
      await deleteContract(contractId, reason);
      setContracts(prev => prev.filter(contract => contract.id !== contractId));
      setShowModal(false);
      setSelectedContract(null);
    } catch (e) {
      const message = e instanceof Error && e.message ? e.message : '다시 시도해주세요.';
      showAlert(`계약 삭제에 실패했습니다.\n${message}`);
    }
  };

  const toggleChecked = (contractId: string) =>
    setCheckedIds(prev =>
      prev.includes(contractId) ? prev.filter(id => id !== contractId) : [...prev, contractId],
    );

  const handleBulkDelete = async () => {
    const reason = (await askPrompt(`선택한 계약 ${checkedIds.length}건을 삭제합니다. 삭제 사유를 입력해주세요.`))?.trim();
    if (!reason) return;
    const deleted: string[] = [];
    const failed: string[] = [];
    for (const contractId of checkedIds) {
      try {
        await deleteContract(contractId, reason);
        deleted.push(contractId);
      } catch (e) {
        failed.push(`${contractId}: ${e instanceof Error && e.message ? e.message : '삭제 실패'}`);
      }
    }
    setContracts(prev => prev.filter(contract => !deleted.includes(contract.id)));
    setCheckedIds(failed.length ? checkedIds.filter(id => !deleted.includes(id)) : []);
    showAlert(
      failed.length
        ? `${deleted.length}건 삭제, ${failed.length}건 실패\n${failed.join('\n')}`
        : `${deleted.length}건을 삭제했습니다.`,
    );
  };

  const handleReject = async (contractId: string) => {
    if (!rejectReason.trim()) {
      showAlert('반려 사유를 입력해주세요.');
      return;
    }

    if (!await askConfirm('이 계약서를 반려하시겠습니까?')) return;
    try {
      await rejectContract(contractId, rejectReason);
      setContracts(prev =>
        prev.map(contract =>
          contract.id === contractId
            ? {
                ...contract,
                status: 'rejected',
                reviewedAt: nowStamp(),
                rejectReason
              }
            : contract
        )
      );
      setShowModal(false);
      setSelectedContract(null);
      setRejectReason('');
    } catch (e) {
      const reason = e instanceof Error && e.message ? e.message : '수동 검수 대상이 아닐 수 있습니다.';
      showAlert(`계약 반려에 실패했습니다.\n${reason}`);
    }
  };

  const handleExport = async () => {
    const data = filteredContracts.map(contract => {
      const member = mockMembers.find(m => m.code === contract.memberCode);
      return {
        '제출일시': contract.submittedAt,
        '회원코드': contract.memberCode,
        '회원명': member?.name || '-',
        '계약유형': getContractTypeText(contract.contractType),
        '임대인': contract.lessorName,
        '임차인': contract.lesseeName,
        '월세': contract.monthlyRent.toLocaleString() + '원',
        '관리비': contract.managementFee > 0 ? contract.managementFee.toLocaleString() + '원' : '-',
        '주소': contract.propertyAddress,
        '상태': getStatusText(contract.status),
        '검수일시': contract.reviewedAt || '-',
        '반려사유': contract.rejectReason || '-'
      };
    });

    try {
      await recordExport('CONTRACT_EXPORT', data);
    } catch (e) {
      showAlert(`엑셀 내보내기를 중단했습니다.\n${e instanceof Error && e.message ? e.message : '감사 로그를 기록하지 못했습니다.'}`);
      return;
    }
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '계약서검수내역');
    XLSX.writeFile(wb, `이지렌트_계약서검수_${new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' })}.xlsx`);
  };

  const getStatusText = (status: ContractStatus): string => {
    switch (status) {
      case 'pending': return '검수대기';
      case 'approved': return '승인';
      case 'rejected': return '반려';
    }
  };

  const getContractTypeText = (type: string): string => {
    switch (type) {
      case 'lease': return '임대차계약서';
      case 'extension': return '계약연장확인서';
      case 'business': return '임대차계약서 (법인 임대인)';
      default: return type;
    }
  };

  const getContractTypeBadge = (type: string) => {
    switch (type) {
      case 'lease':
        return <span className="text-[11px] text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">임대차</span>;
      case 'extension':
        return <span className="text-[11px] text-violet-600 bg-violet-50 px-1.5 py-0.5 rounded">계약 연장</span>;
      case 'business':
        return <span className="text-[11px] text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">법인 임대인</span>;
      default:
        return <span className="text-[11px] text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">{type}</span>;
    }
  };

  const getStatusBadge = (status: ContractStatus, reviewStage?: string) => {
    switch (status) {
      case 'pending':
        return <span className="px-2 py-0.5 bg-amber-50 text-amber-600 rounded text-[12px]">검수대기</span>;
      case 'approved':
        // AI 자동 통과는 관리자 승인과 구분해 'AI 승인'으로 표시.
        return reviewStage === 'AUTO_PASSED'
          ? <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded text-[12px]">AI 승인</span>
          : <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded text-[12px]">승인</span>;
      case 'rejected':
        return <span className="px-2 py-0.5 bg-red-50 text-red-600 rounded text-[12px]">반려</span>;
    }
  };

  const pendingCount = contracts.filter(c => c.status === 'pending').length;
  const approvedCount = contracts.filter(c => c.status === 'approved').length;
  const rejectedCount = contracts.filter(c => c.status === 'rejected').length;

  const filterTabs = [
    { id: 'all' as const, label: '전체', count: contracts.length },
    { id: 'pending' as const, label: '검수대기', count: pendingCount },
    { id: 'approved' as const, label: '승인', count: approvedCount },
    { id: 'rejected' as const, label: '반려', count: rejectedCount },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-[1480px] mx-auto space-y-5 h-full flex flex-col">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] text-gray-900 tracking-[-0.3px]">계약서 검수</h1>
          <p className="text-[13px] text-gray-400 mt-1">회원이 제출한 임대차 계약서를 심사하고 승인합니다.</p>
        </div>
        {pendingCount > 0 && (
          <span className="text-[13px] text-amber-600 bg-amber-50 px-3 py-1 rounded-md border border-amber-100">
            대기 {pendingCount}건
          </span>
        )}
      </div>

      {/* 요약 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200/80 p-5 flex items-center justify-between">
          <div>
            <p className="text-[12px] text-gray-400 mb-1">검수 대기</p>
            <p className="text-[24px] text-gray-900 tracking-tight">{pendingCount}<span className="text-[14px] text-gray-400 ml-0.5">건</span></p>
          </div>
          <div className="w-9 h-9 bg-amber-50 rounded-lg flex items-center justify-center text-amber-500">
            <Clock className="w-[18px] h-[18px]" />
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200/80 p-5 flex items-center justify-between">
          <div>
            <p className="text-[12px] text-gray-400 mb-1">승인 완료</p>
            <p className="text-[24px] text-gray-900 tracking-tight">{approvedCount}<span className="text-[14px] text-gray-400 ml-0.5">건</span></p>
          </div>
          <div className="w-9 h-9 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-500">
            <CheckCircle className="w-[18px] h-[18px]" />
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200/80 p-5 flex items-center justify-between">
          <div>
            <p className="text-[12px] text-gray-400 mb-1">반려</p>
            <p className="text-[24px] text-gray-900 tracking-tight">{rejectedCount}<span className="text-[14px] text-gray-400 ml-0.5">건</span></p>
          </div>
          <div className="w-9 h-9 bg-red-50 rounded-lg flex items-center justify-center text-red-500">
            <XCircle className="w-[18px] h-[18px]" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200/80 flex flex-col flex-1 min-h-[calc(100vh-88px)]">
        {/* 필터 */}
        <div className="px-5 py-4 bg-gray-100 border-b border-gray-200 flex flex-col md:flex-row gap-3 justify-between">
          <div className="flex items-center gap-1 shrink-0 whitespace-nowrap">
            {filterTabs.map((tab) => {
              const isActive = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id as any)}
                  className={`px-3 py-1.5 rounded-md text-[13px] transition-colors flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-gray-900 text-white'
                      : 'text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  {tab.label}
                  <span className={`text-[11px] ${isActive ? 'text-gray-300' : 'text-gray-400'}`}>
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <div className="flex items-center gap-1 text-[13px]">
              <DateField ariaLabel="시작일" placeholder="시작일" value={dateFrom} max={dateTo || undefined} onChange={setDateFrom} />
              <span className="text-gray-400">~</span>
              <DateField ariaLabel="종료일" placeholder="종료일" value={dateTo} min={dateFrom || undefined} onChange={setDateTo} />
              {(dateFrom || dateTo) && (
                <button
                  onClick={() => { setDateFrom(''); setDateTo(''); }}
                  className="px-2 py-2 text-gray-400 hover:text-gray-600 transition-colors text-[12px] whitespace-nowrap"
                >
                  초기화
                </button>
              )}
            </div>
            <div className="relative flex-1 md:w-72">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-300 w-4 h-4" />
              <input
                type="text"
                placeholder="회원, 주소 검색"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300 focus:border-gray-300 transition-colors text-[13px]"
              />
            </div>
            {!isViewer() && (<>
            <button
              onClick={handleBulkDelete}
              disabled={checkedIds.length === 0}
              className="flex items-center gap-1.5 px-3 py-2 bg-white border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors text-[13px] whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Trash2 className="w-3.5 h-3.5" />
              선택 삭제 ({checkedIds.length})
            </button>
            <button
              onClick={handleExport}
              className="flex items-center gap-1.5 px-3 py-2 bg-[#217346] text-white rounded-lg hover:bg-[#1a5c38] transition-colors text-[13px] whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              계약서 검수 내역 다운로드
            </button>
            </>)}
          </div>
        </div>

        {/* 목록 */}
        <div className="overflow-auto flex-1 min-h-0">
          {filteredContracts.length === 0 ? (
            <div className="py-16 text-center">
              <Search className="w-6 h-6 text-gray-300 mx-auto mb-3" />
              <p className="text-[14px] text-gray-500">검색 결과가 없습니다</p>
              <p className="text-[12px] text-gray-400 mt-1">다른 검색어로 시도해보세요.</p>
            </div>
          ) : (
            <table className="w-full min-w-[1100px]">
              <thead className="sticky top-0 z-10 bg-white shadow-[0_1px_0_#f3f4f6]">
                <tr className="border-b border-gray-100">
                  <th className="pl-5 py-3 w-8">
                    {!isViewer() && (
<input
                      type="checkbox"
                      aria-label="현재 페이지 전체 선택"
                      checked={pagedContracts.length > 0 && pagedContracts.every(c => checkedIds.includes(c.id))}
                      onChange={(e) => {
                        const pageIds = pagedContracts.map(c => c.id);
                        setCheckedIds(prev =>
                          e.target.checked
                            ? [...new Set([...prev, ...pageIds])]
                            : prev.filter(id => !pageIds.includes(id)),
                        );
                      }}
                      className="w-4 h-4 accent-gray-900 cursor-pointer"
                    />
)}
                  </th>
                  <th className="px-5 py-3 text-left text-[11px] text-gray-400 uppercase tracking-wider w-[160px]">제출 정보</th>
                  <th className="px-5 py-3 text-left text-[11px] text-gray-400 uppercase tracking-wider w-[130px]">회원</th>
                  <th className="px-5 py-3 text-left text-[11px] text-gray-400 uppercase tracking-wider">계약 정보</th>
                  <th className="px-5 py-3 text-left text-[11px] text-gray-400 uppercase tracking-wider w-[160px]">금액</th>
                  <th className="px-5 py-3 text-left text-[11px] text-gray-400 uppercase tracking-wider w-[120px]">상태</th>
                  <th className="px-5 py-3 text-center text-[11px] text-gray-400 uppercase tracking-wider w-[80px]">관리</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {pagedContracts.map((contract) => {
                  const member = mockMembers.find(m => m.code === contract.memberCode);
                  return (
                    <tr key={contract.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="pl-5 py-3.5">
                        {!isViewer() && (
<input
                          type="checkbox"
                          aria-label="계약 선택"
                          checked={checkedIds.includes(contract.id)}
                          onChange={() => toggleChecked(contract.id)}
                          className="w-4 h-4 accent-gray-900 cursor-pointer"
                        />
)}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div>
                          <div className="text-[13px] text-gray-900">{contract.submittedAt.split(' ')[0]}</div>
                          <div className="mt-1">{getContractTypeBadge(contract.contractType)}</div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-[11px] text-gray-500">
                            {member?.name?.charAt(0) || '-'}
                          </div>
                          <div>
                            <div className="text-[13px] text-gray-900">{member?.name || '-'}</div>
                            <div className="text-[11px] text-gray-400 font-mono">{contract.memberCode}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="max-w-md">
                          <div className="text-[13px] text-gray-900 truncate" data-tip={contract.propertyAddress}>
                            {contract.propertyAddress}
                            {contract.complexId != null && (
                              <span className="ml-1.5 px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-600 text-[11px]">
                                {mockComplexes.find((c) => c.id === contract.complexId)?.name ?? '단지'}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-gray-400 mt-1 flex items-center gap-2">
                            <span>임대인 {contract.lessorName}</span>
                            <span className="text-gray-300">|</span>
                            <span>임차인 {contract.lesseeName}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="text-[13px] text-gray-900">
                          {contract.managementFee > 0 ? (
                            <div className="space-y-0.5">
                              <div className="flex items-center justify-between gap-2 w-28">
                                <span className="text-gray-400 text-[11px]">월세</span>
                                <span>{contract.monthlyRent.toLocaleString()}</span>
                              </div>
                              <div className="flex items-center justify-between gap-2 w-28">
                                <span className="text-gray-400 text-[11px]">관리비</span>
                                <span className="text-gray-500">{contract.managementFee.toLocaleString()}</span>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between gap-2 w-28">
                              <span className="text-gray-400 text-[11px]">월세</span>
                              <span>{contract.monthlyRent.toLocaleString()}</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div>
                          {getStatusBadge(contract.status, contract.reviewStage)}
                          {contract.reviewedAt && (
                            <div className="text-[10px] text-gray-400 mt-1">
                              {contract.reviewedAt.split(' ')[0]} 처리
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-center whitespace-nowrap">
                        <button
                          onClick={() => {
                            setSelectedContract(contract);
                            setShowModal(true);
                          }}
                          className="inline-flex items-center justify-center w-7 h-7 rounded-md text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* 페이지네이션 */}
        {filteredContracts.length > 0 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100">
            <span className="text-[12px] text-gray-400">
              총 {filteredContracts.length}건 중 {(currentPage - 1) * PAGE_SIZE + 1}–
              {Math.min(currentPage * PAGE_SIZE, filteredContracts.length)}
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
                className="px-2.5 py-1 text-[12px] text-gray-600 border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                이전
              </button>
              <span className="text-[12px] text-gray-500 px-2">{currentPage} / {totalPages}</span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage >= totalPages}
                className="px-2.5 py-1 text-[12px] text-gray-600 border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                다음
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 상세 모달 */}
      {showModal && selectedContract && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <style>{`
            .hide-scrollbar::-webkit-scrollbar { display: none; }
            .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
          `}</style>
          <div className="bg-white rounded-xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-xl z-10">
            {/* 모달 헤더 */}
            <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between flex-shrink-0">
              <div>
                <h2 className="text-[17px] text-gray-900">계약서 상세 정보</h2>
                <p className="text-[12px] text-gray-400 mt-0.5">제출된 계약서 정보를 검토해주세요.</p>
              </div>
              <button
                onClick={() => {
                  setShowModal(false);
                  setSelectedContract(null);
                  setRejectReason('');
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1.5 hover:bg-gray-100 rounded-md"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* 모달 본문 */}
            <div className="overflow-y-auto flex-1 hide-scrollbar bg-gray-50/50">
              <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 좌측: 첨부 파일 */}
                <div className="flex flex-col h-full">
                  <h3 className="text-[13px] text-gray-900 mb-3 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-blue-500" />
                    첨부 파일
                  </h3>
                  <div className="flex-1 flex flex-col gap-4">
                    {isViewer() && <p className="text-[13px] text-gray-500">계약서 파일은 운영 관리자만 볼 수 있습니다.</p>}
                    {(isViewer() ? [] : docs).map(doc => (
                      <DocumentPreview key={`${selectedContract.id}-${doc.type}`} contractId={selectedContract.id} doc={doc} />
                    ))}
                  </div>
                </div>

                {/* 우측: 계약 정보 */}
                <div>
                  <h3 className="text-[13px] text-gray-900 mb-3 flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-blue-500" />
                    상세 정보
                  </h3>
                  <div className="space-y-3">
                    {/* 계약 정보 */}
                    <div className="bg-white rounded-lg border border-gray-200 p-5 space-y-5">
                      <p className="text-[12px] text-gray-500">계약 정보</p>

                      <div className="grid grid-cols-2 gap-5">
                        <DetailField label="계약 유형" value={getContractTypeText(selectedContract.contractType)} />
                        <DetailField
                          label="검수 상태"
                          value={getStatusBadge(selectedContract.status, selectedContract.reviewStage)}
                        />
                      </div>

                      <div className="h-px bg-gray-100" />

                      <div className="grid grid-cols-2 gap-5">
                        <DetailField label="임대인" value={orDash(selectedContract.lessorName)} />
                        <DetailField label="임차인" value={orDash(selectedContract.lesseeName)} />
                      </div>

                      <DetailField label="주소" value={orDash(selectedContract.propertyAddress)} />

                      <DetailField
                        label="단지"
                        value={
                          isViewer() ? (
                            mockComplexes.find((c) => c.id === selectedContract.complexId)?.name ?? '-'
                          ) : (
                            <SelectBox
                              ariaLabel="단지"
                              className="min-w-[220px]"
                              value={String(selectedContract.complexId ?? 'none')}
                              options={[{ value: 'none', label: '단지 없음 (개인)' }, ...mockComplexes.map((c) => ({ value: String(c.id), label: c.name }))]}
                              onChange={async (v) => {
                                const complexId = v === 'none' ? null : Number(v);
                                try {
                                  await assignContractComplex(selectedContract.id, complexId);
                                  setSelectedContract({ ...selectedContract, complexId });
                                  await loadAdminData();
                                } catch (e) {
                                  showAlert(`단지 지정에 실패했습니다.\n${e instanceof Error && e.message ? e.message : '다시 시도해주세요.'}`);
                                }
                              }}
                            />
                          )
                        }
                      />

                      <div className="grid grid-cols-2 gap-5">
                        <DetailField label="상세주소" value={orDash(selectedContract.propertyAddressDetail)} />
                        <DetailField label="주소 별칭" value={getAliasText(selectedContract.propertyAddressAlias)} />
                      </div>

                      <div className="grid grid-cols-2 gap-5">
                        <DetailField label="법인 임대인" value={getBooleanText(selectedContract.isCorporate)} />
                        <DetailField label="계약 연장 여부" value={getBooleanText(selectedContract.isExtended)} />
                      </div>
                    </div>

                    {/* 입금 정보 */}
                    <div className="bg-white rounded-lg border border-gray-200 p-5 space-y-5">
                      <p className="text-[12px] text-gray-500">입금 정보</p>

                      <div className="grid grid-cols-2 gap-5">
                        <DetailField label="입금 은행" value={orDash(selectedContract.landlordBankName)} />
                        <DetailField label="예금주" value={orDash(selectedContract.landlordDepositorName)} />
                      </div>

                      <LandlordAccountField
                        key={selectedContract.id}
                        contractId={selectedContract.id}
                        masked={selectedContract.landlordAccountMasked}
                      />

                      <DetailField label="임대인 연락처" value={orDash(selectedContract.landlordPhone)} />
                    </div>

                    {/* 납부 정보 */}
                    <div className="bg-white rounded-lg border border-gray-200 p-5 space-y-5">
                      <p className="text-[12px] text-gray-500">납부 정보</p>

                      <div className="bg-gray-50 p-3 rounded-md space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-[12px] text-gray-500">월세</span>
                          <span className="text-[13px] text-gray-900">{selectedContract.monthlyRent.toLocaleString()}원</span>
                        </div>
                        {/* 계약서상 월세는 실제 청구 월세와 다를 때만 입력되므로 있을 때만 노출. */}
                        {selectedContract.contractRentAmount != null && (
                          <div className="flex justify-between items-center">
                            <span className="text-[12px] text-gray-500">계약서상 월세</span>
                            <span className="text-[13px] text-gray-900">{selectedContract.contractRentAmount.toLocaleString()}원</span>
                          </div>
                        )}
                        <div className="flex justify-between items-center">
                          <span className="text-[12px] text-gray-500">관리비</span>
                          <span className="text-[13px] text-gray-900">{selectedContract.managementFee.toLocaleString()}원</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-5">
                        <DetailField label="납부 유형" value={getPaymentTypeText(selectedContract.paymentType)} />
                        <DetailField
                          label="납부일"
                          value={selectedContract.paymentDay ? `매월 ${selectedContract.paymentDay}일` : '-'}
                        />
                      </div>

                      <DetailField label="다음 납부 예정일" value={orDash(selectedContract.nextPaymentDate)} />
                    </div>
                  </div>

                  {selectedContract.rejectReason && (
                    <div className="mt-3 p-3 bg-red-50 border border-red-100 rounded-lg flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <label className="block text-[12px] text-red-700 mb-0.5">반려 사유</label>
                        <p className="text-[12px] text-red-600">{selectedContract.rejectReason}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 모달 푸터 — 검수대기(pending) 건은 승인/반려 가능 */}
            {isViewer() ? null : selectedContract.status === 'pending' ? (
              <div className="border-t border-gray-200 p-5 flex-shrink-0">
                <div className="flex items-center gap-1.5 mb-3 text-[12px] text-amber-600">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {selectedContract.reviewStage === 'AUTO_FAILED'
                    ? 'AI 자동 검수에서 보류된 건입니다. 검토 후 승인 또는 반려해주세요.'
                    : '제출된 계약서를 검토 후 승인 또는 반려해주세요.'}
                </div>
                <div className="flex gap-3 items-start">
                  <div className="flex-1">
                    <label className="block text-[11px] text-gray-400 uppercase mb-1.5">반려 사유 입력</label>
                    <textarea
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300 focus:border-gray-300 transition-colors text-[13px] resize-none"
                      rows={2}
                      placeholder="반려 시 사유를 입력해주세요..."
                    />
                  </div>
                  <div className="flex flex-col gap-2 pt-5">
                    <button
                      onClick={() => handleApprove(selectedContract.id)}
                      className="w-28 flex items-center justify-center gap-1.5 px-3 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors text-[13px]"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      승인
                    </button>
                    <button
                      onClick={() => handleReject(selectedContract.id)}
                      className="w-28 flex items-center justify-center gap-1.5 px-3 py-2 bg-white border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors text-[13px]"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      반려
                    </button>
                    <button
                      onClick={() => handleDelete(selectedContract.id)}
                      className="w-28 flex items-center justify-center gap-1.5 px-3 py-2 text-gray-500 rounded-lg hover:bg-gray-100 transition-colors text-[13px]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      삭제
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="border-t border-gray-200 p-5 flex-shrink-0 flex justify-end">
                <button
                  onClick={() => handleDelete(selectedContract.id)}
                  className="flex items-center gap-1.5 px-3 py-2 bg-white border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors text-[13px]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  계약 삭제
                </button>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}