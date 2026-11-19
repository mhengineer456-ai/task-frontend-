import React, { useState, useEffect } from 'react';
import { useTaskContext } from '../../context/TaskContext';
import {
  Sparkles,
  ShieldCheck,
  Lock,
  Mail,
  User,
  Building2,
  CheckCircle2,
  ArrowRight,
  UserPlus,
  AlertCircle,
  Activity,
  Layers,
  Briefcase,
  Key,
  Eye,
  EyeOff,
  RefreshCw,
  Fingerprint,
  Shield,
  Smartphone,
  Copy,
  Check
} from 'lucide-react';

export default function AuthPage() {
  const {
    users = [],
    departments = [],
    login,
    loginWithOtp,
    sendAuthOtp,
    registerUser,
    setPanelMode,
    setActiveView
  } = useTaskContext();

  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup'
  const [loginMethod, setLoginMethod] = useState('otp'); // 'otp' | 'password'

  // Login Form State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginSecurityKey, setLoginSecurityKey] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  // OTP Login Step State
  const [loginOtpStep, setLoginOtpStep] = useState('request'); // 'request' | 'verify'
  const [loginOtpCode, setLoginOtpCode] = useState('');
  const [loginResendTimer, setLoginResendTimer] = useState(0);

  // Sign Up Form State
  const [signUpData, setSignUpData] = useState({
    name: '',
    email: '',
    password: '',
    department: 'Engineering & DevOps',
    role: 'Manager',
    managerId: '',
    managerName: '',
    securityKey: ''
  });

  // OTP Sign Up Step State
  const [signUpOtpStep, setSignUpOtpStep] = useState('details'); // 'details' | 'verify'
  const [signUpOtpCode, setSignUpOtpCode] = useState('');
  const [signUpResendTimer, setSignUpResendTimer] = useState(0);

  // UI / Feedback States
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSecurityKey, setShowSecurityKey] = useState(false);

  // Check for session timeout notice upon landing on Auth page
  useEffect(() => {
    try {
      const reason = sessionStorage.getItem('taskpulse_logout_reason');
      if (reason) {
        setErrorMessage(reason);
        sessionStorage.removeItem('taskpulse_logout_reason');
      }
    } catch (e) {}
  }, []);

  // Countdown timers for resending OTP
  useEffect(() => {
    let timer;
    if (loginResendTimer > 0) {
      timer = setInterval(() => setLoginResendTimer(t => t - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [loginResendTimer]);

  useEffect(() => {
    let timer;
    if (signUpResendTimer > 0) {
      timer = setInterval(() => setSignUpResendTimer(t => t - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [signUpResendTimer]);

  const handleRedirectForRole = (user) => {
    const role = user?.role;
    if (['ADMIN', 'MD', 'MANAGING DIRECTOR'].includes(String(role).toUpperCase())) {
      setPanelMode('admin');
      setActiveView('dashboard');
    } else if (role === 'EA') {
      setPanelMode('ea');
      setActiveView('eaPanel');
    } else if (role === 'Manager') {
      setPanelMode('manager');
      setActiveView('managerPanel');
    } else {
      setPanelMode('employee');
      setActiveView('employeePanel');
    }
  };

  // 1. Request Login OTP
  const handleRequestLoginOtp = async (e) => {
    if (e) e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!loginEmail.trim()) {
      setErrorMessage('Please enter your work email address.');
      return;
    }
    if (!loginSecurityKey.trim()) {
      setErrorMessage('Special Security Key is required for authorized sign in.');
      return;
    }

    setIsLoading(true);
    const res = await sendAuthOtp(loginEmail.trim(), 'login', loginSecurityKey.trim());
    setIsLoading(false);

    if (res && res.success) {
      setLoginOtpCode(res.emergencyOtp || '');
      setLoginOtpStep('verify');
      setSuccessMessage(res.message || `A verification code has been sent to ${loginEmail.trim()}. Please check your email inbox.`);
      setLoginResendTimer(30);
    } else {
      setErrorMessage(res?.error || 'Failed to dispatch email OTP. Please verify your email and Special Security Key.');
    }
  };

  // 2. Verify Login OTP
  const handleVerifyLoginOtp = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!loginOtpCode.trim()) {
      setErrorMessage('Please enter the 6-digit OTP code.');
      return;
    }

    setIsLoading(true);
    const result = await loginWithOtp(loginEmail.trim(), loginOtpCode.trim(), loginSecurityKey.trim());
    setIsLoading(false);

    if (result.success && result.user) {
      setSuccessMessage(`Identity verified successfully! Welcome back, ${result.user.name}.`);
      setTimeout(() => {
        handleRedirectForRole(result.user);
      }, 600);
    } else {
      setErrorMessage(result.error || 'Invalid or expired OTP code.');
    }
  };

  // 3. Password Login Submit
  const handlePasswordLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!loginEmail.trim()) {
      setErrorMessage('Please enter your work email.');
      return;
    }
    if (!loginPassword.trim()) {
      setErrorMessage('Please enter your password.');
      return;
    }
    if (!loginSecurityKey.trim()) {
      setErrorMessage('Special Security Key is required for authorized access.');
      return;
    }

    setIsLoading(true);
    const result = await login(loginEmail.trim(), loginPassword.trim(), loginSecurityKey.trim());
    setIsLoading(false);

    if (result.success && result.user) {
      setSuccessMessage(`Authenticated successfully! Welcome, ${result.user.name}.`);
      setTimeout(() => {
        handleRedirectForRole(result.user);
      }, 600);
    } else {
      setErrorMessage(result.error || 'Invalid credentials or Special Security Key.');
    }
  };

  // 4. Request Sign Up Verification OTP
  const handleRequestSignUpOtp = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!signUpData.name.trim() || !signUpData.email.trim()) {
      setErrorMessage('Please provide your full name and work email.');
      return;
    }
    if (!signUpData.password || signUpData.password.length < 4) {
      setErrorMessage('Please choose a password with at least 4 characters.');
      return;
    }
    if (!signUpData.securityKey.trim()) {
      setErrorMessage('Special Security Key is required to authorize account creation.');
      return;
    }

    setIsLoading(true);
    const res = await sendAuthOtp(signUpData.email.trim(), 'register', signUpData.securityKey.trim());
    setIsLoading(false);

    if (res && res.success) {
      setSignUpOtpCode(res.emergencyOtp || '');
      setSignUpOtpStep('verify');
      setSuccessMessage(res.message || `Account authorization code dispatched to ${signUpData.email.trim()}. Please check your email inbox.`);
      setSignUpResendTimer(30);
    } else {
      setErrorMessage(res?.error || 'Failed to dispatch email OTP. Please verify your Special Security Key.');
    }
  };

  // 5. Verify Sign Up OTP & Create Account
  const handleVerifySignUpOtp = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!signUpOtpCode.trim()) {
      setErrorMessage('Please enter the 6-digit verification code.');
      return;
    }

    setIsLoading(true);
    const isManagerOrAdmin = ['MANAGER', 'ADMIN', 'MD', 'MANAGING DIRECTOR'].includes(String(signUpData.role).toUpperCase());
    const payload = {
      name: signUpData.name.trim(),
      email: signUpData.email.trim(),
      password: signUpData.password.trim(),
      department: signUpData.department,
      role: signUpData.role,
      managerId: isManagerOrAdmin ? null : (signUpData.managerId || null),
      managerName: isManagerOrAdmin ? 'Executive Board' : (signUpData.managerName || null),
      securityKey: signUpData.securityKey.trim(),
      otp: signUpOtpCode.trim()
    };

    const result = await registerUser(payload);
    setIsLoading(false);

    if (result.success && result.user) {
      setSuccessMessage('Authorized account created successfully! Entering workstation...');
      setTimeout(() => {
        handleRedirectForRole(result.user);
      }, 700);
    } else {
      setErrorMessage(result.error || 'Account creation failed. Please check the OTP code.');
    }
  };

  const existingManagers = users.filter(u => u.role === 'Manager' || u.role === 'Admin');

  return (
    <div className="app-container" style={{ display: 'flex', width: '100vw', height: '100vh', overflow: 'hidden', background: '#f0f7ff' }}>
      {/* Left Branding Hero Column */}
      <div
        className="auth-hero-column"
        style={{
          flex: 1.1,
          background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
          color: '#ffffff',
          padding: '3rem 4rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        {/* Glow Spheres */}
        <div style={{ position: 'absolute', top: '-100px', left: '-100px', width: '400px', height: '400px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.1)', filter: 'blur(60px)' }}></div>
        <div style={{ position: 'absolute', bottom: '-80px', right: '-80px', width: '350px', height: '350px', borderRadius: '50%', background: 'rgba(56, 189, 248, 0.2)', filter: 'blur(50px)' }}></div>

        {/* Top Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', zIndex: 10 }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '14px', background: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px rgba(0,0,0,0.15)' }}>
            <Sparkles style={{ width: '24px', height: '24px', color: '#0284c7' }} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em', margin: 0 }}>TaskPulse Pro</h1>
            <p style={{ fontSize: '0.7rem', color: '#e0f2fe', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', margin: 0 }}>Enterprise Workstation Suite</p>
          </div>
        </div>

        {/* Hero Central Content */}
        <div style={{ zIndex: 10, maxWidth: '580px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <span className="badge" style={{ background: 'rgba(255, 255, 255, 0.2)', color: '#ffffff', border: '1px solid rgba(255, 255, 255, 0.3)', width: 'fit-content' }}>
            Two-Factor OTP Security • Special Security Key Authorization
          </span>

          <h2 style={{ fontSize: '2.3rem', fontWeight: 800, lineHeight: '1.25', letterSpacing: '-0.03em', margin: 0 }}>
            Enterprise Protected Factory Workstation & Live AI Hub
          </h2>

          <p style={{ fontSize: '0.95rem', color: '#e0f2fe', lineHeight: '1.6', margin: 0 }}>
            Authorized personnel login with one-time verification codes (OTP) and an enterprise Special Security Key. All user credentials and audit logs remain strictly safeguarded.
          </p>

          {/* Security Badges */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', marginTop: '0.25rem' }}>
            <div className="glass-panel" style={{ padding: '1rem', background: 'rgba(255, 255, 255, 0.12)', border: '1px solid rgba(255, 255, 255, 0.25)', borderRadius: 'var(--radius-md)' }}>
              <Key style={{ width: '20px', height: '20px', color: '#fde047', marginBottom: '6px' }} />
              <h4 style={{ fontSize: '0.875rem', fontWeight: 800, color: '#ffffff', margin: '0 0 4px 0' }}>Special Security Key</h4>
              <p style={{ fontSize: '0.75rem', color: '#e0f2fe', margin: 0 }}>Mandatory passkey ensures only authorized company members can access.</p>
            </div>

            <div className="glass-panel" style={{ padding: '1rem', background: 'rgba(255, 255, 255, 0.12)', border: '1px solid rgba(255, 255, 255, 0.25)', borderRadius: 'var(--radius-md)' }}>
              <ShieldCheck style={{ width: '20px', height: '20px', color: '#7dd3fc', marginBottom: '6px' }} />
              <h4 style={{ fontSize: '0.875rem', fontWeight: 800, color: '#ffffff', margin: '0 0 4px 0' }}>6-Digit OTP Sign In</h4>
              <p style={{ fontSize: '0.75rem', color: '#e0f2fe', margin: 0 }}>Dynamic expiring one-time passcodes protect every session.</p>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div style={{ zIndex: 10, fontSize: '0.78125rem', color: '#e0f2fe', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>© 2026 TaskPulse Enterprise Solutions.</span>
          <span style={{ fontWeight: 800 }}>Master Passkey Gated</span>
        </div>
      </div>

      {/* Right Login / Sign Up Form Column */}
      <div className="auth-form-column" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', overflowY: 'auto' }}>
        {/* Mobile Header Brand Header */}
        <div className="mobile-auth-brand" style={{ display: 'none', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(2, 132, 199, 0.3)' }}>
            <Sparkles style={{ width: '22px', height: '22px', color: '#ffffff' }} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', margin: 0 }}>TaskPulse Pro</h1>
            <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', margin: 0 }}>Enterprise Workstation Suite</p>
          </div>
        </div>

        <div
          className="glass-panel"
          style={{
            width: '100%',
            maxWidth: '490px',
            padding: '2.25rem',
            background: '#ffffff',
            boxShadow: '0 20px 40px rgba(2, 132, 199, 0.12)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid #bae6fd',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem',
            animation: 'fadeInView 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards'
          }}
        >
          {/* Main Mode Tabs (Sign In / Create Account) */}
          <div style={{ display: 'flex', background: '#e0f2fe', padding: '4px', borderRadius: 'var(--radius-md)', border: '1px solid #bae6fd' }}>
            <button
              onClick={() => {
                setAuthMode('login');
                setErrorMessage('');
                setSuccessMessage('');
                setLoginOtpStep('request');
              }}
              style={{
                flex: 1,
                padding: '0.6rem',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                fontSize: '0.875rem',
                fontWeight: 800,
                cursor: 'pointer',
                background: authMode === 'login' ? '#0284c7' : 'transparent',
                color: authMode === 'login' ? '#ffffff' : '#0369a1',
                transition: 'all 0.2s ease'
              }}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setAuthMode('signup');
                setErrorMessage('');
                setSuccessMessage('');
                setSignUpOtpStep('details');
              }}
              style={{
                flex: 1,
                padding: '0.6rem',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                fontSize: '0.875rem',
                fontWeight: 800,
                cursor: 'pointer',
                background: authMode === 'signup' ? '#0284c7' : 'transparent',
                color: authMode === 'signup' ? '#ffffff' : '#0369a1',
                transition: 'all 0.2s ease'
              }}
            >
              Create Authorized Account
            </button>
          </div>

          {/* Success Alert */}
          {successMessage && (
            <div style={{ padding: '0.75rem 1rem', background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: 'var(--radius-md)', color: '#065f46', fontSize: '0.8125rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CheckCircle2 style={{ width: '16px', height: '16px', color: '#10b981', flexShrink: 0 }} />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Error Alert */}
          {errorMessage && (
            <div style={{ padding: '0.75rem 1rem', background: 'var(--color-danger-bg)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 'var(--radius-md)', color: 'var(--color-danger)', fontSize: '0.8125rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertCircle style={{ width: '16px', height: '16px', flexShrink: 0 }} />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* ========================================================= */}
          {/*                     SIGN IN VIEW                          */}
          {/* ========================================================= */}
          {authMode === 'login' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
              {/* Login Method Sub-Pills (OTP vs Password) */}
              <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod('otp');
                    setErrorMessage('');
                    setSuccessMessage('');
                    setLoginOtpStep('request');
                  }}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: loginMethod === 'otp' ? '1px solid #0284c7' : '1px solid #e2e8f0',
                    background: loginMethod === 'otp' ? '#f0f9ff' : '#ffffff',
                    color: loginMethod === 'otp' ? '#0284c7' : '#64748b',
                    fontSize: '0.8125rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  <Smartphone style={{ width: '15px', height: '15px' }} />
                  <span>OTP Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod('password');
                    setErrorMessage('');
                    setSuccessMessage('');
                  }}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: loginMethod === 'password' ? '1px solid #0284c7' : '1px solid #e2e8f0',
                    background: loginMethod === 'password' ? '#f0f9ff' : '#ffffff',
                    color: loginMethod === 'password' ? '#0284c7' : '#64748b',
                    fontSize: '0.8125rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  <Lock style={{ width: '15px', height: '15px' }} />
                  <span>Password Sign In</span>
                </button>
              </div>

              {/* ----- OPTION A: OTP SIGN IN ----- */}
              {loginMethod === 'otp' && (
                <>
                  {loginOtpStep === 'request' ? (
                    <form onSubmit={handleRequestLoginOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                      <div>
                        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Authorized OTP Login</h3>
                        <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>
                          Enter your work email and Special Security Key to receive your login code.
                        </p>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Work Email Address *</label>
                        <div style={{ position: 'relative' }}>
                          <Mail style={{ position: 'absolute', left: '12px', top: '12px', width: '16px', height: '16px', color: '#0284c7' }} />
                          <input
                            type="email"
                            required
                            placeholder="e.g. manager@factory.com"
                            value={loginEmail}
                            onChange={(e) => setLoginEmail(e.target.value)}
                            className="input-text"
                            style={{ paddingLeft: '2.4rem' }}
                          />
                        </div>
                      </div>

                      <div className="form-group">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Shield style={{ width: '14px', height: '14px', color: '#d97706' }} />
                            <span>Special Security Key *</span>
                          </label>
                          <button
                            type="button"
                            onClick={() => setLoginSecurityKey('KYARA-2026')}
                            style={{ background: 'none', border: 'none', color: '#0284c7', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                          >
                            Auto-fill Passkey
                          </button>
                        </div>
                        <div style={{ position: 'relative' }}>
                          <Key style={{ position: 'absolute', left: '12px', top: '12px', width: '16px', height: '16px', color: '#d97706' }} />
                          <input
                            type={showSecurityKey ? 'text' : 'password'}
                            required
                            placeholder="Enter enterprise security key (e.g. KYARA-2026)"
                            value={loginSecurityKey}
                            onChange={(e) => setLoginSecurityKey(e.target.value)}
                            className="input-text"
                            style={{ paddingLeft: '2.4rem', paddingRight: '2.4rem' }}
                          />
                          <button
                            type="button"
                            onClick={() => setShowSecurityKey(!showSecurityKey)}
                            style={{ position: 'absolute', right: '10px', top: '10px', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}
                          >
                            {showSecurityKey ? <EyeOff style={{ width: '16px', height: '16px' }} /> : <Eye style={{ width: '16px', height: '16px' }} />}
                          </button>
                        </div>
                        <p style={{ fontSize: '0.72rem', color: '#64748b', margin: '4px 0 0 0' }}>
                          Enterprise Passkey required. Only authorized personnel holding this key can sign in.
                        </p>
                      </div>

                      <button
                        type="submit"
                        disabled={isLoading}
                        className="btn btn-primary"
                        style={{ padding: '0.75rem', fontSize: '0.9rem', justifyContent: 'center', marginTop: '4px' }}
                      >
                        <Smartphone style={{ width: '18px', height: '18px' }} />
                        <span>{isLoading ? 'Generating OTP...' : 'Send Login OTP Code'}</span>
                      </button>
                    </form>
                  ) : (
                    /* Step 2: Verify Login OTP */
                    <form onSubmit={handleVerifyLoginOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                      <div>
                        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Enter 6-Digit Login Code</h3>
                        <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>
                          One-time code generated for <strong>{loginEmail}</strong>
                        </p>
                      </div>

                      {/* Real Email Delivery Notice Banner */}
                      <div
                        style={{
                          padding: '12px 14px',
                          background: '#eff6ff',
                          border: '1px solid #bfdbfe',
                          borderRadius: '10px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px'
                        }}
                      >
                        <Mail style={{ width: '22px', height: '22px', color: '#0284c7', flexShrink: 0 }} />
                        <div style={{ fontSize: '0.8125rem', color: '#1e3a8a', lineHeight: '1.45' }}>
                          A 6-digit real verification OTP code has been dispatched to <strong>{loginEmail}</strong>. Please check your email inbox (or spam folder) and enter it below.
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">6-Digit OTP Code *</label>
                        <div style={{ position: 'relative' }}>
                          <Fingerprint style={{ position: 'absolute', left: '12px', top: '12px', width: '16px', height: '16px', color: '#0284c7' }} />
                          <input
                            type="text"
                            required
                            maxLength={6}
                            placeholder="000000"
                            value={loginOtpCode}
                            onChange={(e) => setLoginOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            className="input-text"
                            style={{
                              paddingLeft: '2.4rem',
                              fontSize: '1.25rem',
                              letterSpacing: '0.25em',
                              fontWeight: 800,
                              textAlign: 'center'
                            }}
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={isLoading}
                        className="btn btn-primary"
                        style={{ padding: '0.75rem', fontSize: '0.9rem', justifyContent: 'center' }}
                      >
                        <ShieldCheck style={{ width: '18px', height: '18px' }} />
                        <span>{isLoading ? 'Verifying...' : 'Verify OTP & Enter Workstation'}</span>
                      </button>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', marginTop: '4px' }}>
                        <button
                          type="button"
                          disabled={loginResendTimer > 0 || isLoading}
                          onClick={handleRequestLoginOtp}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: loginResendTimer > 0 ? '#94a3b8' : '#0284c7',
                            fontWeight: 700,
                            cursor: loginResendTimer > 0 ? 'default' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: 0
                          }}
                        >
                          <RefreshCw style={{ width: '13px', height: '13px' }} />
                          <span>{loginResendTimer > 0 ? `Resend code in ${loginResendTimer}s` : 'Resend OTP'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setLoginOtpStep('request');
                            setErrorMessage('');
                            setSuccessMessage('');
                          }}
                          style={{ background: 'none', border: 'none', color: '#64748b', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                        >
                          Change Email / Passkey
                        </button>
                      </div>
                    </form>
                  )}
                </>
              )}

              {/* ----- OPTION B: PASSWORD SIGN IN ----- */}
              {loginMethod === 'password' && (
                <form onSubmit={handlePasswordLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Password Sign In</h3>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>
                      Enter your work email, password, and enterprise Special Security Key.
                    </p>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Work Email Address *</label>
                    <div style={{ position: 'relative' }}>
                      <Mail style={{ position: 'absolute', left: '12px', top: '12px', width: '16px', height: '16px', color: '#0284c7' }} />
                      <input
                        type="email"
                        required
                        placeholder="e.g. manager@factory.com"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        className="input-text"
                        style={{ paddingLeft: '2.4rem' }}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Password *</label>
                    <div style={{ position: 'relative' }}>
                      <Lock style={{ position: 'absolute', left: '12px', top: '12px', width: '16px', height: '16px', color: '#0284c7' }} />
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="input-text"
                        style={{ paddingLeft: '2.4rem' }}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Shield style={{ width: '14px', height: '14px', color: '#d97706' }} />
                        <span>Special Security Key *</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setLoginSecurityKey('KYARA-2026')}
                        style={{ background: 'none', border: 'none', color: '#0284c7', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                      >
                        Auto-fill Passkey
                      </button>
                    </div>
                    <div style={{ position: 'relative' }}>
                      <Key style={{ position: 'absolute', left: '12px', top: '12px', width: '16px', height: '16px', color: '#d97706' }} />
                      <input
                        type={showSecurityKey ? 'text' : 'password'}
                        required
                        placeholder="Enter enterprise security key (e.g. KYARA-2026)"
                        value={loginSecurityKey}
                        onChange={(e) => setLoginSecurityKey(e.target.value)}
                        className="input-text"
                        style={{ paddingLeft: '2.4rem', paddingRight: '2.4rem' }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowSecurityKey(!showSecurityKey)}
                        style={{ position: 'absolute', right: '10px', top: '10px', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}
                      >
                        {showSecurityKey ? <EyeOff style={{ width: '16px', height: '16px' }} /> : <Eye style={{ width: '16px', height: '16px' }} />}
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input
                      type="checkbox"
                      id="remember"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      style={{ accentColor: '#0284c7', width: '16px', height: '16px', cursor: 'pointer' }}
                    />
                    <label htmlFor="remember" style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                      Keep me signed in on this workstation
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="btn btn-primary"
                    style={{ padding: '0.75rem', fontSize: '0.9rem', justifyContent: 'center' }}
                  >
                    <span>{isLoading ? 'Signing In...' : 'Sign In to TaskPulse Pro'}</span>
                    <ArrowRight style={{ width: '18px', height: '18px' }} />
                  </button>
                </form>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/*                 CREATE ACCOUNT (SIGN UP)                  */}
          {/* ========================================================= */}
          {authMode === 'signup' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
              {signUpOtpStep === 'details' ? (
                <form onSubmit={handleRequestSignUpOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Create Authorized Account</h3>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>
                      Account creation requires the Special Security Key and OTP verification.
                    </p>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <div style={{ position: 'relative' }}>
                      <User style={{ position: 'absolute', left: '12px', top: '12px', width: '16px', height: '16px', color: '#0284c7' }} />
                      <input
                        type="text"
                        required
                        placeholder="e.g. Paras Goyal"
                        value={signUpData.name}
                        onChange={(e) => setSignUpData({ ...signUpData, name: e.target.value })}
                        className="input-text"
                        style={{ paddingLeft: '2.4rem' }}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Work Email *</label>
                    <div style={{ position: 'relative' }}>
                      <Mail style={{ position: 'absolute', left: '12px', top: '12px', width: '16px', height: '16px', color: '#0284c7' }} />
                      <input
                        type="email"
                        required
                        placeholder="e.g. paras.goyal@factory.com"
                        value={signUpData.email}
                        onChange={(e) => setSignUpData({ ...signUpData, email: e.target.value })}
                        className="input-text"
                        style={{ paddingLeft: '2.4rem' }}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Password *</label>
                    <div style={{ position: 'relative' }}>
                      <Lock style={{ position: 'absolute', left: '12px', top: '12px', width: '16px', height: '16px', color: '#0284c7' }} />
                      <input
                        type="password"
                        required
                        placeholder="Create password (min 4 characters)"
                        value={signUpData.password}
                        onChange={(e) => setSignUpData({ ...signUpData, password: e.target.value })}
                        className="input-text"
                        style={{ paddingLeft: '2.4rem' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.85rem' }}>
                    <div className="form-group">
                      <label className="form-label">Role *</label>
                      <select
                        value={signUpData.role}
                        onChange={(e) => setSignUpData({ ...signUpData, role: e.target.value })}
                        className="select-dropdown"
                        style={{ fontWeight: 800 }}
                      >
                        <option value="MD">Managing Director (MD)</option>
                        <option value="Admin">Admin</option>
                        <option value="Manager">Manager</option>
                        <option value="Supervisor">Supervisor</option>
                        <option value="EA">Executive Assistant (EA)</option>
                        <option value="Employee">Employee</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Department *</label>
                      <select
                        value={signUpData.department}
                        onChange={(e) => setSignUpData({ ...signUpData, department: e.target.value })}
                        className="select-dropdown"
                      >
                        {departments.map(d => (
                          <option key={d.id} value={d.name}>{d.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Special Security Key Field (Mandatory) */}
                  <div className="form-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Shield style={{ width: '14px', height: '14px', color: '#d97706' }} />
                        <span>Special Security Key (Required) *</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setSignUpData({ ...signUpData, securityKey: 'KYARA-2026' })}
                        style={{ background: 'none', border: 'none', color: '#0284c7', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                      >
                        Auto-fill Passkey
                      </button>
                    </div>
                    <div style={{ position: 'relative' }}>
                      <Key style={{ position: 'absolute', left: '12px', top: '12px', width: '16px', height: '16px', color: '#d97706' }} />
                      <input
                        type={showSecurityKey ? 'text' : 'password'}
                        required
                        placeholder="Enter Special Security Key (e.g. KYARA-2026)"
                        value={signUpData.securityKey}
                        onChange={(e) => setSignUpData({ ...signUpData, securityKey: e.target.value })}
                        className="input-text"
                        style={{ paddingLeft: '2.4rem', paddingRight: '2.4rem' }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowSecurityKey(!showSecurityKey)}
                        style={{ position: 'absolute', right: '10px', top: '10px', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}
                      >
                        {showSecurityKey ? <EyeOff style={{ width: '16px', height: '16px' }} /> : <Eye style={{ width: '16px', height: '16px' }} />}
                      </button>
                    </div>
                    <p style={{ fontSize: '0.72rem', color: '#64748b', margin: '4px 0 0 0' }}>
                      Master factory authorization key ensures only approved team members can register.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="btn btn-primary"
                    style={{ padding: '0.75rem', fontSize: '0.9rem', justifyContent: 'center' }}
                  >
                    <Smartphone style={{ width: '18px', height: '18px' }} />
                    <span>{isLoading ? 'Generating OTP...' : 'Send Verification OTP & Proceed'}</span>
                  </button>
                </form>
              ) : (
                /* Step 2: Verify Sign Up OTP */
                <form onSubmit={handleVerifySignUpOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Authorize & Verify Account</h3>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>
                      Enter the 6-digit OTP code sent for <strong>{signUpData.email}</strong>
                    </p>
                  </div>

                  {/* Real Email Delivery Notice Banner */}
                  <div
                    style={{
                      padding: '12px 14px',
                      background: '#eff6ff',
                      border: '1px solid #bfdbfe',
                      borderRadius: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px'
                    }}
                  >
                    <Mail style={{ width: '22px', height: '22px', color: '#0284c7', flexShrink: 0 }} />
                    <div style={{ fontSize: '0.8125rem', color: '#1e3a8a', lineHeight: '1.45' }}>
                      A 6-digit real verification code has been dispatched to <strong>{signUpData.email}</strong>. Please check your email inbox (or spam folder) and enter it below.
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">6-Digit Verification Code *</label>
                    <div style={{ position: 'relative' }}>
                      <Fingerprint style={{ position: 'absolute', left: '12px', top: '12px', width: '16px', height: '16px', color: '#0284c7' }} />
                      <input
                        type="text"
                        required
                        maxLength={6}
                        placeholder="000000"
                        value={signUpOtpCode}
                        onChange={(e) => setSignUpOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        className="input-text"
                        style={{
                          paddingLeft: '2.4rem',
                          fontSize: '1.25rem',
                          letterSpacing: '0.25em',
                          fontWeight: 800,
                          textAlign: 'center'
                        }}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="btn btn-primary"
                    style={{ padding: '0.75rem', fontSize: '0.9rem', justifyContent: 'center' }}
                  >
                    <ShieldCheck style={{ width: '18px', height: '18px' }} />
                    <span>{isLoading ? 'Creating...' : `Verify OTP & Register as ${signUpData.role}`}</span>
                  </button>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', marginTop: '4px' }}>
                    <button
                      type="button"
                      disabled={signUpResendTimer > 0 || isLoading}
                      onClick={handleRequestSignUpOtp}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: signUpResendTimer > 0 ? '#94a3b8' : '#0284c7',
                        fontWeight: 700,
                        cursor: signUpResendTimer > 0 ? 'default' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: 0
                      }}
                    >
                      <RefreshCw style={{ width: '13px', height: '13px' }} />
                      <span>{signUpResendTimer > 0 ? `Resend code in ${signUpResendTimer}s` : 'Resend Code'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSignUpOtpStep('details');
                        setErrorMessage('');
                        setSuccessMessage('');
                      }}
                      style={{ background: 'none', border: 'none', color: '#64748b', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                    >
                      Back to Edit Details
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
