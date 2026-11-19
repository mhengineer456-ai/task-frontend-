import React, { useState, useMemo } from 'react';
import {
  FileText,
  FileSpreadsheet,
  Download,
  Clock,
  Calendar,
  CheckCircle2,
  Sparkles,
  X,
  Truck,
  Package,
  Layers,
  ArrowRight,
  TrendingUp,
  Info
} from 'lucide-react';
import { BASE_URL } from '../../api/apiClient';

/**
 * Daily Automated Reports Modal
 * Displays the morning auto-generated factory briefing reports (2-3 daily reports)
 * with instant PDF and Excel (.xlsx) download actions.
 */
export default function DailyReportsModal({ isOpen, onClose }) {
  const [selectedCategory, setSelectedCategory] = useState('all'); // 'all' | 'dispatch' | 'godown' | 'production'

  const todayStr = useMemo(() => {
    const d = new Date();
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  }, []);

  // Yesterday date resolution for daily outward closed reports
  const yesterdayStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  }, []);

  const yesterdayIso = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${year}-${month}-${day}`;
  }, []);

  const token = typeof window !== 'undefined' ? localStorage.getItem('taskpulse_auth_token') : null;

  const withToken = (path) => {
    const url = `${BASE_URL}/${path.replace(/^\/api\/?/i, '')}`;
    if (!token) return url;
    return `${url}${url.includes('?') ? '&' : '?'}token=${encodeURIComponent(token)}`;
  };

  // Pre-configured 2-3 Morning Daily Reports slots (modular for future report types)
  const dailyReportsList = useMemo(() => [
    {
      id: 'rep-dispatch-daily',
      title: 'Daily Outward Dispatch Manifest (Yesterday)',
      category: 'dispatch',
      badge: 'Morning Briefing #1',
      scheduleTime: '08:30 AM IST',
      targetDate: yesterdayStr,
      description: `Yesterday (${yesterdayStr}) complete closed outward bills summary, party distributions, total quantities, and set dispatches.`,
      pdfUrl: withToken('chat/pdf/dispatch-summary?date=yesterday'),
      excelUrl: withToken('chat/excel/dispatch-summary?date=yesterday'),
      pdfName: `Daily_Dispatch_Summary_${yesterdayIso}.pdf`,
      excelName: `Daily_Dispatch_Summary_${yesterdayIso}.xlsx`,
      icon: Truck,
      iconColor: '#2563EB',
      iconBg: '#EFF6FF',
      status: 'Ready'
    },
    {
      id: 'rep-packed-zero-dispatch',
      title: 'Packed Goods Awaiting Dispatch (Zero Dispatch)',
      category: 'godown',
      badge: 'Morning Briefing #2',
      scheduleTime: '08:30 AM IST',
      description: 'Audit reconciliation of finished goods packed in warehouse with 0 outward dispatch entries, filtered season-wise (Winter lots on top rows, Summer lots next).',
      pdfUrl: withToken('chat/pdf/packed-awaiting-dispatch'),
      excelUrl: withToken('chat/excel/packed-awaiting-dispatch'),
      pdfName: `Packed_Awaiting_Dispatch_${new Date().toISOString().slice(0, 10)}.pdf`,
      excelName: `Packed_Awaiting_Dispatch_${new Date().toISOString().slice(0, 10)}.xlsx`,
      icon: Package,
      iconColor: '#059669',
      iconBg: '#ECFDF5',
      status: 'Ready'
    }
  ], [token]);

  const filteredReports = useMemo(() => {
    if (selectedCategory === 'all') return dailyReportsList;
    return dailyReportsList.filter(r => r.category === selectedCategory);
  }, [selectedCategory, dailyReportsList]);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(6px)',
        padding: '16px',
        animation: 'fadeIn 0.2s ease-out'
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '560px',
          maxHeight: '88vh',
          background: '#FFFFFF',
          borderRadius: '18px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          border: '1px solid #E2E8F0',
          animation: 'slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        {/* Modal Header */}
        <div
          style={{
            padding: '18px 20px',
            background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid #334155'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #0284C7 0%, #0369A1 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(2, 132, 199, 0.3)'
              }}
            >
              <FileText style={{ width: '22px', height: '22px', color: '#FFFFFF' }} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, letterSpacing: '-0.01em' }}>
                  Daily Morning Reports
                </h3>
                <span
                  style={{
                    fontSize: '0.62rem',
                    fontWeight: 700,
                    background: '#0284C7',
                    color: '#FFFFFF',
                    padding: '2px 7px',
                    borderRadius: '20px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em'
                  }}
                >
                  Automated
                </span>
              </div>
              <p style={{ margin: '2px 0 0', fontSize: '0.72rem', color: '#94A3B8' }}>
                Auto-generated daily briefings • {todayStr}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              border: 'none',
              borderRadius: '8px',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#94A3B8',
              transition: 'background 0.15s ease'
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'; e.currentTarget.style.color = '#FFFFFF'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'; e.currentTarget.style.color = '#94A3B8'; }}
          >
            <X style={{ width: '18px', height: '18px' }} />
          </button>
        </div>

        {/* Schedule Info Ribbon */}
        <div
          style={{
            padding: '10px 18px',
            background: '#F8FAFC',
            borderBottom: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.75rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#475569', fontWeight: 600 }}>
            <Clock style={{ width: '14px', height: '14px', color: '#0284C7' }} />
            <span>Delivery Schedule: <strong>Daily 08:30 AM IST</strong></span>
          </div>
          <span style={{ fontSize: '0.68rem', color: '#059669', background: '#ECFDF5', padding: '2px 8px', borderRadius: '12px', fontWeight: 700 }}>
            Active Routine
          </span>
        </div>

        {/* Modal Body / Report Cards */}
        <div style={{ padding: '16px 18px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Info style={{ width: '14px', height: '14px', color: '#64748B' }} />
            <span>Har subah system ye factory reports automatically prepare karta hai:</span>
          </div>

          {filteredReports.map((rep) => {
            const IconComponent = rep.icon;
            return (
              <div
                key={rep.id}
                style={{
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  padding: '14px',
                  background: '#FFFFFF',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  transition: 'border-color 0.15s ease, box-shadow 0.15s ease'
                }}
              >
                {/* Top Info */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '10px',
                        background: rep.iconBg,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      <IconComponent style={{ width: '18px', height: '18px', color: rep.iconColor }} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#0284C7', textTransform: 'uppercase' }}>
                          {rep.badge}
                        </span>
                        <span style={{ fontSize: '0.65rem', color: '#94A3B8' }}>•</span>
                        <span style={{ fontSize: '0.65rem', color: '#64748B', fontWeight: 600 }}>
                          {rep.scheduleTime}
                        </span>
                        {rep.targetDate && (
                          <>
                            <span style={{ fontSize: '0.65rem', color: '#94A3B8' }}>•</span>
                            <span style={{ fontSize: '0.65rem', color: '#0369A1', fontWeight: 700, background: '#E0F2FE', padding: '1px 6px', borderRadius: '4px' }}>
                              Date: {rep.targetDate}
                            </span>
                          </>
                        )}
                      </div>
                      <h4 style={{ margin: '2px 0 0', fontSize: '0.88rem', fontWeight: 800, color: '#0F172A' }}>
                        {rep.title}
                      </h4>
                    </div>
                  </div>

                  <span
                    style={{
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      color: '#059669',
                      background: '#ECFDF5',
                      padding: '2px 8px',
                      borderRadius: '8px',
                      flexShrink: 0
                    }}
                  >
                    {rep.status}
                  </span>
                </div>

                {/* Description */}
                <p style={{ margin: 0, fontSize: '0.74rem', color: '#64748B', lineHeight: '1.4' }}>
                  {rep.description}
                </p>

                {/* Download Actions */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    paddingTop: '6px',
                    borderTop: '1px solid #F1F5F9'
                  }}
                >
                  <a
                    href={rep.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download={rep.pdfName}
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      background: '#0F172A',
                      color: '#FFFFFF',
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      textDecoration: 'none',
                      transition: 'background 0.15s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#1E293B'}
                    onMouseLeave={(e) => e.currentTarget.style.background = '#0F172A'}
                  >
                    <Download style={{ width: '12px', height: '12px' }} />
                    <span>Download PDF</span>
                  </a>

                  <a
                    href={rep.excelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download={rep.excelName}
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      background: '#ECFDF5',
                      color: '#047857',
                      border: '1px solid #A7F3D0',
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      textDecoration: 'none',
                      transition: 'background 0.15s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#D1FAE5'}
                    onMouseLeave={(e) => e.currentTarget.style.background = '#ECFDF5'}
                  >
                    <FileSpreadsheet style={{ width: '12px', height: '12px', color: '#059669' }} />
                    <span>Download Excel</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Modal Footer Note */}
        <div
          style={{
            padding: '12px 18px',
            background: '#F8FAFC',
            borderTop: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.7rem',
            color: '#64748B'
          }}
        >
          <span>Reports auto-sync with latest Factory Suite Pro live sheets.</span>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: '#E2E8F0',
              border: 'none',
              padding: '5px 12px',
              borderRadius: '6px',
              fontSize: '0.72rem',
              fontWeight: 700,
              color: '#334155',
              cursor: 'pointer'
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
