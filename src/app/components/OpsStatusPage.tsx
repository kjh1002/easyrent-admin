import React, { useEffect, useState } from 'react';
import { fetchOpsStatus, type OpsStatus } from '../api/adminApi';

/**
 * 서버 현황판 — 구역(공개 구역 / 사설망 / 외부 연동)을 등각 판으로, 서버를 정육면체로 그린다.
 * 값은 모니터링 서버가 15초마다 백엔드로 보내는 요약이며 10초마다 다시 읽는다.
 */
const C = {
  bg: '#070b16', panel: '#0d1424', line: '#1e2a44', fg: '#dbe6ff', muted: '#7f8db0',
  edge: '#38d6ff', app: '#4ade80', data: '#b48cff', ext: '#ffb347', mon: '#ff6fd0',
  ok: '#4ade80', warn: '#fbbf24', bad: '#ff5d6c',
};
const S = 46;
type Plane = { ox: number; oy: number; w: number; d: number; color: string; title: string; sub: string };
const PLANES: Record<string, Plane> = {
  pub: { ox: 330, oy: 80, w: 8, d: 5, color: C.edge, title: '공개 구역', sub: '인터넷에서 들어오는 길' },
  prv: { ox: 330, oy: 500, w: 8, d: 5, color: C.app, title: '사설망', sub: '외부에서 직접 접근 불가' },
  ext: { ox: 830, oy: 300, w: 3, d: 4, color: C.ext, title: '외부 연동', sub: '' },
};
const iso = (p: Plane, x: number, y: number, z = 0): [number, number] => [
  p.ox + (x - y) * 0.866 * S,
  p.oy + (x + y) * 0.5 * S - z * S,
];
const pts = (a: [number, number][]) => a.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' ');

type NodeDef = { id: string; p: string; x: number; y: number; color: string; label: string };
const NODES: NodeDef[] = [
  { id: 'user', p: 'pub', x: 1, y: 1, color: C.edge, label: '이용자' },
  { id: 'cf', p: 'pub', x: 3.2, y: 1.6, color: C.edge, label: '클라우드플레어' },
  { id: 'lb', p: 'pub', x: 5.6, y: 2.8, color: C.edge, label: '로드밸런서' },
  { id: 'mon', p: 'pub', x: 6.6, y: 0.7, color: C.mon, label: '모니터링' },
  { id: 'watch', p: 'pub', x: 0.6, y: 3.6, color: C.mon, label: '외부 감시 (OCI)' },
  { id: 'be1', p: 'prv', x: 2, y: 1.1, color: C.app, label: '서버 1' },
  { id: 'be2', p: 'prv', x: 2, y: 3.3, color: C.app, label: '서버 2' },
  { id: 'db', p: 'prv', x: 5.6, y: 1.4, color: C.data, label: '데이터베이스' },
  { id: 'redis', p: 'prv', x: 5.6, y: 3.6, color: C.data, label: '캐시' },
  { id: 'danal', p: 'ext', x: 0.4, y: 0.5, color: C.ext, label: '다날' },
  { id: 'bigs', p: 'ext', x: 0.4, y: 2.6, color: C.ext, label: '빅스' },
  { id: 'oci', p: 'ext', x: 1.9, y: 0.5, color: C.ext, label: '저장소' },
  { id: 'sms', p: 'ext', x: 1.9, y: 2.6, color: C.ext, label: '문자' },
];
const LINKS: [string, string, string, boolean?][] = [
  ['user', 'cf', C.edge], ['cf', 'lb', C.edge], ['lb', 'be1', C.edge], ['lb', 'be2', C.edge],
  ['be1', 'db', C.data], ['be2', 'db', C.data], ['be1', 'redis', C.data], ['be2', 'redis', C.data],
  ['be1', 'danal', C.ext], ['be2', 'bigs', C.ext], ['mon', 'be1', C.mon, true], ['watch', 'be2', C.mon, true],
];
const STATIC_SUB: Record<string, string> = {
  user: '앱 · 웹', cf: '보안 · 캐시', danal: '카드 결제', bigs: '임대인 이체', oci: '계약서 · 로그', sms: '알림톡',
};

const pct = (v?: number) => (v == null ? '-' : `${(v * 100).toFixed(1)} %`);
const hours = (s?: number) => (s == null ? '-' : s >= 86400 ? `${(s / 86400).toFixed(1)}일` : `${(s / 3600).toFixed(1)}시간`);

/** 노드별 상태: up=true 정상 / false 응답 없음 / undefined 측정 대상 아님. sub 는 정육면체 옆 보조 문구. */
function nodeState(id: string, s: OpsStatus | null): { up?: boolean; sub: string } {
  if (!s || s.stale) return { sub: STATIC_SUB[id] ?? '값 없음' };
  const up = (job: string, instance: string) => s.targets?.find((t) => t.job === job && t.instance === instance)?.up;
  switch (id) {
    case 'lb': return { up: up('node', 'lb'), sub: up('node', 'lb') ? `CPU ${pct(s.host?.lb?.cpu)}` : '응답 없음' };
    case 'mon': {
      const all = s.targets ?? [];
      const okCount = all.filter((t) => t.up).length;
      return { up: all.length > 0 && okCount === all.length, sub: `${okCount}/${all.length} 수집` };
    }
    case 'watch':
      return s.watch ? { up: s.watch.ok, sub: s.watch.ok ? `알람 ${s.watch.alarms?.length ?? 0}개 감시 중` : '확인 필요' } : { sub: '확인 전' };
    case 'be1':
    case 'be2': {
      const ok = up('spring', id);
      return { up: ok, sub: ok ? `${(s.app?.[id]?.rps ?? 0).toFixed(2)} 건/초` : '응답 없음' };
    }
    case 'db': return { up: up('mysqld', 'db'), sub: up('mysqld', 'db') ? `연결 ${s.mysql?.connections ?? '-'}개` : '응답 없음' };
    case 'redis': return { up: up('redis', 'db'), sub: up('redis', 'db') ? `연결 ${s.redis?.clients ?? '-'}개` : '응답 없음' };
    default: return { sub: STATIC_SUB[id] ?? '' };
  }
}

export function OpsStatusPage() {
  const [status, setStatus] = useState<OpsStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const load = () =>
      fetchOpsStatus()
        .then((s) => { if (alive) { setStatus(s); setError(null); } })
        .catch((e: unknown) => { if (alive) setError(e instanceof Error ? e.message : String(e)); });
    load();
    const timer = window.setInterval(load, 10_000);
    return () => { alive = false; window.clearInterval(timer); };
  }, []);

  const still = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stale = !status || status.stale;
  const states = Object.fromEntries(NODES.map((n) => [n.id, nodeState(n.id, status)]));
  const top = (id: string) => {
    const n = NODES.find((v) => v.id === id)!;
    return iso(PLANES[n.p], n.x + 0.45, n.y + 0.45, 0.9);
  };
  const targets = status?.targets ?? [];
  const okCount = targets.filter((t) => t.up).length;
  const allOk = !stale && targets.length > 0 && okCount === targets.length;
  const errors = Object.values(status?.app ?? {}).reduce((a, v) => a + (v.err5m ?? 0), 0);
  const updated = status?.ts ? new Date(status.ts * 1000).toLocaleTimeString('ko-KR', { timeZone: 'Asia/Seoul' }) : '-';

  const row = (label: string, value: string, up?: boolean) => (
    <li key={label} className="flex justify-between gap-3 text-[13px]">
      <span className="flex items-center gap-2" style={{ color: C.muted }}>
        {up !== undefined && <b className="w-2 h-2 rounded-full" style={{ background: up ? C.ok : C.bad, boxShadow: `0 0 8px ${up ? C.ok : C.bad}` }} />}
        {label}
      </span>
      <span className="font-mono tabular-nums text-right">{value}</span>
    </li>
  );
  const box = (title: string, children: React.ReactNode) => (
    <div className="rounded-[10px] p-4" style={{ background: C.panel, border: `1px solid ${C.line}` }}>
      <h2 className="text-[12px] tracking-[0.08em] mb-2.5" style={{ color: C.muted }}>{title}</h2>
      {children}
    </div>
  );

  return (
    <div className="min-h-full p-6" style={{ background: C.bg, color: C.fg }}>
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
        <h1 className="text-[20px]">서버 현황</h1>
        <span className="font-mono text-[12px]" style={{ color: C.muted }}>마지막 수집 {updated} · 10초마다 갱신</span>
      </div>
      {(error || stale) && (
        <div className="rounded-md px-3 py-2 mb-4 text-[13px]" style={{ border: `1px dashed ${C.warn}`, color: C.warn }}>
          {error ? `현황을 불러오지 못했습니다: ${error}` : '모니터링 서버에서 현황이 오지 않고 있습니다. 로드밸런서와 수집기를 확인하세요.'}
        </div>
      )}

      <div className="grid gap-4 items-start grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="rounded-[10px] overflow-x-auto" style={{ background: `radial-gradient(120% 90% at 40% 20%, #101a33 0%, ${C.bg} 70%)`, border: `1px solid ${C.line}` }}>
          <svg viewBox="0 0 980 850" className="block w-full min-w-[680px] h-auto" role="img" aria-label="이지렌트 서버 구성도">
            <defs>
              <filter id="ops-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="5" result="b" />
                <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>

            {Object.entries(PLANES).map(([key, p]) => {
              const t = iso(p, 0, p.d);
              return (
                <g key={key}>
                  <polygon points={pts([iso(p, 0, 0), iso(p, p.w, 0), iso(p, p.w, p.d), iso(p, 0, p.d)])} fill={p.color} fillOpacity={0.07} stroke={p.color} strokeOpacity={0.75} strokeWidth={1.2} />
                  {Array.from({ length: p.w - 1 }, (_, i) => i + 1).map((i) => (
                    <line key={`x${i}`} x1={iso(p, i, 0)[0]} y1={iso(p, i, 0)[1]} x2={iso(p, i, p.d)[0]} y2={iso(p, i, p.d)[1]} stroke={p.color} strokeOpacity={0.12} />
                  ))}
                  {Array.from({ length: p.d - 1 }, (_, j) => j + 1).map((j) => (
                    <line key={`y${j}`} x1={iso(p, 0, j)[0]} y1={iso(p, 0, j)[1]} x2={iso(p, p.w, j)[0]} y2={iso(p, p.w, j)[1]} stroke={p.color} strokeOpacity={0.12} />
                  ))}
                  <text x={t[0] - 6} y={t[1] - 26} fill={p.color} fontSize={15} fontWeight={600}>{p.title}</text>
                  {p.sub && <text x={t[0] - 6} y={t[1] - 9} fill={C.muted} fontSize={11}>{p.sub}</text>}
                </g>
              );
            })}

            <rect x={110} y={392} width={580} height={44} fill={C.bad} fillOpacity={0.08} stroke={C.bad} strokeOpacity={0.5} strokeDasharray="6 5" />
            <text x={122} y={419} fill={C.bad} fontSize={12}>사설망 경계 · 허용된 통로만 통과</text>

            {LINKS.map(([a, b, color, dashed], i) => {
              const A = top(a), B = top(b);
              const d = `M${A[0].toFixed(1)},${A[1].toFixed(1)} L${B[0].toFixed(1)},${B[1].toFixed(1)}`;
              // 어느 한쪽이 응답 없으면 흐름을 멈추고 선을 붉게 표시한다.
              const broken = states[a].up === false || states[b].up === false;
              return (
                <g key={`${a}-${b}`}>
                  <path d={d} fill="none" stroke={broken ? C.bad : color} strokeOpacity={dashed ? 0.35 : 0.55} strokeWidth={1.3} strokeDasharray={dashed ? '2 6' : '5 5'} />
                  {!still && !dashed && !broken && !stale && (
                    <circle r={3.4} fill={color} filter="url(#ops-glow)">
                      <animateMotion path={d} dur={`${2.2 + (i % 4) * 0.5}s`} begin={`${i * 0.35}s`} repeatCount="indefinite" />
                    </circle>
                  )}
                </g>
              );
            })}

            {[...NODES]
              .sort((a, b) => PLANES[a.p].oy + a.x + a.y - (PLANES[b.p].oy + b.x + b.y))
              .map((n) => {
                const p = PLANES[n.p], st = states[n.id], k = 0.9;
                const color = st.up === false ? C.bad : n.color;
                const P = (dx: number, dy: number, dz: number) => iso(p, n.x + dx, n.y + dy, dz);
                const L = P(k, k, 0), lx = L[0] + 34, ly = L[1] - 14;
                return (
                  <g key={n.id}>
                    <polygon points={pts([P(0, 0, 0), P(k, 0, 0), P(k, k, 0), P(0, k, 0)])} fill={color} fillOpacity={0.25} filter="url(#ops-glow)" />
                    <polygon points={pts([P(0, k, 0), P(k, k, 0), P(k, k, k), P(0, k, k)])} fill={color} fillOpacity={0.5} stroke={color} />
                    <polygon points={pts([P(k, 0, 0), P(k, k, 0), P(k, k, k), P(k, 0, k)])} fill={color} fillOpacity={0.3} stroke={color} />
                    <polygon points={pts([P(0, 0, k), P(k, 0, k), P(k, k, k), P(0, k, k)])} fill={color} fillOpacity={0.8} stroke={color} />
                    <text x={lx} y={ly} fill={C.fg} fontSize={13} fontWeight={500}>{n.label}</text>
                    {st.up !== undefined && <circle cx={lx + 4} cy={ly + 12} r={3.5} fill={st.up ? C.ok : C.bad} filter="url(#ops-glow)" />}
                    <text x={lx + (st.up !== undefined ? 12 : 0)} y={ly + 16} fill={st.up === undefined ? C.muted : st.up ? C.ok : C.bad} fontSize={11} fontFamily="ui-monospace, Menlo, monospace">{st.sub}</text>
                  </g>
                );
              })}
          </svg>
        </div>

        <div className="flex flex-col gap-4 min-w-0">
          {box('전체 상태', (
            <div className="font-mono text-[28px] tabular-nums" style={{ color: stale ? C.muted : allOk ? C.ok : C.bad }}>
              {stale ? '- / -' : `${okCount} / ${targets.length}`}
              <span className="text-[13px] ml-1.5 font-sans" style={{ color: C.muted }}>수집 대상 정상</span>
            </div>
          ))}
          {box('서버별 상태', (
            <ul className="flex flex-col gap-1.5">
              {row('로드밸런서', `CPU ${pct(status?.host?.lb?.cpu)} · 디스크 ${pct(status?.host?.lb?.disk)}`, states.lb.up)}
              {row('서버 1', `가동 ${hours(status?.app?.be1?.uptimeSec)}`, states.be1.up)}
              {row('서버 2', `가동 ${hours(status?.app?.be2?.uptimeSec)}`, states.be2.up)}
              {row('데이터베이스', `디스크 ${pct(status?.host?.db?.disk)}`, states.db.up)}
              {row('캐시', `연결 ${status?.redis?.clients ?? '-'}개`, states.redis.up)}
            </ul>
          ))}
          {box('최근 5분', (
            <ul className="flex flex-col gap-1.5">
              {(['be1', 'be2'] as const).map((id, i) => row(`요청 처리 · 서버 ${i + 1}`, `${(status?.app?.[id]?.rps ?? 0).toFixed(2)} 건/초`))}
              {(['be1', 'be2'] as const).map((id, i) => row(`평균 응답 · 서버 ${i + 1}`, status?.app?.[id]?.latencyMs == null ? '-' : `${status.app[id].latencyMs!.toFixed(0)} ms`))}
              {row('서버 오류 (5xx)', `${Math.round(errors)} 건`, stale ? undefined : errors < 1)}
              {(['be1', 'be2'] as const).map((id, i) => row(`메모리 사용 · 서버 ${i + 1}`, pct(status?.app?.[id]?.heap)))}
            </ul>
          ))}
          {box('외부 감시 (OCI 알람)', (
            <ul className="flex flex-col gap-1.5">
              {row('감시 설정', status?.watch ? (status.watch.ok ? '정상' : status.watch.detail || '확인 필요') : '확인 전', status?.watch?.ok)}
              {(status?.watch?.alarms ?? []).map((a) => row(a.name === 'easyrent-vm-down' ? 'VM 중지 감지' : 'VM 무응답 감지', a.state === 'OK' ? '이상 없음' : a.state === 'FIRING' ? '알람 발생' : a.state, a.enabled && a.state !== 'FIRING'))}
              {row('알림 받는 곳', `${status?.watch?.subscribers ?? 0}곳`)}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
