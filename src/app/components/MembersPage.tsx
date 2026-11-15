import React, { useEffect, useState } from 'react';
import { Search, Download, UserCheck, Ban, UserX, ChevronDown, MessageSquare } from 'lucide-react';
import { mockMembers, syncMembers, useAdminDataVersion, isViewer } from '../data/mockData';
import { updateMemberStatus, exportMembers, type MemberStatusValue } from '../api/adminApi';
import type { Member, MemberStatus } from '../types';
import * as XLSX from 'xlsx';
import { MarketingSmsModal } from './MarketingSmsModal';

interface MembersPageProps {
  onViewDetail: (memberCode: string) => void;
}

export function MembersPage({ onViewDetail }: MembersPageProps) {
  const [members, setMembers] = useState<Member[]>(mockMembers);
  const dataVersion = useAdminDataVersion();
  useEffect(() => setMembers(mockMembers), [dataVersion]);
  useEffect(() => syncMembers(members), [members]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<MemberStatus | 'all'>('all');
  const [expandedMember, setExpandedMember] = useState<string | null>(null);
  const [checkedCodes, setCheckedCodes] = useState<string[]>([]);
  const [showSmsModal, setShowSmsModal] = useState(false);

  const canReceiveSms = (member: Member) => !!member.marketingAgreed && member.status === 'active';

  const filteredMembers = members.filter(member => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      (member.code ?? '').toLowerCase().includes(q) ||
      (member.name ?? '').toLowerCase().includes(q) ||
      (member.email ?? '').toLowerCase().includes(q);
    
    const matchesStatus = statusFilter === 'all' || member.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = async (memberCode: string, newStatus: MemberStatusValue) => {
    const prevStatus = members.find(m => m.code === memberCode)?.status;
    // 낙관적 업데이트 후 백엔드 반영. 실패 시 원복.
    setMembers(prev =>
      prev.map(member =>
        member.code === memberCode
          ? { ...member, status: newStatus }
          : member
      )
    );
    try {
      await updateMemberStatus(memberCode, newStatus);
    } catch (e) {
      setMembers(prev =>
        prev.map(member =>
          member.code === memberCode && prevStatus
            ? { ...member, status: prevStatus }
            : member
        )
      );
      const reason = e instanceof Error && e.message ? e.message : '다시 시도해주세요.';
      alert(`회원 상태 변경에 실패했습니다.\n${reason}`);
    }
  };

  const handleExportAll = async () => {
    let fullMembers: Member[];
    try {
      fullMembers = (await exportMembers()).members;
    } catch (e) {
      alert(`엑셀 내보내기에 실패했습니다.\n${e instanceof Error && e.message ? e.message : '잠시 후 다시 시도해주세요.'}`);
      return;
    }
    const data = fullMembers.map(member => ({
      '회원코드': member.code,
      '이름': member.name,
      '이메일': member.email,
      '전화번호': member.phone,
      '상태': getStatusText(member.status),
      '가입일': member.joinDate,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '회원목록');
    XLSX.writeFile(wb, `이지렌트_회원목록_${new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' })}.xlsx`);
  };

  const getStatusText = (status: MemberStatus): string => {
    switch (status) {
      case 'active': return '활성';
      case 'suspended': return '정지';
      case 'dormant': return '휴면';
      case 'withdrawn': return '탈퇴';
    }
  };

  const getStatusBadge = (status: MemberStatus) => {
    switch (status) {
      case 'active':
        return <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded text-[12px]">활성</span>;
      case 'suspended':
        return <span className="px-2 py-0.5 bg-amber-50 text-amber-600 rounded text-[12px]">정지</span>;
      case 'dormant':
        return <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[12px]">휴면</span>;
      case 'withdrawn':
        return <span className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded text-[12px]">탈퇴</span>;
    }
  };

  const filterTabs = [
    { id: 'all' as const, label: '전체' },
    { id: 'active' as const, label: '활성' },
    { id: 'suspended' as const, label: '정지' },
    { id: 'dormant' as const, label: '휴면' },
    { id: 'withdrawn' as const, label: '탈퇴' },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-[1480px] mx-auto space-y-5 h-full flex flex-col">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] text-gray-900 tracking-[-0.3px]">회원 관리</h1>
          <p className="text-[13px] text-gray-400 mt-1">전체 회원을 관리하고 상세 정보를 확인하세요.</p>
        </div>
        <span className="text-[13px] text-gray-400">
          총 <span className="text-gray-800">{members.length}</span>명
        </span>
      </div>

      <div className="bg-white rounded-xl border border-gray-200/80 flex flex-col flex-1 min-h-[360px]">
        {/* 필터 */}
        <div className="px-5 py-4 bg-gray-100 border-b border-gray-200 flex flex-col md:flex-row gap-3 justify-between">
          <div className="flex items-center gap-1">
            {filterTabs.map((tab) => {
              const isActive = statusFilter === tab.id;
              const count = tab.id === 'all' ? members.length : members.filter(m => m.status === tab.id).length;
              return (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-[13px] transition-colors flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-gray-900 text-white'
                      : 'text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  {tab.label}
                  <span className={`text-[11px] ${isActive ? 'text-gray-300' : 'text-gray-400'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-300 w-4 h-4" />
              <input
                type="text"
                placeholder="이름, 회원코드 검색"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300 focus:border-gray-300 transition-colors text-[13px]"
              />
            </div>
            <button hidden={isViewer()}
              onClick={() => setShowSmsModal(true)}
              className="flex items-center gap-1.5 px-3 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors text-[13px] whitespace-nowrap"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              광고 문자{checkedCodes.length > 0 ? ` (${checkedCodes.length})` : ''}
            </button>
            <button hidden={isViewer()}
              onClick={handleExportAll}
              className="flex items-center gap-1.5 px-3 py-2 bg-[#217346] text-white rounded-lg hover:bg-[#1a5c38] transition-colors text-[13px] whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              엑셀
            </button>
          </div>
        </div>

        {/* 목록 */}
        <div className="overflow-auto flex-1 min-h-0">
          {filteredMembers.length === 0 ? (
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
                    <input
                      type="checkbox"
                      aria-label="광고 문자 수신 동의 회원 전체 선택"
                      title="광고성 정보 수신에 동의한 활성 회원만 선택됩니다"
                      checked={filteredMembers.some(canReceiveSms) && filteredMembers.filter(canReceiveSms).every(m => checkedCodes.includes(m.code))}
                      onChange={(e) => {
                        const codes = filteredMembers.filter(canReceiveSms).map(m => m.code);
                        setCheckedCodes(prev =>
                          e.target.checked ? [...new Set([...prev, ...codes])] : prev.filter(code => !codes.includes(code)),
                        );
                      }}
                      className="w-4 h-4 accent-gray-900 cursor-pointer"
                    />
                  </th>
                  <th className="px-5 py-3 text-left text-[11px] text-gray-400 uppercase tracking-wider w-[30%]">
                    회원 정보
                  </th>
                  <th className="px-5 py-3 text-left text-[11px] text-gray-400 uppercase tracking-wider w-[20%]">
                    연락처
                  </th>
                  <th className="px-5 py-3 text-left text-[11px] text-gray-400 uppercase tracking-wider w-[15%]">
                    가입일
                  </th>
                  <th className="px-5 py-3 text-left text-[11px] text-gray-400 uppercase tracking-wider w-[15%]">
                    상태
                  </th>
                  <th className="px-5 py-3 text-center text-[11px] text-gray-400 uppercase tracking-wider w-[20%]">
                    관리
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredMembers.map((member) => {
                  const mainRow = (
                    <tr 
                      key={member.code}
                      className={`group transition-colors cursor-pointer ${member.code != null && expandedMember === member.code ? 'bg-blue-50/30' : 'hover:bg-gray-50/50'}`}
                      onClick={() => onViewDetail(member.code)}
                    >
                      <td className="pl-5 py-3.5" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          aria-label="광고 문자 대상 선택"
                          title={canReceiveSms(member) ? '' : '광고성 정보 수신 미동의 또는 비활성 회원'}
                          disabled={!canReceiveSms(member)}
                          checked={checkedCodes.includes(member.code)}
                          onChange={() =>
                            setCheckedCodes(prev =>
                              prev.includes(member.code) ? prev.filter(code => code !== member.code) : [...prev, member.code],
                            )
                          }
                          className="w-4 h-4 accent-gray-900 cursor-pointer disabled:cursor-not-allowed disabled:opacity-30"
                        />
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 text-[13px]">
                            {member.name?.charAt(0) ?? '?'}
                          </div>
                          <div>
                            <div className="text-[14px] text-gray-900">{member.name}</div>
                            <div className="text-[11px] text-gray-400 mt-0.5 font-mono">{member.code}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-col">
                          <span className="text-[13px] text-gray-700">{member.phone}</span>
                          <span className="text-[11px] text-gray-400 mt-0.5">{member.email}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-[13px] text-gray-500">
                        {member.joinDate}
                      </td>
                      <td className="px-5 py-3.5">
                        {getStatusBadge(member.status)}
                        {member.marketingAgreed && (
                          <div className="text-[11px] text-gray-400 mt-1">광고 수신 동의</div>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <button hidden={isViewer()}
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpandedMember(
                              member.code != null && expandedMember === member.code ? null : member.code
                            );
                          }}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 text-[12px] rounded-md transition-colors ${
                            member.code != null && expandedMember === member.code 
                              ? 'bg-blue-50 text-blue-600' 
                              : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'
                          }`}
                        >
                          상태 변경
                          <ChevronDown
                            className={`w-3 h-3 transition-transform duration-150 ${
                              member.code != null && expandedMember === member.code ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                      </td>
                    </tr>
                  );

                  if (member.code != null && expandedMember === member.code) {
                    return [
                      mainRow,
                      <tr key={`${member.code}-expanded`} className="bg-blue-50/20">
                        <td colSpan={6} className="px-5 py-3">
                          <div className="bg-white rounded-lg border border-gray-200 p-3 flex items-center gap-3">
                            <span className="text-[12px] text-gray-500">계정 상태 관리</span>
                            <div className="h-4 w-px bg-gray-200" />
                            <div className="flex items-center gap-2">
                              {member.status !== 'active' && (
                                <button
                                  onClick={() => {
                                    handleStatusChange(member.code, 'active');
                                    setExpandedMember(null);
                                  }}
                                  className="flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-md hover:bg-emerald-100 transition-colors text-[12px]"
                                >
                                  <UserCheck className="w-3 h-3" />
                                  활성화
                                </button>
                              )}
                              {member.status !== 'suspended' && member.status !== 'withdrawn' && (
                                <button
                                  onClick={() => {
                                    if (confirm(`${member.name} 님의 계정을 정지하시겠습니까?`)) {
                                      handleStatusChange(member.code, 'suspended');
                                      setExpandedMember(null);
                                    }
                                  }}
                                  className="flex items-center gap-1 px-2.5 py-1 bg-amber-50 text-amber-600 border border-amber-200 rounded-md hover:bg-amber-100 transition-colors text-[12px]"
                                >
                                  <Ban className="w-3 h-3" />
                                  정지
                                </button>
                              )}
                              {member.status !== 'withdrawn' && (
                                <button
                                  onClick={() => {
                                    if (confirm(`${member.name} 님을 탈퇴 처리하시겠습니까? 이 작업은 신중하게 진행해주세요.`)) {
                                      handleStatusChange(member.code, 'withdrawn');
                                      setExpandedMember(null);
                                    }
                                  }}
                                  className="flex items-center gap-1 px-2.5 py-1 bg-red-50 text-red-600 border border-red-200 rounded-md hover:bg-red-100 transition-colors text-[12px]"
                                >
                                  <UserX className="w-3 h-3" />
                                  탈퇴
                                </button>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    ];
                  }

                  return mainRow;
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
      {showSmsModal && (
        <MarketingSmsModal
          selectedCodes={checkedCodes}
          onClose={() => setShowSmsModal(false)}
          onSent={() => {
            setShowSmsModal(false);
            setCheckedCodes([]);
          }}
        />
      )}
    </div>
  );
}
