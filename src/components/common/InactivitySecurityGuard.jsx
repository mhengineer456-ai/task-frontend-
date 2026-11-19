import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useTaskContext } from '../../context/TaskContext';
import { ShieldAlert, Clock, LogOut, CheckCircle2 } from 'lucide-react';

const INACTIVITY_TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes total
const WARNING_TIMEOUT_MS = 14 * 60 * 1000;   // Warn at 14 minutes (60 seconds countdown)

export default function InactivitySecurityGuard() {
  const { isAuthenticated, logout } = useTaskContext();
  const [showWarning, setShowWarning] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(60);

  const lastActivityRef = useRef(Date.now());
  const checkIntervalRef = useRef(null);
  const countdownIntervalRef = useRef(null);

  const resetTimer = useCallback(() => {
    lastActivityRef.current = Date.now();
    if (showWarning) {
      setShowWarning(false);
      setSecondsRemaining(60);
    }
  }, [showWarning]);

  // Track user activity across window events
  useEffect(() => {
    if (!isAuthenticated) return;

    const activityEvents = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'click'];
    
    // Throttle activity recording to once every 2 seconds
    let lastRecorded = 0;
    const handleUserActivity = () => {
      const now = Date.now();
      if (now - lastRecorded > 2000) {
        lastRecorded = now;
        if (!showWarning) {
          lastActivityRef.current = now;
        }
      }
    };

    activityEvents.forEach(evt => window.addEventListener(evt, handleUserActivity, { passive: true }));

    // Regular interval to inspect idle time
    checkIntervalRef.current = setInterval(() => {
      const idleTime = Date.now() - lastActivityRef.current;

      if (idleTime >= INACTIVITY_TIMEOUT_MS) {
        // Exceeded 15 minutes -> Secure immediate logout
        clearInterval(checkIntervalRef.current);
        clearInterval(countdownIntervalRef.current);
        setShowWarning(false);
        try {
          sessionStorage.setItem('taskpulse_logout_reason', 'Session terminated due to 15 minutes of inactivity.');
        } catch (e) {}
        logout();
      } else if (idleTime >= WARNING_TIMEOUT_MS && !showWarning) {
        // Reached 14 minutes -> Trigger warning modal
        const remaining = Math.max(0, Math.ceil((INACTIVITY_TIMEOUT_MS - idleTime) / 1000));
        setSecondsRemaining(remaining);
        setShowWarning(true);
      }
    }, 1000);

    return () => {
      activityEvents.forEach(evt => window.removeEventListener(evt, handleUserActivity));
      if (checkIntervalRef.current) clearInterval(checkIntervalRef.current);
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    };
  }, [isAuthenticated, showWarning, logout]);

  // Handle active countdown when warning dialog is visible
  useEffect(() => {
    if (!showWarning) {
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
      return;
    }

    countdownIntervalRef.current = setInterval(() => {
      setSecondsRemaining(prev => {
        if (prev <= 1) {
          clearInterval(countdownIntervalRef.current);
          try {
            sessionStorage.setItem('taskpulse_logout_reason', 'Session terminated due to 15 minutes of inactivity.');
          } catch (e) {}
          logout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    };
  }, [showWarning, logout]);

  if (!isAuthenticated || !showWarning) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-fadeIn">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative text-center">
        {/* Security Badge */}
        <div className="mx-auto w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center mb-5">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
          Session Security Timeout
        </h3>

        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          You have been inactive for 14 minutes. For enterprise factory data security, your session will automatically lock out in:
        </p>

        {/* Countdown Ring / Box */}
        <div className="my-6 py-4 px-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-3">
          <Clock className="w-5 h-5 text-amber-500 animate-pulse" />
          <span className="text-3xl font-extrabold text-amber-600 dark:text-amber-400 font-mono">
            00:{secondsRemaining < 10 ? `0${secondsRemaining}` : secondsRemaining}
          </span>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            sec remaining
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          <button
            type="button"
            onClick={resetTimer}
            className="flex-1 py-3 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            I'm Still Active
          </button>

          <button
            type="button"
            onClick={() => {
              setShowWarning(false);
              logout();
            }}
            className="py-3 px-5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-sm transition-colors flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>

        <div className="mt-5 text-xs text-slate-500 dark:text-slate-400">
          Factory Suite Pro Security Protocol • ISO 27001 Compliant
        </div>
      </div>
    </div>
  );
}
