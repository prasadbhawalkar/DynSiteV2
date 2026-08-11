import React, { useState, useEffect, useCallback, ReactNode } from 'react';
import { Shield, Lock, Eye, EyeOff, RefreshCw, AlertCircle, ArrowRight, LogOut } from 'lucide-react';
import { resolveConfigValue } from '../../utils/configResolver';

interface AdminAuthGuardProps {
  children: ReactNode;
}

interface CaptchaChallenge {
  num1: number;
  num2: number;
  operator: '+' | '-' | '×';
  answer: number;
  code: string;
}

export function AdminAuthGuard({ children }: AdminAuthGuardProps) {
  const isAdminConsoleEnabled = 
    resolveConfigValue('VITE_ENABLE_ADMIN_CONSOLE') === 'true' || 
    resolveConfigValue('VITE_ENABLE_ADMIN_CONSOLE') === true;

  const expectedPassword = resolveConfigValue('VITE_ENABLE_ADMIN_PASSWORD') || 'india123';

  // Check initial authentication state from sessionStorage
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    if (!isAdminConsoleEnabled) return true;
    return sessionStorage.getItem('dynsite_admin_authed') === 'true';
  });

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [captchaInput, setCaptchaInput] = useState('');
  const [captcha, setCaptcha] = useState<CaptchaChallenge>({ num1: 0, num2: 0, operator: '+', answer: 0, code: '' });
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Generate a random captcha challenge
  const generateCaptcha = useCallback(() => {
    const operators: ('+' | '-' | '×')[] = ['+', '-', '×'];
    const op = operators[Math.floor(Math.random() * operators.length)];
    let n1 = Math.floor(Math.random() * 20) + 1;
    let n2 = Math.floor(Math.random() * 10) + 1;
    let ans = 0;

    if (op === '+') {
      ans = n1 + n2;
    } else if (op === '-') {
      if (n1 < n2) [n1, n2] = [n2, n1];
      ans = n1 - n2;
    } else {
      n1 = Math.floor(Math.random() * 10) + 1;
      n2 = Math.floor(Math.random() * 9) + 1;
      ans = n1 * n2;
    }

    const randomChars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let codeStr = '';
    for (let i = 0; i < 4; i++) {
      codeStr += randomChars.charAt(Math.floor(Math.random() * randomChars.length));
    }

    setCaptcha({
      num1: n1,
      num2: n2,
      operator: op,
      answer: ans,
      code: codeStr,
    });
    setCaptchaInput('');
    setError(null);
  }, []);

  useEffect(() => {
    if (isAdminConsoleEnabled && !isAuthenticated) {
      generateCaptcha();
    }
  }, [isAdminConsoleEnabled, isAuthenticated, generateCaptcha]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    setTimeout(() => {
      // 1. Verify Captcha
      const userCaptcha = captchaInput.trim();
      const expectedAnswerStr = String(captcha.answer);

      if (!userCaptcha || userCaptcha !== expectedAnswerStr) {
        setError('Invalid Captcha answer. Please solve the math verification problem correctly.');
        generateCaptcha();
        setIsSubmitting(false);
        return;
      }

      // 2. Verify Password
      if (password !== expectedPassword) {
        setError('Incorrect administrator password. Access denied.');
        setPassword('');
        generateCaptcha();
        setIsSubmitting(false);
        return;
      }

      // Success
      sessionStorage.setItem('dynsite_admin_authed', 'true');
      setIsAuthenticated(true);
      setIsSubmitting(false);
    }, 300);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('dynsite_admin_authed');
    setIsAuthenticated(false);
    setPassword('');
    generateCaptcha();
  };

  // If admin console is not enabled, render children directly
  if (!isAdminConsoleEnabled) {
    return <>{children}</>;
  }

  // If authenticated, render children with a floating re-lock control
  if (isAuthenticated) {
    return (
      <>
        {children}
        {/* Subtle Lock Floating Session Button in corner */}
        <div className="fixed bottom-4 right-4 z-[9999] pointer-events-auto">
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900/90 hover:bg-slate-900 text-slate-200 hover:text-white rounded-full text-xs font-medium shadow-lg border border-slate-700/80 backdrop-blur transition-all duration-200 group"
            title="Lock Admin Session"
          >
            <Lock size={12} className="text-emerald-400 group-hover:scale-110 transition-transform" />
            <span>Lock Admin</span>
            <LogOut size={11} className="text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        </div>
      </>
    );
  }

  // Render Authentication & Captcha Gate Screen
  return (
    <div className="min-h-screen w-full bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden font-sans select-none">
      {/* Background Decorative Gradients */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-slate-900/40 rounded-full blur-2xl pointer-events-none" />

      <div className="relative w-full max-w-md bg-slate-900/90 border border-slate-800/80 rounded-2xl shadow-2xl backdrop-blur-xl p-6 sm:p-8 z-10">
        {/* Shield Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 mb-3 shadow-inner">
            <Shield size={28} />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Admin Authentication</h1>
          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
            Administrator console mode is enabled. Please authenticate with your password and solve the captcha to proceed.
          </p>
        </div>

        {/* Error Alert Box */}
        {error && (
          <div className="mb-5 p-3.5 bg-red-950/80 border border-red-800/60 rounded-xl flex items-start gap-2.5 text-red-200 text-xs animate-shake">
            <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
            <div className="flex-1 font-medium">{error}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Admin Password Field */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center justify-between">
              <span>Admin Password</span>
              <span className="text-[10px] text-indigo-400 font-mono">VITE_ENABLE_ADMIN_PASSWORD</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                <Lock size={16} />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password..."
                className="w-full pl-9 pr-10 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300 transition-colors"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Security Captcha Challenge */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Security Captcha
              </label>
              <button
                type="button"
                onClick={generateCaptcha}
                className="text-[11px] text-slate-400 hover:text-indigo-400 inline-flex items-center gap-1 transition-colors"
                title="Generate new captcha problem"
              >
                <RefreshCw size={11} />
                <span>Refresh Captcha</span>
              </button>
            </div>

            {/* Styled Captcha Visual Canvas / Challenge Badge */}
            <div className="p-3 bg-slate-950/90 border border-slate-800 rounded-xl mb-2.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-400 font-mono">Solve:</span>
                <div className="px-3 py-1.5 bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-950 border border-indigo-500/30 rounded-lg text-lg font-black tracking-widest text-indigo-300 font-mono shadow-inner select-none flex items-center gap-1.5">
                  <span>{captcha.num1}</span>
                  <span className="text-emerald-400">{captcha.operator}</span>
                  <span>{captcha.num2}</span>
                  <span className="text-slate-500">=</span>
                  <span className="text-indigo-400 font-bold">?</span>
                </div>
              </div>
              <div className="text-[10px] text-slate-500 font-mono border-l border-slate-800 pl-3">
                CODE: <span className="text-slate-400 font-bold">{captcha.code}</span>
              </div>
            </div>

            {/* Captcha Answer Input */}
            <input
              type="number"
              required
              value={captchaInput}
              onChange={(e) => setCaptchaInput(e.target.value)}
              placeholder="Enter numerical answer..."
              className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-mono"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-xl font-semibold text-sm shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <span>Authenticate & Access App</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        {/* Footer info */}
        <div className="mt-6 pt-4 border-t border-slate-800/80 text-center text-[11px] text-slate-500">
          Secure Dynasite Multi-Tenant System • Mode: <span className="text-slate-400 font-mono">VITE_ENABLE_ADMIN_CONSOLE=true</span>
        </div>
      </div>
    </div>
  );
}
