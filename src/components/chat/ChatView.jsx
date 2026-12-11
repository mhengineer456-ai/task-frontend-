import React, { useState, useRef, useEffect } from 'react';
import { useTaskContext } from '../../context/TaskContext';
import { formatDate, getTimeAgo } from '../../utils/dateUtils';
import { BASE_URL } from '../../api/apiClient';
import {
  MessageSquare,
  Send,
  Sparkles,
  Users,
  User,
  Bot,
  Hash,
  Paperclip,
  Image as ImageIcon,
  CheckCheck,
  Search,
  CheckCircle2,
  Shield,
  Briefcase,
  X,
  Maximize2,
  ExternalLink,
  Mic,
  MicOff,
  Trash2,
  Smile,
  FileText,
  File,
  Download,
  Phone,
  Video,
  MonitorUp,
  MoreVertical,
  Music,
  Plus,
  Info,
  ChevronDown,
  FileSpreadsheet,
  Loader2,
  AtSign,
  Zap,
  Clock,
  Calendar,
  ArrowLeft,
  Copy,
  Check,
  PhoneCall,
  RefreshCw,
  Bell
} from 'lucide-react';
import AudioPlayerBubble from './AudioPlayerBubble';
import { useVoiceRecorder } from '../../hooks/useVoiceRecorder';
import CreateGroupModal from './CreateGroupModal';
import GroupInfoModal from './GroupInfoModal';
import AiAssistantInfoModal from './AiAssistantInfoModal';
import LinkedSheetsModal from './LinkedSheetsModal';
import ProductionTrackingCard from './ProductionTrackingCard';
import AiTaskDelegationCard from './AiTaskDelegationCard';
import PulseBotMessageRenderer from './PulseBotMessageRenderer';
import { extractTrackingData, splitMessageIntroAndNotes } from '../../utils/trackingDataParser';
import StatusCarousel from '../status/StatusCarousel';
import StatusListPane from '../status/StatusListPane';
import StatusCreatorModal from '../status/StatusCreatorModal';
import StatusViewerModal from '../status/StatusViewerModal';
import StatusPrivacyModal from '../status/StatusPrivacyModal';
import { useCallContext } from '../../context/CallContext';
import { subscribeToPushNotifications, getPushPermission } from '../../utils/pushNotifications';
import CallHistoryPane from '../call/CallHistoryPane';

const POPULAR_EMOJIS = [
  '😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇',
  '🙂', '😉', '😍', '🥰', '😘', '😋', '😎', '🤔', '🤫', '🙄',
  '👍', '👎', '👌', '✌️', '🤞', '🤝', '👏', '🙌', '🙏', '💪',
  '🔥', '✨', '🎉', '🚀', '💯', '❤️', '🧡', '💛', '💚', '💙',
  '💜', '🖤', '💔', '⭐', '⚡', '💡', '📌', '📎', '✅', '⚠️'
];

const QUICK_REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🙏', '🔥'];

// Helper to extract PDF attachment info from message object or text
const extractPdfInfo = (msg) => {
  if (msg?.pdfAttachment) {
    const att = { ...msg.pdfAttachment };
    if (att.downloadUrl && (att.downloadUrl.includes('localhost:5000') || att.downloadUrl.startsWith('/'))) {
      att.downloadUrl = att.downloadUrl.replace(/^https?:\/\/localhost:5000\/api/i, BASE_URL).replace(/^\/api/i, BASE_URL);
    }
    if (att.excelUrl && (att.excelUrl.includes('localhost:5000') || att.excelUrl.startsWith('/'))) {
      att.excelUrl = att.excelUrl.replace(/^https?:\/\/localhost:5000\/api/i, BASE_URL).replace(/^\/api/i, BASE_URL);
    } else if (att.downloadUrl && (att.downloadUrl.includes('/pdf/packed-') || att.downloadUrl.includes('/pdf/dispatch-summary'))) {
      att.excelUrl = att.downloadUrl.replace('/pdf/', '/excel/');
      att.excelFilename = (att.filename || 'Report.pdf').replace(/\.pdf$/i, '.xlsx');
    }
    return att;
  }
  if (msg?.fileAttachment?.downloadUrl) return msg.fileAttachment;
  if (!msg?.text) return null;

  // 1a. Check for Accessory Issue Logs Report PDF link OR text containing Verified Accessory Issuance History
  const issueLogsMatch = msg.text.match(/\[(.*?)\]\((https?:\/\/[^\s)]+\/api\/chat\/pdf\/accessory-issue-logs[^\s)]*|.*?\/api\/chat\/pdf\/accessory-issue-logs[^\s)]*)\)/i);
  const issueHistoryMatch = msg.text.match(/Verified Accessory Issuance History(?:\s*\(Table:\s*issue_logs\))?/i) || msg.text.match(/ke\s*issuance\s*details\s*niche\s*diye\s*gaye\s*hain/i);

  if (issueLogsMatch || issueHistoryMatch) {
    let rawTarget = '';
    let downloadUrl = `${BASE_URL}/chat/pdf/accessory-issue-logs`;
    if (issueLogsMatch) {
      const uMatch = issueLogsMatch[2]?.match(/[?&]search=([^&)]+)/i) || issueLogsMatch[2]?.match(/[?&]brand=([^&)]+)/i);
      if (uMatch) rawTarget = decodeURIComponent(uMatch[1]);
      if (issueLogsMatch[2]?.includes('?')) {
        const queryPart = issueLogsMatch[2].slice(issueLogsMatch[2].indexOf('?'));
        downloadUrl = `${BASE_URL}/chat/pdf/accessory-issue-logs${queryPart}`;
      }
    }
    if (!rawTarget) {
      const brandMatch = msg.text.match(/\*\*([A-Za-z0-9_\s-]+(?:\s*(?:LABELS?|TAGS?|PATCHES?|BUTTONS?|ZIPPERS?|DORI|TRIMS?))?)\*\*\s*ke\s*issuance/i) ||
                         msg.text.match(/brand\s*\*\*?"?([A-Za-z0-9_\s-]+?)"?\*\*?\s*detect/i);
      if (brandMatch) rawTarget = brandMatch[1].trim();
    }
    const cleanTarget = rawTarget.replace(/[^a-zA-Z0-9_\s-]/g, '').trim();
    if (!downloadUrl.includes('?') && cleanTarget) {
      downloadUrl = `${BASE_URL}/chat/pdf/accessory-issue-logs?search=${encodeURIComponent(cleanTarget)}&brand=${encodeURIComponent(cleanTarget)}`;
    }
    return {
      type: 'accessory-issue-logs',
      downloadUrl,
      filename: `Accessory_Issue_Logs_${cleanTarget ? cleanTarget.replace(/\s+/g, '_') : 'Report'}.pdf`,
      title: cleanTarget ? `Accessory Issuance History (${cleanTarget})` : 'Accessory Issuance History Report'
    };
  }

  // 1. Check for Accessory Stock Report PDF link OR text containing Verified Accessory Stock
  const accessoryMatch = msg.text.match(/\[(.*?)\]\((https?:\/\/[^\s)]+\/api\/chat\/pdf\/accessory-stock[^\s)]*|.*?\/api\/chat\/pdf\/accessory-stock[^\s)]*)\)/i);
  const stockTableMatch = msg.text.match(/Verified Accessory Stock(?::\s*\*\*?([^\n*]+)\*\*?)?/i) || msg.text.match(/Accessory & Trims Stock Inventory(?::\s*\*\*?([^\n*]+)\*\*?)?/i);

  if (accessoryMatch || stockTableMatch) {
    let rawTarget = '';
    let downloadUrl = `${BASE_URL}/chat/pdf/accessory-stock`;
    if (accessoryMatch) {
      const uMatch = accessoryMatch[2]?.match(/[?&]category=([^&)]+)/i);
      if (uMatch) rawTarget = decodeURIComponent(uMatch[1]);
      if (accessoryMatch[2]?.includes('?')) {
        const queryPart = accessoryMatch[2].slice(accessoryMatch[2].indexOf('?'));
        downloadUrl = `${BASE_URL}/chat/pdf/accessory-stock${queryPart}`;
      }
    }
    if (!rawTarget && stockTableMatch && stockTableMatch[1]) {
      rawTarget = stockTableMatch[1].trim();
      const cleanTarget = rawTarget.replace(/[^a-zA-Z0-9_\s-]/g, '').trim();
      if (cleanTarget) {
        downloadUrl = `${BASE_URL}/chat/pdf/accessory-stock?category=${encodeURIComponent(cleanTarget)}&search=${encodeURIComponent(cleanTarget)}`;
      }
    }
    const cleanTarget = rawTarget.replace(/[^a-zA-Z0-9_\s-]/g, '').trim();
    return {
      type: 'accessory-stock',
      downloadUrl,
      filename: `Accessory_Stock_${cleanTarget ? cleanTarget.replace(/\s+/g, '_') : 'Report'}_With_Photos.pdf`,
      title: cleanTarget ? `Accessory & Trims Stock Report (${cleanTarget})` : 'Accessory & Trims Stock Report (With Photos)'
    };
  }

  // 2. Check for Party Lots Report PDF link
  const partyMatch = msg.text.match(/\[(.*?)\]\((https?:\/\/[^\s)]+\/api\/chat\/pdf\/party\/([^\s)]+)|.*?\/api\/chat\/pdf\/party\/([^\s)]+))\)/i);
  if (partyMatch) {
    const rawPartySlug = decodeURIComponent(partyMatch[3] || partyMatch[4] || 'SS_Party');
    const cleanPartyTitle = rawPartySlug.replace(/_/g, ' ');
    return {
      type: 'party',
      partyName: cleanPartyTitle,
      downloadUrl: `${BASE_URL}/chat/pdf/party/${encodeURIComponent(rawPartySlug)}`,
      filename: `${rawPartySlug}_Lots_Report.pdf`,
      title: `${cleanPartyTitle} - Complete Lots & Cutting Report`
    };
  }

  // 3. Check for Single Lot Job Order PDF link
  const linkMatch = msg.text.match(/\[(.*?)\]\((https?:\/\/[^\s)]+\/api\/chat\/pdf\/(\d+)|.*?\/api\/chat\/pdf\/(\d+))\)/);
  if (linkMatch) {
    const lotNum = linkMatch[3] || linkMatch[4] || '11028';
    return {
      lotNumber: lotNum,
      jobOrderNo: lotNum === '11029' ? 'JO-2' : 'JO-1',
      downloadUrl: `${BASE_URL}/chat/pdf/${lotNum}`,
      filename: `JobOrder_${lotNum === '11029' ? 'JO-2' : 'JO-1'}_Lot_${lotNum}.pdf`,
      title: `Job Order & Production Slip (${lotNum === '11029' ? 'JO-2' : 'JO-1'} • Lot ${lotNum})`
    };
  }

  // 4. Check for Barcode Print Pending Pipeline Report PDF link OR text
  const barcodePendingMatch = msg.text.match(/cut-lots-barcode-pending/i) || msg.text.match(/\b(barcode\s*print\s*pending|cut\s*complete\s*lots\s*—\s*barcode|barcode.*not.*printed|barcode.*pending.*pipeline)\b/i);
  if (barcodePendingMatch) {
    return {
      type: 'barcode_pending',
      downloadUrl: `${BASE_URL}/chat/pdf/cut-lots-barcode-pending`,
      filename: `Cut_Lots_Barcode_Print_Pending_Report.pdf`,
      title: `Cut Complete - Barcode Print Pending Pipeline Report`
    };
  }

  // 5. Check for Cutting Pending (Uncut) Lots Pipeline Report PDF link OR text
  const uncutPendingMatch = msg.text.match(/uncut-lots-pending/i) || msg.text.match(/\b(cutting\s*pending\s*\(uncut\)|uncut\s*lots\s*pipeline|uncut\s*lots\s*report|cutting\s*pending\s*lots)\b/i);
  if (uncutPendingMatch) {
    return {
      type: 'uncut_pending',
      downloadUrl: `${BASE_URL}/chat/pdf/uncut-lots-pending`,
      filename: `Cutting_Pending_Uncut_Lots_Report.pdf`,
      title: `Cutting Pending (Uncut) Lots Floor Pipeline Report`
    };
  }

  // 6. Check for Packed Awaiting Dispatch (Zero Dispatch) PDF / Excel link
  const zeroDispMatch = msg.text.match(/\[(.*?)\]\((https?:\/\/[^\s)]+\/api\/chat\/pdf\/packed-awaiting-dispatch[^\s)]*|.*?\/api\/chat\/pdf\/packed-awaiting-dispatch[^\s)]*)\)/i);
  if (zeroDispMatch) {
    let downloadUrl = `${BASE_URL}/chat/pdf/packed-awaiting-dispatch`;
    if (zeroDispMatch[2]?.includes('?')) {
      const q = zeroDispMatch[2].slice(zeroDispMatch[2].indexOf('?'));
      downloadUrl = `${BASE_URL}/chat/pdf/packed-awaiting-dispatch${q}`;
    }
    const excelUrl = downloadUrl.replace('/pdf/', '/excel/');
    return {
      type: 'packed-awaiting-dispatch',
      downloadUrl,
      excelUrl,
      filename: 'Packed_Awaiting_Dispatch_Zero_Dispatch.pdf',
      excelFilename: 'Packed_Awaiting_Dispatch_Zero_Dispatch.xlsx',
      title: 'Packed Goods Zero Dispatch Audit'
    };
  }

  // 7. Check for Packed Partial Dispatch PDF / Excel link
  const partialDispMatch = msg.text.match(/\[(.*?)\]\((https?:\/\/[^\s)]+\/api\/chat\/pdf\/packed-partial-dispatch[^\s)]*|.*?\/api\/chat\/pdf\/packed-partial-dispatch[^\s)]*)\)/i);
  if (partialDispMatch) {
    let downloadUrl = `${BASE_URL}/chat/pdf/packed-partial-dispatch`;
    if (partialDispMatch[2]?.includes('?')) {
      const q = partialDispMatch[2].slice(partialDispMatch[2].indexOf('?'));
      downloadUrl = `${BASE_URL}/chat/pdf/packed-partial-dispatch${q}`;
    }
    const excelUrl = downloadUrl.replace('/pdf/', '/excel/');
    return {
      type: 'packed-partial-dispatch',
      downloadUrl,
      excelUrl,
      filename: 'Packed_Partial_Dispatch_Stock_Balance.pdf',
      excelFilename: 'Packed_Partial_Dispatch_Stock_Balance.xlsx',
      title: 'Packed Goods Partial Dispatch Audit'
    };
  }

  return null;
};

// Helper to convert Google Drive links to direct previewable CDN URLs or backend proxy
const getDirectImageUrl = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  const driveMatch = trimmed.match(/id=([a-zA-Z0-9_-]+)/) || trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (driveMatch && driveMatch[1]) {
    return `${BASE_URL}/chat/image-proxy?id=${driveMatch[1]}`;
  }
  if (trimmed.includes('googleusercontent.com') && !trimmed.includes('image-proxy')) {
    return `${BASE_URL}/chat/image-proxy?url=${encodeURIComponent(trimmed)}`;
  }
  return trimmed;
};

// Helper to determine if a URL or link is an image
const isImageUrl = (url, linkText = '') => {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!/^(https?:\/\/|\/api\/|data:image\/)/i.test(trimmed)) return false;
  if (/drive\.google\.com|googleusercontent\.com|image-proxy/i.test(trimmed)) return true;
  if (/\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(trimmed)) return true;
  if (/\b(artwork|design|photo|image|view artwork|download image|slip image|picture)\b/i.test(linkText)) return true;
  return false;
};

// Helper to extract image information from message
const extractImageInfo = (msg) => {
  const isValidUrl = (u) => Boolean(u && typeof u === 'string' && /^(https?:\/\/|\/api\/|data:image\/)/i.test(u.trim()));

  if (msg?.imageAttachment) {
    const raw = msg.imageAttachment.url || msg.imageAttachment.downloadUrl;
    if (isValidUrl(raw)) {
      return {
        url: getDirectImageUrl(raw),
        rawUrl: raw,
        lotNumber: msg.imageAttachment.lotNumber,
        title: msg.imageAttachment.title || (msg.imageAttachment.lotNumber ? `Design Artwork (Lot ${msg.imageAttachment.lotNumber})` : 'Design Artwork')
      };
    }
  }
  if (msg?.fileAttachment?.imageAttachment) {
    const img = msg.fileAttachment.imageAttachment;
    if (isValidUrl(img?.url)) {
      return {
        url: getDirectImageUrl(img.url),
        rawUrl: img.url,
        lotNumber: img.lotNumber,
        title: img.title || 'Design Artwork'
      };
    }
  }
  if (!msg?.text) return null;

  // Check for markdown image ![alt](url)
  const imgMd = msg.text.match(/!\[(.*?)\]\((https?:\/\/[^\s)]+|\/api\/[^\s)]+)\)/);
  if (imgMd && isValidUrl(imgMd[2])) {
    return {
      url: getDirectImageUrl(imgMd[2]),
      rawUrl: imgMd[2],
      title: imgMd[1] || 'Design Artwork'
    };
  }

  // Check for [View Artwork](url) or [Artwork](url)
  const artworkLink = msg.text.match(/\[(?:View\s*Artwork|Artwork|Design\s*Image|Image|Photo)\]\((https?:\/\/[^\s)]+)\)/i);
  if (artworkLink && isValidUrl(artworkLink[1])) {
    return {
      url: getDirectImageUrl(artworkLink[1]),
      rawUrl: artworkLink[1],
      title: 'Design Artwork & Style Reference'
    };
  }

  return null;
};

// Helper to extract image gallery from message
const extractImageGallery = (msg) => {
  if (Array.isArray(msg?.imageGallery) && msg.imageGallery.length > 0) {
    return msg.imageGallery;
  }
  if (Array.isArray(msg?.fileAttachment?.imageGallery) && msg.fileAttachment.imageGallery.length > 0) {
    return msg.fileAttachment.imageGallery;
  }
  return null;
};

// Inline Image Viewer component
const ChatInlineImage = ({ src, alt, title, onExpand, isSelf }) => {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isPermanentlyFailed, setIsPermanentlyFailed] = useState(false);

  // Validate that src is a valid HTTP/API URL
  if (!src || typeof src !== 'string' || !/^(https?:\/\/|\/api\/|data:image\/)/i.test(src.trim()) || isPermanentlyFailed) {
    return null;
  }

  const directSrc = getDirectImageUrl(src);
  const proxySrc = `${BASE_URL}/chat/image-proxy?url=${encodeURIComponent(src)}`;
  const currentSrc = hasError ? proxySrc : directSrc;

  return (
    <div
      style={{
        margin: '0.65rem 0',
        display: 'inline-block',
        maxWidth: '100%',
        borderRadius: '12px',
        overflow: 'hidden',
        border: isSelf ? '1.5px solid rgba(255,255,255,0.35)' : '1.5px solid #cbd5e1',
        background: isSelf ? 'rgba(0,0,0,0.2)' : '#ffffff',
        boxShadow: '0 4px 14px rgba(0,0,0,0.08)',
        cursor: 'pointer'
      }}
      onClick={() => onExpand && onExpand(currentSrc, title || alt || 'Design Artwork')}
      title="Click to view full size"
    >
      <div
        style={{
          position: 'relative',
          minWidth: '220px',
          minHeight: '130px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f8fafc'
        }}
      >
        {isLoading && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#f1f5f9',
              color: '#64748b',
              fontSize: '0.75rem',
              fontWeight: 600
            }}
          >
            <span>Loading image...</span>
          </div>
        )}
        <img
          src={currentSrc}
          alt={alt || 'Design Artwork'}
          referrerPolicy="no-referrer"
          onLoad={() => setIsLoading(false)}
          onError={() => {
            if (!hasError) {
              setHasError(true);
            } else {
              setIsPermanentlyFailed(true);
              setIsLoading(false);
            }
          }}
          style={{
            maxWidth: '380px',
            maxHeight: '320px',
            width: 'auto',
            height: 'auto',
            objectFit: 'contain',
            display: 'block'
          }}
        />
      </div>
      <div
        style={{
          padding: '6px 12px',
          background: isSelf ? 'rgba(0,0,0,0.3)' : '#f8fafc',
          borderTop: '1px solid #e2e8f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px'
        }}
      >
        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: isSelf ? '#ffffff' : '#0f172a', display: 'flex', alignItems: 'center', gap: '5px' }}>
          <span>🎨</span> {title || alt || 'Design Artwork & Style'}
        </span>
        <span style={{ fontSize: '0.68rem', color: isSelf ? 'rgba(255,255,255,0.85)' : '#0284c7', fontWeight: 600 }}>
          🔍 Click to expand
        </span>
      </div>
    </div>
  );
};

// Multi-Image Gallery component for party / uncut lots photo collections or accessory materials
const ChatImageGallery = ({ gallery, onImageClick, isSelf }) => {
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  if (!gallery || !Array.isArray(gallery) || gallery.length === 0) return null;

  // Check if this gallery is for accessory materials
  const isAccessoryGallery = gallery.some(item =>
    item.category ||
    item.caption ||
    ['PATCH', 'TAGS', 'TAG', 'LABELS', 'LABEL', 'BUTTONS', 'ZIP', 'DORI', 'TRIMS'].includes((item.garment || '').toUpperCase()) ||
    !item.lotNumber
  );

  // Extract unique categories
  const categories = ['ALL', ...new Set(gallery.map(g => (g.garment || g.category || 'Item').toUpperCase()))];

  const filtered = gallery.filter(item => {
    const matchesCat = selectedCategory === 'ALL' || (item.garment || item.category || '').toUpperCase() === selectedCategory;
    const term = searchTerm.toLowerCase().trim();
    const matchesSearch = !term ||
      String(item.title || '').toLowerCase().includes(term) ||
      String(item.caption || '').toLowerCase().includes(term) ||
      String(item.lotNumber || '').includes(term) ||
      String(item.jobOrder || '').toLowerCase().includes(term) ||
      String(item.garment || '').toLowerCase().includes(term) ||
      String(item.style || '').toLowerCase().includes(term) ||
      String(item.fabric || '').toLowerCase().includes(term);
    return matchesCat && matchesSearch;
  });

  const bannerTitle = isAccessoryGallery
    ? `Verified Accessory Stock Photos (${gallery.length} Items)`
    : `Official Design Artwork Gallery (${gallery.length} Designs)`;

  const countBadge = isAccessoryGallery
    ? `${filtered.length} of ${gallery.length} Items`
    : `${filtered.length} of ${gallery.length} Lots`;

  const searchPlaceholder = isAccessoryGallery
    ? 'Filter by item/location...'
    : 'Filter by lot/fabric...';

  // Handler to download PDF with verified photos
  const handleDownloadPdf = async (e) => {
    e.stopPropagation();
    if (isDownloadingPdf) return;
    setIsDownloadingPdf(true);

    try {
      const itemsToExport = filtered.length > 0 ? filtered : gallery;
      const response = await fetch(`${BASE_URL}/chat/pdf/accessory-stock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: itemsToExport,
          category: selectedCategory,
          title: bannerTitle
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const safeCat = String(selectedCategory || 'Catalog').replace(/[^a-zA-Z0-9_-]/g, '_');
      link.download = `Accessory_Stock_${safeCat}_With_Photos.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.warn('[PDF Export] Direct POST failed, downloading via GET link:', err);
      window.open(`${BASE_URL}/chat/pdf/accessory-stock?category=${encodeURIComponent(selectedCategory)}`, '_blank');
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  return (
    <div
      style={{
        marginTop: '0.85rem',
        marginBottom: '0.65rem',
        borderRadius: '16px',
        background: isSelf ? 'rgba(0, 0, 0, 0.25)' : '#ffffff',
        border: isSelf ? '1.5px solid rgba(255, 255, 255, 0.35)' : '1.5px solid #cbd5e1',
        boxShadow: '0 6px 20px rgba(0, 0, 0, 0.08)',
        overflow: 'hidden'
      }}
    >
      {/* Top Banner */}
      <div
        style={{
          padding: '10px 16px',
          background: isSelf ? 'rgba(255, 255, 255, 0.12)' : 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '1.2rem' }}>{isAccessoryGallery ? '🧰' : '📸'}</span>
          <span style={{ fontWeight: 800, fontSize: '0.9rem', letterSpacing: '-0.01em' }}>
            {bannerTitle}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {/* Download PDF with Photos Action Button */}
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isDownloadingPdf}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: '#ffffff',
              color: '#0284c7',
              border: 'none',
              borderRadius: '20px',
              padding: '4px 12px',
              fontSize: '0.74rem',
              fontWeight: 800,
              cursor: isDownloadingPdf ? 'not-allowed' : 'pointer',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.15)',
              transition: 'all 0.15s ease',
              opacity: isDownloadingPdf ? 0.8 : 1
            }}
            title="Download complete PDF catalog with high-resolution stock photos"
          >
            <FileText style={{ width: '13px', height: '13px', color: '#dc2626' }} />
            <span>{isDownloadingPdf ? 'Generating PDF...' : 'Download PDF with Photos'}</span>
            <Download style={{ width: '12px', height: '12px' }} />
          </button>

          <span style={{ fontSize: '0.72rem', background: 'rgba(255, 255, 255, 0.22)', padding: '3px 10px', borderRadius: '12px', fontWeight: 700 }}>
            {countBadge}
          </span>
        </div>
      </div>

      {/* Filter Tabs & Quick Search */}
      <div
        style={{
          padding: '8px 14px',
          background: isSelf ? 'rgba(0, 0, 0, 0.18)' : '#f8fafc',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap'
        }}
      >
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', flex: 1 }}>
          {categories.map(cat => {
            const count = cat === 'ALL' ? gallery.length : gallery.filter(g => (g.garment || g.category || '').toUpperCase() === cat).length;
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                type="button"
                style={{
                  border: 'none',
                  borderRadius: '20px',
                  padding: '4px 10px',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  background: isSelected
                    ? (isSelf ? '#ffffff' : '#0284c7')
                    : (isSelf ? 'rgba(255, 255, 255, 0.2)' : '#e2e8f0'),
                  color: isSelected
                    ? (isSelf ? '#0284c7' : '#ffffff')
                    : (isSelf ? '#ffffff' : '#475569')
                }}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
        <input
          type="text"
          placeholder={searchPlaceholder}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            border: '1.5px solid #cbd5e1',
            borderRadius: '8px',
            padding: '4px 10px',
            fontSize: '0.74rem',
            width: '170px',
            outline: 'none',
            background: isSelf ? 'rgba(255, 255, 255, 0.95)' : '#ffffff',
            color: '#0f172a'
          }}
        />
      </div>

      {/* Responsive Cards Grid */}
      <div
        style={{
          maxHeight: '520px',
          overflowY: 'auto',
          padding: '14px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))',
          gap: '14px',
          background: isSelf ? 'transparent' : '#f1f5f9'
        }}
      >
        {filtered.map((item, idx) => (
          <div
            key={`gallery-card-${item.lotNumber}-${idx}`}
            onClick={() => onImageClick && onImageClick(getDirectImageUrl(item.url), item.title || `Lot ${item.lotNumber}`)}
            style={{
              borderRadius: '12px',
              overflow: 'hidden',
              background: '#ffffff',
              border: '1.5px solid #cbd5e1',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              transition: 'transform 0.15s ease, box-shadow 0.15s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-3px)';
              e.currentTarget.style.boxShadow = '0 6px 16px rgba(2, 132, 199, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)';
            }}
            title="Click to view full size in Lightbox"
          >
            {/* Image Preview Container */}
            <div
              style={{
                position: 'relative',
                height: '140px',
                background: '#f8fafc',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden'
              }}
            >
              <img
                src={getDirectImageUrl(item.url)}
                alt={item.title || `Lot ${item.lotNumber}`}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const fallback = `${BASE_URL}/chat/image-proxy?url=${encodeURIComponent(item.url)}`;
                  if (e.target.src !== fallback) {
                    e.target.src = fallback;
                  }
                }}
                style={{
                  maxHeight: '100%',
                  maxWidth: '100%',
                  objectFit: 'contain'
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  top: '6px',
                  left: '6px',
                  background: 'rgba(15, 23, 42, 0.88)',
                  color: '#ffffff',
                  fontSize: '0.7rem',
                  fontWeight: 800,
                  padding: '2px 7px',
                  borderRadius: '6px'
                }}
              >
                {item.lotNumber ? `Lot ${item.lotNumber}` : (item.category || item.garment || 'Accessory')}
              </div>
              {item.jobOrder ? (
                <div
                  style={{
                    position: 'absolute',
                    bottom: '6px',
                    right: '6px',
                    background: 'rgba(2, 132, 199, 0.92)',
                    color: '#ffffff',
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    padding: '2px 6px',
                    borderRadius: '6px'
                  }}
                >
                  {item.jobOrder}
                </div>
              ) : null}
            </div>

            {/* Details Bottom Bar */}
            <div style={{ padding: '8px 10px', flex: 1, display: 'flex', flexDirection: 'column', gap: '3px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {item.title || item.name || item.garment || 'Material'}
              </div>
              {item.caption ? (
                <div style={{ fontSize: '0.68rem', color: '#64748b', lineHeight: '1.3' }}>
                  {item.caption}
                </div>
              ) : (
                <>
                  <div style={{ fontSize: '0.68rem', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    Style: <span style={{ fontWeight: 600, color: '#1e293b' }}>{item.style || 'Standard'}</span>
                  </div>
                  <div style={{ fontSize: '0.68rem', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    Fabric: <span style={{ fontWeight: 700, color: '#0284c7' }}>{item.fabric || 'Standard'}</span>
                  </div>
                </>
              )}
              <div style={{ marginTop: 'auto', paddingTop: '4px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px dashed #e2e8f0', fontSize: '0.65rem' }}>
                {item.qty && <span style={{ color: '#64748b', fontWeight: 600 }}>Qty: {item.qty}</span>}
                <span style={{ color: '#0284c7', fontWeight: 700, marginLeft: 'auto' }}>🔍 Full View</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Helper to parse inline tokens: links, images, code badges (bar graphs), and bold text
const formatInlineTokens = (line, isSelf, onImageClick = null, suppressImages = false) => {
  if (!line) return null;

  // 1. Process links and images: [text](url) or ![text](url)
  const tokenRegex = /(!)?\[(.*?)\]\((https?:\/\/[^\s)]+|\/api\/[^\s)]+)\)/g;
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.substring(lastIndex, match.index));
    }
    const isImgToken = match[1] === '!';
    const tokenText = match[2];
    const tokenUrl = match[3];

    if (isImgToken || isImageUrl(tokenUrl, tokenText)) {
      if (!suppressImages) {
        parts.push(
          <span key={`img-${match.index}`} style={{ display: 'inline-block', margin: '4px 0', verticalAlign: 'middle' }}>
            <ChatInlineImage
              src={tokenUrl}
              alt={tokenText}
              title={tokenText}
              isSelf={isSelf}
              onExpand={onImageClick}
            />
          </span>
        );
      }
    } else {
      const isPdf = tokenUrl.includes('/pdf/');
      parts.push(
        <a
          key={`link-${match.index}`}
          href={tokenUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: isSelf ? '#ffffff' : '#0284c7',
            fontWeight: 800,
            textDecoration: 'underline',
            display: isPdf ? 'inline-flex' : 'inline',
            alignItems: 'center',
            gap: '4px',
            background: isPdf ? (isSelf ? 'rgba(255,255,255,0.2)' : '#e0f2fe') : 'transparent',
            padding: isPdf ? '2px 8px' : '0',
            borderRadius: isPdf ? '6px' : '0'
          }}
        >
          {tokenText}
        </a>
      );
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < line.length) {
    parts.push(line.substring(lastIndex));
  }

  // 2. Process inline code / progress bar badges: `code`
  const withCode = parts.flatMap((part, pIdx) => {
    if (typeof part !== 'string') return part;
    const codeSegments = part.split(/(`[^`]+`)/g);
    return codeSegments.map((seg, cIdx) => {
      if (seg.startsWith('`') && seg.endsWith('`')) {
        const codeContent = seg.slice(1, -1);
        return (
          <span
            key={`c-${pIdx}-${cIdx}`}
            style={{
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
              fontSize: '11px',
              letterSpacing: '0.5px',
              padding: '2px 6px',
              margin: '0 3px',
              borderRadius: '6px',
              background: isSelf ? 'rgba(255, 255, 255, 0.15)' : '#f1f5f9',
              color: isSelf ? '#ffffff' : '#0369a1',
              border: isSelf ? '1px solid rgba(255, 255, 255, 0.25)' : '1px solid #cbd5e1',
              display: 'inline-block',
              verticalAlign: 'baseline',
              fontWeight: 700
            }}
          >
            {codeContent}
          </span>
        );
      }
      return seg;
    });
  });

  // 3. Process bold text: **bold**
  const withBold = withCode.flatMap((part, pIdx) => {
    if (typeof part !== 'string') return part;
    // Normalize broken bold tokens in this part first
    const normPart = part
      .replace(/\*\*([^*:\n]+?):\s*\*\*/g, '**$1:**')
      .replace(/\*\*([^*:\n]+?)\s*:\s*\*\*/g, '**$1:**');
    const boldSegments = normPart.split(/(\*\*.*?\*\*)/g);
    return boldSegments.map((seg, sIdx) => {
      if (seg.startsWith('**') && seg.endsWith('**') && seg.length >= 4) {
        return <strong key={`b-${pIdx}-${sIdx}`} style={{ fontWeight: 800 }}>{seg.slice(2, -2)}</strong>;
      }
      // Strip any stray or unclosed asterisks so literal "**" or "*" NEVER display as ugly text/stars
      return seg.replace(/\*\*/g, '');
    });
  });

  return withBold;
};

// AI Assistant Suggested Prompts (Apple Intelligence Experience) by Mode
const AI_SUGGESTED_PROMPTS_BY_MODE = {
  production: [
    {
      icon: '❄️',
      title: 'Winter Pipeline Pendency',
      desc: 'Active winter WIP pipeline audit (Embroidery, Stitching, Packing, Godown • Excludes uncut orders).',
      prompt: 'Winter pipeline pendency'
    },
    {
      icon: '☀️',
      title: 'Summer Pipeline Pendency',
      desc: 'Active summer WIP pipeline audit (Embroidery, Stitching, Packing, Godown • Excludes uncut orders).',
      prompt: 'Summer pipeline pendency'
    },
    {
      icon: '✂️',
      title: 'Live Cutting Status',
      desc: 'Cut vs Pending summary across factory floor.',
      prompt: 'Check live lot cutting status'
    },
    {
      icon: '⏳',
      title: 'Uncut Lots Queue',
      desc: 'Queue of lots awaiting cutting floor allocation.',
      prompt: 'Uncut lots pending in cutting department'
    },
    {
      icon: '🧵',
      title: 'Active Stitching Supervisors',
      desc: 'Running lots allocated to stitching line supervisors.',
      prompt: 'Active stitching supervisors running lots'
    },
    {
      icon: '📊',
      title: 'Floor WIP Summary',
      desc: 'Active work-in-progress summary across all factory lines.',
      prompt: 'WIP production status of current lots'
    }
  ],
  accessory: [
    {
      icon: '🧰',
      title: 'Accessory Storage & Solutions',
      desc: 'Complete overview of materials, low-stock reorder alerts, weight scale verification, and actionable solutions.',
      prompt: 'Accessory SQL storage overview and operational solutions'
    },
    {
      icon: '⚖️',
      title: 'Accessory Weight & Trims',
      desc: 'Verify gross/tare machine weight, lot trim orders, and piece counts.',
      prompt: 'Lot 11028 ka weight capture aur accessory data check karo'
    },
    {
      icon: '📦',
      title: 'Material Stock & Inventory',
      desc: 'Check inventory stock, threshold alerts, and store rack locations.',
      prompt: 'Accessory materials stock report'
    }
  ],
  dispatch: [
    {
      icon: '🚚',
      title: 'Dispatch Overview',
      desc: 'Check live dispatch bills, total pieces dispatched, and recent dispatches.',
      prompt: 'Aaj ka dispatch summary'
    },
    {
      icon: '🏢',
      title: 'Top Buyer Parties',
      desc: 'View top dispatch buyers, order fulfillment, and manifests.',
      prompt: 'Top 5 dispatch buyer parties'
    },
    {
      icon: '📦',
      title: 'Zero Stock Lots',
      desc: 'Finished goods ready in godown with zero pieces dispatched yet.',
      prompt: 'Winter zero dispatch stock'
    },
    {
      icon: '📋',
      title: 'Lot Balance Stock',
      desc: 'Packed pcs, dispatched pcs, godown balance & party dispatch breakdown.',
      prompt: '11860 balance stock'
    }
  ],
  dyeing: [
    {
      icon: '🎨',
      title: 'Dyeing Pendency Summary',
      desc: 'Factory-wide fabric job work status, total pending balance (kg/rolls), and mill counts.',
      prompt: 'Dyeing pending stock summary'
    },
    {
      icon: '🏭',
      title: 'Arjun Dyeing Stock',
      desc: 'Active pending fabric lots, kg balance, and rolls with Arjun.',
      prompt: 'Arjun dyeing pending stock'
    },
    {
      icon: '🏢',
      title: 'Jupiter Dyeing Stock',
      desc: 'Pending fabric balance and roll counts with Jupiter.',
      prompt: 'Jupiter dyeing stock'
    },
    {
      icon: '⚫',
      title: 'Black Shade Dyeing',
      desc: 'All pending fabric lots being processed in Black shade across all mills.',
      prompt: 'Black shade dyeing stock'
    },
    {
      icon: '📋',
      title: 'Lot Dyeing Status',
      desc: 'Check dyeing status, party, issue date, and pending balance for a specific lot.',
      prompt: 'Lot 76052 dyeing status'
    }
  ],
  auto: [
    {
      icon: '❄️',
      title: 'Winter Pipeline Pendency',
      desc: 'Active winter WIP pipeline audit (Embroidery, Stitching, Packing, Godown • Excludes uncut).',
      prompt: 'Winter pipeline pendency'
    },
    {
      icon: '☀️',
      title: 'Summer Pipeline Pendency',
      desc: 'Active summer WIP pipeline audit (Embroidery, Stitching, Packing, Godown • Excludes uncut).',
      prompt: 'Summer pipeline pendency'
    },
    {
      icon: '✂️',
      title: 'Live Cutting Status',
      desc: 'Cut vs Pending summary across factory floor.',
      prompt: 'Check live lot cutting status'
    },
    {
      icon: '🧰',
      title: 'Accessory Storage & Solutions',
      desc: 'Complete overview of materials, low-stock reorder alerts, weight scale verification.',
      prompt: 'Accessory SQL storage overview and operational solutions'
    },
    {
      icon: '📅',
      title: 'Help me organize my day.',
      desc: 'Review pending tasks, high-priority deadlines, and schedule.',
      prompt: 'Help me organize my day: what are my high priority tasks and upcoming deadlines?'
    },
    {
      icon: '✍️',
      title: 'Write something for me.',
      desc: 'Draft executive updates, client replies, or project notes.',
      prompt: 'Help me draft a clear, professional update to leadership about our production progress.'
    }
  ]
};

const AI_SUGGESTED_PROMPTS = AI_SUGGESTED_PROMPTS_BY_MODE.auto;


// macOS-style code block with traffic lights and copy button
const AppleCodeBlock = ({ code, language = 'text' }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="apple-code-container">
      <div className="apple-code-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div className="apple-traffic-lights">
            <span className="apple-traffic-dot" style={{ background: '#FF5F56' }} />
            <span className="apple-traffic-dot" style={{ background: '#FFBD2E' }} />
            <span className="apple-traffic-dot" style={{ background: '#27C93F' }} />
          </div>
          <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'lowercase', color: '#A1A1AA' }}>
            {language}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            background: copied ? 'rgba(52, 199, 89, 0.15)' : 'rgba(255, 255, 255, 0.08)',
            border: 'none',
            color: copied ? '#34C759' : '#FAFAFA',
            padding: '3px 8px',
            borderRadius: '6px',
            fontSize: '11px',
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
          title="Copy code to clipboard"
        >
          {copied ? <Check style={{ width: '12px', height: '12px' }} /> : <Copy style={{ width: '12px', height: '12px' }} />}
          <span>{copied ? 'Copied' : 'Copy Code'}</span>
        </button>
      </div>
      <pre style={{
        margin: 0,
        padding: '12px 14px',
        overflowX: 'auto',
        fontSize: '12px',
        lineHeight: '1.5',
        color: '#E4E4E7',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
      }}>
        <code>{code}</code>
      </pre>
    </div>
  );
};

// Formatter to render clean markdown with styled HTML tables, bold, clickable links, headers, and bar graphs
const renderFormattedMessageText = (text, isSelf, onImageClick, suppressImages = false) => {
  if (!text) return null;

  // 0. Pre-clean and normalize broken / spaced bold markdown tags
  let cleanText = text
    .replace(/\*\*([^*:\n]+?):\s*\*\*/g, '**$1:**')
    .replace(/\*\*([^*:\n]+?)\s*:\s*\*\*/g, '**$1:**');

  // 1. Join any markdown images that were broken across lines (e.g. "![AMIRI]\n(https://...)")
  cleanText = cleanText.replace(/!\[(.*?)\]\s*\n+\s*\((https?:\/\/[^\s)]+)\)/g, '![$1]($2)');

  // 2. Strip any raw/bare Cloudinary URLs that might be in the text so URLs are NEVER printed to user
  cleanText = cleanText.replace(/(?:^|\s)\(?https?:\/\/res\.cloudinary\.com\/[^\s\)\>]+\)?(?:\s|$)/gm, ' ');

  // 3. Clean up empty bullets left by stripped URLs (e.g. "• \n" or "* \n")
  cleanText = cleanText.replace(/^\s*[*•-]\s*$/gm, '');

  const lines = cleanText.split('\n');
  const elements = [];
  let i = 0;

  const isTableLine = (str) => {
    const t = str.trim();
    return t.startsWith('|') && t.endsWith('|') && t.split('|').length >= 3;
  };

  const isTableSeparator = (str) => {
    const t = str.trim();
    return t.startsWith('|') && t.endsWith('|') && /^\|[-:\s|]+\|$/.test(t);
  };

  while (i < lines.length) {
    const line = lines[i];

    // Detect Fenced Code Blocks: ```language ... ```
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3).trim() || 'code';
      i++;
      const codeLines = [];
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++; // skip closing ```
      elements.push(
        <AppleCodeBlock key={`code-block-${elements.length}-${i}`} code={codeLines.join('\n')} language={lang} />
      );
      continue;
    }

    // Detect Markdown Table: Starts with | and followed by separator |---|---|
    if (isTableLine(line) && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headerLine = line;
      i += 2; // Skip header and separator to reach body rows

      const parseRow = (r) => {
        const trimmed = r.trim();
        const core = trimmed.replace(/^\|/, '').replace(/\|$/, '');
        return core.split('|').map(cell => cell.trim());
      };

      const headers = parseRow(headerLine);
      const rows = [];

      while (i < lines.length && isTableLine(lines[i])) {
        rows.push(parseRow(lines[i]));
        i++;
      }

      // 1. Detect if this table is an Issue Logs / Issuance History table
      const isIssueLogsTable = headers.some(h => /issued to|issued by|issue date|receiver/i.test(h)) ||
        lines.slice(Math.max(0, i - rows.length - 15), i).some(l => /issue_logs|issuance history|verified accessory issuance/i.test(l));

      let issueTarget = '';
      if (isIssueLogsTable) {
        for (let prevIdx = i - rows.length - 2; prevIdx >= Math.max(0, i - rows.length - 15); prevIdx--) {
          const pLine = lines[prevIdx] || '';
          const match = pLine.match(/\*\*([A-Za-z0-9_\s-]+(?:\s*(?:LABELS?|TAGS?|PATCHES?|BUTTONS?|ZIPPERS?|DORI|TRIMS?))?)\*\*\s*ke\s*issuance/i) ||
                        pLine.match(/Accessory Issuance History(?::\s*\*\*?([^\n*]+)\*\*?)?/i) ||
                        pLine.match(/brand\s*\*\*?"?([A-Za-z0-9_\s-]+?)"?\*\*?\s*detect/i);
          if (match) {
            issueTarget = match[1]?.replace(/[^a-zA-Z0-9_\s-]/g, '').trim() || '';
            break;
          }
        }
        if (!issueTarget && rows.length > 0) {
          const firstMatCell = rows[0][2] || '';
          const mMatch = firstMatCell.match(/\*\*?([A-Za-z0-9_-]+)/);
          if (mMatch) issueTarget = mMatch[1];
        }
      }

      // 2. Detect if this table is an accessory / inventory stock table (NOT issue logs)
      const isStockTable = !isIssueLogsTable && headers.some(h => /current stock|stock|threshold|packets/i.test(h)) && headers.some(h => /item|material|name/i.test(h));
      let tableCategory = '';
      if (isStockTable) {
        for (let prevIdx = i - rows.length - 2; prevIdx >= Math.max(0, i - rows.length - 15); prevIdx--) {
          const pLine = lines[prevIdx] || '';
          const match = pLine.match(/Verified Accessory Stock(?::\s*\*\*?([^\n*]+)\*\*?)?/i) || pLine.match(/###\s*🏷️?\s*(?:Verified Accessory Stock:?\s*)?\*\*?([^\n*]+)\*\*?/i);
          if (match) {
            tableCategory = match[1]?.replace(/[^a-zA-Z0-9_\s-]/g, '').trim() || '';
            break;
          }
        }
      }

      const showTableHeaderBar = isIssueLogsTable || isStockTable;

      const tablePdfUrl = isIssueLogsTable
        ? `${BASE_URL}/chat/pdf/accessory-issue-logs?search=${encodeURIComponent(issueTarget || '')}&brand=${encodeURIComponent(issueTarget || '')}`
        : `${BASE_URL}/chat/pdf/accessory-stock?category=${encodeURIComponent(tableCategory || 'ALL')}&search=${encodeURIComponent(tableCategory || '')}`;

      const tablePdfFilename = isIssueLogsTable
        ? `Accessory_Issue_Logs_${issueTarget ? issueTarget.replace(/\s+/g, '_') : 'Report'}.pdf`
        : `Accessory_Stock_${tableCategory ? tableCategory.replace(/\s+/g, '_') : 'Data'}_Report.pdf`;

      const tableHeaderTitle = isIssueLogsTable
        ? `📋 ${issueTarget ? `${issueTarget} ` : ''}Verified Issue Logs`
        : `📊 ${tableCategory ? `${tableCategory} Stock Data` : 'Verified Inventory'}`;

      const tableCountLabel = isIssueLogsTable
        ? `(${rows.length} ${rows.length === 1 ? 'entry' : 'entries'})`
        : `(${rows.length} ${rows.length === 1 ? 'item' : 'items'})`;

      const tableButtonLabel = isIssueLogsTable
        ? 'Download Issue Logs PDF'
        : 'Download Stock PDF';

      const tableButtonTitle = isIssueLogsTable
        ? 'Download verified issuance history report as PDF'
        : 'Download this verified stock table as PDF';

      const tableButtonBg = isIssueLogsTable ? '#4f46e5' : '#0284c7';

      elements.push(
        <div
          key={`tbl-${elements.length}`}
          style={{
            margin: '12px 0',
            borderRadius: '10px',
            border: isSelf ? '1px solid rgba(255,255,255,0.25)' : '1px solid #cbd5e1',
            background: isSelf ? 'rgba(0,0,0,0.16)' : '#ffffff',
            boxShadow: isSelf ? 'none' : '0 2px 6px rgba(0,0,0,0.05)',
            overflow: 'hidden'
          }}
        >
          {showTableHeaderBar && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '7px 12px',
                background: isSelf ? 'rgba(255,255,255,0.09)' : '#f8fafc',
                borderBottom: isSelf ? '1px solid rgba(255,255,255,0.15)' : '1px solid #e2e8f0',
                flexWrap: 'wrap',
                gap: '8px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '12px', fontWeight: 800, color: isSelf ? '#ffffff' : '#0f172a' }}>
                  {tableHeaderTitle}
                </span>
                <span style={{ fontSize: '11px', color: isSelf ? 'rgba(255,255,255,0.7)' : '#64748b' }}>
                  {tableCountLabel}
                </span>
              </div>
              <a
                href={tablePdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                download={tablePdfFilename}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  background: isSelf ? '#ffffff' : tableButtonBg,
                  color: isSelf ? tableButtonBg : '#ffffff',
                  padding: '4px 11px',
                  borderRadius: '6px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  textDecoration: 'none',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  cursor: 'pointer'
                }}
                title={tableButtonTitle}
              >
                <Download style={{ width: '12px', height: '12px' }} />
                <span>{tableButtonLabel}</span>
              </a>
            </div>
          )}
          <div
            style={{
              overflowX: 'auto',
              maxHeight: '480px',
              overflowY: 'auto'
            }}
          >
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '12.5px',
                fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
                textAlign: 'left'
              }}
            >
              <thead>
                <tr
                  style={{
                    position: 'sticky',
                    top: 0,
                    zIndex: 2,
                    background: isSelf ? '#1e293b' : '#f1f5f9',
                    borderBottom: isSelf ? '2px solid rgba(255,255,255,0.25)' : '2px solid #cbd5e1'
                  }}
                >
                  {headers.map((h, hIdx) => (
                    <th
                      key={hIdx}
                      style={{
                        padding: '8px 12px',
                        fontWeight: 800,
                        color: isSelf ? '#ffffff' : '#0f172a',
                        whiteSpace: 'nowrap',
                        borderRight: isSelf ? '1px solid rgba(255,255,255,0.08)' : '1px solid #f1f5f9'
                      }}
                    >
                      {formatInlineTokens(h, isSelf, onImageClick, suppressImages)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((rowCells, rIdx) => (
                  <tr
                    key={rIdx}
                    style={{
                      background: rIdx % 2 === 0
                        ? 'transparent'
                        : (isSelf ? 'rgba(255,255,255,0.04)' : '#f8fafc'),
                      borderBottom: isSelf ? '1px solid rgba(255,255,255,0.08)' : '1px solid #f1f5f9'
                    }}
                  >
                    {rowCells.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        style={{
                          padding: '7px 12px',
                          color: isSelf ? '#f8fafc' : '#1e293b',
                          whiteSpace: 'nowrap',
                          borderRight: isSelf ? '1px solid rgba(255,255,255,0.05)' : '1px solid #f8fafc'
                        }}
                      >
                        {formatInlineTokens(cell, isSelf, onImageClick, suppressImages)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
      continue;
    }

    // Suppress Zip, Dori, and Trims tracking sections per user directive
    const lowerLine = line.toLowerCase();
    if (
      lowerLine.includes('zip procurement') ||
      lowerLine.includes('zip entry') ||
      lowerLine.includes('dori order') ||
      lowerLine.includes('trims & material procurement')
    ) {
      i++;
      // Skip subsequent bullet lines until next section or divider
      while (i < lines.length && !lines[i].startsWith('#') && !/^[-*_]{3,}\s*$/.test(lines[i].trim())) {
        i++;
      }
      continue;
    }

    // Horizontal Rule: ---, ***, ___
    if (/^[-*_]{3,}\s*$/.test(line.trim())) {
      elements.push(
        <hr
          key={`hr-${i}`}
          style={{
            border: 'none',
            borderTop: isSelf ? '1px solid rgba(255,255,255,0.2)' : '1px solid #e2e8f0',
            margin: '10px 0',
            width: '100%'
          }}
        />
      );
      i++;
      continue;
    }

    // Markdown Headers: #### Header (e.g. #### 3. Stitching Department)
    if (line.startsWith('#### ')) {
      const cleanH4 = line.replace(/^####\s+/, '');
      elements.push(
        <div
          key={`h4-${i}`}
          style={{
            fontSize: '13px',
            fontWeight: 800,
            margin: '10px 0 5px 0',
            color: isSelf ? '#ffffff' : '#0369a1',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 10px',
            borderRadius: '8px',
            background: isSelf ? 'rgba(255,255,255,0.12)' : '#f0f9ff',
            border: isSelf ? '1px solid rgba(255,255,255,0.25)' : '1px solid #bae6fd',
            boxShadow: isSelf ? 'none' : '0 1px 3px rgba(2, 132, 199, 0.08)'
          }}
        >
          <span>🔹</span>
          <span>{formatInlineTokens(cleanH4, isSelf, onImageClick, suppressImages)}</span>
        </div>
      );
      i++;
      continue;
    }

    // Markdown Headers: ### Header
    if (line.startsWith('### ')) {
      elements.push(
        <div
          key={`h3-${i}`}
          style={{
            fontSize: '14.5px',
            fontWeight: 800,
            margin: '10px 0 4px 0',
            color: isSelf ? '#ffffff' : '#0f172a',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          {formatInlineTokens(line.replace(/^###\s+/, ''), isSelf, onImageClick, suppressImages)}
        </div>
      );
      i++;
      continue;
    }

    // Markdown Headers: ## Header
    if (line.startsWith('## ')) {
      elements.push(
        <div
          key={`h2-${i}`}
          style={{
            fontSize: '15.5px',
            fontWeight: 800,
            margin: '12px 0 6px 0',
            color: isSelf ? '#ffffff' : '#0f172a'
          }}
        >
          {formatInlineTokens(line.replace(/^##\s+/, ''), isSelf, onImageClick, suppressImages)}
        </div>
      );
      i++;
      continue;
    }

    // Markdown Headers: # Header
    if (line.startsWith('# ')) {
      elements.push(
        <div
          key={`h1-${i}`}
          style={{
            fontSize: '16.5px',
            fontWeight: 900,
            margin: '14px 0 6px 0',
            color: isSelf ? '#ffffff' : '#0f172a'
          }}
        >
          {formatInlineTokens(line.replace(/^#\s+/, ''), isSelf, onImageClick, suppressImages)}
        </div>
      );
      i++;
      continue;
    }

    // Numbered List Items: 1. Text or 1. Lot 12345: ...
    const numListMatch = line.match(/^\s*(\d+)\.\s+(.+)$/);
    if (numListMatch) {
      const numIdx = numListMatch[1];
      const itemContent = numListMatch[2].trim();
      elements.push(
        <div
          key={`num-li-${i}`}
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px',
            margin: '4px 0',
            lineHeight: '1.5',
            fontSize: '0.85rem'
          }}
        >
          <span
            style={{
              background: isSelf ? 'rgba(255,255,255,0.2)' : '#e0f2fe',
              color: isSelf ? '#ffffff' : '#0369a1',
              borderRadius: '6px',
              padding: '1px 6px',
              fontWeight: 800,
              fontSize: '0.75rem',
              flexShrink: 0,
              marginTop: '2px'
            }}
          >
            {numIdx}
          </span>
          <div style={{ flex: 1, color: isSelf ? '#ffffff' : '#1e293b' }}>
            {formatInlineTokens(itemContent, isSelf, onImageClick, suppressImages)}
          </div>
        </div>
      );
      i++;
      continue;
    }

    // Smart Bullet Points & Key-Value Status Badges
    if (/^\s*[*•-]\s+/.test(line)) {
      const cleanLine = line.replace(/^\s*[*•-]\s+/, '');
      const kvMatch = cleanLine.match(/^([^:]+):\s*(.+)$/);

      if (kvMatch) {
        const rawKey = kvMatch[1].replace(/[*_#]/g, '').trim();
        let rawVal = kvMatch[2].replace(/^[:* ]+|[:* ]+$/g, '').trim();
        rawVal = rawVal.replace(/^\*+\s*/, '').replace(/\s*\*+$/, '');
        const lowerKey = rawKey.toLowerCase();
        const isStatus = lowerKey.includes('status');
        const isSupervisor = lowerKey.includes('supervisor');
        const isQuantity = lowerKey.includes('quantity') || lowerKey.includes('qty') || lowerKey.includes('pcs');
        const isDate = lowerKey.includes('date');
        const isTaskId = lowerKey === 'task id' || lowerKey === 'taskid' || lowerKey.includes('task id');

        elements.push(
          <div
            key={`li-kv-${i}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '6px',
              margin: '3px 0',
              lineHeight: '1.4',
              fontSize: '0.84rem'
            }}
          >
            <span style={{ fontWeight: 800, color: isSelf ? 'rgba(255,255,255,0.92)' : '#475569', minWidth: '85px' }}>
              {isDate ? '📅 ' : isSupervisor ? '👤 ' : isQuantity ? '📦 ' : isStatus ? '⚡ ' : isTaskId ? '🎯 ' : '• '}
              {rawKey}:
            </span>

            {isTaskId ? (
              <span
                style={{
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                  fontWeight: 800,
                  fontSize: '0.82rem',
                  color: isSelf ? '#ffffff' : '#0369a1',
                  background: isSelf ? 'rgba(255, 255, 255, 0.15)' : '#e0f2fe',
                  border: isSelf ? '1px solid rgba(255, 255, 255, 0.25)' : '1px solid #bae6fd',
                  padding: '2px 8px',
                  borderRadius: '6px'
                }}
              >
                {rawVal.replace(/[`*]/g, '').trim()}
              </span>
            ) : isStatus ? (
              /complete|packed|registered|✓/i.test(rawVal) ? (
                <span style={{ background: '#dcfce7', color: '#15803d', border: '1px solid #86efac', borderRadius: '12px', padding: '2px 8px', fontWeight: 800, fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  {rawVal.replace(/\*\*/g, '').trim()}
                </span>
              ) : /wip|progress|ongoing/i.test(rawVal) ? (
                <span style={{ background: '#fef3c7', color: '#b45309', border: '1px solid #fcd34d', borderRadius: '12px', padding: '2px 8px', fontWeight: 800, fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  ⏳ {rawVal.replace(/\*\*/g, '').trim()}
                </span>
              ) : (
                <span style={{ background: '#e0f2fe', color: '#0369a1', border: '1px solid #bae6fd', borderRadius: '12px', padding: '2px 8px', fontWeight: 800, fontSize: '0.78rem' }}>
                  {rawVal.replace(/\*\*/g, '').trim()}
                </span>
              )
            ) : isQuantity ? (
              <span style={{ background: isSelf ? 'rgba(255,255,255,0.18)' : '#f1f5f9', color: isSelf ? '#ffffff' : '#0f172a', border: isSelf ? '1px solid rgba(255,255,255,0.3)' : '1px solid #cbd5e1', borderRadius: '6px', padding: '1px 8px', fontWeight: 800, fontSize: '0.8rem' }}>
                {rawVal}
              </span>
            ) : isSupervisor ? (
              <span style={{ background: isSelf ? 'rgba(255,255,255,0.15)' : '#f0f9ff', color: isSelf ? '#ffffff' : '#0369a1', border: isSelf ? '1px solid rgba(255,255,255,0.25)' : '1px solid #bae6fd', borderRadius: '6px', padding: '1px 8px', fontWeight: 700, fontSize: '0.8rem' }}>
                {rawVal}
              </span>
            ) : (
              <span style={{ color: isSelf ? '#ffffff' : '#1e293b', fontWeight: 600 }}>
                {formatInlineTokens(rawVal, isSelf, onImageClick, suppressImages)}
              </span>
            )}
          </div>
        );
        i++;
        continue;
      }

      elements.push(
        <div
          key={`li-${i}`}
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '6px',
            margin: '3px 0',
            lineHeight: '1.5'
          }}
        >
          <span style={{ color: isSelf ? 'rgba(255,255,255,0.7)' : '#0284c7', fontWeight: 800, minWidth: '10px' }}>•</span>
          <div style={{ flex: 1 }}>
            {formatInlineTokens(cleanLine, isSelf, onImageClick, suppressImages)}
          </div>
        </div>
      );
      i++;
      continue;
    }

    // Standard paragraph or empty line
    elements.push(
      <div
        key={`line-${i}`}
        style={{
          minHeight: line.trim() === '' ? '0.45rem' : 'auto',
          lineHeight: '1.5',
          fontStyle: /^\*.*\*$/.test(line.trim()) ? 'italic' : 'normal',
          opacity: /^\*.*\*$/.test(line.trim()) ? 0.92 : 1
        }}
      >
        {formatInlineTokens(line, isSelf, onImageClick, suppressImages)}
      </div>
    );
    i++;
  }

  return elements;
};

export default function ChatView() {
  const {
    chatChannels = [],
    chatMessages = {},
    activeChannelId,
    setActiveChannelId,
    sendChatMessage,
    startDirectChat,
    activeUser,
    users = [],
    tasks = [],
    setSelectedTaskId,
    isAiTyping,
    typingUsers = {},
    sendTypingStatus,
    reactToMessage,
    deleteChatMessage,
    clearChat,
    deleteChatChannel,
    setViewingUserProfile,
    chatPagination = {},
    loadMoreMessages,
    isStatusCreatorOpen,
    setIsStatusCreatorOpen,
    isStatusPrivacyOpen,
    setIsStatusPrivacyOpen,
    aiQueryMode = 'auto',
    changeAiQueryMode = () => {}
  } = useTaskContext();

  const [clearChatConfirm, setClearChatConfirm] = useState(false);
  const [deleteChannelConfirm, setDeleteChannelConfirm] = useState(false);
  const [messageInput, setMessageInput] = useState('');
  const [selectedTaskAttach, setSelectedTaskAttach] = useState('');
  const [selectedImage, setSelectedImage] = useState(null); // { dataUrl, name, size }
  const [selectedFile, setSelectedFile] = useState(null); // { dataUrl, name, size, type }
  const [previewImage, setPreviewImage] = useState(null); // Lightbox dataUrl
  const [filterQuery, setFilterQuery] = useState('');
  const [sidebarTab, setSidebarTab] = useState('all'); // 'ai' | 'all' | 'personal' | 'groups'
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [hoveredMsgId, setHoveredMsgId] = useState(null);
  const [copiedMsgId, setCopiedMsgId] = useState(null);
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const [isGroupInfoOpen, setIsGroupInfoOpen] = useState(false);
  const [isAiInfoOpen, setIsAiInfoOpen] = useState(false);
  const [isLinkedSheetsOpen, setIsLinkedSheetsOpen] = useState(false);
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(false);
  const [callNotification, setCallNotification] = useState(null);
  const [isHeaderHovered, setIsHeaderHovered] = useState(false);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [taggedUser, setTaggedUser] = useState(null);
  const [showTagMenu, setShowTagMenu] = useState(false);
  const [tagSearch, setTagSearch] = useState('');
  const [requireEaFollowup, setRequireEaFollowup] = useState(false);
  const [isSchedulingTask, setIsSchedulingTask] = useState(false);
  const [scheduledTime, setScheduledTime] = useState('');
  const [mobileActivePane, setMobileActivePane] = useState('roster');
  const [pushState, setPushState] = useState(() => getPushPermission());
  const [pushFeedback, setPushFeedback] = useState('');

  const handleEnablePushAlerts = async () => {
    try {
      setPushFeedback('Enabling...');
      await subscribeToPushNotifications(activeUser, { sendTest: true });
      setPushState('granted');
      setPushFeedback('Alerts On ✓');
      setTimeout(() => setPushFeedback(''), 3500);
    } catch (err) {
      setPushState(getPushPermission());
      setPushFeedback(err?.message?.includes('Home Screen') ? 'Add to Home' : 'Blocked');
      setTimeout(() => setPushFeedback(''), 4000);
    }
  };

  const { startCall } = useCallContext();

  const handleStartCall = (type, targetContact, autoShareScreen = false) => {
    const contact = targetContact || directContact;
    if (!contact || !contact.id) {
      console.warn('Target contact not found for call.');
      return;
    }
    startCall(contact, type, activeChannel?.id, autoShareScreen);
  };

  const handleCopyMessage = (msgId, text) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedMsgId(msgId);
    setTimeout(() => setCopiedMsgId(null), 2000);
  };

  const messagesContainerRef = useRef(null);
  const scrollRafRef = useRef(null);
  const isAutoScrollEnabled = useRef(true);
  const messagesEndRef = useRef(null);
  const typingTimerRef = useRef(null);
  const imageInputRef = useRef(null);
  const docInputRef = useRef(null);
  const audioInputRef = useRef(null);
  const emojiPickerRef = useRef(null);
  const attachMenuRef = useRef(null);
  const tagMenuRef = useRef(null);

  // Voice recording hook
  const {
    isRecording,
    formattedTime,
    startRecording,
    stopRecording,
    cancelRecording,
    error: voiceError
  } = useVoiceRecorder();

  const activeChannel = chatChannels.find(c => c.id === activeChannelId) || chatChannels[0] || { id: 'chan-ai', name: 'Kyara AI' };
  const rawChannelMessages = chatMessages[activeChannelId] || [];
  const channelMessages = rawChannelMessages.filter((msg, idx, arr) => {
    const firstById = arr.findIndex(m => m.id === msg.id);
    if (firstById !== idx) return false;

    const earlierTwin = arr.slice(0, idx).find(m =>
      String(m.senderId) === String(msg.senderId) &&
      (m.text || '').trim() === (msg.text || '').trim() &&
      JSON.stringify(m.taskAttachment || null) === JSON.stringify(msg.taskAttachment || null) &&
      JSON.stringify(m.fileAttachment || null) === JSON.stringify(msg.fileAttachment || null) &&
      (m.imageUrl || null) === (msg.imageUrl || null) &&
      (m.audioUrl || null) === (msg.audioUrl || null) &&
      Math.abs(new Date(m.timestamp || 0).getTime() - new Date(msg.timestamp || 0).getTime()) < 10000
    );
    return !earlierTwin;
  });
  const currentTypers = (typingUsers && typingUsers[activeChannelId]) ? typingUsers[activeChannelId].filter(u => u !== activeUser?.name) : [];

  // Robust resolver for direct chat contact to view their profile like WhatsApp
  const getDirectChatUser = (channel = activeChannel) => {
    if (!channel) return null;

    // 1. DM channel id convention: dm-user1-user2 (deterministic & highest priority)
    if (channel.id && typeof channel.id === 'string' && channel.id.startsWith('dm-')) {
      const parts = channel.id.replace('dm-', '').split('-');
      const otherId = parts.find(part => String(part) !== String(activeUser?.id));
      if (otherId) {
        const found = users.find(u => String(u.id) === String(otherId));
        if (found) return found;
      }
    }

    // 2. Member list / participant IDs excluding the logged in user
    if (channel.participantIds && Array.isArray(channel.participantIds)) {
      const otherId = channel.participantIds.find(id => String(id) !== String(activeUser?.id));
      if (otherId) {
        const found = users.find(u => String(u.id) === String(otherId));
        if (found) return found;
      }
    }

    // 3. Direct targetUser payload attached to channel (ensuring it is not the active user)
    if (channel.targetUser?.id && String(channel.targetUser.id) !== String(activeUser?.id)) {
      const found = users.find(u => String(u.id) === String(channel.targetUser.id));
      if (found) return found;
      return channel.targetUser;
    }

    // 4. Exact matching by channel name against user roster (excluding the active user)
    if (channel.name && channel.name.trim().toLowerCase() !== activeUser?.name?.trim().toLowerCase()) {
      const trimmed = channel.name.trim().toLowerCase();
      const match = users.find(u => u.name && u.name.trim().toLowerCase() === trimmed && String(u.id) !== String(activeUser?.id));
      if (match) return match;
    }

    // 5. Partial name substring fallback (excluding the active user)
    if (channel.name && channel.name.trim().toLowerCase() !== activeUser?.name?.trim().toLowerCase()) {
      const matchPartial = users.find(u =>
        String(u.id) !== String(activeUser?.id) &&
        u.name && (
          channel.name.toLowerCase().includes(u.name.toLowerCase()) ||
          u.name.toLowerCase().includes(channel.name.toLowerCase())
        )
      );
      if (matchPartial) return matchPartial;
    }

    return null;
  };

  const isDirectChat = activeChannel.type === 'direct' || (typeof activeChannel.id === 'string' && activeChannel.id.startsWith('dm-'));
  const directContact = isDirectChat ? getDirectChatUser(activeChannel) : null;

  const chatDisplayName = directContact ? directContact.name : activeChannel.name;
  const chatDisplayAvatar = directContact ? directContact.avatar : activeChannel.avatar;
  const chatDisplayRole = directContact
    ? `${directContact.role} • ${directContact.department || 'Team'}`
    : (activeChannel.roleBadge || activeChannel.description || 'Active Channel');

  // WhatsApp-Style click handler for active chat header
  const handleHeaderClick = () => {
    if (isDirectChat) {
      const target = directContact || getDirectChatUser(activeChannel);
      if (target && target.id && setViewingUserProfile) {
        setViewingUserProfile(target.id);
      } else {
        // Fallback: if name matches any user other than active user
        const fallback = users.find(u => String(u.id) !== String(activeUser?.id) && u.name?.toLowerCase().includes(chatDisplayName?.toLowerCase()));
        if (fallback && setViewingUserProfile) {
          setViewingUserProfile(fallback.id);
        }
      }
    } else if (activeChannel.type === 'group' || activeChannel.type === 'public') {
      setIsGroupInfoOpen(true);
    } else if (activeChannel.type === 'ai') {
      setIsAiInfoOpen(true);
    }
  };

  const isPrependingRef = useRef(false);

  const scrollToBottom = (behavior = 'smooth') => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: behavior
      });
    }
  };

  const handleScroll = () => {
    if (scrollRafRef.current) return;
    scrollRafRef.current = requestAnimationFrame(async () => {
      scrollRafRef.current = null;
      if (!messagesContainerRef.current) return;
      const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
      const nearBottom = scrollHeight - scrollTop - clientHeight < 120;
      isAutoScrollEnabled.current = nearBottom;
      setIsAtBottom(prev => (prev !== nearBottom ? nearBottom : prev));

      // WhatsApp-style Reverse Infinite Scroll: Load older messages when scrolling to top (scrollTop < 70)
      const pagination = chatPagination[activeChannelId] || {};
      if (scrollTop < 70 && pagination.hasMore && !pagination.isLoadingMore && !isPrependingRef.current) {
        isPrependingRef.current = true;
        const prevScrollHeight = scrollHeight;
        const prevScrollTop = scrollTop;

        await loadMoreMessages(activeChannelId);

        // Preserve exact scroll position so user doesn't jump
        requestAnimationFrame(() => {
          if (messagesContainerRef.current) {
            const newScrollHeight = messagesContainerRef.current.scrollHeight;
            messagesContainerRef.current.scrollTop = newScrollHeight - prevScrollHeight + prevScrollTop;
          }
          setTimeout(() => {
            isPrependingRef.current = false;
          }, 120);
        });
      }
    });
  };

  const handleLoadMoreManual = async () => {
    if (!messagesContainerRef.current) return;
    isPrependingRef.current = true;
    const prevScrollHeight = messagesContainerRef.current.scrollHeight;

    await loadMoreMessages(activeChannelId);

    requestAnimationFrame(() => {
      if (messagesContainerRef.current) {
        const newScrollHeight = messagesContainerRef.current.scrollHeight;
        messagesContainerRef.current.scrollTop = newScrollHeight - prevScrollHeight;
      }
      setTimeout(() => {
        isPrependingRef.current = false;
      }, 120);
    });
  };

  // Always jump to bottom when changing channels
  useEffect(() => {
    isAutoScrollEnabled.current = true;
    setIsAtBottom(true);
    const timer = setTimeout(() => {
      scrollToBottom('auto');
    }, 40);
    return () => clearTimeout(timer);
  }, [activeChannelId]);

  // Only auto-scroll on new messages if user was already at the bottom and not prepending older messages
  useEffect(() => {
    if (isPrependingRef.current) return;
    if (isAutoScrollEnabled.current) {
      scrollToBottom('smooth');
    }
  }, [channelMessages.length, selectedImage, selectedFile]);

  // Close popovers on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(e.target)) {
        setShowEmojiPicker(false);
      }
      if (attachMenuRef.current && !attachMenuRef.current.contains(e.target)) {
        setShowAttachMenu(false);
      }
      if (tagMenuRef.current && !tagMenuRef.current.contains(e.target)) {
        setShowTagMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Listen for mobile back gestures to step back cleanly within ChatView
  useEffect(() => {
    const handleMobileBack = (e) => {
      if (previewImage) {
        e.preventDefault();
        setPreviewImage(null);
      } else if (isGroupInfoOpen) {
        e.preventDefault();
        setIsGroupInfoOpen(false);
      } else if (isAiInfoOpen) {
        e.preventDefault();
        setIsAiInfoOpen(false);
      } else if (isLinkedSheetsOpen) {
        e.preventDefault();
        setIsLinkedSheetsOpen(false);
      } else if (isCreateGroupOpen) {
        e.preventDefault();
        setIsCreateGroupOpen(false);
      } else if (mobileActivePane === 'chat') {
        e.preventDefault();
        setMobileActivePane('roster');
      }
    };

    window.addEventListener('app:mobileback', handleMobileBack);
    return () => window.removeEventListener('app:mobileback', handleMobileBack);
  }, [mobileActivePane, previewImage, isGroupInfoOpen, isAiInfoOpen, isLinkedSheetsOpen, isCreateGroupOpen]);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setMessageInput(val);

    // Auto-detect @ typing for member tagging autocomplete
    const cursor = e.target.selectionEnd || val.length;
    const textBeforeCursor = val.slice(0, cursor);
    const atMatch = textBeforeCursor.match(/@([a-zA-Z0-9_]*)$/);

    if (atMatch) {
      setShowTagMenu(true);
      setTagSearch(atMatch[1] || '');
    } else if (showTagMenu && !val.includes('@')) {
      setShowTagMenu(false);
      setTagSearch('');
    }

    if (sendTypingStatus && activeUser?.name) {
      sendTypingStatus(activeChannelId, activeUser.name, true);
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      typingTimerRef.current = setTimeout(() => {
        sendTypingStatus(activeChannelId, activeUser.name, false);
      }, 1500);
    }
  };

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file (PNG, JPG, JPEG, GIF, WebP)');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setSelectedImage({
        dataUrl: event.target.result,
        name: file.name,
        size: Math.round(file.size / 1024)
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
    setShowAttachMenu(false);
  };

  const handleDocumentSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setSelectedFile({
        dataUrl: event.target.result,
        name: file.name,
        size: Math.round(file.size / 1024),
        type: file.type || 'document'
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
    setShowAttachMenu(false);
  };

  const handleAudioFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      sendChatMessage(
        activeChannelId,
        '',
        null,
        null,
        event.target.result,
        null
      );
    };
    reader.readAsDataURL(file);
    e.target.value = '';
    setShowAttachMenu(false);
  };

  const handleSendVoiceNote = async () => {
    try {
      const result = await stopRecording();
      if (result && result.dataUrl) {
        sendChatMessage(activeChannelId, '', null, null, result.dataUrl, null, null, false, aiQueryMode);
        isAutoScrollEnabled.current = true;
        setIsAtBottom(true);
        setTimeout(() => scrollToBottom('smooth'), 50);
      }
    } catch (err) {
      console.error('Failed to send voice note:', err);
    }
  };

  const handleEmojiClick = (emoji) => {
    setMessageInput(prev => prev + emoji);
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!messageInput.trim() && !selectedTaskAttach && !selectedImage && !selectedFile && !taggedUser && !isSchedulingTask) return;

    if (sendTypingStatus && activeUser?.name) {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      sendTypingStatus(activeChannelId, activeUser.name, false);
    }

    // Auto-detect tagged user if not explicitly selected but typed with @
    let effectiveTaggedUserId = taggedUser ? taggedUser.id : null;
    if (!effectiveTaggedUserId && messageInput.includes('@')) {
      const atMatch = messageInput.match(/@([a-zA-Z0-9_.\s]+?)(?:\s|$|:|,)/);
      if (atMatch) {
        const queryStr = atMatch[1].trim().toLowerCase();
        const matched = users.find(u => {
          const uName = (u.name || '').toLowerCase();
          const uFirst = uName.split(' ')[0];
          return uName === queryStr || uFirst === queryStr || uName.startsWith(queryStr);
        });
        if (matched) {
          effectiveTaggedUserId = matched.id;
        }
      }
    }

    sendChatMessage(
      activeChannelId,
      messageInput,
      selectedTaskAttach || null,
      selectedImage ? selectedImage.dataUrl : null,
      null, // audioUrl
      selectedFile ? selectedFile : null, // fileAttachment
      effectiveTaggedUserId,
      requireEaFollowup,
      aiQueryMode,
      isSchedulingTask,
      isSchedulingTask ? scheduledTime : null
    );

    setMessageInput('');
    setSelectedTaskAttach('');
    setTaggedUser(null);
    setRequireEaFollowup(false);
    setIsSchedulingTask(false);
    setScheduledTime('');
    setSelectedImage(null);
    setSelectedFile(null);
    setShowEmojiPicker(false);
    setShowAttachMenu(false);
    setShowTagMenu(false);
    setTagSearch('');
    isAutoScrollEnabled.current = true;
    setIsAtBottom(true);
    setTimeout(() => scrollToBottom('smooth'), 50);
  };

  const handleQuickAiPrompt = (promptText) => {
    const aiTargetId = activeChannel?.type === 'ai' ? activeChannel.id : (chatChannels.find(c => c.type === 'ai')?.id || (activeUser?.id ? `chan-ai-${activeUser.id}` : 'chan-ai'));
    sendChatMessage(aiTargetId, promptText);
    isAutoScrollEnabled.current = true;
    setIsAtBottom(true);
    setTimeout(() => scrollToBottom('smooth'), 50);
  };

  // Filter channels & team members
  const filteredChannels = chatChannels.filter(c =>
    c.name.toLowerCase().includes(filterQuery.toLowerCase()) ||
    (c.roleBadge && c.roleBadge.toLowerCase().includes(filterQuery.toLowerCase()))
  );

  const teamMembers = users.filter(u => u.id !== activeUser?.id);
  const filteredTeamMembers = teamMembers.filter(u =>
    u.name.toLowerCase().includes(filterQuery.toLowerCase()) ||
    (u.role && u.role.toLowerCase().includes(filterQuery.toLowerCase())) ||
    (u.department && u.department.toLowerCase().includes(filterQuery.toLowerCase()))
  );

  return (
    <div
      className="chat-outer-wrapper"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        maxHeight: '100%',
        width: '100%',
        maxWidth: '1650px',
        margin: '0 auto',
        minHeight: 0,
        boxSizing: 'border-box',
        overflow: 'hidden'
      }}
    >
      <div
        className="chat-main-container"
        style={{
          height: '100%',
          width: '100%',
          minHeight: 0,
          flex: 1,
          overflow: 'hidden'
        }}
      >
        {/* Apple Left Sidebar: Channels & Team Members Roster */}
        <div
          className={`chat-roster-pane ${mobileActivePane === 'chat' ? 'chat-pane-hidden-mobile' : ''}`}
        >
        {/* Header & Search */}
        <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-sidebar)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.65rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <div style={{ width: '26px', height: '26px', borderRadius: '7px', background: 'var(--brand-primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <MessageSquare style={{ width: '15px', height: '15px' }} />
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', margin: 0 }}>
                Messages
              </h3>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button
                type="button"
                onClick={handleEnablePushAlerts}
                style={{
                  fontSize: '0.68rem',
                  padding: '3px 8px',
                  borderRadius: '8px',
                  background: pushState === 'granted' ? '#DCFCE7' : '#FEF3C7',
                  color: pushState === 'granted' ? '#15803D' : '#B45309',
                  border: `1px solid ${pushState === 'granted' ? '#86EFAC' : '#FCD34D'}`,
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
                title={pushState === 'granted' ? 'Push Alerts Active (Tap to Test)' : 'Enable Real Mobile Push Notifications'}
              >
                <Bell style={{ width: '12px', height: '12px' }} />
                <span>{pushFeedback || (pushState === 'granted' ? 'Alerts On' : 'Alerts')}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsCreateGroupOpen(true)}
                style={{
                  fontSize: '0.72rem',
                  padding: '3px 8px',
                  borderRadius: '8px',
                  background: 'var(--bg-input)',
                  color: 'var(--brand-primary)',
                  border: '1px solid var(--border-color)',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  transition: 'all 0.15s ease'
                }}
                title="Create a new team group"
              >
                <Users style={{ width: '12px', height: '12px' }} />
                <span>+ Group</span>
              </button>
              <span style={{ fontSize: '0.65rem', padding: '2px 6px', borderRadius: '10px', background: 'var(--color-success-bg)', color: 'var(--color-success)', fontWeight: 800 }}>
                Live
              </span>
            </div>
          </div>

          <div style={{ position: 'relative', marginBottom: '0.65rem' }}>
            <Search style={{ position: 'absolute', left: '10px', top: '10px', width: '14px', height: '14px', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search conversations, team, or AI..."
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              className="search-input"
              style={{
                paddingLeft: '2rem',
                fontSize: '0.8rem',
                borderRadius: '10px',
                background: 'var(--bg-input)',
                border: '1px solid var(--border-color)'
              }}
            />
          </div>

          {/* Apple Segmented Control: 🤖 AI | All | Personal | Groups */}
          <div className="apple-segmented-tabs">
            <button
              type="button"
              onClick={() => {
                setSidebarTab('ai');
                const aiChan = chatChannels.find(c => c.type === 'ai' || c.id === 'chan-ai' || c.id.startsWith('chan-ai-'));
                if (aiChan) setActiveChannelId(aiChan.id);
                setMobileActivePane('chat');
              }}
              className={`apple-segmented-tab ${sidebarTab === 'ai' || (sidebarTab !== 'personal' && sidebarTab !== 'groups' && activeChannel.type === 'ai') ? 'active' : ''}`}
              title="Open AI Assistant"
            >
              🤖 AI
            </button>
            <button
              type="button"
              onClick={() => setSidebarTab('all')}
              className={`apple-segmented-tab ${sidebarTab === 'all' && activeChannel.type !== 'ai' ? 'active' : ''}`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setSidebarTab('personal')}
              className={`apple-segmented-tab ${sidebarTab === 'personal' ? 'active' : ''}`}
            >
              Personal ({filteredTeamMembers.length})
            </button>
            <button
              type="button"
              onClick={() => setSidebarTab('groups')}
              className={`apple-segmented-tab ${sidebarTab === 'groups' ? 'active' : ''}`}
            >
              Groups ({filteredChannels.filter(c => c.type === 'group' || c.type === 'public').length})
            </button>
            <button
              type="button"
              onClick={() => setSidebarTab('status')}
              className={`apple-segmented-tab ${sidebarTab === 'status' ? 'active' : ''}`}
              title="Status updates"
            >
              <span style={{ display: 'inline-block', width: '7px', height: '7px', borderRadius: '50%', background: '#25D366', marginRight: '4px' }} />
              Status
            </button>
            <button
              type="button"
              onClick={() => setSidebarTab('calls')}
              className={`apple-segmented-tab ${sidebarTab === 'calls' ? 'active' : ''}`}
              title="Calls and history"
            >
              <Phone style={{ width: '11px', height: '11px', marginRight: '4px', verticalAlign: 'middle' }} />
              Calls
            </button>
          </div>
        </div>

        {sidebarTab === 'calls' ? (
          <CallHistoryPane />
        ) : sidebarTab === 'status' ? (
          <StatusListPane />
        ) : (
          <>
            {/* WhatsApp / Instagram Stories Status Carousel */}
            <StatusCarousel />

            {/* Conversations & Team Member List */}
            <div
              style={{
                flex: 1,
                minHeight: 0,
                overflowY: 'auto',
                overscrollBehavior: 'contain',
                padding: '0.5rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.65rem'
              }}
            >
          {/* Pinned AI Assistant Card (Visible in 'all' or 'ai') */}
          {(sidebarTab === 'all' || sidebarTab === 'ai') && (() => {
            const aiChannel = chatChannels.find(c => c.type === 'ai' || c.id === 'chan-ai' || c.id.startsWith('chan-ai-')) || { id: activeUser?.id ? `chan-ai-${activeUser.id}` : 'chan-ai', name: 'Kyara AI', type: 'ai' };
            const isAiActive = activeChannelId === aiChannel.id;
            return (
              <div style={{ marginBottom: '0.2rem' }}>
                <button
                  type="button"
                  onClick={() => {
                    setActiveChannelId(aiChannel.id);
                    setMobileActivePane('chat');
                  }}
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '12px',
                    border: isAiActive ? '1.5px solid var(--brand-primary)' : '1px solid var(--border-color)',
                    background: isAiActive ? 'var(--bg-hover)' : 'var(--bg-card)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    cursor: 'pointer',
                    textAlign: 'left',
                    boxShadow: isAiActive ? '0 2px 8px var(--brand-glow)' : 'var(--shadow-sm)',
                    transition: 'all 0.18s cubic-bezier(0.16, 1, 0.3, 1)'
                  }}
                >
                  <div className="ai-siri-orb" style={{ width: '38px', height: '38px', minWidth: '38px', margin: 0 }}>
                    <Sparkles style={{ width: '18px', height: '18px' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <h4 style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                        Kyara AI
                      </h4>
                      <span style={{ fontSize: '0.62rem', fontWeight: 800, padding: '1px 6px', borderRadius: '6px', background: 'var(--brand-glow)', color: 'var(--brand-primary)' }}>
                        AI Intelligence
                      </span>
                    </div>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', margin: '2px 0 0 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      Your personal intelligence, always ready
                    </p>
                  </div>
                </button>
              </div>
            );
          })()}

          {/* Section 1: Team Members (1-on-1 Direct Chat) */}
          {(sidebarTab === 'all' || sidebarTab === 'personal') && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 0.4rem 0.3rem', fontSize: '0.68rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.5px' }}>
                <span>Personal Conversations</span>
                <span style={{ fontSize: '0.62rem', color: 'var(--color-success)', fontWeight: 700 }}>🟢 Online</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                {filteredTeamMembers.length === 0 ? (
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', padding: '0.5rem', textAlign: 'center' }}>
                    No personal conversations found.
                  </div>
                ) : (
                  filteredTeamMembers.map(member => {
                    const sorted = [activeUser?.id, member.id].sort();
                    const dmChannelId = `dm-${sorted.join('-')}`;
                    const isActive = activeChannelId === dmChannelId;

                    return (
                      <button
                        key={member.id}
                        onClick={() => {
                          startDirectChat(member);
                          setMobileActivePane('chat');
                        }}
                        style={{
                          padding: '0.6rem 0.8rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.75rem',
                          textAlign: 'left',
                          background: isActive ? 'var(--bg-hover)' : 'var(--bg-card)',
                          border: isActive ? '1.5px solid var(--brand-primary)' : '1px solid var(--border-color)',
                          cursor: 'pointer',
                          borderRadius: '12px',
                          boxShadow: isActive ? '0 2px 8px var(--brand-glow)' : 'var(--shadow-sm)',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <div style={{ position: 'relative', flexShrink: 0 }}>
                          {member.avatar ? (
                            <img src={member.avatar} alt={member.name} style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid var(--border-color)' }} />
                          ) : (
                            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--bg-input)', color: 'var(--brand-primary)', fontWeight: 800, fontSize: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              {member.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <span style={{ position: 'absolute', bottom: '-1px', right: '-1px', width: '9px', height: '9px', borderRadius: '50%', background: 'var(--color-success)', border: '2px solid var(--bg-card)' }} />
                        </div>

                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <h4 style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {member.name}
                            </h4>
                            <span
                              onClick={(e) => {
                                e.stopPropagation();
                                setViewingUserProfile && setViewingUserProfile(member.id);
                              }}
                              style={{
                                fontSize: '0.65rem',
                                padding: '1px 6px',
                                borderRadius: '6px',
                                background: 'var(--bg-input)',
                                color: 'var(--text-secondary)',
                                fontWeight: 700,
                                cursor: 'pointer'
                              }}
                              title={`View ${member.name}'s profile`}
                            >
                              Profile
                            </span>
                          </div>
                          <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '1px' }}>
                            {member.role} • {member.department || 'Team'}
                          </p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* Section 2: Channels & Groups */}
          {(sidebarTab === 'all' || sidebarTab === 'groups') && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 0.4rem 0.3rem' }}>
                <span style={{ fontSize: '0.68rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.5px' }}>
                  Channels & Groups
                </span>
                <button
                  type="button"
                  onClick={() => setIsCreateGroupOpen(true)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--brand-primary)',
                    fontSize: '0.68rem',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '2px'
                  }}
                  title="Create a new team group"
                >
                  <Plus style={{ width: '12px', height: '12px' }} />
                  <span>New Group</span>
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                {filteredChannels.filter(c => c.type !== 'direct' && c.type !== 'ai' && c.id !== 'chan-ai').map(channel => {
                  const isActive = channel.id === activeChannelId;
                  return (
                    <div
                      key={channel.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        setActiveChannelId(channel.id);
                        setMobileActivePane('chat');
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setActiveChannelId(channel.id);
                          setMobileActivePane('chat');
                        }
                      }}
                      style={{
                        padding: '0.65rem 0.8rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        textAlign: 'left',
                        background: isActive ? 'var(--bg-hover)' : 'var(--bg-card)',
                        border: isActive ? '1.5px solid var(--brand-primary)' : '1px solid var(--border-color)',
                        cursor: 'pointer',
                        borderRadius: '12px',
                        boxShadow: isActive ? '0 2px 8px var(--brand-glow)' : 'var(--shadow-sm)',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      {channel.type === 'group' ? (
                        <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'var(--color-success-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-success)', flexShrink: 0 }}>
                          <Users style={{ width: '18px', height: '18px' }} />
                        </div>
                      ) : channel.avatar ? (
                        <img src={channel.avatar} alt={channel.name} style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid var(--border-color)', flexShrink: 0 }} />
                      ) : (
                        <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'var(--bg-input)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', flexShrink: 0 }}>
                          <Hash style={{ width: '18px', height: '18px' }} />
                        </div>
                      )}

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <h4 style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {channel.name}
                          </h4>
                          {channel.id !== 'chan-ai' && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (window.confirm(`Delete conversation "${channel.name}"? All message history will be removed.`)) {
                                  deleteChatChannel(channel.id);
                                  if (activeChannelId === channel.id) {
                                    setActiveChannelId('chan-ai');
                                  }
                                }
                              }}
                              style={{
                                background: 'none',
                                border: 'none',
                                color: '#94a3b8',
                                padding: '2px',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}
                              title="Delete this conversation"
                            >
                              <Trash2 style={{ width: '12px', height: '12px' }} />
                            </button>
                          )}
                        </div>
                        <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '1px' }}>
                          {channel.roleBadge || channel.description}
                        </p>
                      </div>

                      {channel.unreadCount > 0 && !isActive && (
                        <span className="badge badge-rose" style={{ flexShrink: 0 }}>{channel.unreadCount}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </>
    )}
  </div>

      {/* Main Conversation Stream */}
      <div
        className={`chat-conversation-pane ${mobileActivePane === 'roster' ? 'chat-pane-hidden-mobile' : ''}`}
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          width: '100%',
          minHeight: 0,
          flex: 1,
          overflow: 'hidden',
          position: 'relative',
          background: 'var(--bg-main)'
        }}
      >
        {/* Apple-Style Active Chat Header */}
        <div
          style={{
            padding: '0.6rem 1rem',
            borderBottom: '1px solid var(--border-color)',
            background: 'var(--bg-sidebar)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.5rem',
            flexShrink: 0,
            flexWrap: 'nowrap',
            width: '100%',
            boxSizing: 'border-box',
            height: '62px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0, flex: 1, overflow: 'hidden' }}>
            {/* Mobile Back Button: return to roster */}
            <button
              type="button"
              onClick={() => {
                if (mobileActivePane === 'chat') {
                  setMobileActivePane('roster');
                } else {
                  setActiveView('dashboard');
                }
              }}
              className="chat-mobile-back-btn"
              title="Back to Conversations"
              aria-label="Back"
            >
              <ArrowLeft style={{ width: '18px', height: '18px' }} />
            </button>

            {/* Clickable Contact Profile Area */}
            <div
              onClick={handleHeaderClick}
              onMouseEnter={() => setIsHeaderHovered(true)}
              onMouseLeave={() => setIsHeaderHovered(false)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
                cursor: 'pointer',
                padding: '0.25rem 0.4rem',
                borderRadius: '10px',
                background: isHeaderHovered ? 'var(--bg-hover)' : 'transparent',
                transition: 'all 0.15s ease',
                userSelect: 'none',
                minWidth: 0,
                flex: 1,
                overflow: 'hidden'
              }}
              title="Click to view details"
            >
              <div style={{ position: 'relative', flexShrink: 0 }}>
                {activeChannel.type === 'ai' ? (
                  <div className="ai-siri-orb" style={{ width: '38px', height: '38px', minWidth: '38px', margin: 0, boxShadow: '0 2px 10px var(--brand-glow)' }}>
                    <Sparkles style={{ width: '18px', height: '18px' }} />
                  </div>
                ) : activeChannel.type === 'group' ? (
                  <div style={{ width: '38px', height: '38px', borderRadius: '11px', background: 'var(--color-success-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-success)' }}>
                    <Users style={{ width: '18px', height: '18px' }} />
                  </div>
                ) : chatDisplayAvatar ? (
                  <img
                    src={chatDisplayAvatar}
                    alt={chatDisplayName}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(chatDisplayName)}&background=007AFF&color=fff&size=100`;
                    }}
                    style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid var(--border-color)' }}
                  />
                ) : (
                  <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'var(--bg-input)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--brand-primary)', fontWeight: 800, fontSize: '0.9rem', border: '1.5px solid var(--border-color)' }}>
                    {isDirectChat ? (chatDisplayName ? chatDisplayName.slice(0, 2).toUpperCase() : 'DM') : <Hash style={{ width: '18px', height: '18px' }} />}
                  </div>
                )}
                {isDirectChat && (
                  <span style={{ position: 'absolute', bottom: '0px', right: '0px', width: '10px', height: '10px', borderRadius: '50%', background: 'var(--color-success)', border: '2px solid var(--bg-card)' }} />
                )}
              </div>

              <div style={{ minWidth: 0, flex: 1, overflow: 'hidden' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', minWidth: 0, overflow: 'hidden' }}>
                  <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {chatDisplayName}
                  </h3>
                  {isDirectChat && (
                    <span className="header-label-tablet" style={{ fontSize: '0.62rem', padding: '1px 6px', borderRadius: '8px', background: 'var(--bg-input)', color: 'var(--text-secondary)', fontWeight: 700, whiteSpace: 'nowrap', flexShrink: 0 }}>
                      Direct
                    </span>
                  )}
                  {(activeChannel.type === 'group' || activeChannel.type === 'public') && (
                    <span className="header-label-tablet" style={{ fontSize: '0.62rem', padding: '1px 6px', borderRadius: '8px', background: 'var(--color-success-bg)', color: 'var(--color-success)', fontWeight: 700, whiteSpace: 'nowrap', flexShrink: 0 }}>
                      Group
                    </span>
                  )}
                </div>
                <p style={{ fontSize: '0.72rem', color: currentTypers.length > 0 ? 'var(--brand-primary)' : 'var(--text-secondary)', fontWeight: currentTypers.length > 0 ? 700 : 500, margin: '1px 0 0 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {currentTypers.length > 0
                    ? `${currentTypers.join(', ')} is typing...`
                    : (isDirectChat ? `${chatDisplayRole} • Active Online` : (activeChannel.type === 'group' || activeChannel.type === 'public') ? (activeChannel.description || `${activeChannel.participantIds?.length || 0} participants`) : 'Always ready to help • Personal Intelligence')}
                </p>
              </div>
            </div>
          </div>

          {/* Action Tools: Voice Call, Video Call, Sheets, Right Panel Info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexShrink: 0, flexWrap: 'nowrap' }}>
            {isDirectChat && (
              <>
                <button
                  type="button"
                  onClick={() => handleStartCall('voice', directContact)}
                  style={{
                    padding: '7px',
                    borderRadius: '50%',
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-color)',
                    color: 'var(--brand-primary)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.15s ease'
                  }}
                  title={`Audio Call with ${chatDisplayName}`}
                >
                  <Phone style={{ width: '15px', height: '15px' }} />
                </button>

                <button
                  type="button"
                  onClick={() => handleStartCall('video', directContact)}
                  style={{
                    padding: '7px',
                    borderRadius: '50%',
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-color)',
                    color: 'var(--brand-primary)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.15s ease'
                  }}
                  title={`Video Call with ${chatDisplayName}`}
                >
                  <Video style={{ width: '15px', height: '15px' }} />
                </button>

                <button
                  type="button"
                  onClick={() => handleStartCall('video', directContact, true)}
                  style={{
                    padding: '7px',
                    borderRadius: '50%',
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-color)',
                    color: '#25D366',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.15s ease'
                  }}
                  title={`Share Screen with ${chatDisplayName} (PC Display / Window)`}
                >
                  <MonitorUp style={{ width: '15px', height: '15px' }} />
                </button>
              </>
            )}

            {activeChannel.type === 'ai' && (
              <button
                type="button"
                onClick={() => setIsLinkedSheetsOpen(true)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '5px 10px',
                  borderRadius: '10px',
                  background: 'var(--color-success-bg)',
                  borderColor: 'var(--color-success)',
                  color: 'var(--color-success)',
                  border: '1px solid var(--border-color)',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
                title="View linked Google Sheets (8)"
              >
                <FileSpreadsheet style={{ width: '13px', height: '13px' }} />
                <span className="header-label-tablet">Sheets</span>
                <span style={{ fontSize: '0.62rem', background: 'var(--color-success)', color: '#fff', padding: '1px 5px', borderRadius: '8px', fontWeight: 800 }}>8</span>
              </button>
            )}

            {activeChannel.type === 'ai' && (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '5px 9px',
                  borderRadius: '10px',
                  background:
                    aiQueryMode === 'production'
                      ? '#f0fdf4'
                      : aiQueryMode === 'accessory'
                        ? '#f5f3ff'
                        : aiQueryMode === 'dispatch'
                          ? '#fef3c7'
                          : aiQueryMode === 'dyeing'
                            ? '#fce7f3'
                            : '#f0f9ff',
                  border: `1px solid ${
                    aiQueryMode === 'production'
                      ? '#bbf7d0'
                      : aiQueryMode === 'accessory'
                        ? '#ddd6fe'
                        : aiQueryMode === 'dispatch'
                          ? '#fcd34d'
                          : aiQueryMode === 'dyeing'
                            ? '#fbcfe8'
                            : '#bae6fd'
                  }`,
                  color:
                    aiQueryMode === 'production'
                      ? '#16a34a'
                      : aiQueryMode === 'accessory'
                        ? '#8b5cf6'
                        : aiQueryMode === 'dispatch'
                          ? '#b45309'
                          : aiQueryMode === 'dyeing'
                            ? '#be185d'
                            : '#0284c7',
                  fontSize: '0.74rem',
                  fontWeight: 700
                }}
                title={`Active AI Mode: ${
                  aiQueryMode === 'production'
                    ? 'Garment Production'
                    : aiQueryMode === 'accessory'
                      ? 'Trims & Accessories'
                      : aiQueryMode === 'dispatch'
                        ? 'Finished Goods & Dispatch'
                        : aiQueryMode === 'dyeing'
                          ? 'Fabric Dyeing & Processing'
                          : 'Auto Smart Detect'
                }`}
              >
                <span>
                  {aiQueryMode === 'production'
                    ? '✂️ Production'
                    : aiQueryMode === 'accessory'
                      ? '🧵 Accessory'
                      : aiQueryMode === 'dispatch'
                        ? '🚚 Dispatch'
                        : aiQueryMode === 'dyeing'
                          ? '🎨 Dyeing'
                          : '🌐 Auto'}
                </span>
              </div>
            )}

            {/* Clear Chat History Button */}
            <button
              type="button"
              onClick={() => setClearChatConfirm(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '5px 10px',
                borderRadius: '10px',
                background: '#fee2e2',
                color: '#dc2626',
                border: '1px solid #fecdd3',
                fontSize: '0.74rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              title="Clear all messages in this chat"
            >
              <Trash2 style={{ width: '13px', height: '13px' }} />
              <span className="header-label-tablet">Clear Chat</span>
            </button>

            {/* Delete Conversation Button (For Direct & Custom Group Channels) */}
            {activeChannel.type !== 'public' && activeChannel.id !== 'chan-ai' && (
              <button
                type="button"
                onClick={() => setDeleteChannelConfirm(true)}
                style={{
                  padding: '7px',
                  borderRadius: '50%',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-color)',
                  color: '#ef4444',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.15s ease'
                }}
                title="Delete this entire conversation"
              >
                <X style={{ width: '15px', height: '15px' }} />
              </button>
            )}

            {/* Conversation Details & Right Panel Toggle */}
            <button
              type="button"
              onClick={() => setIsRightPanelOpen(!isRightPanelOpen)}
              style={{
                padding: '7px',
                borderRadius: '50%',
                background: isRightPanelOpen ? 'var(--brand-primary)' : 'var(--bg-input)',
                border: '1px solid var(--border-color)',
                color: isRightPanelOpen ? '#FFFFFF' : 'var(--text-secondary)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.18s ease'
              }}
              title="Toggle Details & Conversation Information"
            >
              <Info style={{ width: '15px', height: '15px' }} />
            </button>
          </div>
        </div>

        {/* Encrypted Audio/Video Call Active Banner */}
        {callNotification && (
          <div
            style={{
              position: 'absolute',
              top: '70px',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 70,
              background: 'rgba(23, 23, 23, 0.92)',
              color: '#FFFFFF',
              backdropFilter: 'blur(16px)',
              borderRadius: '20px',
              padding: '8px 18px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.28)',
              animation: 'fadeIn 0.2s ease',
              fontSize: '0.8rem',
              fontWeight: 700
            }}
          >
            <PhoneCall style={{ width: '16px', height: '16px', color: '#34C759' }} />
            <span>Connecting {callNotification.type === 'video' ? 'FaceTime Video' : 'Encrypted Audio Call'} with {callNotification.name}...</span>
          </div>
        )}

        {/* Messages Feed Area */}
        <div
          ref={messagesContainerRef}
          onScroll={handleScroll}
          className="chat-messages-feed apple-chat-feed"
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            overscrollBehavior: 'contain',
            WebkitOverflowScrolling: 'touch',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.65rem',
            padding: '0.85rem 0.85rem',
            transform: 'translateZ(0)',
            willChange: 'scroll-position',
            contain: 'content'
          }}
        >
          {/* Pagination Header */}
          {chatPagination[activeChannelId]?.isLoadingMore ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '0.6rem', color: 'var(--brand-primary)', fontSize: '0.78rem', fontWeight: 700 }}>
              <Loader2 className="animate-spin" style={{ width: '16px', height: '16px' }} />
              <span>Loading earlier messages...</span>
            </div>
          ) : chatPagination[activeChannelId]?.hasMore ? (
            <div style={{ display: 'flex', justifyContent: 'center', margin: '0.4rem 0' }}>
              <button
                type="button"
                onClick={handleLoadMoreManual}
                className="btn btn-secondary"
                style={{
                  padding: '0.35rem 1.1rem',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  borderRadius: '20px',
                  background: 'var(--bg-input)',
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <span>↑</span>
                <span>Load older messages</span>
              </button>
            </div>
          ) : channelMessages.length > 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', margin: '0.5rem 0', opacity: 0.6 }}>
              <div style={{ height: '1px', flex: 1, background: 'var(--border-color)' }} />
              <span style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Encrypted End-to-End
              </span>
              <div style={{ height: '1px', flex: 1, background: 'var(--border-color)' }} />
            </div>
          ) : null}

          {/* EMPTY CONVERSATION STATE: Dedicated Apple Intelligence Screen or Clean Messages State */}
          {channelMessages.length === 0 ? (
            activeChannel.type === 'ai' ? (
              <div className="ai-welcome-hero">
                <div className="ai-siri-orb">
                  <Sparkles style={{ width: '28px', height: '28px' }} />
                </div>
                <div>
                  <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', margin: 0 }}>
                    How can I help you today?
                  </h2>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
                    Your personal intelligence, always ready when you need it.
                  </p>
                </div>

                <div className="ai-prompt-grid">
                  {(AI_SUGGESTED_PROMPTS_BY_MODE[aiQueryMode] || AI_SUGGESTED_PROMPTS_BY_MODE.auto).map((item, idx) => (
                    <div
                      key={idx}
                      className="ai-prompt-card"
                      onClick={() => handleQuickAiPrompt(item.prompt)}
                    >
                      <span style={{ fontSize: '1.35rem', flexShrink: 0 }}>{item.icon}</span>
                      <div>
                        <div style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                          {item.title}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                          {item.desc}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '3.5rem 1rem', textAlign: 'center', color: 'var(--text-muted)', gap: '10px', margin: 'auto' }}>
                <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'var(--bg-input)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--brand-primary)' }}>
                  <MessageSquare style={{ width: '24px', height: '24px' }} />
                </div>
                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                    {chatDisplayName}
                  </h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    No messages yet. Send a message, photo, or audio note to begin chatting.
                  </p>
                </div>
              </div>
            )
          ) : (
            channelMessages.map(msg => {
              if (msg.messageType === 'system' || msg.senderId === 'system') {
                return (
                  <div key={msg.id} style={{ display: 'flex', justifyContent: 'center', margin: '0.4rem 0' }}>
                    <div style={{
                      background: 'rgba(2, 132, 199, 0.08)',
                      border: '1px solid #bae6fd',
                      borderRadius: '16px',
                      padding: '4px 14px',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: '#0369a1',
                      textAlign: 'center',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
                    }}>
                      {msg.text}
                    </div>
                  </div>
                );
              }

              if (msg.messageType === 'call_activity') {
                const isVoice = (msg.text || '').toLowerCase().includes('voice') || (msg.text || '').includes('📞');
                const isMissed = (msg.text || '').toLowerCase().includes('missed') || (msg.text || '').toLowerCase().includes('declined') || (msg.text || '').toLowerCase().includes('busy');
                const timeStr = msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
                return (
                  <div key={msg.id} style={{ display: 'flex', justifyContent: 'center', margin: '0.6rem 0', width: '100%' }}>
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '9px',
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '24px',
                      padding: '6px 16px',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      color: isMissed ? '#EF4444' : 'var(--text-primary)',
                      boxShadow: 'var(--shadow-sm)'
                    }}>
                      <div style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '50%',
                        background: isMissed ? 'rgba(239, 68, 68, 0.12)' : 'rgba(16, 185, 129, 0.12)',
                        color: isMissed ? '#EF4444' : '#10B981',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}>
                        {isVoice ? <Phone size={13} /> : <Video size={13} />}
                      </div>
                      <span>{msg.text}</span>
                      {timeStr && <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{timeStr}</span>}
                      {isDirectChat && directContact && (
                        <button
                          type="button"
                          onClick={() => handleStartCall(isVoice ? 'voice' : 'video', directContact)}
                          style={{
                            border: 'none',
                            background: 'transparent',
                            color: 'var(--brand-primary)',
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            padding: '2px 4px',
                            marginLeft: '4px',
                            textDecoration: 'underline'
                          }}
                        >
                          Call back
                        </button>
                      )}
                    </div>
                  </div>
                );
              }

              const isSelf = msg.senderId === activeUser.id;
              const isAi = Boolean(msg.isAi || msg.senderId === 'pulse-bot' || msg.senderId === 'usr-ai' || (msg.senderName && msg.senderName.toLowerCase().includes('pulsebot')) || activeChannel?.type === 'ai');
              const reactionsObj = msg.reactions || {};
              const hasReactions = Object.keys(reactionsObj).length > 0;

              return (
                <div
                  key={msg.id}
                  className="chat-msg-row"
                  onMouseEnter={() => setHoveredMsgId(msg.id)}
                  onMouseLeave={() => setHoveredMsgId(null)}
                  style={{
                    display: 'flex',
                    gap: '0.65rem',
                    flexDirection: isSelf ? 'row-reverse' : 'row',
                    alignItems: 'flex-start',
                    position: 'relative',
                    width: '100%'
                  }}
                >
                  {isAi ? (
                    <div className="chat-avatar" style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #0284c7 0%, #8b5cf6 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.15rem', color: '#fff', flexShrink: 0, marginTop: '2px' }}>
                      🤖
                    </div>
                  ) : (() => {
                    const senderUser = users.find(u => String(u.id) === String(msg.senderId) || (msg.senderName && u.name?.trim().toLowerCase() === msg.senderName.trim().toLowerCase()));
                    const displayAvatar = (senderUser && senderUser.avatar) || msg.senderAvatar || (isSelf ? activeUser?.avatar : null);
                    return displayAvatar ? (
                      <img
                        src={displayAvatar}
                        alt={msg.senderName}
                        className="chat-avatar"
                        onClick={() => msg.senderId && setViewingUserProfile && setViewingUserProfile(msg.senderId)}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(msg.senderName)}&background=0284c7&color=fff&size=80`;
                        }}
                        style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0, cursor: msg.senderId ? 'pointer' : 'default', border: '1.5px solid #bae6fd', boxShadow: '0 2px 5px rgba(0,0,0,0.08)', marginTop: '2px' }}
                        title={msg.senderId ? `View ${msg.senderName}'s profile` : ''}
                      />
                    ) : (
                      <div
                        onClick={() => msg.senderId && setViewingUserProfile && setViewingUserProfile(msg.senderId)}
                        className="chat-avatar"
                        style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#bae6fd', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 800, color: '#0284c7', flexShrink: 0, cursor: msg.senderId ? 'pointer' : 'default', border: '1.5px solid #7dd3fc', marginTop: '2px' }}
                        title={msg.senderId ? `View ${msg.senderName}'s profile` : ''}
                      >
                        {msg.senderName ? msg.senderName.slice(0, 2).toUpperCase() : '??'}
                      </div>
                    );
                  })()}

                  {(() => {
                    const trackingData = extractTrackingData(msg);
                    const hasTracking = Boolean(trackingData);
                    return (
                      <div
                        className={`chat-msg-body ${hasTracking ? 'has-tracking' : ''} ${isAi ? 'pulsebot-ai-body' : ''}`}
                        style={{
                          maxWidth: (hasTracking || isAi) ? '100%' : '82%',
                          width: (hasTracking || isAi) ? '100%' : 'auto',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: isSelf ? 'flex-end' : 'flex-start',
                          position: 'relative'
                        }}
                      >
                        {/* Header info */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '3px' }}>
                      <span
                        onClick={() => !isAi && msg.senderId && setViewingUserProfile && setViewingUserProfile(msg.senderId)}
                        style={{ fontSize: '0.78125rem', fontWeight: 800, color: 'var(--text-primary)', cursor: (!isAi && msg.senderId) ? 'pointer' : 'default' }}
                        title={(!isAi && msg.senderId) ? `View ${msg.senderName}'s profile` : ''}
                      >
                        {msg.senderName}
                      </span>
                      <span className="badge badge-brand" style={{ fontSize: '0.625rem', padding: '0.1rem 0.4rem' }}>{msg.senderRole}</span>
                      <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>{getTimeAgo(msg.timestamp)}</span>
                    </div>

                    {/* WhatsApp Quick Reaction Hover Bar */}
                    {hoveredMsgId === msg.id && (
                      <div
                        style={{
                          position: 'absolute',
                          top: '-28px',
                          [isSelf ? 'right' : 'left']: '0',
                          background: 'var(--bg-card)',
                          border: '1px solid var(--border-color)',
                          borderRadius: '20px',
                          padding: '2px 6px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                          zIndex: 10,
                          animation: 'fadeIn 0.15s ease'
                        }}
                      >
                        {QUICK_REACTIONS.map(emoji => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => reactToMessage(msg.id, activeChannelId, emoji)}
                            style={{
                              background: 'none',
                              border: 'none',
                              fontSize: '1rem',
                              cursor: 'pointer',
                              padding: '2px 4px',
                              borderRadius: '4px',
                              transition: 'transform 0.1s ease',
                              lineHeight: '1'
                            }}
                            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.3)'}
                            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                            title={`React with ${emoji}`}
                          >
                            {emoji}
                          </button>
                        ))}

                        <div style={{ width: '1px', height: '14px', background: 'var(--border-color)', margin: '0 2px' }} />

                        {/* Delete Particular Message Button */}
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm('Delete this message?')) {
                              deleteChatMessage(msg.id, activeChannelId);
                            }
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#ef4444',
                            cursor: 'pointer',
                            padding: '3px 5px',
                            borderRadius: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'transform 0.1s ease',
                            lineHeight: '1'
                          }}
                          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.2)'}
                          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                          title="Delete this message"
                        >
                          <Trash2 style={{ width: '13px', height: '13px' }} />
                        </button>
                      </div>
                    )}

                    {/* Apple iMessage / AI Message Bubble */}
                    <div
                      className={`chat-msg-bubble ${isSelf ? 'apple-bubble-outgoing' : 'apple-bubble-incoming'} ${isAi ? 'pulsebot-ai-bubble' : ''}`}
                      style={{
                        padding: isAi ? '1rem 1.25rem' : '0.65rem 0.95rem',
                        fontSize: '0.875rem',
                        lineHeight: '1.45',
                        position: 'relative',
                        width: (hasTracking || isAi) ? '100%' : 'auto',
                        maxWidth: '100%',
                        boxSizing: 'border-box'
                      }}
                    >
                      {/* 1. Attached Audio Voice Note */}
                      {msg.audioUrl && (
                        <div style={{ marginBottom: (msg.text || msg.imageUrl || msg.fileAttachment) ? '0.65rem' : '0' }}>
                          <AudioPlayerBubble audioUrl={msg.audioUrl} isSelf={isSelf} />
                        </div>
                      )}

                      {/* 2. Attached Image */}
                      {msg.imageUrl && (
                        <div style={{ marginBottom: msg.text ? '0.65rem' : '0' }}>
                          <img
                            src={msg.imageUrl}
                            alt="Chat attachment"
                            onClick={() => setPreviewImage(msg.imageUrl)}
                            style={{
                              maxWidth: '100%',
                              maxHeight: '320px',
                              borderRadius: '12px',
                              cursor: 'pointer',
                              objectFit: 'cover',
                              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                              border: '1px solid rgba(255, 255, 255, 0.25)',
                              display: 'block'
                            }}
                            title="Click to view full image"
                          />
                        </div>
                      )}

                      {/* 3. Document Attachment */}
                      {msg.fileAttachment && (
                        <div
                          style={{
                            marginBottom: msg.text ? '0.65rem' : '0',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            padding: '0.65rem 0.85rem',
                            borderRadius: '12px',
                            background: isSelf ? 'rgba(255, 255, 255, 0.18)' : 'var(--bg-input)',
                            border: isSelf ? '1px solid rgba(255, 255, 255, 0.3)' : '1px solid var(--border-color)',
                            maxWidth: '320px'
                          }}
                        >
                          <div style={{ width: '38px', height: '38px', borderRadius: '8px', background: isSelf ? '#ffffff' : 'var(--bg-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--brand-primary)', flexShrink: 0 }}>
                            <FileText style={{ width: '20px', height: '20px' }} />
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: '0.82rem', fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: isSelf ? '#ffffff' : 'var(--text-primary)' }}>
                              {msg.fileAttachment.name}
                            </div>
                            <div style={{ fontSize: '0.68rem', color: isSelf ? 'rgba(255, 255, 255, 0.85)' : 'var(--text-secondary)' }}>
                              {msg.fileAttachment.size} KB • Document
                            </div>
                          </div>
                          <a
                            href={msg.fileAttachment.dataUrl}
                            download={msg.fileAttachment.name}
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '50%',
                              background: isSelf ? '#ffffff' : 'var(--brand-primary)',
                              color: isSelf ? 'var(--brand-primary)' : '#ffffff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              flexShrink: 0,
                              textDecoration: 'none'
                            }}
                            title="Download Document"
                          >
                            <Download style={{ width: '15px', height: '15px' }} />
                          </a>
                        </div>
                      )}

                      {/* 4. Message Text & Production Tracking Card / Delegated Task Card */}
                      {(() => {
                        const delegatedTask = msg.delegatedTask || (typeof msg.fileAttachment === 'object' && msg.fileAttachment?.delegatedTask) || (typeof msg.file_attachment === 'object' && msg.file_attachment?.delegatedTask);

                        if (delegatedTask) {
                          const isRedundantBullets = msg.text && (
                            msg.text.includes('Task Delegated') ||
                            msg.text.includes('Task ID:') ||
                            msg.text.includes('Assigned Officer:')
                          );
                          return (
                            <div style={{ whiteSpace: 'normal', width: '100%' }}>
                              {msg.text && !isRedundantBullets ? (
                                <div style={{ marginBottom: '8px', fontSize: '0.88rem', fontWeight: 600, color: isSelf ? '#ffffff' : '#0f172a' }}>
                                  {renderFormattedMessageText(
                                    msg.text,
                                    isSelf,
                                    (url) => setPreviewImage(url),
                                    false
                                  )}
                                </div>
                              ) : null}
                              <AiTaskDelegationCard delegatedTask={delegatedTask} isSelf={isSelf} />
                            </div>
                          );
                        }

                        if (isAi && !isSelf) {
                          return (
                            <PulseBotMessageRenderer
                              text={msg.text}
                              pdfInfo={extractPdfInfo(msg)}
                              onSendFollowup={(promptText) => {
                                setMessageInput(promptText);
                              }}
                              onDelete={() => {
                                if (window.confirm('Delete this AI response?')) {
                                  deleteChatMessage(msg.id, activeChannelId);
                                }
                              }}
                              onRegenerate={() => {
                                const currIdx = channelMessages.findIndex(m => m.id === msg.id);
                                for (let p = currIdx - 1; p >= 0; p--) {
                                  if (channelMessages[p].senderId === activeUser?.id || channelMessages[p].sender === 'user') {
                                    handleSendMessage(channelMessages[p].text);
                                    return;
                                  }
                                }
                                if (msg.text) {
                                  handleSendMessage('Please regenerate your previous response with updated details.');
                                }
                              }}
                              messageId={msg.id}
                            />
                          );
                        }

                        if (trackingData) {
                          const { introText, notesText } = splitMessageIntroAndNotes(msg.text, trackingData);
                          return (
                            <div style={{ whiteSpace: 'normal', width: '100%' }}>
                              {introText ? (
                                <div style={{ marginBottom: '8px' }}>
                                  {renderFormattedMessageText(
                                    introText,
                                    isSelf,
                                    (url) => setPreviewImage(url),
                                    true
                                  )}
                                </div>
                              ) : null}

                              <ProductionTrackingCard
                                trackingData={trackingData}
                                isSelf={isSelf}
                                onImageClick={(url) => setPreviewImage(url)}
                              />

                              {notesText ? (
                                <div style={{ marginTop: '8px' }}>
                                  {renderFormattedMessageText(
                                    notesText,
                                    isSelf,
                                    (url) => setPreviewImage(url),
                                    false
                                  )}
                                </div>
                              ) : null}
                            </div>
                          );
                        }

                        // 4c. WhatsApp-style Quoted Status Reply Card
                        const statusReply = msg.statusReply ||
                          (typeof msg.fileAttachment === 'object' && msg.fileAttachment?.statusReply) ||
                          (typeof msg.file_attachment === 'object' && msg.file_attachment?.statusReply);

                        if (statusReply || msg.messageType === 'status_reply' || msg.message_type === 'status_reply') {
                          let actualReplyText = statusReply?.replyText || '';
                          if (!actualReplyText && msg.text) {
                            if (msg.text.includes('\n\n')) {
                              actualReplyText = msg.text.split('\n\n').slice(1).join('\n\n');
                            } else {
                              actualReplyText = msg.text;
                            }
                          }

                          return (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
                              {/* Quoted Status Box */}
                              <div
                                style={{
                                  padding: '8px 12px',
                                  borderRadius: '10px',
                                  background: isSelf ? 'rgba(0, 0, 0, 0.15)' : 'rgba(37, 211, 102, 0.08)',
                                  borderLeft: '4px solid #25D366',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '10px',
                                  fontSize: '0.8rem',
                                  backdropFilter: 'blur(4px)',
                                  userSelect: 'none'
                                }}
                              >
                                {statusReply?.mediaUrl ? (
                                  <img
                                    src={statusReply.mediaUrl}
                                    alt="Status Preview"
                                    style={{
                                      width: '42px',
                                      height: '42px',
                                      borderRadius: '8px',
                                      objectFit: 'cover',
                                      flexShrink: 0
                                    }}
                                  />
                                ) : (
                                  <div
                                    style={{
                                      width: '36px',
                                      height: '36px',
                                      borderRadius: '8px',
                                      background: statusReply?.backgroundColor || 'linear-gradient(135deg, #007AFF, #5856D6)',
                                      color: statusReply?.textColor || '#FFFFFF',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      fontSize: '0.72rem',
                                      fontWeight: 800,
                                      flexShrink: 0
                                    }}
                                  >
                                    Aa
                                  </div>
                                )}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0, overflow: 'hidden' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                    <span style={{ fontWeight: 800, color: '#25D366', fontSize: '0.74rem' }}>
                                      Status
                                    </span>
                                    {statusReply?.ownerName && (
                                      <span style={{ fontSize: '0.72rem', opacity: 0.75 }}>
                                        • {statusReply.ownerName}
                                      </span>
                                    )}
                                  </div>
                                  <span
                                    style={{
                                      fontSize: '0.78rem',
                                      opacity: 0.88,
                                      whiteSpace: 'nowrap',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis'
                                    }}
                                  >
                                    {statusReply?.snippet || statusReply?.content || 'Status Update'}
                                  </span>
                                </div>
                              </div>

                              {/* User's Direct Reply */}
                              <div style={{ whiteSpace: 'normal', fontSize: '0.88rem' }}>
                                {renderFormattedMessageText(
                                  actualReplyText || msg.text,
                                  isSelf,
                                  (url) => setPreviewImage(url),
                                  false
                                )}
                              </div>
                            </div>
                          );
                        }

                        return msg.text ? (
                          <div style={{ whiteSpace: 'normal' }}>
                            {renderFormattedMessageText(
                              msg.text,
                              isSelf,
                              (url) => setPreviewImage(url),
                              false
                            )}
                          </div>
                        ) : null;
                      })()}

                      {/* 4a. Multi-Image Gallery Grid */}
                      {(() => {
                        const gallery = extractImageGallery(msg);
                        if (!gallery || gallery.length === 0) return null;
                        return (
                          <ChatImageGallery
                            gallery={gallery}
                            isSelf={isSelf}
                            onImageClick={(url, title) => setPreviewImage(url)}
                          />
                        );
                      })()}

                      {/* 4b. PDF Attachment Card */}
                      {(() => {
                        const pdfInfo = extractPdfInfo(msg);
                        if (!pdfInfo) return null;
                        return (
                          <div
                            style={{
                              marginTop: '0.75rem',
                              padding: '0.85rem 1rem',
                              borderRadius: '12px',
                              background: isSelf ? 'rgba(255, 255, 255, 0.15)' : 'var(--bg-input)',
                              border: isSelf ? '1px solid rgba(255, 255, 255, 0.3)' : '1px solid var(--border-color)',
                              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '0.85rem',
                              flexWrap: 'wrap'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: '180px' }}>
                              <div
                                style={{
                                  width: '38px',
                                  height: '38px',
                                  borderRadius: '8px',
                                  background: isSelf ? '#ffffff' : 'rgba(255, 59, 48, 0.1)',
                                  color: '#FF3B30',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontWeight: 900,
                                  fontSize: '0.6rem',
                                  flexShrink: 0,
                                  border: isSelf ? 'none' : '1px solid rgba(255, 59, 48, 0.2)'
                                }}
                              >
                                <FileText style={{ width: '16px', height: '16px' }} />
                                <span>PDF</span>
                              </div>
                              <div>
                                <div style={{ fontSize: '0.82rem', fontWeight: 800, color: isSelf ? '#ffffff' : 'var(--text-primary)' }}>
                                  {pdfInfo.title || (pdfInfo.type === 'accessory-issue-logs' ? 'Accessory Issuance History Report' : (pdfInfo.type === 'accessory-stock' ? 'Accessory & Trims Stock Report (With Photos)' : (pdfInfo.type === 'barcode_pending' ? 'Cut Lots Barcode Pending Report' : (pdfInfo.type === 'uncut_pending' ? 'Cutting Floor Pending Lots Report' : `Job Order Slip (Lot ${pdfInfo.lotNumber})`))))}
                                </div>
                                <div style={{ fontSize: '0.68rem', color: isSelf ? 'rgba(255, 255, 255, 0.85)' : 'var(--text-secondary)' }}>
                                  {pdfInfo.filename || (pdfInfo.type === 'accessory-issue-logs' ? 'Accessory_Issue_Logs_Report.pdf' : (pdfInfo.type === 'accessory-stock' ? 'Accessory_Stock_Report_With_Photos.pdf' : 'JobOrder.pdf'))} • Ready for Download
                                </div>
                              </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <a
                                href={pdfInfo.downloadUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                download={pdfInfo.filename}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                  background: isSelf ? '#ffffff' : (pdfInfo.type === 'accessory-issue-logs' ? '#4f46e5' : (pdfInfo.type === 'accessory-stock' ? '#0284c7' : 'var(--brand-primary)')),
                                  color: isSelf ? (pdfInfo.type === 'accessory-issue-logs' ? '#4f46e5' : (pdfInfo.type === 'accessory-stock' ? '#0284c7' : 'var(--brand-primary)')) : '#ffffff',
                                  padding: '6px 14px',
                                  borderRadius: '8px',
                                  fontSize: '0.78rem',
                                  fontWeight: 700,
                                  textDecoration: 'none',
                                  boxShadow: '0 2px 5px rgba(0, 0, 0, 0.1)',
                                  cursor: 'pointer'
                                }}
                              >
                                <Download style={{ width: '14px', height: '14px' }} />
                                <span>{pdfInfo.type === 'accessory-issue-logs' ? 'Download Issue Logs PDF' : (pdfInfo.type === 'accessory-stock' ? 'Download Stock PDF' : (pdfInfo.type === 'barcode_pending' ? 'Download Barcode Report PDF' : (pdfInfo.type === 'uncut_pending' ? 'Download Uncut Lots PDF' : 'Download PDF')))}</span>
                              </a>

                              {pdfInfo.excelUrl && (
                                <a
                                  href={pdfInfo.excelUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  download={pdfInfo.excelFilename || `${pdfInfo.filename ? pdfInfo.filename.replace(/\.pdf$/i, '') : 'Report'}.xlsx`}
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    background: '#10b981',
                                    color: '#ffffff',
                                    padding: '6px 14px',
                                    borderRadius: '8px',
                                    fontSize: '0.78rem',
                                    fontWeight: 700,
                                    textDecoration: 'none',
                                    boxShadow: '0 2px 5px rgba(0, 0, 0, 0.1)',
                                    cursor: 'pointer'
                                  }}
                                >
                                  <FileSpreadsheet style={{ width: '14px', height: '14px' }} />
                                  <span>Download Excel (.xlsx)</span>
                                </a>
                              )}
                            </div>
                          </div>
                        );
                      })()}

                      {/* 4c. Design Artwork / Style Image Card */}
                      {(() => {
                        const gallery = extractImageGallery(msg);
                        if (gallery && gallery.length > 0) return null;
                        const imgInfo = extractImageInfo(msg);
                        if (!imgInfo) return null;
                        return (
                          <div style={{ marginTop: '0.75rem' }}>
                            <ChatInlineImage
                              src={imgInfo.url}
                              alt={imgInfo.title}
                              title={imgInfo.title}
                              isSelf={isSelf}
                              onExpand={(url) => setPreviewImage(url)}
                            />
                          </div>
                        );
                      })()}

                      {/* 5. Task Attachment Pill */}
                      {msg.taskAttachment && (
                        <div
                          onClick={() => setSelectedTaskId(msg.taskAttachment)}
                          style={{
                            marginTop: '0.65rem',
                            padding: '0.5rem 0.75rem',
                            borderRadius: '8px',
                            background: isSelf ? 'rgba(255, 255, 255, 0.2)' : 'var(--bg-input)',
                            border: isSelf ? '1px solid rgba(255, 255, 255, 0.3)' : '1px solid var(--border-color)',
                            color: isSelf ? '#ffffff' : 'var(--brand-primary)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            cursor: 'pointer',
                            fontSize: '0.75rem',
                            fontWeight: 700
                          }}
                        >
                          <Paperclip style={{ width: '13px', height: '13px' }} />
                          <span>Referenced Task: {msg.taskAttachment}</span>
                        </div>
                      )}

                      {/* Apple-Style AI Message Controls (Copy response, timestamp) */}
                      {(isAi || (activeChannel.type === 'ai' && !isSelf)) ? (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '8px', paddingTop: '6px', borderTop: '1px solid var(--border-color)' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            {msg.text && (
                              <button
                                type="button"
                                onClick={() => handleCopyMessage(msg.id, msg.text)}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  padding: '2px 8px',
                                  borderRadius: '6px',
                                  background: copiedMsgId === msg.id ? 'var(--color-success-bg)' : 'transparent',
                                  border: '1px solid var(--border-color)',
                                  color: copiedMsgId === msg.id ? 'var(--color-success)' : 'var(--text-secondary)',
                                  fontSize: '0.68rem',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                  transition: 'all 0.15s ease'
                                }}
                                title="Copy AI Response"
                              >
                                {copiedMsgId === msg.id ? (
                                  <>
                                    <Check style={{ width: '12px', height: '12px' }} />
                                    <span>Copied!</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy style={{ width: '12px', height: '12px' }} />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            )}
                            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                              <span>Kyara AI</span>
                              {msg.aiMode === 'production' && (
                                <span style={{ fontSize: '0.6rem', background: '#dcfce7', color: '#16a34a', padding: '1px 5px', borderRadius: '4px', fontWeight: 700 }}>
                                  ✂️ Production
                                </span>
                              )}
                              {msg.aiMode === 'accessory' && (
                                <span style={{ fontSize: '0.6rem', background: '#f3e8ff', color: '#7c3aed', padding: '1px 5px', borderRadius: '4px', fontWeight: 700 }}>
                                  🧵 Accessory
                                </span>
                              )}
                            </span>
                          </div>

                          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                            {getTimeAgo(msg.timestamp)}
                          </span>
                        </div>
                      ) : (
                        /* Standard Message Timestamp & Read Receipts */
                        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '4px', marginTop: '3px', opacity: 0.9 }}>
                          <span style={{ fontSize: '0.65rem', color: isSelf ? 'rgba(255, 255, 255, 0.85)' : 'var(--text-secondary)' }}>
                            {getTimeAgo(msg.timestamp)}
                          </span>
                          {isSelf && (
                            <CheckCheck style={{ width: '14px', height: '14px', color: '#ffffff' }} title="Delivered & Read" />
                          )}
                        </div>
                      )}
                    </div>

                    {/* WhatsApp Reaction Badges attached to bubble */}
                    {hasReactions && (
                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: '4px' }}>
                        {Object.entries(reactionsObj).map(([emoji, userList]) => {
                          if (!Array.isArray(userList) || userList.length === 0) return null;
                          const userHasReacted = userList.includes(activeUser.name);
                          return (
                            <button
                              key={emoji}
                              type="button"
                              onClick={() => reactToMessage(msg.id, activeChannelId, emoji)}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                padding: '2px 8px',
                                borderRadius: '12px',
                                background: userHasReacted ? '#e0f2fe' : 'var(--bg-card)',
                                border: userHasReacted ? '1px solid #0284c7' : '1px solid var(--border-color)',
                                fontSize: '0.75rem',
                                cursor: 'pointer',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.06)'
                              }}
                              title={`Reacted by: ${userList.join(', ')}`}
                            >
                              <span>{emoji}</span>
                              <span style={{ fontSize: '0.7rem', fontWeight: 800, color: userHasReacted ? '#0284c7' : 'var(--text-secondary)' }}>
                                {userList.length}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}
                </div>
              );
            })
          )}

          {/* AI Thinking Indicator */}
          {isAiTyping && (activeChannel?.type === 'ai' || activeChannelId === 'chan-ai' || (typeof activeChannelId === 'string' && activeChannelId.startsWith('chan-ai-'))) && (
            <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'linear-gradient(135deg, #0284c7 0%, #8b5cf6 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', color: '#fff' }}>
                🤖
              </div>
              <div
                className="glass-card"
                style={{
                  padding: '0.65rem 1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                  color: '#0284c7',
                  fontSize: '0.8125rem',
                  fontWeight: 700,
                  border: '1px solid #bae6fd',
                  background: '#f0f9ff'
                }}
              >
                <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: '#0284c7' }}></span>
                <span>Kyara AI is querying factory database...</span>
              </div>
            </div>
          )}

          {/* Real-time Typing Indicator */}
          {currentTypers.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0.4rem 0.8rem', background: '#e0f2fe', borderRadius: '12px', width: 'fit-content', border: '1px solid #bae6fd' }}>
              <div style={{ display: 'flex', gap: '3px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#0284c7', display: 'inline-block', animation: 'bounce 1s infinite 0.1s' }}></span>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#0284c7', display: 'inline-block', animation: 'bounce 1s infinite 0.2s' }}></span>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#0284c7', display: 'inline-block', animation: 'bounce 1s infinite 0.3s' }}></span>
              </div>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0369a1' }}>
                {currentTypers.join(', ')} {currentTypers.length === 1 ? 'is' : 'are'} typing...
              </span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Floating Jump-to-Bottom Button */}
        {!isAtBottom && channelMessages.length > 2 && (
          <button
            type="button"
            className="chat-scroll-bottom-btn"
            onClick={() => {
              isAutoScrollEnabled.current = true;
              setIsAtBottom(true);
              scrollToBottom('smooth');
            }}
            style={{
              position: 'absolute',
              background: '#0284c7',
              color: '#ffffff',
              border: '2px solid #ffffff',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(2, 132, 199, 0.4)',
              cursor: 'pointer',
              zIndex: 40,
              transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
            title="Jump to latest messages"
          >
            <ChevronDown style={{ width: '18px', height: '18px' }} />
          </button>
        )}

        {/* Apple-Style Input Composer Dock */}
        <div className="apple-composer-dock whatsapp-input-dock">
          {/* Emoji Picker Popover */}
          {showEmojiPicker && (
            <div
              ref={emojiPickerRef}
              style={{
                position: 'absolute',
                bottom: '100%',
                left: '20px',
                marginBottom: '10px',
                width: '320px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                borderRadius: '16px',
                padding: '12px',
                boxShadow: '0 12px 30px rgba(0, 0, 0, 0.2)',
                zIndex: 1000
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#0284c7' }}>WhatsApp Emojis</span>
                <button type="button" onClick={() => setShowEmojiPicker(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                  <X style={{ width: '16px', height: '16px' }} />
                </button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: '6px', maxHeight: '180px', overflowY: 'auto' }}>
                {POPULAR_EMOJIS.map((emoji, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleEmojiClick(emoji)}
                    style={{
                      background: 'none',
                      border: 'none',
                      fontSize: '1.25rem',
                      cursor: 'pointer',
                      padding: '4px',
                      borderRadius: '6px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Paperclip Attach Menu Popover */}
          {showAttachMenu && (
            <div
              ref={attachMenuRef}
              style={{
                position: 'absolute',
                bottom: '100%',
                left: '60px',
                marginBottom: '10px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                borderRadius: '14px',
                padding: '8px',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)',
                zIndex: 1000,
                minWidth: '180px'
              }}
            >
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '8px 12px',
                  background: 'none',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  color: 'var(--text-primary)'
                }}
              >
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#dbeafe', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0284c7' }}>
                  <ImageIcon style={{ width: '16px', height: '16px' }} />
                </div>
                <span>Photos & Images</span>
              </button>

              <button
                type="button"
                onClick={() => docInputRef.current?.click()}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '8px 12px',
                  background: 'none',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  color: 'var(--text-primary)'
                }}
              >
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#ede9fe', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7c3aed' }}>
                  <FileText style={{ width: '16px', height: '16px' }} />
                </div>
                <span>Document (PDF/Doc)</span>
              </button>

              <button
                type="button"
                onClick={() => audioInputRef.current?.click()}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '8px 12px',
                  background: 'none',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  color: 'var(--text-primary)'
                }}
              >
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#fee2e2', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#dc2626' }}>
                  <Music style={{ width: '16px', height: '16px' }} />
                </div>
                <span>Audio File (MP3/WAV)</span>
              </button>
            </div>
          )}

          {/* Member Tagging & Task Assignment Popover */}
          {showTagMenu && (
            <div
              ref={tagMenuRef}
              style={{
                position: 'absolute',
                bottom: '100%',
                right: '16px',
                marginBottom: '10px',
                width: '340px',
                maxWidth: 'calc(100vw - 32px)',
                background: 'var(--bg-card, #ffffff)',
                border: '1px solid var(--border-color, #cbd5e1)',
                borderRadius: '16px',
                padding: '12px',
                boxShadow: '0 20px 40px -10px rgba(15, 23, 42, 0.25), 0 0 0 1px rgba(0, 0, 0, 0.05)',
                zIndex: 1050,
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                animation: 'fadeIn 0.15s ease'
              }}
            >
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '6px', borderBottom: '1px solid var(--border-color, #e2e8f0)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '22px', height: '22px', borderRadius: '6px', background: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <AtSign style={{ width: '13px', height: '13px' }} />
                  </div>
                  <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--text-primary, #0f172a)' }}>Assign Task to Team Member</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowTagMenu(false);
                    setTagSearch('');
                  }}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted, #94a3b8)', padding: '2px', display: 'flex' }}
                  title="Close Menu"
                >
                  <X style={{ width: '15px', height: '15px' }} />
                </button>
              </div>

              {/* Search input filter */}
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Search style={{ position: 'absolute', left: '10px', width: '13px', height: '13px', color: '#94a3b8' }} />
                <input
                  type="text"
                  placeholder="Filter by name, role, department..."
                  value={tagSearch}
                  onChange={(e) => setTagSearch(e.target.value)}
                  autoFocus
                  style={{
                    width: '100%',
                    padding: '6px 26px 6px 28px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color, #cbd5e1)',
                    background: 'var(--bg-input, #f8fafc)',
                    color: 'var(--text-primary, #0f172a)',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    outline: 'none'
                  }}
                />
                {tagSearch && (
                  <button
                    type="button"
                    onClick={() => setTagSearch('')}
                    style={{ position: 'absolute', right: '8px', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontSize: '11px', fontWeight: 800 }}
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Member list */}
              <div style={{ maxHeight: '210px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                {(() => {
                  const listToFilter = users && users.length > 0 ? users : [];
                  const filtered = listToFilter.filter(u => {
                    if (!tagSearch.trim()) return true;
                    const q = tagSearch.toLowerCase();
                    return (
                      (u.name && u.name.toLowerCase().includes(q)) ||
                      (u.role && u.role.toLowerCase().includes(q)) ||
                      (u.department && u.department.toLowerCase().includes(q)) ||
                      (u.email && u.email.toLowerCase().includes(q))
                    );
                  });

                  if (filtered.length === 0) {
                    return (
                      <div style={{ padding: '16px', textAlign: 'center', color: '#94a3b8', fontSize: '0.78rem' }}>
                        No team members match "{tagSearch}"
                      </div>
                    );
                  }

                  return filtered.map(member => {
                    const isSelected = taggedUser && String(taggedUser.id) === String(member.id);
                    const isCurrentUser = activeUser && String(activeUser.id) === String(member.id);
                    const roleLower = (member.role || '').toLowerCase();
                    const roleColor = roleLower.includes('ea')
                      ? { bg: '#fef3c7', text: '#b45309' }
                      : roleLower.includes('manager')
                      ? { bg: '#eff6ff', text: '#1d4ed8' }
                      : roleLower.includes('admin')
                      ? { bg: '#f5f3ff', text: '#6d28d9' }
                      : { bg: '#ecfdf5', text: '#059669' };

                    return (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() => {
                          setTaggedUser(member);
                          setShowTagMenu(false);
                          setTagSearch('');
                          if (messageInput.includes('@')) {
                            const updated = messageInput.replace(/@([a-zA-Z0-9_\s]*)$/, `@${member.name} `);
                            setMessageInput(updated);
                          } else {
                            setMessageInput(prev => prev ? `@${member.name} ${prev}` : `@${member.name} `);
                          }
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '6px 8px',
                          borderRadius: '8px',
                          background: isSelected ? 'var(--brand-glow, #f0f9ff)' : 'transparent',
                          border: isSelected ? '1px solid #bae6fd' : '1px solid transparent',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s ease',
                          width: '100%'
                        }}
                        onMouseEnter={(e) => {
                          if (!isSelected) e.currentTarget.style.background = 'var(--bg-input, #f1f5f9)';
                        }}
                        onMouseLeave={(e) => {
                          if (!isSelected) e.currentTarget.style.background = 'transparent';
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            background: '#e0f2fe',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '12px',
                            fontWeight: 700,
                            overflow: 'hidden'
                          }}>
                            {member.avatar && (member.avatar.startsWith('http') || member.avatar.startsWith('data:') || member.avatar.startsWith('/')) ? (
                              <img src={member.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => e.currentTarget.style.display = 'none'} />
                            ) : (
                              <span>{member.name?.[0]?.toUpperCase() || '👤'}</span>
                            )}
                          </div>
                          <div>
                            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                              {member.name} {isCurrentUser && <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>(You)</span>}
                            </div>
                            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                              {member.department || 'Operations'}
                            </div>
                          </div>
                        </div>
                        <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '2px 6px', borderRadius: '4px', background: roleColor.bg, color: roleColor.text }}>
                          {member.role || 'Member'}
                        </span>
                      </button>
                    );
                  });
                })()}
              </div>

              {/* Footer info */}
              <div style={{ paddingTop: '6px', borderTop: '1px solid var(--border-color, #f1f5f9)', fontSize: '0.68rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Zap style={{ width: '11px', height: '11px', color: '#f59e0b' }} />
                <span>Selecting a member delegates task with live alert & EA follow-up.</span>
              </div>
            </div>
          )}

          {/* Hidden inputs */}
          <input
            type="file"
            accept="image/*"
            ref={imageInputRef}
            onChange={handleImageSelect}
            style={{ display: 'none' }}
          />
          <input
            type="file"
            accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.csv"
            ref={docInputRef}
            onChange={handleDocumentSelect}
            style={{ display: 'none' }}
          />
          <input
            type="file"
            accept="audio/*"
            ref={audioInputRef}
            onChange={handleAudioFileSelect}
            style={{ display: 'none' }}
          />

          <form onSubmit={handleSend} className="chat-input-form" style={{ padding: '0', display: 'flex', flexDirection: 'column', gap: '0.45rem', position: 'relative', margin: 0 }}>
            {/* PulseBot AI Data Mode Selector (Auto / Production / Accessory) */}
            {activeChannel.type === 'ai' && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '5px 10px',
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                  gap: '8px',
                  flexWrap: 'wrap'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Sparkles style={{ width: '13px', height: '13px', color: '#0284c7' }} />
                    <span>AI Mode:</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => changeAiQueryMode('auto')}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '4px 10px',
                      borderRadius: '8px',
                      fontSize: '11.5px',
                      fontWeight: aiQueryMode === 'auto' ? 700 : 500,
                      background: aiQueryMode === 'auto' ? '#0284c7' : '#f8fafc',
                      color: aiQueryMode === 'auto' ? '#ffffff' : '#475569',
                      border: aiQueryMode === 'auto' ? '1px solid #0284c7' : '1px solid #e2e8f0',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                    title="Auto-detect between Garment Production and Accessories based on prompt"
                  >
                    <span>🌐 Auto (Smart)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => changeAiQueryMode('production')}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '4px 10px',
                      borderRadius: '8px',
                      fontSize: '11.5px',
                      fontWeight: aiQueryMode === 'production' ? 700 : 500,
                      background: aiQueryMode === 'production' ? '#16a34a' : '#f8fafc',
                      color: aiQueryMode === 'production' ? '#ffffff' : '#475569',
                      border: aiQueryMode === 'production' ? '1px solid #16a34a' : '1px solid #e2e8f0',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                    title="Strictly query Garment Production (Cutting, Lots, Job Orders, WIP)"
                  >
                    <span>✂️ Production Data</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => changeAiQueryMode('accessory')}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '4px 10px',
                      borderRadius: '8px',
                      fontSize: '11.5px',
                      fontWeight: aiQueryMode === 'accessory' ? 700 : 500,
                      background: aiQueryMode === 'accessory' ? '#8b5cf6' : '#f8fafc',
                      color: aiQueryMode === 'accessory' ? '#ffffff' : '#475569',
                      border: aiQueryMode === 'accessory' ? '1px solid #8b5cf6' : '1px solid #e2e8f0',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                    title="Strictly query Trims & Accessories (Stock, Godown Racks, Issue Logs)"
                  >
                    <span>🧵 Accessory Data</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => changeAiQueryMode('dispatch')}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '4px 10px',
                      borderRadius: '8px',
                      fontSize: '11.5px',
                      fontWeight: aiQueryMode === 'dispatch' ? 700 : 500,
                      background: aiQueryMode === 'dispatch' ? '#f59e0b' : '#f8fafc',
                      color: aiQueryMode === 'dispatch' ? '#ffffff' : '#475569',
                      border: aiQueryMode === 'dispatch' ? '1px solid #f59e0b' : '1px solid #e2e8f0',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                    title="Strictly query Finished Goods & Dispatch Billing"
                  >
                    <span>🚚 Dispatch Data</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => changeAiQueryMode('dyeing')}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '4px 10px',
                      borderRadius: '8px',
                      fontSize: '11.5px',
                      fontWeight: aiQueryMode === 'dyeing' ? 700 : 500,
                      background: aiQueryMode === 'dyeing' ? '#db2777' : '#f8fafc',
                      color: aiQueryMode === 'dyeing' ? '#ffffff' : '#475569',
                      border: aiQueryMode === 'dyeing' ? '1px solid #db2777' : '1px solid #e2e8f0',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                    title="Strictly query Fabric Dyeing & Processing Status (JW Pending Stock, Processors/Mills, Shades, Lots)"
                  >
                    <span>🎨 Dyeing Data</span>
                  </button>
                </div>

                <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>
                  {aiQueryMode === 'production' && <span style={{ color: '#16a34a' }}>● Production Mode Active</span>}
                  {aiQueryMode === 'accessory' && <span style={{ color: '#8b5cf6' }}>● Accessory Mode Active</span>}
                  {aiQueryMode === 'dispatch' && <span style={{ color: '#d97706' }}>● Dispatch Mode Active</span>}
                  {aiQueryMode === 'dyeing' && <span style={{ color: '#db2777' }}>● Dyeing & Processing Mode Active</span>}
                  {aiQueryMode === 'auto' && <span style={{ color: '#0284c7' }}>● Hybrid Auto Mode</span>}
                </div>

                {/* Production Quick Shortcuts Bar */}
                {aiQueryMode === 'production' && (
                  <div
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      paddingTop: '6px',
                      marginTop: '4px',
                      borderTop: '1px dashed #dcfce7',
                      overflowX: 'auto',
                      scrollbarWidth: 'none'
                    }}
                  >
                    <span style={{ fontSize: '10.5px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#15803d', flexShrink: 0 }}>
                      Shortcuts:
                    </span>

                    <button
                      type="button"
                      onClick={() => handleQuickAiPrompt('Winter pipeline pendency')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '4px 12px',
                        borderRadius: '99px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        background: '#ecfdf5',
                        color: '#065f46',
                        border: '1.5px solid #6ee7b7',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        boxShadow: '0 1px 3px rgba(16, 185, 129, 0.12)',
                        transition: 'all 0.15s ease'
                      }}
                      title="Winter Active Pipeline Pendency Audit (Cutting Excluded)"
                    >
                      <span>❄️ Winter Pipeline</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickAiPrompt('Summer pipeline pendency')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '4px 12px',
                        borderRadius: '99px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        background: '#fffbeb',
                        color: '#92400e',
                        border: '1.5px solid #fde68a',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        boxShadow: '0 1px 3px rgba(245, 158, 11, 0.12)',
                        transition: 'all 0.15s ease'
                      }}
                      title="Summer Active Pipeline Pendency Audit (Cutting Excluded)"
                    >
                      <span>☀️ Summer Pipeline</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickAiPrompt('Check live lot cutting status')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '3px 10px',
                        borderRadius: '99px',
                        fontSize: '11px',
                        fontWeight: 600,
                        background: '#f8fafc',
                        color: '#334155',
                        border: '1px solid #cbd5e1',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        transition: 'all 0.15s ease'
                      }}
                      title="Check cut vs uncut lots across factory floor"
                    >
                      <span>✂️ Live Cutting</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickAiPrompt('Uncut lots pending in cutting department')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '3px 10px',
                        borderRadius: '99px',
                        fontSize: '11px',
                        fontWeight: 600,
                        background: '#f8fafc',
                        color: '#334155',
                        border: '1px solid #cbd5e1',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        transition: 'all 0.15s ease'
                      }}
                      title="Uncut lots queue"
                    >
                      <span>⏳ Uncut Queue</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickAiPrompt('Active stitching supervisors running lots')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '3px 10px',
                        borderRadius: '99px',
                        fontSize: '11px',
                        fontWeight: 600,
                        background: '#f8fafc',
                        color: '#334155',
                        border: '1px solid #cbd5e1',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        transition: 'all 0.15s ease'
                      }}
                      title="Active stitching supervisors running lots"
                    >
                      <span>🧵 Supervisors</span>
                    </button>
                  </div>
                )}

                {/* Dispatch Quick Shortcuts Bar */}
                {aiQueryMode === 'dispatch' && (
                  <div
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      paddingTop: '6px',
                      marginTop: '4px',
                      borderTop: '1px dashed #fde68a',
                      overflowX: 'auto',
                      scrollbarWidth: 'none'
                    }}
                  >
                    <span style={{ fontSize: '10.5px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#b45309', flexShrink: 0 }}>
                      Shortcuts:
                    </span>

                    <button
                      type="button"
                      onClick={() => handleQuickAiPrompt('Aaj ka dispatch summary')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '4px 12px',
                        borderRadius: '99px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        background: '#fef3c7',
                        color: '#92400e',
                        border: '1.5px solid #fcd34d',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        boxShadow: '0 1px 3px rgba(245, 158, 11, 0.12)',
                        transition: 'all 0.15s ease'
                      }}
                      title="Today's Dispatch Summary"
                    >
                      <span>🚚 Aaj Ka Dispatch</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickAiPrompt('Winter zero dispatch stock')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '4px 12px',
                        borderRadius: '99px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        background: '#fef3c7',
                        color: '#92400e',
                        border: '1.5px solid #fcd34d',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        boxShadow: '0 1px 3px rgba(245, 158, 11, 0.12)',
                        transition: 'all 0.15s ease'
                      }}
                      title="Winter Zero Dispatch Stock"
                    >
                      <span>❄️ Winter Zero Stock</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickAiPrompt('Top 5 dispatch buyer parties')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '4px 12px',
                        borderRadius: '99px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        background: '#fef3c7',
                        color: '#92400e',
                        border: '1.5px solid #fcd34d',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        boxShadow: '0 1px 3px rgba(245, 158, 11, 0.12)',
                        transition: 'all 0.15s ease'
                      }}
                      title="Top Dispatch Buyer Parties"
                    >
                      <span>🏢 Top Buyers</span>
                    </button>
                  </div>
                )}

                {/* Dyeing Quick Shortcuts Bar */}
                {aiQueryMode === 'dyeing' && (
                  <div
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      paddingTop: '6px',
                      marginTop: '4px',
                      borderTop: '1px dashed #fbcfe8',
                      overflowX: 'auto',
                      scrollbarWidth: 'none'
                    }}
                  >
                    <span style={{ fontSize: '10.5px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#be185d', flexShrink: 0 }}>
                      Shortcuts:
                    </span>

                    <button
                      type="button"
                      onClick={() => handleQuickAiPrompt('Dyeing pending stock summary')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '4px 12px',
                        borderRadius: '99px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        background: '#fdf2f8',
                        color: '#9d174d',
                        border: '1.5px solid #f472b6',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        boxShadow: '0 1px 3px rgba(219, 39, 119, 0.12)',
                        transition: 'all 0.15s ease'
                      }}
                      title="Factory Fabric Dyeing Pendency Summary"
                    >
                      <span>🎨 Dyeing Summary</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickAiPrompt('Arjun dyeing pending stock')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '4px 12px',
                        borderRadius: '99px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        background: '#fdf2f8',
                        color: '#9d174d',
                        border: '1.5px solid #f472b6',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        boxShadow: '0 1px 3px rgba(219, 39, 119, 0.12)',
                        transition: 'all 0.15s ease'
                      }}
                      title="Arjun Pending Stock"
                    >
                      <span>🏭 Arjun</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickAiPrompt('Jupiter dyeing stock')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '4px 12px',
                        borderRadius: '99px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        background: '#fdf2f8',
                        color: '#9d174d',
                        border: '1.5px solid #f472b6',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        boxShadow: '0 1px 3px rgba(219, 39, 119, 0.12)',
                        transition: 'all 0.15s ease'
                      }}
                      title="Jupiter Pending Stock"
                    >
                      <span>🏭 Jupiter</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickAiPrompt('Black shade dyeing stock')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '4px 12px',
                        borderRadius: '99px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        background: '#fdf2f8',
                        color: '#9d174d',
                        border: '1.5px solid #f472b6',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        boxShadow: '0 1px 3px rgba(219, 39, 119, 0.12)',
                        transition: 'all 0.15s ease'
                      }}
                      title="Black Shade Dyeing Pending"
                    >
                      <span>⚫ Black Shade</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickAiPrompt('Top dyeing parties / mills')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '4px 12px',
                        borderRadius: '99px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        background: '#fdf2f8',
                        color: '#9d174d',
                        border: '1.5px solid #f472b6',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        boxShadow: '0 1px 3px rgba(219, 39, 119, 0.12)',
                        transition: 'all 0.15s ease'
                      }}
                      title="Top Dyeing Mills and Processors"
                    >
                      <span>🏢 Top Mills</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Executive Tagged User, Schedule Dispatch & EA Follow-up Bar */}
            {(taggedUser || isSchedulingTask) && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  background: '#ffffff',
                  border: isSchedulingTask ? '1px solid #c4b5fd' : (requireEaFollowup ? '1px solid #fde68a' : '1px solid #cbd5e1'),
                  borderRadius: '12px',
                  padding: '8px 14px',
                  boxShadow: '0 4px 16px rgba(15, 23, 42, 0.06)'
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '10px'
                  }}
                >
                  {/* Assignee Information */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
                    <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <AtSign style={{ width: '13px', height: '13px', color: '#0284c7' }} />
                      <span>Assignee:</span>
                    </span>
                    {taggedUser ? (
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '8px',
                          background: '#f1f5f9',
                          border: '1px solid #e2e8f0',
                          padding: '3px 10px 3px 5px',
                          borderRadius: '20px',
                          color: '#0f172a'
                        }}
                      >
                        <div
                          style={{
                            width: '22px',
                            height: '22px',
                            borderRadius: '50%',
                            background: '#0284c7',
                            color: '#fff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '11px',
                            fontWeight: 800,
                            overflow: 'hidden',
                            position: 'relative'
                          }}
                        >
                          {taggedUser.avatar && (taggedUser.avatar.startsWith('data:') || taggedUser.avatar.startsWith('http') || taggedUser.avatar.startsWith('/')) ? (
                            <img
                              src={taggedUser.avatar}
                              alt={taggedUser.name || 'avatar'}
                              style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          ) : (taggedUser.avatar && taggedUser.avatar.length <= 4) ? (
                            <span>{taggedUser.avatar}</span>
                          ) : (
                            <span>{taggedUser.name?.[0]?.toUpperCase() || '👤'}</span>
                          )}
                        </div>
                        <span style={{ fontWeight: 800, fontSize: '0.8125rem' }}>{taggedUser.name}</span>
                        <span
                          style={{
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            padding: '1px 6px',
                            borderRadius: '4px',
                            background: taggedUser.role === 'EA' ? '#fef3c7' : '#e0f2fe',
                            color: taggedUser.role === 'EA' ? '#b45309' : '#0369a1'
                          }}
                        >
                          {taggedUser.role} • {taggedUser.department || 'Operations'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setTaggedUser(null)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#94a3b8',
                            cursor: 'pointer',
                            padding: '0 2px',
                            fontSize: '12px',
                            lineHeight: 1,
                            fontWeight: 800
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.color = '#ef4444'}
                          onMouseLeave={(e) => e.currentTarget.style.color = '#94a3b8'}
                          title="Remove Assignee"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowTagMenu(true)}
                        style={{
                          background: '#f8fafc',
                          border: '1px dashed #94a3b8',
                          borderRadius: '16px',
                          padding: '3px 10px',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          color: '#0284c7',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px'
                        }}
                      >
                        <span>+ Tag Assignee for Staged Task</span>
                      </button>
                    )}
                  </div>

                  {/* Actions Right: Schedule Dispatch & EA Follow-up */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    {/* Schedule Dispatch Toggle */}
                    <div
                      onClick={() => {
                        const next = !isSchedulingTask;
                        setIsSchedulingTask(next);
                        if (next && !scheduledTime) {
                          const def = new Date(Date.now() + 3600000);
                          const pad = n => String(n).padStart(2, '0');
                          setScheduledTime(`${def.getFullYear()}-${pad(def.getMonth() + 1)}-${pad(def.getDate())}T${pad(def.getHours())}:${pad(def.getMinutes())}`);
                        }
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer',
                        padding: '4px 10px',
                        borderRadius: '8px',
                        background: isSchedulingTask ? '#f5f3ff' : '#f8fafc',
                        border: isSchedulingTask ? '1px solid #c4b5fd' : '1px solid #e2e8f0',
                        transition: 'all 0.2s ease',
                        userSelect: 'none'
                      }}
                      title="Schedule task dispatch at a specific allotted time (Zapier Automation Pipeline)"
                    >
                      <div
                        style={{
                          width: '28px',
                          height: '16px',
                          borderRadius: '10px',
                          background: isSchedulingTask ? '#8b5cf6' : '#cbd5e1',
                          position: 'relative',
                          transition: 'background 0.2s ease'
                        }}
                      >
                        <div
                          style={{
                            width: '12px',
                            height: '12px',
                            borderRadius: '50%',
                            background: '#ffffff',
                            position: 'absolute',
                            top: '2px',
                            left: isSchedulingTask ? '14px' : '2px',
                            transition: 'left 0.2s ease',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                          }}
                        />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock style={{ width: '13px', height: '13px', color: isSchedulingTask ? '#7c3aed' : '#94a3b8' }} />
                        <span style={{ fontSize: '0.78rem', fontWeight: 800, color: isSchedulingTask ? '#6d28d9' : '#64748b' }}>
                          Schedule Dispatch
                        </span>
                      </div>
                    </div>

                    {/* Executive Toggle Switch for EA Follow-Up */}
                    <div
                      onClick={() => setRequireEaFollowup(!requireEaFollowup)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer',
                        padding: '4px 10px',
                        borderRadius: '8px',
                        background: requireEaFollowup ? '#fffbeb' : '#f8fafc',
                        border: requireEaFollowup ? '1px solid #fcd34d' : '1px solid #e2e8f0',
                        transition: 'all 0.2s ease',
                        userSelect: 'none'
                      }}
                      title="Enable Executive Assistant (EA) for systematic progress monitoring & escalation"
                    >
                      <div
                        style={{
                          width: '28px',
                          height: '16px',
                          borderRadius: '10px',
                          background: requireEaFollowup ? '#f59e0b' : '#cbd5e1',
                          position: 'relative',
                          transition: 'background 0.2s ease'
                        }}
                      >
                        <div
                          style={{
                            width: '12px',
                            height: '12px',
                            borderRadius: '50%',
                            background: '#ffffff',
                            position: 'absolute',
                            top: '2px',
                            left: requireEaFollowup ? '14px' : '2px',
                            transition: 'left 0.2s ease',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                          }}
                        />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Zap style={{ width: '13px', height: '13px', color: requireEaFollowup ? '#d97706' : '#94a3b8' }} />
                        <span style={{ fontSize: '0.78rem', fontWeight: 800, color: requireEaFollowup ? '#b45309' : '#64748b' }}>
                          EA Follow-Up
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Scheduled Dispatch Allotment Config Sub-Panel */}
                {isSchedulingTask && (
                  <div
                    style={{
                      background: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
                      border: '1px solid #ddd6fe',
                      borderRadius: '10px',
                      padding: '8px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '8px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '11px', fontWeight: 800, color: '#6d28d9', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock style={{ width: '13px', height: '13px', color: '#7c3aed' }} />
                        <span>Allot Trigger Time:</span>
                      </span>

                      {/* Presets */}
                      <button
                        type="button"
                        onClick={() => {
                          const d = new Date(Date.now() + 15 * 60 * 1000);
                          const pad = n => String(n).padStart(2, '0');
                          setScheduledTime(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`);
                        }}
                        style={{
                          background: '#ffffff',
                          border: '1px solid #c4b5fd',
                          borderRadius: '6px',
                          padding: '2px 7px',
                          fontSize: '10.5px',
                          fontWeight: 700,
                          color: '#6d28d9',
                          cursor: 'pointer'
                        }}
                      >
                        +15m
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const d = new Date(Date.now() + 60 * 60 * 1000);
                          const pad = n => String(n).padStart(2, '0');
                          setScheduledTime(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`);
                        }}
                        style={{
                          background: '#ffffff',
                          border: '1px solid #c4b5fd',
                          borderRadius: '6px',
                          padding: '2px 7px',
                          fontSize: '10.5px',
                          fontWeight: 700,
                          color: '#6d28d9',
                          cursor: 'pointer'
                        }}
                      >
                        +1 hour
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const d = new Date(Date.now() + 4 * 60 * 60 * 1000);
                          const pad = n => String(n).padStart(2, '0');
                          setScheduledTime(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`);
                        }}
                        style={{
                          background: '#ffffff',
                          border: '1px solid #c4b5fd',
                          borderRadius: '6px',
                          padding: '2px 7px',
                          fontSize: '10.5px',
                          fontWeight: 700,
                          color: '#6d28d9',
                          cursor: 'pointer'
                        }}
                      >
                        +4 hours
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const d = new Date();
                          d.setDate(d.getDate() + 1);
                          d.setHours(9, 0, 0, 0);
                          const pad = n => String(n).padStart(2, '0');
                          setScheduledTime(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`);
                        }}
                        style={{
                          background: '#ffffff',
                          border: '1px solid #c4b5fd',
                          borderRadius: '6px',
                          padding: '2px 7px',
                          fontSize: '10.5px',
                          fontWeight: 700,
                          color: '#6d28d9',
                          cursor: 'pointer'
                        }}
                      >
                        Tomorrow 9am
                      </button>

                      {/* Custom Datetime Input */}
                      <input
                        type="datetime-local"
                        value={scheduledTime}
                        onChange={(e) => setScheduledTime(e.target.value)}
                        style={{
                          background: '#ffffff',
                          border: '1px solid #c4b5fd',
                          borderRadius: '6px',
                          padding: '2px 8px',
                          fontSize: '11px',
                          fontWeight: 700,
                          color: '#334155',
                          outline: 'none'
                        }}
                      />
                    </div>

                    <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#7c3aed' }}>
                      ⚡ Zapier Pipeline: Hidden from employee until trigger
                    </span>
                  </div>
                )}
              </div>
            )}
            {/* Selected Attachments Preview Banner */}
            {(selectedImage || selectedFile || selectedTaskAttach) && (
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {selectedImage && (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 0.75rem', borderRadius: 'var(--radius-sm)', background: '#e0f2fe', color: '#0284c7', border: '1px solid #bae6fd', fontSize: '0.75rem', fontWeight: 800 }}>
                    <img src={selectedImage.dataUrl} alt="preview" style={{ width: '28px', height: '28px', borderRadius: '4px', objectFit: 'cover' }} />
                    <span>📸 Image: {selectedImage.name} • 🔍 OCR Lot Scanner Active</span>
                    <button type="button" onClick={() => setSelectedImage(null)} style={{ background: 'none', border: 'none', marginLeft: '4px', cursor: 'pointer', color: '#ef4444', fontWeight: 800 }}>✕</button>
                  </div>
                )}

                {selectedFile && (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 0.75rem', borderRadius: 'var(--radius-sm)', background: '#ede9fe', color: '#6d28d9', border: '1px solid #ddd6fe', fontSize: '0.75rem', fontWeight: 800 }}>
                    <FileText style={{ width: '16px', height: '16px' }} />
                    <span>Doc: {selectedFile.name} ({selectedFile.size} KB)</span>
                    <button type="button" onClick={() => setSelectedFile(null)} style={{ background: 'none', border: 'none', marginLeft: '4px', cursor: 'pointer', color: '#ef4444', fontWeight: 800 }}>✕</button>
                  </div>
                )}

                {selectedTaskAttach && (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 0.65rem', borderRadius: 'var(--radius-sm)', background: '#e0f2fe', color: '#0284c7', fontSize: '0.75rem', fontWeight: 800 }}>
                    <Paperclip style={{ width: '14px', height: '14px' }} />
                    <span>Attaching: {selectedTaskAttach}</span>
                    <button type="button" onClick={() => setSelectedTaskAttach('')} style={{ background: 'none', border: 'none', marginLeft: '4px', cursor: 'pointer', color: '#ef4444' }}>✕</button>
                  </div>
                )}
              </div>
            )}

            {/* Main Bar: Voice Recording Active Mode OR WhatsApp Capsule Text Mode */}
            {isRecording ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '6px 14px',
                  background: '#ffffff',
                  border: '1px solid #fca5a5',
                  borderRadius: '26px',
                  boxShadow: '0 2px 8px rgba(239, 68, 68, 0.15)'
                }}
              >
                {/* Blinking red mic dot and timer */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444', display: 'inline-block', animation: 'pulse 1s infinite' }} />
                  <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#dc2626', fontFamily: 'monospace' }}>
                    {formattedTime}
                  </span>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Recording audio...</span>
                </div>

                {/* Cancel / Trash Button */}
                <button
                  type="button"
                  onClick={cancelRecording}
                  style={{
                    background: '#fee2e2',
                    border: 'none',
                    color: '#dc2626',
                    padding: '8px',
                    borderRadius: '50%',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  title="Discard Recording"
                >
                  <Trash2 style={{ width: '16px', height: '16px' }} />
                </button>

                {/* Send Audio Button */}
                <button
                  type="button"
                  onClick={handleSendVoiceNote}
                  className="whatsapp-circle-action-btn"
                  style={{ width: '38px', height: '38px', minWidth: '38px' }}
                  title="Send Voice Note"
                >
                  <Send style={{ width: '16px', height: '16px', color: '#ffffff', marginLeft: '2px' }} />
                </button>
              </div>
            ) : (
              <div className="apple-composer-row whatsapp-input-row">
                {/* Apple Composer Capsule Container */}
                <div className="apple-composer-capsule whatsapp-input-capsule">
                  {/* Emoji Picker Toggle Button */}
                  <button
                    type="button"
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                    className="apple-icon-btn whatsapp-icon-btn"
                    title="Insert Emoji"
                  >
                    <Smile style={{ width: '21px', height: '21px' }} />
                  </button>

                  {/* Message Input Textbox */}
                  <input
                    type="text"
                    placeholder={
                      taggedUser
                        ? `Assign task to ${taggedUser.name} (type instructions or hit send)...`
                        : activeChannel.type === 'ai'
                        ? aiQueryMode === 'production'
                          ? 'Ask about Lots, Cutting Floor, Orders, WIP (Production Mode)...'
                          : aiQueryMode === 'accessory'
                          ? 'Ask about Trims, Stock, Godown Racks, Issue Logs (Accessory Mode)...'
                          : aiQueryMode === 'dispatch'
                          ? 'Ask about Dispatch Bills, Buyer Parties, Godown Stock (Dispatch Mode)...'
                          : aiQueryMode === 'dyeing'
                          ? 'Ask about Fabric Dyeing, Processors / Mills, Shades, Issue Lots (Dyeing Mode)...'
                          : 'Ask Kyara AI anything or type a prompt...'
                        : 'Message'
                    }
                    value={messageInput}
                    onChange={handleInputChange}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSend(e);
                      }
                    }}
                    className="apple-text-field whatsapp-text-field"
                  />

                  {/* Paperclip Attach Menu Toggle */}
                  <button
                    type="button"
                    onClick={() => setShowAttachMenu(!showAttachMenu)}
                    className="apple-icon-btn whatsapp-icon-btn"
                    title="Attach Media / Files"
                  >
                    <Paperclip style={{ width: '19px', height: '19px', transform: 'rotate(-45deg)' }} />
                  </button>

                  {/* Tag Person Button */}
                  <button
                    type="button"
                    onClick={() => {
                      setShowTagMenu(!showTagMenu);
                      setShowEmojiPicker(false);
                      setShowAttachMenu(false);
                    }}
                    className="apple-icon-btn whatsapp-icon-btn"
                    style={{
                      color: (taggedUser || showTagMenu) ? 'var(--brand-primary)' : 'var(--text-secondary)',
                      background: (taggedUser || showTagMenu) ? 'var(--brand-glow)' : 'none'
                    }}
                    title="Tag & Assign Task"
                  >
                    <AtSign style={{ width: '18px', height: '18px' }} />
                  </button>

                  {/* Schedule Dispatch (Allot Time) Button */}
                  <button
                    type="button"
                    onClick={() => {
                      const next = !isSchedulingTask;
                      setIsSchedulingTask(next);
                      if (next && !scheduledTime) {
                        const def = new Date(Date.now() + 3600000);
                        const pad = n => String(n).padStart(2, '0');
                        setScheduledTime(`${def.getFullYear()}-${pad(def.getMonth() + 1)}-${pad(def.getDate())}T${pad(def.getHours())}:${pad(def.getMinutes())}`);
                      }
                      if (next && !taggedUser) {
                        setShowTagMenu(true);
                      }
                      setShowEmojiPicker(false);
                      setShowAttachMenu(false);
                    }}
                    className="apple-icon-btn whatsapp-icon-btn"
                    style={{
                      color: isSchedulingTask ? '#7c3aed' : 'var(--text-secondary)',
                      background: isSchedulingTask ? 'rgba(139, 92, 246, 0.12)' : 'none'
                    }}
                    title="Schedule Task Dispatch (Zapier Automation)"
                  >
                    <Clock style={{ width: '18px', height: '18px' }} />
                  </button>
                </div>

                {/* Circular Action Button: Send if text typed or user tagged or task scheduled, Mic if empty */}
                {(messageInput.trim().length > 0 || taggedUser || isSchedulingTask) ? (
                  <button
                    type="submit"
                    className="apple-circle-action-btn whatsapp-circle-action-btn"
                    title="Send Message"
                  >
                    <Send style={{ width: '17px', height: '17px', marginLeft: '2px' }} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={startRecording}
                    className="apple-circle-action-btn whatsapp-circle-action-btn"
                    title="Record Voice Note"
                  >
                    <Mic style={{ width: '19px', height: '19px' }} />
                  </button>
                )}
              </div>
            )}
          </form>
        </div>
      </div>

      {/* OPTIONAL RIGHT PANEL: Contact information, Profile details, Media & attachments */}
      {isRightPanelOpen && (
        <div className="chat-info-pane">
          {/* Header */}
          <div style={{ padding: '0.85rem 1rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Info style={{ width: '16px', height: '16px', color: 'var(--brand-primary)' }} />
              <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-primary)' }}>Conversation Info</span>
            </div>
            <button
              type="button"
              onClick={() => setIsRightPanelOpen(false)}
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px', borderRadius: '50%', display: 'flex' }}
              title="Close Details"
            >
              <X style={{ width: '16px', height: '16px' }} />
            </button>
          </div>

          {/* Body */}
          <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', overflowY: 'auto' }}>
            {/* Profile / Identity Card */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '0.5rem 0' }}>
              {activeChannel.type === 'ai' ? (
                <div className="ai-siri-orb" style={{ width: '64px', height: '64px', minWidth: '64px', margin: '0 0 10px 0', fontSize: '1.75rem' }}>
                  <Sparkles style={{ width: '28px', height: '28px' }} />
                </div>
              ) : activeChannel.type === 'group' ? (
                <div style={{ width: '64px', height: '64px', borderRadius: '18px', background: 'var(--color-success-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-success)', margin: '0 0 10px 0' }}>
                  <Users style={{ width: '32px', height: '32px' }} />
                </div>
              ) : chatDisplayAvatar ? (
                <img
                  src={chatDisplayAvatar}
                  alt={chatDisplayName}
                  style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--border-color)', margin: '0 0 10px 0' }}
                />
              ) : (
                <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--bg-input)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--brand-primary)', fontWeight: 800, fontSize: '1.4rem', border: '2px solid var(--border-color)', margin: '0 0 10px 0' }}>
                  {chatDisplayName ? chatDisplayName.slice(0, 2).toUpperCase() : 'DM'}
                </div>
              )}

              <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                {chatDisplayName}
              </h4>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '3px' }}>
                {activeChannel.type === 'ai' ? 'Autonomous Enterprise Agent • Gemini 2.5' : chatDisplayRole}
              </span>

              {/* Quick Action Buttons */}
              <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                {isDirectChat && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleStartCall('voice', chatDisplayName)}
                      className="btn btn-secondary"
                      style={{ padding: '6px 12px', fontSize: '0.75rem', gap: '5px' }}
                    >
                      <Phone style={{ width: '13px', height: '13px' }} />
                      <span>Call</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartCall('video', chatDisplayName)}
                      className="btn btn-secondary"
                      style={{ padding: '6px 12px', fontSize: '0.75rem', gap: '5px' }}
                    >
                      <Video style={{ width: '13px', height: '13px' }} />
                      <span>Video</span>
                    </button>
                  </>
                )}
                {activeChannel.type === 'ai' && (
                  <button
                    type="button"
                    onClick={() => setIsLinkedSheetsOpen(true)}
                    className="btn btn-secondary"
                    style={{ padding: '6px 12px', fontSize: '0.75rem', gap: '5px', color: 'var(--color-success)', borderColor: 'var(--color-success)' }}
                  >
                    <FileSpreadsheet style={{ width: '13px', height: '13px' }} />
                    <span>8 Linked Sheets</span>
                  </button>
                )}
              </div>
            </div>

            {/* AI Intelligence / Channel Details */}
            <div style={{ background: 'var(--bg-input)', borderRadius: '12px', padding: '10px 12px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                About & Security
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: '1.45' }}>
                {activeChannel.type === 'ai'
                  ? 'Kyara AI is synchronized with verified factory database and enterprise workflows to answer operational questions, analyze job orders, and delegate tasks.'
                  : activeChannel.description || 'Messages and calls in this conversation are secured with TLS 1.3 enterprise encryption.'}
              </div>
            </div>

            {/* Media & Shared Attachments Overview */}
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span>Shared Media & Documents</span>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                  {channelMessages.filter(m => m.imageUrl || m.fileAttachment || m.audioUrl).length} items
                </span>
              </div>

              {(() => {
                const mediaMessages = channelMessages.filter(m => m.imageUrl || m.fileAttachment).slice(-6).reverse();
                if (mediaMessages.length === 0) {
                  return (
                    <div style={{ padding: '14px', textAlign: 'center', background: 'var(--bg-card)', borderRadius: '10px', border: '1px dashed var(--border-color)', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                      No media or files shared yet.
                    </div>
                  );
                }

                return (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                    {mediaMessages.map(item => {
                      if (item.imageUrl) {
                        return (
                          <div
                            key={item.id}
                            onClick={() => setPreviewImage(item.imageUrl)}
                            style={{
                              aspectRatio: '1',
                              borderRadius: '8px',
                              overflow: 'hidden',
                              cursor: 'pointer',
                              border: '1px solid var(--border-color)',
                              background: 'var(--bg-input)'
                            }}
                          >
                            <img src={item.imageUrl} alt="attachment" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          </div>
                        );
                      }
                      return (
                        <div
                          key={item.id}
                          style={{
                            aspectRatio: '1',
                            borderRadius: '8px',
                            padding: '4px',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: 'var(--bg-input)',
                            border: '1px solid var(--border-color)',
                            textAlign: 'center'
                          }}
                        >
                          <FileText style={{ width: '20px', height: '20px', color: 'var(--brand-primary)' }} />
                          <span style={{ fontSize: '0.55rem', fontWeight: 700, marginTop: '3px', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%', whiteSpace: 'nowrap' }}>
                            {item.fileAttachment?.name || 'File'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            {/* Participants List for Groups */}
            {(activeChannel.type === 'group' || activeChannel.type === 'public') && (
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '8px' }}>
                  Participants ({activeChannel.participantIds?.length || 0})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {(activeChannel.participantIds || []).map(pid => {
                    const u = users.find(user => String(user.id) === String(pid));
                    if (!u) return null;
                    return (
                      <div key={pid} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 6px', borderRadius: '8px', background: 'var(--bg-card)' }}>
                        <img
                          src={u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=007AFF&color=fff&size=60`}
                          alt={u.name}
                          style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover' }}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {u.name}
                          </div>
                          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{u.role}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>

      {/* Lightbox Image Preview Modal */}
      {previewImage && (
        <div
          className="modal-overlay"
          onClick={() => setPreviewImage(null)}
          style={{ zIndex: 100000, background: 'rgba(15, 23, 42, 0.85)', backdropFilter: 'blur(12px)' }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              maxWidth: '90vw',
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center'
            }}
          >
            <button
              onClick={() => setPreviewImage(null)}
              style={{
                position: 'absolute',
                top: '-40px',
                right: '0',
                background: '#ffffff',
                border: 'none',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#0f172a'
              }}
            >
              <X style={{ width: '18px', height: '18px' }} />
            </button>

            <img
              src={previewImage}
              alt="Fullscreen Preview"
              referrerPolicy="no-referrer"
              style={{
                maxWidth: '90vw',
                maxHeight: '85vh',
                borderRadius: '12px',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                objectFit: 'contain'
              }}
            />
          </div>
        </div>
      )}

      {/* WhatsApp Create Group Modal */}
      <CreateGroupModal
        isOpen={isCreateGroupOpen}
        onClose={() => setIsCreateGroupOpen(false)}
      />

      {/* WhatsApp Group Info Modal */}
      {isGroupInfoOpen && (
        <GroupInfoModal
          channel={activeChannel}
          onClose={() => setIsGroupInfoOpen(false)}
          users={users}
          activeUser={activeUser}
          setViewingUserProfile={setViewingUserProfile}
          startDirectChat={startDirectChat}
        />
      )}

      {/* PulseBot AI Info Modal */}
      {isAiInfoOpen && (
        <AiAssistantInfoModal
          onClose={() => setIsAiInfoOpen(false)}
          activeUser={activeUser}
          onOpenLinkedSheets={() => setIsLinkedSheetsOpen(true)}
        />
      )}

      {/* Linked Google Sheets Modal (Strictly Read-Only) */}
      {isLinkedSheetsOpen && (
        <LinkedSheetsModal
          onClose={() => setIsLinkedSheetsOpen(false)}
        />
      )}

      {/* WhatsApp / Instagram Status & Stories Feature Modals */}
      <StatusCreatorModal
        isOpen={isStatusCreatorOpen}
        onClose={() => setIsStatusCreatorOpen(false)}
      />
      <StatusViewerModal />
      <StatusPrivacyModal
        isOpen={isStatusPrivacyOpen}
        onClose={() => setIsStatusPrivacyOpen(false)}
      />

      {/* Clear Chat Confirmation Modal */}
      {clearChatConfirm && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.45)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999
          }}
          onClick={() => setClearChatConfirm(false)}
        >
          <div
            style={{
              background: 'var(--bg-card, #ffffff)',
              border: '1px solid var(--border-color, #e2e8f0)',
              borderRadius: '16px',
              padding: '24px',
              maxWidth: '420px',
              width: '90%',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              textAlign: 'center'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#fee2e2', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
              <Trash2 style={{ width: '24px', height: '24px' }} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 8px' }}>
              {activeChannel.type === 'ai' ? 'Clear Kyara AI Chat?' : 'Clear Chat History?'}
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5', margin: '0 0 20px' }}>
              Are you sure you want to clear all messages in this conversation? This will delete the message history and cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => setClearChatConfirm(false)}
                style={{
                  padding: '9px 18px',
                  borderRadius: '10px',
                  border: '1px solid var(--border-color, #cbd5e1)',
                  background: 'var(--bg-card, #ffffff)',
                  color: 'var(--text-primary, #334155)',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  clearChat(activeChannelId);
                  setClearChatConfirm(false);
                }}
                style={{
                  padding: '9px 18px',
                  borderRadius: '10px',
                  border: 'none',
                  background: '#dc2626',
                  color: '#ffffff',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(220, 38, 38, 0.25)'
                }}
              >
                Yes, Clear Chat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Conversation Confirmation Modal */}
      {deleteChannelConfirm && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.45)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999
          }}
          onClick={() => setDeleteChannelConfirm(false)}
        >
          <div
            style={{
              background: 'var(--bg-card, #ffffff)',
              border: '1px solid var(--border-color, #e2e8f0)',
              borderRadius: '16px',
              padding: '24px',
              maxWidth: '420px',
              width: '90%',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              textAlign: 'center'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#fee2e2', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
              <Trash2 style={{ width: '24px', height: '24px' }} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 8px' }}>
              Delete Conversation?
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5', margin: '0 0 20px' }}>
              Are you sure you want to delete &ldquo;{activeChannel.name}&rdquo;? The conversation and its message history will be permanently deleted.
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => setDeleteChannelConfirm(false)}
                style={{
                  padding: '9px 18px',
                  borderRadius: '10px',
                  border: '1px solid var(--border-color, #cbd5e1)',
                  background: 'var(--bg-card, #ffffff)',
                  color: 'var(--text-primary, #334155)',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteChatChannel(activeChannelId);
                  setActiveChannelId('chan-ai');
                  setDeleteChannelConfirm(false);
                }}
                style={{
                  padding: '9px 18px',
                  borderRadius: '10px',
                  border: 'none',
                  background: '#dc2626',
                  color: '#ffffff',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(220, 38, 38, 0.25)'
                }}
              >
                Yes, Delete Conversation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
