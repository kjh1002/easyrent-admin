import React, { useState } from 'react';
import { Lock, User, AlertCircle, ShieldCheck } from 'lucide-react';
import svgPaths from '../imports/svg-1gdbnbe3zj';
import easyrentLogo from '../assets/brand-easyrent.png';
import { QRCodeSVG } from 'qrcode.react';
import { adminLogin, adminVerifyOtp, adminSetup2faFirst, adminEnable2faFirst } from '../api/adminApi';

// 화이트라벨: VITE_BRAND=easyrent 면 이지렌트, 기본은 제때.
const BRAND = import.meta.env.VITE_BRAND as string | undefined;
const IS_EASYRENT = BRAND === 'easyrent';

interface LoginPageProps {
  onLogin: (name: string) => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const [step, setStep] = useState<'login' | 'setup' | 'otp'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [mfaToken, setMfaToken] = useState('');
  const [setupToken, setSetupToken] = useState('');
  const [otpAuthUrl, setOtpAuthUrl] = useState('');
  const [secret, setSecret] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // 액세스 토큰은 서버가 httpOnly 쿠키(access_token)로 내려주므로 여기선 저장하지 않고
  // UI 힌트(로그인 상태/이름)만 App 으로 넘긴다.
  const finish = (name: string) => {
    onLogin(name || '관리자');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await adminLogin(username.trim(), password);
      if (res.mfaRequired && res.mfaToken) {
        setMfaToken(res.mfaToken);
        setStep('otp');
        setOtp('');
      } else if (res.setupRequired && res.setupToken) {
        // 첫 로그인 → 2FA 강제 등록
        const token = res.setupToken;
        setSetupToken(token);
        const setup = await adminSetup2faFirst(token);
        setOtpAuthUrl(setup.otpAuthUrl);
        setSecret(setup.secret);
        setStep('setup');
        setOtp('');
      } else if (res.loggedIn || res.admin) {
        finish(res.admin?.name ?? '관리자');
      } else {
        setError('로그인에 실패했습니다. 다시 시도해주세요.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '로그인에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleEnableFirst = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await adminEnable2faFirst(setupToken, otp.trim());
      if (res.loggedIn || res.admin) {
        finish(res.admin?.name ?? '관리자');
      } else {
        setError('2단계 인증 등록에 실패했습니다.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '2단계 인증 등록에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await adminVerifyOtp(mfaToken, otp.trim());
      if (res.loggedIn || res.admin) {
        finish(res.admin?.name ?? '관리자');
      } else {
        setError('인증에 실패했습니다. 다시 시도해주세요.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '인증에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* 로고 */}
        <div className="text-center mb-8">
          {IS_EASYRENT ? (
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl mb-4 overflow-hidden bg-white border border-gray-100">
              <img src={easyrentLogo} alt="이Z렌트" className="w-full h-full object-contain" />
            </div>
          ) : (
            <div className="inline-flex items-center justify-center w-14 h-14 bg-[#335FFF] rounded-xl mb-4 relative overflow-hidden">
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 290 290" fill="none">
                <rect fill="#335FFF" width="290" height="290" rx="57" />
                <path d={svgPaths.p3ad87180} fill="white" />
              </svg>
            </div>
          )}
          <h1 className="text-[22px] text-gray-900 tracking-tight">{IS_EASYRENT ? '이지렌트 Admin' : '제때'}</h1>
          <p className="text-[13px] text-gray-400 mt-1">관리자 로그인</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          {error && (
            <div className="flex items-center gap-2 p-3 mb-4 bg-red-50 border border-red-100 rounded-lg">
              <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
              <p className="text-[13px] text-red-600">{error}</p>
            </div>
          )}

          {step === 'login' ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[13px] text-gray-600 mb-1.5">아이디</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-300 w-4 h-4" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300 focus:border-gray-300 text-[14px]"
                    placeholder="아이디를 입력하세요"
                    autoComplete="username"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] text-gray-600 mb-1.5">비밀번호</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-300 w-4 h-4" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300 focus:border-gray-300 text-[14px]"
                    placeholder="비밀번호를 입력하세요"
                    autoComplete="current-password"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-[#335FFF] text-white rounded-lg hover:bg-[#2a4fd9] transition-colors text-[14px] disabled:opacity-60"
              >
                {loading ? '로그인 중…' : '로그인'}
              </button>
            </form>
          ) : step === 'setup' ? (
            <form onSubmit={handleEnableFirst} className="space-y-4">
              <div className="flex items-center gap-2 text-[13px] text-gray-600">
                <ShieldCheck className="w-4 h-4 text-[#335FFF]" />
                2단계 인증 등록 — 최초 1회 필수
              </div>
              <div className="rounded-lg bg-[#f5f7ff] border border-[#dbe3ff] p-3 text-[12px] text-gray-600 leading-relaxed space-y-1.5">
                <p className="font-medium text-[#335FFF]">
                  아래 순서대로 Google Authenticator 앱을 통해 2차 인증 등록을 완료해주세요.
                </p>
                <ol className="list-decimal list-inside space-y-1">
                  <li>스마트폰에 <b>Google Authenticator</b> 앱을 설치하세요.</li>
                  <li>앱에서 <b>+</b> → <b>QR 코드 스캔</b>으로 아래 QR을 스캔하세요. (스캔이 안 되면 아래 키를 직접 입력)</li>
                  <li>앱에 표시된 <b>6자리 코드</b>를 아래 칸에 입력하고 <b>등록하고 로그인</b>을 누르세요.</li>
                </ol>
              </div>
              <div className="flex justify-center p-3 bg-white border border-gray-100 rounded-lg">
                {otpAuthUrl && <QRCodeSVG value={otpAuthUrl} size={168} />}
              </div>
              <div className="text-center">
                <p className="text-[11px] text-gray-400 mb-1">QR 스캔이 안 되면 키 직접 입력</p>
                <code className="inline-block text-[12px] bg-gray-50 border border-gray-200 rounded px-2 py-1 break-all select-all">
                  {secret}
                </code>
              </div>
              <input
                type="text"
                inputMode="numeric"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300 focus:border-gray-300 text-[18px] tracking-[0.4em] text-center font-mono"
                placeholder="000000"
                autoFocus
                required
              />
              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full py-2.5 bg-[#335FFF] text-white rounded-lg hover:bg-[#2a4fd9] transition-colors text-[14px] disabled:opacity-60"
              >
                {loading ? '등록 중…' : '등록하고 로그인'}
              </button>
              <button
                type="button"
                onClick={() => { setStep('login'); setError(''); setOtp(''); }}
                className="w-full text-[12px] text-gray-400 hover:text-gray-600 transition-colors"
              >
                ← 다시 로그인
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="flex items-center gap-2 text-[13px] text-gray-600">
                <ShieldCheck className="w-4 h-4 text-[#335FFF]" />
                2단계 인증 — 인증 앱의 6자리 코드를 입력하세요.
              </div>
              <div>
                <input
                  type="text"
                  inputMode="numeric"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300 focus:border-gray-300 text-[18px] tracking-[0.4em] text-center font-mono"
                  placeholder="000000"
                  autoFocus
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full py-2.5 bg-[#335FFF] text-white rounded-lg hover:bg-[#2a4fd9] transition-colors text-[14px] disabled:opacity-60"
              >
                {loading ? '확인 중…' : '인증하기'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep('login');
                  setError('');
                  setOtp('');
                }}
                className="w-full text-[12px] text-gray-400 hover:text-gray-600 transition-colors"
              >
                ← 다시 로그인
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-[11px] text-gray-400 mt-5">
          &copy; 2026 {IS_EASYRENT ? '이지렌트' : '제때'}. All rights reserved.
        </p>
      </div>
    </div>
  );
}
