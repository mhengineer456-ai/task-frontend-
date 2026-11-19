import React, { useMemo } from 'react';
import {
  FileText,
  FileSpreadsheet,
  Download,
  Clock,
  CheckCircle2,
  Truck,
  Package,
  Layers,
  Sparkles,
  Info
} from 'lucide-react';
import { BASE_URL } from '../../api/apiClient';

/**
 * DailyReportsChatCard
 * Renders the Daily Morning Reports briefing card DIRECTLY inside the chat stream.
 * Displays all 3 automated daily factory briefings with instant PDF & Excel download actions.
 */
export default function DailyReportsChatCard() {
  const todayStr = useMemo(() => {
    const d = new Date();
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  }, []);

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
    const clean = path.replace(/^\/api\/?/i, '');
    const url = `${BASE_URL}/${clean}`;
    if (!token) return url;
    return `${url}${url.includes('?') ? '&' : '?'}token=${encodeURIComponent(token)}`;
  };

  const reports = useMemo(() => [
    {
      id: 'briefing-1',
      title: 'Daily Outward Dispatch Manifest (Yesterday)',
      badge: `MORNING BRIEFING #1 • 08:30 AM IST • Date: ${yesterdayStr}`,
      description: `Yesterday (${yesterdayStr}) complete closed outward bills summary, party distributions, total quantities, and set dispatches.`,
      icon: Truck,
      iconColor: '#2563EB',
      iconBg: '#EFF6FF',
      pdfUrl: withToken('chat/pdf/dispatch-summary?date=yesterday'),
      excelUrl: withToken('chat/excel/dispatch-summary?date=yesterday'),
      pdfName: `Daily_Dispatch_Summary_${yesterdayIso}.pdf`,
      excelName: `Daily_Dispatch_Summary_${yesterdayIso}.xlsx`
    },
    {
      id: 'briefing-2',
      title: 'Packed Goods Awaiting Dispatch (Zero Dispatch)',
      badge: 'MORNING BRIEFING #2 • 08:30 AM IST',
      description: 'Audit reconciliation of finished goods packed in warehouse with 0 outward dispatch entries, filtered season-wise (Winter lots on top rows, Summer lots next).',
      icon: Package,
      iconColor: '#059669',
      iconBg: '#ECFDF5',
      pdfUrl: withToken('chat/pdf/packed-awaiting-dispatch'),
      excelUrl: withToken('chat/excel/packed-awaiting-dispatch'),
      pdfName: `Packed_Awaiting_Dispatch_${new Date().toISOString().slice(0, 10)}.pdf`,
      excelName: `Packed_Awaiting_Dispatch_${new Date().toISOString().slice(0, 10)}.xlsx`
    }
  ], [token, yesterdayStr, yesterdayIso]);

  return (
    <div
      style={{
        margin: '10px 0 6px 0',
        borderRadius: '16px',
        border: '1px solid #BAE6FD',
        background: '#FFFFFF',
        boxShadow: '0 4px 18px rgba(14, 165, 233, 0.08), 0 1px 4px rgba(0,0,0,0.04)',
        overflow: 'hidden',
        width: '100%',
        maxWidth: '560px',
        boxSizing: 'border-box'
      }}
    >
      {/* 1. Header: Dark Navy Enterprise Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
          color: '#FFFFFF',
          padding: '14px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}
      >
        <div
          style={{
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #0284C7 0%, #38BDF8 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            flexShrink: 0,
            boxShadow: '0 2px 8px rgba(2, 132, 199, 0.35)'
          }}
        >
          <FileText style={{ width: '20px', height: '20px' }} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '1.02rem', fontWeight: 800, letterSpacing: '-0.2px', color: '#FFFFFF' }}>
              Daily Morning Reports
            </span>
            <span
              style={{
                fontSize: '0.62rem',
                fontWeight: 800,
                padding: '2px 8px',
                borderRadius: '99px',
                background: '#0284C7',
                color: '#FFFFFF',
                letterSpacing: '0.6px'
              }}
            >
              AUTOMATED
            </span>
          </div>
          <div style={{ fontSize: '0.74rem', color: '#94A3B8', marginTop: '2px' }}>
            Auto-generated daily briefings • {todayStr}
          </div>
        </div>
      </div>

      {/* 2. Delivery Routine Sub-Header */}
      <div
        style={{
          background: '#F0F9FF',
          borderBottom: '1px solid #BAE6FD',
          padding: '8px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '0.74rem',
          color: '#0369A1'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Clock style={{ width: '13px', height: '13px', color: '#0284C7' }} />
          <span style={{ fontWeight: 600 }}>Delivery Schedule: Daily 08:30 AM IST</span>
        </div>
        <span style={{ fontWeight: 700, color: '#059669', fontSize: '0.72rem' }}>
          Active Routine
        </span>
      </div>

      {/* 3. Narrative Explanation */}
      <div style={{ padding: '12px 16px 4px 16px', fontSize: '0.78rem', color: '#475569', lineHeight: 1.45 }}>
        Har subah system ye factory reports automatically prepare karta hai:
      </div>

      {/* 4. List of 3 Morning Briefing Cards */}
      <div style={{ padding: '8px 14px 14px 14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {reports.map((item) => {
          const IconComp = item.icon;
          return (
            <div
              key={item.id}
              style={{
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                padding: '12px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                transition: 'border-color 0.15s ease'
              }}
            >
              {/* Badge & Status row */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.64rem', fontWeight: 800, color: item.iconColor, letterSpacing: '0.4px', textTransform: 'uppercase' }}>
                  {item.badge}
                </span>
                <span
                  style={{
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    padding: '1px 7px',
                    borderRadius: '99px',
                    background: '#ECFDF5',
                    color: '#059669',
                    border: '1px solid #A7F3D0'
                  }}
                >
                  Ready
                </span>
              </div>

              {/* Title & Icon row */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '6px' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    background: item.iconBg,
                    color: item.iconColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <IconComp style={{ width: '17px', height: '17px' }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.86rem', fontWeight: 800, color: '#0F172A', lineHeight: 1.3 }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#64748B', lineHeight: 1.4, marginTop: '2px' }}>
                    {item.description}
                  </div>
                </div>
              </div>

              {/* Action Buttons: Download PDF & Download Excel */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '10px', flexWrap: 'wrap' }}>
                <a
                  href={item.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={item.pdfName}
                  style={{
                    flex: '1 1 140px',
                    display: 'inline-flex',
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
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                  }}
                >
                  <Download style={{ width: '13px', height: '13px' }} />
                  <span>Download PDF</span>
                </a>

                <a
                  href={item.excelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={item.excelName}
                  style={{
                    flex: '1 1 140px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    background: '#F0FDF4',
                    border: '1px solid #86EFAC',
                    color: '#15803D',
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    textDecoration: 'none'
                  }}
                >
                  <FileSpreadsheet style={{ width: '13px', height: '13px', color: '#16A34A' }} />
                  <span>Download Excel</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* 5. Footer info */}
      <div
        style={{
          padding: '8px 16px',
          background: '#F8FAFC',
          borderTop: '1px solid #E2E8F0',
          fontSize: '0.7rem',
          color: '#64748B',
          textAlign: 'center'
        }}
      >
        Reports auto-sync with verified Factory Suite Pro live records.
      </div>
    </div>
  );
}
