import React, { useState, useMemo } from 'react';
import { BASE_URL } from '../../api/apiClient';
import {
  Sparkles,
  Scissors,
  Copy,
  Check,
  Search,
  LayoutGrid,
  Table as TableIcon,
  Tag,
  FileText,
  FileSpreadsheet,
  Trash2,
  Download
} from 'lucide-react';
import AiMarkdownRenderer from './AiMarkdownRenderer';
import AiResponseActions from './AiResponseActions';
import AiFollowupChips from './AiFollowupChips';
import DailyReportsChatCard from './DailyReportsChatCard';

/**
 * PulseBotMessageRenderer - Enterprise Modern AI Assistant Presentation Engine
 * 
 * Provides:
 * 1. Clean Markdown rendering (Headings H1-H4, Paragraphs, Lists, Callouts, Blockquotes, Math)
 * 2. Dark syntax-highlighted code editor with copy button & language badge
 * 3. Responsive, high-contrast tables with alignment, hover, and horizontal scroll
 * 4. Interactive message actions (Copy, Like, Dislike, Regenerate, Read Aloud, Share)
 * 5. Contextual follow-up suggestions (2-3 clickable smart questions)
 * 6. Preserved specialized Factory Suite intelligence (Production lots, KPI breakdown cards, PDF exports)
 * 7. Mobile and Desktop responsive visual presentation
 */

export default function PulseBotMessageRenderer({
  text,
  isSelf = false,
  pdfInfo = null,
  customFollowups = null,
  onImageClick = null,
  onSendFollowup = null,
  onDelete = null,
  onRegenerate = null,
  isStreaming = false,
  messageId = null
}) {
  const [copiedLotId, setCopiedLotId] = useState(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [lotSearch, setLotSearch] = useState('');
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'cards'

  // Clean and normalize broken markdown bold syntax before parsing
  const normalizedText = useMemo(() => {
    if (!text || typeof text !== 'string') return '';
    return text
      // Fix **Key: ** Val -> **Key**: Val
      .replace(/\*\*([^*:\n]+?):\s*\*\*/g, '**$1:**')
      // Fix **Key : ** -> **Key:**
      .replace(/\*\*([^*:\n]+?)\s*:\s*\*\*/g, '**$1:**')
      // Normalize lot header bullets
      .replace(/^(\d+)\.\s+\*\*Lot\s+(\d+)\*\*/gm, '$1. Lot $2');
  }, [text]);

  const isDailyReports = useMemo(() => {
    if (!text || typeof text !== 'string') return false;
    return text.includes('[DAILY_MORNING_REPORTS]') ||
      (text.toLowerCase().includes('daily morning reports') && text.toLowerCase().includes('briefing'));
  }, [text]);

  // Parse text to identify if this is a specialized factory multi-lot pipeline
  const parsedData = useMemo(() => {
    if (!normalizedText) return { isFactoryLotReport: false, intro: '', kpis: null, lots: [], outro: '', fullText: '' };

    const textToClean = normalizedText.replace(/\[DAILY_MORNING_REPORTS\]/g, '').trim();
    const lines = textToClean.split('\n');
    const introLines = [];
    const kpiItems = [];
    const lotItems = [];
    const outroLines = [];
    let state = 'intro';

    // Regex for lot line e.g.:
    // "1. Lot 61271: JO-1514 | LOWER (REGULAR) | Fabric: MH FLEECE | Qty: 12 SETS | Emb: NA"
    const lotLineRegex = /^\s*(\d+)\.\s+(?:Lot\s*[:#-]?\s*(\w+)|(\w+))\s*[:|-]\s*(.+)$/i;

    // Regex for KPI summary bullets e.g.:
    // "• **Total Master Orders:** 331 Lots" or "• **Cut Complete: ** 290 Lots"
    const kpiBulletRegex = /^\s*[*•-]\s*[*]*\s*(Total[^:*]+|Cut[^:*]+|Cancelled[^:*]+|Cutting[^:*]+|Pending[^:*]+|WIP[^:*]+|Barcode[^:*]+|Print[^:*]+)[*]*\s*:\s*[*]*\s*(.+)$/i;

    // Count lot lines to verify if this is actually a structured multi-lot factory report
    let lotLineCount = 0;
    lines.forEach(l => {
      if (lotLineRegex.test(l.trim())) lotLineCount++;
    });

    // If less than 2 lot lines, treat as standard conversational markdown
    if (lotLineCount < 2) {
      return {
        isFactoryLotReport: false,
        intro: '',
        kpis: null,
        lots: [],
        outro: '',
        fullText: textToClean
      };
    }

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();

      // Check for KPI summary line
      const kpiMatch = trimmed.match(kpiBulletRegex);
      if (kpiMatch) {
        state = 'kpi';
        const label = kpiMatch[1].replace(/[*_#]/g, '').trim();
        let valueWithSub = kpiMatch[2].replace(/[*_#]/g, '').trim();
        valueWithSub = valueWithSub.replace(/^[:* ]+|[:* ]+$/g, '').trim();

        const parenMatch = valueWithSub.match(/^([^(]+)(?:\(([^)]+)\))?/);
        const count = parenMatch ? parenMatch[1].trim() : valueWithSub;
        const sub = parenMatch && parenMatch[2] ? parenMatch[2].trim() : '';

        kpiItems.push({ label, count, sub, raw: trimmed });
        continue;
      }

      // Check for Lot Specification Line
      const lotMatch = trimmed.match(lotLineRegex);
      if (lotMatch) {
        state = 'lots';
        const idx = lotMatch[1];
        const lotNum = lotMatch[2] || lotMatch[3];
        const rest = lotMatch[4];

        const pipes = rest.split('|').map(s => s.trim()).filter(Boolean);

        let jo = '';
        let item = '';
        let fabric = '';
        let qty = '';
        let emb = '';
        let barcode = '';
        let note = '';

        if (pipes.length >= 2) {
          pipes.forEach(p => {
            if (/^JO[-_\s]*\d+/i.test(p)) {
              jo = p;
            } else if (/^fabric\s*:/i.test(p)) {
              fabric = p.replace(/^fabric\s*:\s*/i, '').trim();
            } else if (/^(?:qty|quantity)\s*:/i.test(p)) {
              qty = p.replace(/^(?:qty|quantity)\s*:\s*/i, '').trim();
            } else if (/^(?:emb|embroidery)\s*:/i.test(p)) {
              emb = p.replace(/^(?:emb|embroidery)\s*:\s*/i, '').trim();
            } else if (/^(?:barcode|bar\s*code)\s*:/i.test(p)) {
              barcode = p.replace(/^(?:barcode|bar\s*code)\s*:\s*/i, '').trim();
            } else if (!item) {
              item = p;
            } else {
              note = (note ? note + ' • ' : '') + p;
            }
          });
        } else {
          item = rest;
        }

        lotItems.push({
          index: idx,
          lot: lotNum,
          jo: jo || 'JO-Pending',
          item: item || 'Garment Lot',
          fabric: fabric || 'Standard Fabric',
          qty: qty || 'Standard Batch',
          emb: emb || 'NA',
          barcode: barcode || '',
          note
        });
        continue;
      }

      if (state === 'kpi' && trimmed) {
        state = 'mid';
      }

      if (state === 'lots' && trimmed && !lotMatch) {
        state = 'outro';
      }

      if (state === 'intro' || state === 'mid') {
        introLines.push(line);
      } else if (state === 'outro') {
        outroLines.push(line);
      }
    }

    return {
      isFactoryLotReport: true,
      intro: introLines.join('\n').trim(),
      kpis: kpiItems.length >= 2 ? kpiItems : null,
      lots: lotItems,
      outro: outroLines.join('\n').trim(),
      fullText: textToClean
    };
  }, [normalizedText]);

  // Filtered lots for interactive search
  const filteredLots = useMemo(() => {
    if (!parsedData.lots || parsedData.lots.length === 0) return [];
    const q = lotSearch.toLowerCase().trim();
    if (!q) return parsedData.lots;
    return parsedData.lots.filter(l =>
      l.lot.toLowerCase().includes(q) ||
      l.jo.toLowerCase().includes(q) ||
      l.item.toLowerCase().includes(q) ||
      l.fabric.toLowerCase().includes(q) ||
      l.emb.toLowerCase().includes(q) ||
      (l.barcode && l.barcode.toLowerCase().includes(q))
    );
  }, [parsedData.lots, lotSearch]);

  const isBarcodePipeline = useMemo(() => {
    if (parsedData.lots && parsedData.lots.some(l => l.barcode || (l.note && /barcode/i.test(l.note)))) return true;
    if (/barcode/i.test(normalizedText) && /print|pending|unprinted/i.test(normalizedText)) return true;
    return false;
  }, [parsedData.lots, normalizedText]);

  const pdfDownloadHref = useMemo(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('taskpulse_auth_token') : null;
    const withToken = (u) => {
      if (!u || !token || u.includes('token=')) return u;
      return `${u}${u.includes('?') ? '&' : '?'}token=${encodeURIComponent(token)}`;
    };

    if (pdfInfo?.downloadUrl) {
      let url = pdfInfo.downloadUrl;
      if (url.includes('localhost:5000')) {
        url = url.replace(/^https?:\/\/localhost:5000\/api/i, BASE_URL).replace(/^https?:\/\/localhost:5000/i, BASE_URL);
      }
      if (url.startsWith('http')) return withToken(url);
      const cleanPath = url.replace(/^\/api\/?/i, '');
      return withToken(`${BASE_URL}/${cleanPath}`);
    }
    if (isBarcodePipeline) {
      return withToken(`${BASE_URL}/chat/pdf/cut-lots-barcode-pending`);
    }
    return withToken(`${BASE_URL}/chat/pdf/uncut-lots-pending`);
  }, [pdfInfo, isBarcodePipeline]);

  const excelDownloadHref = useMemo(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('taskpulse_auth_token') : null;
    const withToken = (u) => {
      if (!u || !token || u.includes('token=')) return u;
      return `${u}${u.includes('?') ? '&' : '?'}token=${encodeURIComponent(token)}`;
    };

    let rawUrl = pdfInfo?.excelUrl;
    if (!rawUrl && pdfInfo?.downloadUrl) {
      if (pdfInfo.downloadUrl.includes('/chat/pdf/packed-') || pdfInfo.downloadUrl.includes('/chat/pdf/dispatch-summary')) {
        rawUrl = pdfInfo.downloadUrl.replace('/pdf/', '/excel/');
      } else if (pdfInfo.downloadUrl.includes('/pdf/')) {
        rawUrl = pdfInfo.downloadUrl.includes('?') ? `${pdfInfo.downloadUrl}&format=excel` : `${pdfInfo.downloadUrl}?format=excel`;
      }
    }
    if (!rawUrl) return null;
    let url = rawUrl;
    if (url.includes('localhost:5000')) {
      url = url.replace(/^https?:\/\/localhost:5000\/api/i, BASE_URL).replace(/^https?:\/\/localhost:5000/i, BASE_URL);
    }
    if (url.startsWith('http')) return withToken(url);
    const cleanPath = url.replace(/^\/api\/?/i, '');
    return withToken(`${BASE_URL}/${cleanPath}`);
  }, [pdfInfo]);

  const tallyPdfDownloadHref = useMemo(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('taskpulse_auth_token') : null;
    const withToken = (u) => {
      if (!u || !token || u.includes('token=')) return u;
      return `${u}${u.includes('?') ? '&' : '?'}token=${encodeURIComponent(token)}`;
    };

    let rawUrl = pdfInfo?.tallyUrl;
    if (!rawUrl && pdfInfo?.downloadUrl && (
      pdfInfo.downloadUrl.includes('/pdf/packed-partial-dispatch') ||
      pdfInfo.downloadUrl.includes('/pdf/packed-awaiting-dispatch')
    )) {
      rawUrl = pdfInfo.downloadUrl.includes('?')
        ? `${pdfInfo.downloadUrl}&format=tally`
        : `${pdfInfo.downloadUrl}?format=tally`;
    }
    if (!rawUrl) return null;
    let url = rawUrl;
    if (url.includes('localhost:5000')) {
      url = url.replace(/^https?:\/\/localhost:5000\/api/i, BASE_URL).replace(/^https?:\/\/localhost:5000/i, BASE_URL);
    }
    if (url.startsWith('http')) return withToken(url);
    const cleanPath = url.replace(/^\/api\/?/i, '');
    return withToken(`${BASE_URL}/${cleanPath}`);
  }, [pdfInfo]);

  const handleCopyLot = (lotObj) => {
    const barcodePart = lotObj.barcode ? ` | Barcode: ${lotObj.barcode}` : (lotObj.emb && lotObj.emb !== 'NA' ? ` | Emb: ${lotObj.emb}` : '');
    const textToCopy = `Lot ${lotObj.lot}: ${lotObj.jo} | ${lotObj.item} | Fabric: ${lotObj.fabric} | Qty: ${lotObj.qty}${barcodePart}`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedLotId(lotObj.lot);
    setTimeout(() => setCopiedLotId(null), 1800);
  };

  const handleCopyAllLots = () => {
    if (!parsedData.lots || parsedData.lots.length === 0) return;
    const allText = parsedData.lots.map(l => {
      const barcodePart = l.barcode ? ` | Barcode: ${l.barcode}` : (l.emb && l.emb !== 'NA' ? ` | Emb: ${l.emb}` : '');
      return `Lot ${l.lot}: ${l.jo} | ${l.item} | Fabric: ${l.fabric} | Qty: ${l.qty}${barcodePart}`;
    }).join('\n');
    navigator.clipboard.writeText(allText);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  return (
    <div className="pulsebot-response-container">
      {/* CASE A: Specialized Factory Multi-Lot Pipeline Layout */}
      {parsedData.isFactoryLotReport ? (
        <>
          {/* 1. Conversational Intro Section */}
          {parsedData.intro && (
            <div className="pulsebot-intro-text">
              <AiMarkdownRenderer text={parsedData.intro} isStreaming={isStreaming} />
            </div>
          )}

          {/* 2. Executive KPI Breakdown Cards */}
          {parsedData.kpis && parsedData.kpis.length > 0 && (
            <div className="pulsebot-kpi-card">
              <div className="pulsebot-kpi-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div className="pulsebot-kpi-sparkle-box">
                    <Sparkles style={{ width: '15px', height: '15px', color: '#6366f1' }} />
                  </div>
                  <span className="pulsebot-kpi-title">Executive Production Breakdown</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="pulsebot-verified-tag">Verified Factory Floor</span>
                  {onDelete && (
                    <button
                      type="button"
                      onClick={onDelete}
                      className="btn-lot-action"
                      style={{ width: '24px', height: '24px', color: '#ef4444' }}
                      title="Delete this AI message"
                    >
                      <Trash2 style={{ width: '12px', height: '12px' }} />
                    </button>
                  )}
                </div>
              </div>

              <div className="pulsebot-kpi-grid">
                {parsedData.kpis.map((item, idx) => {
                  const lowerLabel = item.label.toLowerCase();
                  let cardStyle = 'kpi-card-blue';

                  if (lowerLabel.includes('cut complete') || lowerLabel.includes('printed (confirmed)') || lowerLabel.includes('completed')) {
                    cardStyle = 'kpi-card-green';
                  } else if (lowerLabel.includes('cancel')) {
                    cardStyle = 'kpi-card-rose';
                  } else if (lowerLabel.includes('print pending') || lowerLabel.includes('barcode print pending')) {
                    cardStyle = 'kpi-card-amber';
                  } else if (lowerLabel.includes('pending') || lowerLabel.includes('uncut') || lowerLabel.includes('not yet generated')) {
                    cardStyle = 'kpi-card-amber';
                  } else if (lowerLabel.includes('barcode')) {
                    cardStyle = 'kpi-card-blue';
                  }

                  return (
                    <div key={idx} className={`pulsebot-kpi-item ${cardStyle}`}>
                      <div className="kpi-item-top">
                        <span className="kpi-item-label">{item.label}</span>
                      </div>
                      <div className="kpi-item-value">{item.count}</div>
                      {item.sub && (
                        <div className="kpi-item-sub">{item.sub}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Structured Lots Table & Specification Cards */}
          {parsedData.lots && parsedData.lots.length > 0 && (
            <div className="pulsebot-lots-wrapper">
              <div className="pulsebot-lots-header">
                <div className="pulsebot-lots-title-box">
                  <div className="pulsebot-lots-icon-box">
                    {isBarcodePipeline ? (
                      <Tag style={{ width: '16px', height: '16px', color: '#0284c7' }} />
                    ) : (
                      <Scissors style={{ width: '16px', height: '16px', color: '#0284c7' }} />
                    )}
                  </div>
                  <div>
                    <h4 className="pulsebot-lots-heading">
                      {isBarcodePipeline ? 'Cut Complete — Barcode Print Pending Pipeline' : 'Uncut / Pending Lots Pipeline'}
                    </h4>
                    <p className="pulsebot-lots-subheading">
                      {isBarcodePipeline
                        ? `${parsedData.lots.length} Cut complete lots awaiting barcode sticker printing`
                        : `${parsedData.lots.length} Lots queued for cutting floor allocation`}
                    </p>
                  </div>
                </div>

                <div className="pulsebot-lots-actions">
                  <div className="pulsebot-lots-search-box">
                    <Search style={{ width: '14px', height: '14px', color: '#94a3b8' }} />
                    <input
                      type="text"
                      placeholder="Filter lots..."
                      value={lotSearch}
                      onChange={(e) => setLotSearch(e.target.value)}
                      className="pulsebot-lots-search-input"
                    />
                  </div>

                  <div className="pulsebot-view-toggle">
                    <button
                      type="button"
                      onClick={() => setViewMode('table')}
                      className={`view-toggle-btn ${viewMode === 'table' ? 'active' : ''}`}
                      title="Table View"
                    >
                      <TableIcon style={{ width: '13px', height: '13px' }} />
                      <span className="toggle-label-desktop">Table</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('cards')}
                      className={`view-toggle-btn ${viewMode === 'cards' ? 'active' : ''}`}
                      title="Cards View"
                    >
                      <LayoutGrid style={{ width: '13px', height: '13px' }} />
                      <span className="toggle-label-desktop">Cards</span>
                    </button>
                  </div>

                  {parsedData.lots && parsedData.lots.length > 0 && (
                    <a
                      href={pdfDownloadHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pulsebot-copy-all-btn"
                      style={{ textDecoration: 'none', background: '#eff6ff', color: '#1d4ed8', borderColor: '#bfdbfe' }}
                      title="Export pipeline to PDF"
                    >
                      <FileText style={{ width: '13px', height: '13px', color: '#2563eb' }} />
                      <span>Export PDF</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={handleCopyAllLots}
                    className="pulsebot-copy-all-btn"
                    title="Copy all lots specifications"
                  >
                    {copiedAll ? <Check style={{ width: '13px', height: '13px', color: '#10b981' }} /> : <Copy style={{ width: '13px', height: '13px' }} />}
                    <span>{copiedAll ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              {/* TABLE VIEW */}
              {viewMode === 'table' ? (
                <div className="pulsebot-table-container">
                  <table className="pulsebot-data-table">
                    <thead>
                      <tr>
                        <th style={{ width: '38px', textAlign: 'center' }}>#</th>
                        <th style={{ width: '110px' }}>Lot Number</th>
                        <th style={{ width: '100px' }}>Job Order</th>
                        <th>Garment Style / Item</th>
                        <th style={{ width: '130px' }}>Fabric Spec</th>
                        <th style={{ width: '90px', textAlign: 'center' }}>Quantity</th>
                        <th style={{ width: isBarcodePipeline ? '145px' : '100px', textAlign: 'center' }}>
                          {isBarcodePipeline ? 'Barcode Status' : 'Embroidery'}
                        </th>
                        <th style={{ width: '50px', textAlign: 'center' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredLots.length > 0 ? (
                        filteredLots.map((item, idx) => (
                          <tr key={item.lot || idx} className="pulsebot-table-row">
                            <td style={{ textAlign: 'center', color: '#94a3b8', fontWeight: 700 }}>
                              {item.index || idx + 1}
                            </td>
                            <td>
                              <span className="badge-lot-pill">Lot {item.lot}</span>
                            </td>
                            <td>
                              <span className="badge-jo-pill">{item.jo}</span>
                            </td>
                            <td className="item-title-cell">
                              {item.item}
                              {item.note && <span className="item-note-pill"> • {item.note}</span>}
                            </td>
                            <td>
                              <span className="badge-fabric-pill">{item.fabric}</span>
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <span className="badge-qty-pill">{item.qty}</span>
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              {isBarcodePipeline ? (
                                <span style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  padding: '2px 8px',
                                  borderRadius: '6px',
                                  fontSize: '11px',
                                  fontWeight: 600,
                                  background: '#fef3c7',
                                  color: '#92400e',
                                  border: '1px solid #fde68a'
                                }}>
                                  Barcode: {item.barcode || 'Print Pending'}
                                </span>
                              ) : (
                                <span className={item.emb.toLowerCase() === 'na' ? 'badge-emb-na' : 'badge-emb-active'}>
                                  {item.emb.toLowerCase() === 'na' ? 'No Emb' : `🪡 ${item.emb}`}
                                </span>
                              )}
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <button
                                type="button"
                                onClick={() => handleCopyLot(item)}
                                className="btn-lot-action"
                                title="Copy Lot Specs"
                              >
                                {copiedLotId === item.lot ? (
                                  <Check style={{ width: '13px', height: '13px', color: '#10b981' }} />
                                ) : (
                                  <Copy style={{ width: '13px', height: '13px' }} />
                                )}
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={8} style={{ textAlign: 'center', padding: '1.5rem', color: '#94a3b8' }}>
                            No lots found matching &ldquo;{lotSearch}&rdquo;
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                /* CARDS VIEW */
                <div className="pulsebot-cards-grid">
                  {filteredLots.length > 0 ? (
                    filteredLots.map((item, idx) => (
                      <div key={item.lot || idx} className="pulsebot-lot-card">
                        <div className="lot-card-top-row">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span className="lot-number-tag">#{item.index || idx + 1}</span>
                            <span className="badge-lot-pill">Lot {item.lot}</span>
                            <span className="badge-jo-pill">{item.jo}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCopyLot(item)}
                            className="btn-lot-action"
                            title="Copy Lot Specs"
                          >
                            {copiedLotId === item.lot ? (
                              <Check style={{ width: '13px', height: '13px', color: '#10b981' }} />
                            ) : (
                              <Copy style={{ width: '13px', height: '13px' }} />
                            )}
                          </button>
                        </div>

                        <div className="lot-card-item-title">{item.item}</div>

                        <div className="lot-card-specs-row">
                          <span className="spec-tag">{item.fabric}</span>
                          <span className="spec-tag qty">{item.qty}</span>
                          {isBarcodePipeline ? (
                            <span className="spec-tag" style={{ background: '#fef3c7', color: '#92400e', borderColor: '#fde68a', fontWeight: 600 }}>
                              Barcode: {item.barcode || 'Print Pending'}
                            </span>
                          ) : (
                            <span className={item.emb.toLowerCase() === 'na' ? 'spec-tag emb-na' : 'spec-tag emb-active'}>
                              {item.emb.toLowerCase() === 'na' ? 'Emb: NA' : `🪡 ${item.emb}`}
                            </span>
                          )}
                        </div>

                        {item.note && (
                          <div className="lot-card-note">{item.note}</div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div style={{ textAlign: 'center', padding: '1.5rem', color: '#94a3b8', width: '100%' }}>
                      No lots found matching &ldquo;{lotSearch}&rdquo;
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 4. Conversational Outro */}
          {parsedData.outro && (
            <div className="pulsebot-outro-text">
              <AiMarkdownRenderer text={parsedData.outro} isStreaming={isStreaming} />
            </div>
          )}
        </>
      ) : (
        /* CASE B: Standard / Executive AI Conversational Markdown Presentation */
        <div className="pulsebot-markdown-body">
          <AiMarkdownRenderer text={parsedData.fullText} isStreaming={isStreaming} />
        </div>
      )}

      {/* Daily Morning Reports Card (rendered directly inside the chat stream) */}
      {isDailyReports && (
        <DailyReportsChatCard />
      )}

      {/* PDF Attachment Download Card (if attached to this response) */}
      {pdfInfo && (
        <div className="ai-pdf-attachment-card">
          <div className="ai-pdf-card-left">
            <div className="ai-pdf-icon-badge">
              <FileText style={{ width: '18px', height: '18px', color: '#dc2626' }} />
            </div>
            <div>
              <div className="ai-pdf-title">{pdfInfo.title || 'Official Document / Slip'}</div>
              <div className="ai-pdf-subtitle">{pdfInfo.filename || 'Document.pdf'} • Ready for Download</div>
            </div>
          </div>
          <div className="ai-card-actions">
            <a
              href={pdfDownloadHref}
              target="_blank"
              rel="noopener noreferrer"
              download={pdfInfo.filename || 'Document.pdf'}
              className="ai-pdf-download-btn"
            >
              <Download style={{ width: '13px', height: '13px' }} />
              <span>Download PDF</span>
            </a>

            {tallyPdfDownloadHref && (
              <a
                href={tallyPdfDownloadHref}
                target="_blank"
                rel="noopener noreferrer"
                download={(pdfInfo.filename || 'Report.pdf').replace(/\.pdf$/i, '_Tally_Ledger.pdf')}
                className="ai-pdf-download-btn"
                style={{
                  background: '#0f172a',
                  borderColor: '#0f172a',
                  color: '#ffffff'
                }}
                title="Download Tally-Style Stock Ledger PDF (Tabular Format)"
              >
                <TableIcon style={{ width: '13px', height: '13px' }} />
                <span>Tally Ledger PDF</span>
              </a>
            )}

            {excelDownloadHref && (
              <a
                href={excelDownloadHref}
                target="_blank"
                rel="noopener noreferrer"
                download={pdfInfo.excelFilename || (pdfInfo.filename ? pdfInfo.filename.replace(/\.pdf$/i, '.xlsx') : 'Report.xlsx')}
                className="ai-excel-download-btn"
              >
                <FileSpreadsheet style={{ width: '13px', height: '13px' }} />
                <span>Download Excel (.xlsx)</span>
              </a>
            )}
          </div>
        </div>
      )}

      {/* Interactive Message Actions (Copy, Like, Dislike, Regenerate, Read, Share) */}
      {!isStreaming && !isSelf && (
        <AiResponseActions
          text={text}
          messageId={messageId}
          onRegenerate={onRegenerate}
        />
      )}

      {/* Smart Contextual Follow-Up Suggestions (2-3 Questions) */}
      {!isStreaming && !isSelf && onSendFollowup && (
        <AiFollowupChips
          text={text}
          customFollowups={customFollowups}
          onSendFollowup={onSendFollowup}
        />
      )}
    </div>
  );
}
