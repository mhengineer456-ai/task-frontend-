import React, { useState, useMemo, useEffect } from 'react';
import {
  Copy,
  Check,
  ExternalLink,
  Code,
  Info,
  AlertTriangle,
  Lightbulb,
  ShieldAlert,
  ChevronRight,
  Terminal,
  Image as ImageIcon,
  Maximize2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Download,
  X,
  Loader2,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { SERVER_URL } from '../../api/apiClient';

/**
 * High-performance, zero-dependency, XSS-safe Markdown & Code & Table Renderer.
 * Supports:
 * - Clear Heading hierarchy (H1, H2, H3, H4)
 * - Professional dark-editor code blocks with syntax highlighting & copy
 * - Responsive Markdown tables with alignment, zebra striping, and hover
 * - GitHub-style callouts/alerts (> [!NOTE], > [!WARNING], > [!TIP], etc.)
 * - Unordered bullet points and ordered numbered lists
 * - Inline formatting: bold, italic, strikethrough, inline code, links, math, images
 * - Embedded high-definition image cards with Lightbox preview modal, zoom, and download
 */

// Safe URL validator to prevent XSS (blocks javascript:, vbscript:)
const sanitizeUrl = (url) => {
  if (!url || typeof url !== 'string') return '#';
  const trimmed = url.trim();
  if (/^(?:https?:\/\/|mailto:|tel:|\/|#|data:image\/)/i.test(trimmed)) {
    return trimmed;
  }
  return '#';
};

// URL normalizer and resolver for backend image proxy and Google Drive
const resolveImageUrl = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  let url = rawUrl.trim();
  // Strip angle brackets and title quotes
  url = url.replace(/^<|>$/g, '').replace(/\s+"[^"]*"$/, '').replace(/\s+'[^']*'$/, '').trim();

  // If backend returned http://localhost:5000/api/..., replace localhost:5000 with current SERVER_URL
  if (/^http:\/\/localhost:5000/i.test(url)) {
    const base = (SERVER_URL || 'http://localhost:5000').replace(/\/+$/, '');
    url = url.replace(/^http:\/\/localhost:5000/i, base);
  } else if (url.startsWith('/api/')) {
    const base = (SERVER_URL || '').replace(/\/+$/, '');
    url = `${base}${url}`;
  }

  return sanitizeUrl(url);
};

// Syntax Highlighter Tokenizer
const highlightTokens = (code, lang = '') => {
  const language = (lang || '').toLowerCase().trim();

  // Language keywords sets
  const jsKeywords = new Set([
    'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'do',
    'import', 'export', 'from', 'as', 'default', 'class', 'extends', 'new', 'this',
    'super', 'async', 'await', 'try', 'catch', 'finally', 'throw', 'switch', 'case',
    'break', 'continue', 'yield', 'typeof', 'instanceof', 'in', 'of', 'void', 'delete'
  ]);

  const pyKeywords = new Set([
    'def', 'class', 'return', 'if', 'elif', 'else', 'for', 'while', 'import', 'from',
    'as', 'try', 'except', 'finally', 'raise', 'with', 'lambda', 'pass', 'yield',
    'in', 'is', 'not', 'and', 'or', 'assert', 'break', 'continue', 'global', 'nonlocal'
  ]);

  const sqlKeywords = new Set([
    'select', 'from', 'where', 'insert', 'into', 'update', 'set', 'delete', 'create',
    'table', 'alter', 'drop', 'index', 'join', 'inner', 'left', 'right', 'outer', 'full',
    'cross', 'on', 'group', 'by', 'order', 'having', 'limit', 'offset', 'as', 'and', 'or',
    'not', 'in', 'between', 'like', 'is', 'null', 'count', 'sum', 'avg', 'min', 'max',
    'distinct', 'case', 'when', 'then', 'else', 'end', 'exists', 'union', 'all', 'values',
    'asc', 'desc', 'primary', 'key', 'foreign', 'references', 'view', 'with'
  ]);

  const bashKeywords = new Set([
    'npm', 'npx', 'node', 'pnpm', 'yarn', 'git', 'cd', 'ls', 'mkdir', 'rm', 'cp',
    'mv', 'echo', 'cat', 'grep', 'curl', 'wget', 'sudo', 'docker', 'systemctl',
    'chmod', 'chown', 'export', 'source', 'touch', 'find', 'sed', 'awk', 'tar'
  ]);

  const lines = code.split('\n');

  return lines.map((line, lineIdx) => {
    // Check for comment line
    const trimmed = line.trim();
    if (
      (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) &&
      !language.includes('python') && !language.includes('sql')
    ) {
      return (
        <div key={lineIdx} className="ai-code-line">
          <span className="ai-token-comment">{line}</span>
        </div>
      );
    }
    if (trimmed.startsWith('#') && (language.includes('python') || language.includes('bash') || language.includes('sh') || language.includes('yaml'))) {
      return (
        <div key={lineIdx} className="ai-code-line">
          <span className="ai-token-comment">{line}</span>
        </div>
      );
    }
    if (trimmed.startsWith('--') && language.includes('sql')) {
      return (
        <div key={lineIdx} className="ai-code-line">
          <span className="ai-token-comment">{line}</span>
        </div>
      );
    }

    // Tokenize line using regex
    // Matches: strings, numbers, words/identifiers, operators/punctuation, whitespace
    const tokenRegex = /(".*?"|'.*?'|`.*?`|\b\d+(?:\.\d+)?\b|\b[a-zA-Z_$][a-zA-Z0-9_$]*\b|[=!<>+\-*/%&|~^?:;,.(){}\[\]]|[\s]+)/g;
    const parts = line.match(tokenRegex) || [line];

    return (
      <div key={lineIdx} className="ai-code-line">
        {parts.map((token, tIdx) => {
          // Whitespace
          if (/^\s+$/.test(token)) {
            return <span key={tIdx}>{token}</span>;
          }

          // String
          if (
            (token.startsWith('"') && token.endsWith('"')) ||
            (token.startsWith("'") && token.endsWith("'")) ||
            (token.startsWith('`') && token.endsWith('`'))
          ) {
            return <span key={tIdx} className="ai-token-string">{token}</span>;
          }

          // Number
          if (/^\d+(?:\.\d+)?$/.test(token)) {
            return <span key={tIdx} className="ai-token-number">{token}</span>;
          }

          // Booleans & Null
          if (/^(?:true|false|null|undefined|None|True|False)$/.test(token)) {
            return <span key={tIdx} className="ai-token-builtin">{token}</span>;
          }

          const lower = token.toLowerCase();

          // Keywords
          if (
            (jsKeywords.has(lower) && (language.includes('js') || language.includes('ts') || !language)) ||
            (pyKeywords.has(lower) && language.includes('py')) ||
            (sqlKeywords.has(lower) && (language.includes('sql') || !language)) ||
            (bashKeywords.has(lower) && (language.includes('bash') || language.includes('sh')))
          ) {
            return <span key={tIdx} className="ai-token-keyword">{token}</span>;
          }

          // SQL Common functions
          if (['count', 'sum', 'avg', 'min', 'max', 'now', 'concat', 'coalesce'].includes(lower) && language.includes('sql')) {
            return <span key={tIdx} className="ai-token-function">{token}</span>;
          }

          // Check if followed by open parenthesis in original line (function call)
          const nextIndex = line.indexOf(token) + token.length;
          const nextChar = line.slice(nextIndex).trim()[0];
          if (nextChar === '(' && /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(token)) {
            return <span key={tIdx} className="ai-token-function">{token}</span>;
          }

          // Operators
          if (/^[=!<>+\-*/%&|~^?:;,.]$/.test(token)) {
            return <span key={tIdx} className="ai-token-operator">{token}</span>;
          }

          // Brackets / Punctuation
          if (/^[(){}\[\]]$/.test(token)) {
            return <span key={tIdx} className="ai-token-punctuation">{token}</span>;
          }

          return <span key={tIdx} className="ai-token-default">{token}</span>;
        })}
      </div>
    );
  });
};

// Code Block Component with Copy Button & Header
export const CodeBlock = ({ code, language = 'text' }) => {
  const [copied, setCopied] = useState(false);

  const cleanLang = (language || 'code').toUpperCase();

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="ai-code-block-wrapper">
      <div className="ai-code-header">
        <div className="ai-code-lang-badge">
          <Terminal style={{ width: '13px', height: '13px', color: '#38bdf8' }} />
          <span>{cleanLang}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="ai-code-copy-btn"
          title="Copy code to clipboard"
        >
          {copied ? (
            <>
              <Check style={{ width: '12px', height: '12px', color: '#4ade80' }} />
              <span style={{ color: '#4ade80' }}>Copied!</span>
            </>
          ) : (
            <>
              <Copy style={{ width: '12px', height: '12px' }} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="ai-code-pre-container">
        <pre className="ai-code-pre">
          <code>{highlightTokens(code, language)}</code>
        </pre>
      </div>
    </div>
  );
};

// Modern High-Performance Image Card Component with Fullscreen Lightbox & CDN Fallback
export const MarkdownImage = ({ alt = '', src = '', isInline = false }) => {
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [usingFallback, setUsingFallback] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);

  // Clean raw URL
  const cleanRawUrl = useMemo(() => {
    if (!src || typeof src !== 'string') return '';
    return src.replace(/^<|>$/g, '').replace(/\s+"[^"]*"$/, '').replace(/\s+'[^']*'$/, '').trim();
  }, [src]);

  // Extract Google Drive ID if present
  const driveId = useMemo(() => {
    if (!cleanRawUrl) return null;
    const match = cleanRawUrl.match(/[?&]id=([a-zA-Z0-9_-]+)/) || cleanRawUrl.match(/\/d\/([a-zA-Z0-9_-]+)/);
    return match ? match[1] : null;
  }, [cleanRawUrl]);

  // Primary resolved URL (points to backend proxy or direct link)
  const primaryUrl = useMemo(() => {
    return resolveImageUrl(cleanRawUrl);
  }, [cleanRawUrl]);

  // Direct CDN fallback URL directly from Google Drive
  const directCdnUrl = useMemo(() => {
    if (!driveId) return null;
    return `https://lh3.googleusercontent.com/d/${driveId}`;
  }, [driveId]);

  // Current active source
  const currentSrc = usingFallback && directCdnUrl ? directCdnUrl : primaryUrl;

  const handleImageError = () => {
    if (!usingFallback && directCdnUrl) {
      setUsingFallback(true);
      setLoading(true);
    } else {
      setHasError(true);
      setLoading(false);
    }
  };

  const handleImageLoad = () => {
    setLoading(false);
    setHasError(false);
  };

  const handleRetry = (e) => {
    e.stopPropagation();
    setHasError(false);
    setLoading(true);
    setUsingFallback(false);
  };

  useEffect(() => {
    if (!isLightboxOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsLightboxOpen(false);
        setZoomLevel(1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLightboxOpen]);

  const handleDownload = (e) => {
    e.stopPropagation();
    if (!currentSrc || currentSrc === '#') return;
    try {
      const link = document.createElement('a');
      link.href = currentSrc;
      link.target = '_blank';
      link.download = `${(alt || 'artwork').replace(/[^a-zA-Z0-9_-]/g, '_')}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      window.open(currentSrc, '_blank');
    }
  };

  const displayTitle = alt && alt.trim() ? alt.trim() : 'Design Artwork';

  if (!currentSrc || currentSrc === '#') {
    return null;
  }

  return (
    <>
      <div className={`ai-image-block ${isInline ? 'ai-image-block-inline' : ''}`}>
        {/* Top Header Bar */}
        <div className="ai-image-header">
          <div className="ai-image-title-group">
            <ImageIcon className="ai-image-header-icon" />
            <span className="ai-image-title" title={displayTitle}>
              {displayTitle}
            </span>
          </div>

          <div className="ai-image-actions">
            <button
              type="button"
              className="ai-image-action-btn"
              onClick={(e) => {
                e.stopPropagation();
                setIsLightboxOpen(true);
                setZoomLevel(1);
              }}
              title="Expand / Fullscreen"
            >
              <Maximize2 style={{ width: 12, height: 12 }} />
              <span className="hidden sm:inline">Full View</span>
            </button>

            <button
              type="button"
              className="ai-image-action-btn"
              onClick={handleDownload}
              title="Download Artwork"
            >
              <Download style={{ width: 12, height: 12 }} />
              <span className="hidden sm:inline">Save</span>
            </button>

            <a
              href={currentSrc}
              target="_blank"
              rel="noopener noreferrer"
              className="ai-image-action-btn"
              title="Open full image in new tab"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink style={{ width: 12, height: 12 }} />
            </a>
          </div>
        </div>

        {/* Image Preview Canvas */}
        <div
          className="ai-image-preview-wrapper"
          onClick={() => {
            if (!hasError && !loading) {
              setIsLightboxOpen(true);
              setZoomLevel(1);
            }
          }}
        >
          {loading && !hasError && (
            <div className="ai-image-skeleton">
              <Loader2 className="ai-image-spinner animate-spin" />
              <span className="ai-image-loading-text">Loading artwork preview...</span>
            </div>
          )}

          {hasError ? (
            <div className="ai-image-error-state">
              <AlertCircle style={{ width: 24, height: 24, color: '#f43f5e', flexShrink: 0 }} />
              <div className="ai-image-error-info">
                <span className="ai-image-error-title">Artwork preview unavailable</span>
                <span className="ai-image-error-desc">
                  Unable to load artwork directly. You can try refreshing or opening the original link.
                </span>
              </div>
              <div className="ai-image-error-actions">
                <button type="button" onClick={handleRetry} className="ai-image-retry-btn">
                  <RefreshCw style={{ width: 12, height: 12 }} /> Retry
                </button>
                <a
                  href={primaryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ai-image-open-direct-btn"
                  onClick={(e) => e.stopPropagation()}
                >
                  <ExternalLink style={{ width: 12, height: 12 }} /> Open Link
                </a>
              </div>
            </div>
          ) : (
            <img
              src={currentSrc}
              alt={displayTitle}
              loading="lazy"
              onLoad={handleImageLoad}
              onError={handleImageError}
              className={`ai-image-element ${loading ? 'ai-image-hidden' : 'ai-image-visible'}`}
            />
          )}

          {!loading && !hasError && (
            <div className="ai-image-hover-hint">
              <ZoomIn style={{ width: 13, height: 13 }} />
              <span>Click to enlarge</span>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Fullscreen Modal */}
      {isLightboxOpen && (
        <div
          className="ai-image-lightbox-overlay"
          onClick={() => { setIsLightboxOpen(false); setZoomLevel(1); }}
        >
          <div className="ai-image-lightbox-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="ai-image-lightbox-header">
              <div className="ai-image-lightbox-title">
                <ImageIcon style={{ width: 15, height: 15, color: '#38bdf8' }} />
                <span>{displayTitle}</span>
              </div>

              <div className="ai-image-lightbox-controls">
                <button
                  type="button"
                  className="ai-image-lightbox-btn"
                  onClick={() => setZoomLevel((z) => Math.min(z + 0.35, 3))}
                  title="Zoom In"
                >
                  <ZoomIn style={{ width: 15, height: 15 }} />
                </button>
                <button
                  type="button"
                  className="ai-image-lightbox-btn"
                  onClick={() => setZoomLevel((z) => Math.max(z - 0.35, 0.65))}
                  title="Zoom Out"
                >
                  <ZoomOut style={{ width: 15, height: 15 }} />
                </button>
                <button
                  type="button"
                  className="ai-image-lightbox-btn"
                  onClick={() => setZoomLevel(1)}
                  title="Reset Zoom"
                >
                  <RotateCcw style={{ width: 14, height: 14 }} />
                </button>
                <button
                  type="button"
                  className="ai-image-lightbox-btn"
                  onClick={handleDownload}
                  title="Download Image"
                >
                  <Download style={{ width: 15, height: 15 }} />
                </button>
                <a
                  href={currentSrc}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ai-image-lightbox-btn"
                  title="Open full original in new tab"
                >
                  <ExternalLink style={{ width: 15, height: 15 }} />
                </a>
                <button
                  type="button"
                  className="ai-image-lightbox-close"
                  onClick={() => { setIsLightboxOpen(false); setZoomLevel(1); }}
                  title="Close (Esc)"
                >
                  <X style={{ width: 18, height: 18 }} />
                </button>
              </div>
            </div>

            <div className="ai-image-lightbox-viewport">
              <img
                src={currentSrc}
                alt={displayTitle}
                style={{
                  transform: `scale(${zoomLevel})`,
                  transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
                }}
                className="ai-image-lightbox-img"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// Inline Formatter for text (handles bold, italic, code, math, links, images)
export const renderInlineText = (text, keyPrefix = 'inline') => {
  if (!text) return null;

  // Split by inline tokens:
  // 1. Images: ![alt](url)
  // 2. Links: [label](url)
  // 3. Bold/Italic: ***text***
  // 4. Bold: **text** or __text__
  // 5. Italic: *text* or _text_
  // 6. Strikethrough: ~~text~~
  // 7. Inline code: `code`
  // 8. Inline math: $math$
  const tokenRegex = /(!\[.*?\]\(.*?\))|(\[.*?\]\(.*?\))|(\*\*\*.*?\*\*\*)|(\*\*.*?\*\*)|(__.*?__)|(\*.*?\*)|(_.*?_)|(~~.*?~~)|(`.*?`)|(\$.*?\$)/g;

  const parts = text.split(tokenRegex).filter(Boolean);

  return parts.map((part, idx) => {
    const k = `${keyPrefix}-${idx}`;

    // Image: ![alt](url)
    const imgMatch = part.match(/^!\[(.*?)\]\((.*?)\)$/);
    if (imgMatch) {
      const alt = imgMatch[1] || 'Design Artwork';
      const rawUrl = imgMatch[2];
      return <MarkdownImage key={k} alt={alt} src={rawUrl} isInline={true} />;
    }

    // Link: [label](url)
    const linkMatch = part.match(/^\[(.*?)\]\((.*?)\)$/);
    if (linkMatch) {
      const label = linkMatch[1];
      const rawUrl = linkMatch[2];
      const safeHref = sanitizeUrl(rawUrl);
      return (
        <a
          key={k}
          href={safeHref}
          target="_blank"
          rel="noopener noreferrer"
          className="ai-inline-link"
        >
          <span>{label}</span>
          <ExternalLink style={{ width: '11px', height: '11px', display: 'inline', marginLeft: '3px', verticalAlign: '-1px' }} />
        </a>
      );
    }

    // Bold + Italic: ***text***
    if (part.startsWith('***') && part.endsWith('***') && part.length >= 6) {
      return (
        <strong key={k} className="ai-inline-bold-italic">
          <em>{part.slice(3, -3)}</em>
        </strong>
      );
    }

    // Bold: **text** or __text__
    if (
      (part.startsWith('**') && part.endsWith('**') && part.length >= 4) ||
      (part.startsWith('__') && part.endsWith('__') && part.length >= 4)
    ) {
      return (
        <strong key={k} className="ai-inline-bold">
          {part.slice(2, -2)}
        </strong>
      );
    }

    // Italic: *text* or _text_
    if (
      (part.startsWith('*') && part.endsWith('*') && part.length >= 2 && !part.slice(1, -1).includes('*')) ||
      (part.startsWith('_') && part.endsWith('_') && part.length >= 2 && !part.slice(1, -1).includes('_'))
    ) {
      return (
        <em key={k} className="ai-inline-italic">
          {part.slice(1, -1)}
        </em>
      );
    }

    // Strikethrough: ~~text~~
    if (part.startsWith('~~') && part.endsWith('~~') && part.length >= 4) {
      return <del key={k} className="ai-inline-del">{part.slice(2, -2)}</del>;
    }

    // Inline code: `code`
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return <code key={k} className="ai-inline-code">{part.slice(1, -1)}</code>;
    }

    // Inline math: $math$
    if (part.startsWith('$') && part.endsWith('$') && part.length >= 2 && !part.slice(1, -1).includes('$')) {
      return <span key={k} className="ai-inline-math">{part.slice(1, -1)}</span>;
    }

    // Plain text (strip any unclosed asterisks)
    return <span key={k}>{part.replace(/\*\*/g, '')}</span>;
  });
};

// Markdown Table Component
export const MarkdownTable = ({ headers, alignments, rows }) => {
  const firstHeaderClean = String(headers[0] || '').replace(/[^a-zA-Z0-9#]/g, '').toLowerCase();
  const isFirstColIndex = /^(#|sr|srno|no|id)$/.test(firstHeaderClean);
  const getColClass = (idx, totalCols) => {
    if (idx === 0 && totalCols >= 2 && isFirstColIndex) return 'ai-table-col-index';
    if (idx === 1 && totalCols >= 3 && isFirstColIndex) return 'ai-table-col-name';
    if (idx === totalCols - 1 && alignments[idx] === 'right') return 'ai-table-col-value';
    return '';
  };

  return (
    <div className="ai-table-responsive-wrapper">
      <table className="ai-markdown-table">
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th
                key={i}
                style={{ textAlign: alignments[i] || (i === 0 ? 'center' : i === headers.length - 1 ? 'right' : 'left') }}
                className={`ai-table-th ${getColClass(i, headers.length)}`}
              >
                {renderInlineText(h, `th-${i}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rIdx) => (
            <tr key={rIdx} className="ai-table-tr">
              {row.map((cell, cIdx) => (
                <td
                  key={cIdx}
                  style={{ textAlign: alignments[cIdx] || (cIdx === 0 ? 'center' : cIdx === row.length - 1 ? 'right' : 'left') }}
                  className={`ai-table-td ${getColClass(cIdx, row.length)}`}
                >
                  {renderInlineText(cell, `td-${rIdx}-${cIdx}`)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Callout / Alert Box Component
export const CalloutBox = ({ type = 'note', title = '', content = [] }) => {
  const configs = {
    note: {
      icon: Info,
      title: 'Note',
      className: 'callout-note',
      color: '#0284c7'
    },
    tip: {
      icon: Lightbulb,
      title: 'Tip',
      className: 'callout-tip',
      color: '#059669'
    },
    warning: {
      icon: AlertTriangle,
      title: 'Warning',
      className: 'callout-warning',
      color: '#d97706'
    },
    important: {
      icon: ShieldAlert,
      title: 'Important',
      className: 'callout-important',
      color: '#7c3aed'
    },
    caution: {
      icon: AlertTriangle,
      title: 'Caution',
      className: 'callout-caution',
      color: '#e11d48'
    }
  };

  const cfg = configs[type.toLowerCase()] || configs.note;
  const IconComp = cfg.icon;

  return (
    <div className={`ai-callout-box ${cfg.className}`}>
      <div className="ai-callout-header">
        <IconComp style={{ width: '15px', height: '15px', color: cfg.color, flexShrink: 0 }} />
        <span className="ai-callout-title" style={{ color: cfg.color }}>
          {title || cfg.title}
        </span>
      </div>
      <div className="ai-callout-content">
        {content.map((line, idx) => (
          <p key={idx} className="ai-callout-line">
            {renderInlineText(line, `callout-${idx}`)}
          </p>
        ))}
      </div>
    </div>
  );
};

// Main Markdown Block Parser & Renderer
export default function AiMarkdownRenderer({ text = '', isStreaming = false }) {
  const parsedBlocks = useMemo(() => {
    if (!text || typeof text !== 'string') return [];

    const blocks = [];
    const lines = text.split('\n');
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      // 1. Fenced Code Block: ```lang ... ```
      if (trimmed.startsWith('```')) {
        const lang = trimmed.slice(3).trim();
        const codeLines = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          codeLines.push(lines[i]);
          i++;
        }
        if (i < lines.length) i++; // consume closing ```
        blocks.push({
          type: 'code',
          language: lang || 'text',
          code: codeLines.join('\n')
        });
        continue;
      }

      // 2. Display Math: $$ ... $$
      if (trimmed.startsWith('$$')) {
        const mathLines = [];
        if (trimmed.endsWith('$$') && trimmed.length > 2) {
          mathLines.push(trimmed.slice(2, -2).trim());
          i++;
        } else {
          i++;
          while (i < lines.length && !lines[i].trim().startsWith('$$')) {
            mathLines.push(lines[i]);
            i++;
          }
          if (i < lines.length) i++;
        }
        blocks.push({
          type: 'math-block',
          formula: mathLines.join('\n')
        });
        continue;
      }

      // 3. GitHub Callout: > [!NOTE] or > [!WARNING] etc.
      const calloutMatch = trimmed.match(/^>\s*\[!(NOTE|TIP|WARNING|IMPORTANT|CAUTION)\](?:\s*(.*))?$/i);
      if (calloutMatch) {
        const calloutType = calloutMatch[1].toLowerCase();
        const customTitle = calloutMatch[2] || '';
        const calloutLines = [];
        i++;
        while (i < lines.length && lines[i].trim().startsWith('>')) {
          const content = lines[i].trim().replace(/^>\s?/, '');
          if (content) calloutLines.push(content);
          i++;
        }
        blocks.push({
          type: 'callout',
          calloutType,
          title: customTitle,
          lines: calloutLines
        });
        continue;
      }

      // 4. Standard Blockquote: > Quote text
      if (trimmed.startsWith('>')) {
        const quoteLines = [];
        while (i < lines.length && lines[i].trim().startsWith('>')) {
          quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
          i++;
        }
        blocks.push({
          type: 'blockquote',
          lines: quoteLines
        });
        continue;
      }

      // 5. Headings: # H1, ## H2, ### H3, #### H4
      const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
      if (headingMatch) {
        const level = headingMatch[1].length;
        const headingText = headingMatch[2];
        blocks.push({
          type: 'heading',
          level,
          text: headingText
        });
        i++;
        continue;
      }

      // 6. Markdown Table: | col1 | col2 | or headless table starting with separator
      const isNormalTable = trimmed.startsWith('|') && trimmed.endsWith('|') && lines[i + 1] && lines[i + 1].includes('---');
      const isHeadlessTable = trimmed.startsWith('|') && trimmed.endsWith('|') && trimmed.includes('---') && lines[i + 1] && lines[i + 1].trim().startsWith('|');

      if (isNormalTable || isHeadlessTable) {
        let rawHeaders = [];
        let separatorLine = '';

        if (isNormalTable) {
          rawHeaders = trimmed.slice(1, -1).split('|').map(s => s.trim());
          separatorLine = lines[i + 1].trim();
          i += 2; // skip header & separator
        } else {
          separatorLine = trimmed;
          const colCount = separatorLine.slice(1, -1).split('|').length;
          if (colCount === 3) rawHeaders = ['#', 'Item Name', 'Current Stock'];
          else rawHeaders = Array.from({ length: colCount }, (_, idx) => `Col ${idx + 1}`);
          i += 1; // skip separator
        }

        const alignParts = separatorLine.slice(1, -1).split('|').map(s => s.trim());

        const alignments = alignParts.map(p => {
          if (p.startsWith(':') && p.endsWith(':')) return 'center';
          if (p.endsWith(':')) return 'right';
          return 'left';
        });

        const tableRows = [];

        while (i < lines.length && lines[i].trim().startsWith('|') && lines[i].trim().endsWith('|')) {
          const cells = lines[i].trim().slice(1, -1).split('|').map(s => s.trim());
          tableRows.push(cells);
          i++;
        }

        blocks.push({
          type: 'table',
          headers: rawHeaders,
          alignments,
          rows: tableRows
        });
        continue;
      }

      // 7. Unordered Bullet List: - item or * item
      if (/^[-*•]\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
          const itemText = lines[i].trim().replace(/^[-*•]\s+/, '');
          items.push(itemText);
          i++;
        }
        blocks.push({
          type: 'unordered-list',
          items
        });
        continue;
      }

      // 8. Ordered Numbered List: 1. item, 2. item
      if (/^\d+\.\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          const match = lines[i].trim().match(/^(\d+)\.\s+(.*)$/);
          if (match) {
            items.push({ num: match[1], text: match[2] });
          }
          i++;
        }
        blocks.push({
          type: 'ordered-list',
          items
        });
        continue;
      }

      // 9. Horizontal Rule: --- or ***
      if (/^(?:---|---|\*\*\*|___)$/.test(trimmed)) {
        blocks.push({ type: 'hr' });
        i++;
        continue;
      }

      // 10. Standalone Image Block: ![alt](url)
      const imageBlockMatch = trimmed.match(/^!\[(.*?)\]\s*\((.*?)\)\s*$/);
      if (imageBlockMatch) {
        blocks.push({
          type: 'image',
          alt: imageBlockMatch[1] || 'Design Artwork',
          src: imageBlockMatch[2]
        });
        i++;
        continue;
      }

      // 11. Blank line
      if (!trimmed) {
        i++;
        continue;
      }

      // 12. Regular Paragraph (accumulate lines until blank or next block start)
      const paraLines = [line];
      i++;
      while (
        i < lines.length &&
        lines[i].trim() &&
        !lines[i].trim().startsWith('```') &&
        !lines[i].trim().startsWith('#') &&
        !lines[i].trim().startsWith('>') &&
        !/^[-*•]\s+/.test(lines[i].trim()) &&
        !/^\d+\.\s+/.test(lines[i].trim()) &&
        !(lines[i].trim().startsWith('|') && lines[i].trim().endsWith('|')) &&
        !/^!\[(.*?)\]\s*\((.*?)\)\s*$/.test(lines[i].trim())
      ) {
        paraLines.push(lines[i]);
        i++;
      }

      blocks.push({
        type: 'paragraph',
        text: paraLines.join('\n')
      });
    }

    return blocks;
  }, [text]);

  if (!parsedBlocks.length) return null;

  return (
    <div className="ai-markdown-root">
      {parsedBlocks.map((block, idx) => {
        switch (block.type) {
          case 'heading': {
            const HeadingTag = `h${block.level}`;
            const cls = `ai-heading ai-heading-${block.level}`;
            return (
              <HeadingTag key={idx} className={cls}>
                {renderInlineText(block.text, `h-${idx}`)}
              </HeadingTag>
            );
          }

          case 'code':
            return (
              <CodeBlock
                key={idx}
                code={block.code}
                language={block.language}
              />
            );

          case 'table':
            return (
              <MarkdownTable
                key={idx}
                headers={block.headers}
                alignments={block.alignments}
                rows={block.rows}
              />
            );

          case 'callout':
            return (
              <CalloutBox
                key={idx}
                type={block.calloutType}
                title={block.title}
                content={block.lines}
              />
            );

          case 'blockquote':
            return (
              <blockquote key={idx} className="ai-blockquote">
                {block.lines.map((l, lIdx) => (
                  <p key={lIdx} style={{ margin: '3px 0' }}>
                    {renderInlineText(l, `quote-${idx}-${lIdx}`)}
                  </p>
                ))}
              </blockquote>
            );

          case 'unordered-list':
            return (
              <ul key={idx} className="ai-unordered-list">
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx} className="ai-list-item">
                    <span className="ai-bullet-dot" />
                    <div className="ai-list-content">
                      {renderInlineText(item, `ul-${idx}-${itemIdx}`)}
                    </div>
                  </li>
                ))}
              </ul>
            );

          case 'ordered-list':
            return (
              <ol key={idx} className="ai-ordered-list">
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx} className="ai-ordered-item">
                    <span className="ai-ordered-num">{item.num}.</span>
                    <div className="ai-list-content">
                      {renderInlineText(item.text, `ol-${idx}-${itemIdx}`)}
                    </div>
                  </li>
                ))}
              </ol>
            );

          case 'math-block':
            return (
              <div key={idx} className="ai-math-display">
                <code>{block.formula}</code>
              </div>
            );

          case 'hr':
            return <hr key={idx} className="ai-divider" />;

          case 'image':
            return (
              <MarkdownImage
                key={idx}
                alt={block.alt}
                src={block.src}
                isInline={false}
              />
            );

          case 'paragraph':
          default:
            return (
              <p key={idx} className="ai-paragraph">
                {renderInlineText(block.text, `p-${idx}`)}
                {isStreaming && idx === parsedBlocks.length - 1 && (
                  <span className="ai-streaming-cursor">▊</span>
                )}
              </p>
            );
        }
      })}
    </div>
  );
}

