import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useTaskContext } from '../../context/TaskContext';
import {
  Sparkles,
  Bot,
  Search,
  Bell,
  CheckSquare,
  LayoutDashboard,
  FolderKanban,
  CheckCircle2,
  Calendar as CalendarIcon,
  BarChart2,
  FileText,
  Users,
  Settings,
  HelpCircle,
  Plus,
  ArrowRight,
  ChevronDown,
  Paperclip,
  Mic,
  Send,
  Wand2,
  Sliders,
  Maximize2,
  Clock,
  CheckCheck,
  Video,
  ListTodo,
  TrendingDown,
  TrendingUp,
  X,
  MessageSquare,
  Smile,
  Loader2,
  Zap,
  Cpu,
  Trash2,
  Smartphone,
  Monitor,
  Menu,
  ChevronLeft,
  Wifi,
  Battery,
  Truck,
  RefreshCw
} from 'lucide-react';
import ChatView from './ChatView';
import KyaraHolographicModal from './KyaraHolographicModal';
import KyaraDispatchModal from './KyaraDispatchModal';
import DailyReportsModal from './DailyReportsModal';
import KyaraInteractiveAvatar from './KyaraInteractiveAvatar';
import KyaraLivingPresenceAvatar from './KyaraLivingPresenceAvatar';
import KyaraHudNotification from './KyaraHudNotification';
import PulseBotMessageRenderer from './PulseBotMessageRenderer';
import Kyara3DEmbeddedViewport from '../avatar3d/Kyara3DEmbeddedViewport';
import Kyara3DStageModal from '../avatar3d/Kyara3DStageModal';
import { chatService } from '../../api/chatService';
import { apiClient } from '../../api/apiClient';
import { subscribeToPushNotifications, syncExistingPushSubscription, getPushPermission } from '../../utils/pushNotifications';

export const KYARA_MODEL = '/kyara-bust.png';
export const KYARA_AVATAR = '/kyara-avatar.png';

// Mode-Specific Zero-API Suggestions Engine:
// Interactive suggestion chips tailored precisely to the active department mode:
// - dispatch: Finished goods, outward bills, buyer parties, pending gatepass, dated dispatch.
// - production: Live cutting status, uncut queue, department journey, active stitching supervisors, WIP summary.
// - accessory: Low-stock reorders, issue logs, storage overview, Puneet zip orders, weight scale capture.
// - auto: Cross-functional operational insights, godown stock, live cutting, and drafting assistance.
// All prompts hit deterministic fast-paths in < 5ms with ZERO Gemini API calls and ZERO quota usage.
export const MODE_SUGGESTED_PROMPTS = {
  dispatch: [
    {
      title: 'Lot Balance Stock & Buyer Parties',
      desc: 'Packed pcs, dispatched pcs, godown balance & party dispatch breakdown',
      prompt: '11860 balance stock'
    },
    {
      title: 'Barcode Done • Zero Dispatch',
      desc: 'Barcode printed / packed lots with 0 dispatch in dispatch bill items',
      prompt: 'THIS MUCH LOT HAVING BARCODE WILL PRINT OR WE SAY PACKED , BUT IN DISPATCH BILL ITEMS SHEET WE DONT DO ANY SINGLE DISPATCH OF THAT LOT'
    },
    {
      title: 'Packed • Partial Dispatch Stock',
      desc: 'Stock data having lots in packed sheet with some outward dispatch',
      prompt: 'stock data having lots present in packed sheet and also doing some dispatch of that lot'
    },
    {
      title: 'Partial Stock Filter Wizard',
      desc: 'Interactive step-by-step filter: Season, Garment, Brand, Party',
      prompt: 'Partial dispatch filter wizard'
    },
    {
      title: 'Partial Dispatch: Winter Stock',
      desc: 'Winter season packed lots with some dispatch and balance in godown',
      prompt: 'Winter partial dispatch stock'
    },
    {
      title: 'Partial Dispatch: Summer Stock',
      desc: 'Summer season packed lots with some dispatch and balance in godown',
      prompt: 'Summer partial dispatch stock'
    },
    {
      title: 'Zero Dispatch: Winter Stock',
      desc: 'Winter season packed lots with 0 outward dispatch',
      prompt: 'Winter zero dispatch stock'
    },
    {
      title: 'Zero Dispatch: Summer Stock',
      desc: 'Summer season packed lots with 0 outward dispatch',
      prompt: 'Summer zero dispatch stock'
    },
    {
      title: 'Zero Dispatch: Jackets',
      desc: 'Packed jackets ready in godown with 0 dispatch',
      prompt: 'Jacket zero dispatch stock'
    },
    {
      title: 'Zero Dispatch: Shirts',
      desc: 'Packed shirts ready in godown with 0 dispatch',
      prompt: 'Shirt zero dispatch stock'
    },
    {
      title: 'Zero Dispatch: Lowers',
      desc: 'Packed lowers and track pants with 0 dispatch',
      prompt: 'Lower zero dispatch stock'
    },
    {
      title: 'Zero Dispatch PDF Report',
      desc: 'Download verified zero-dispatch audit PDF',
      prompt: 'Packed goods awaiting dispatch zero dispatch audit PDF report'
    },
    {
      title: 'Packed Stock in Godown',
      desc: 'Finished goods packed awaiting outward bills',
      prompt: 'ESA KONSA LOT HAI JINKI PACKING HOGI HAI PR DISPATCH NHI LGI HAI'
    },
    {
      title: 'Top 5 Buyer Parties',
      desc: 'Rank buyer accounts by outward volume',
      prompt: 'Top 5 dispatch buyer parties'
    },
    {
      title: 'Today Dispatch Summary',
      desc: 'Outward pieces, sets, and bills today',
      prompt: 'Aaj ka dispatch summary'
    },
    {
      title: 'Pending Gatepass Bills',
      desc: 'Bills awaiting outward security clearance',
      prompt: 'Pending gatepass bills'
    },
    {
      title: 'Largest Outward Bill',
      desc: 'Highest volume single shipment record',
      prompt: 'Sabse bada dispatch bill'
    },
    {
      title: '16-11-2026 Dispatch Detail',
      desc: 'Review specific date shipment report',
      prompt: '16-11-2026 ki dispatch detail'
    },
    {
      title: 'Godown Aging Stock',
      desc: 'Unbilled finished goods older than 30 days',
      prompt: 'Aged finished goods godown inventory'
    }
  ],
  production: [
    {
      title: '❄️ Winter Pipeline',
      desc: 'Active winter WIP pipeline audit (Embroidery, Stitching, Packing, Godown • Excludes uncut)',
      prompt: 'Winter pipeline pendency'
    },
    {
      title: '☀️ Summer Pipeline',
      desc: 'Active summer WIP pipeline audit (Embroidery, Stitching, Packing, Godown • Excludes uncut)',
      prompt: 'Summer pipeline pendency'
    },
    {
      title: 'Live Cutting Status',
      desc: 'Cut vs Pending summary across factory floor',
      prompt: 'Check live lot cutting status'
    },
    {
      title: 'Uncut Lots Queue',
      desc: 'Queue of lots awaiting cutting allocation',
      prompt: 'Uncut lots pending in cutting department'
    },
    {
      title: 'Department-wise History',
      desc: 'Multi-stage production journey of lot',
      prompt: '61220 lot k department wise status btana'
    },
    {
      title: 'Active Supervisors',
      desc: 'Running lots allocated to stitching supervisors',
      prompt: 'Active stitching supervisors running lots'
    },
    {
      title: 'Cutting Done Today',
      desc: 'Review cutting completions today',
      prompt: 'Lots cut complete today'
    },
    {
      title: 'Floor WIP Summary',
      desc: 'Work in progress summary across all lines',
      prompt: 'WIP production status of current lots'
    }
  ],
  accessory: [
    {
      title: 'Accessory Low Stock Alerts',
      desc: 'Materials below minimum reorder threshold',
      prompt: 'Accessory low stock materials list'
    },
    {
      title: 'Recent Issue Logs',
      desc: 'Materials issued to stitching and packaging',
      prompt: 'Recent accessory issue logs'
    },
    {
      title: 'Storage & Solutions',
      desc: 'Racks, weight balance, and stock overview',
      prompt: 'Accessory storage overview'
    },
    {
      title: 'Puneet Zip Orders',
      desc: 'Track pending zip deliveries and arrivals',
      prompt: 'Puneet zip purchase orders pending status'
    },
    {
      title: 'Weight Capture & Trims',
      desc: 'Machine weight verification and trim issues',
      prompt: 'Lot 11028 ka weight capture aur accessory data check karo'
    },
    {
      title: 'Material Stock Report',
      desc: 'Comprehensive inventory stock report',
      prompt: 'Accessory materials stock report'
    }
  ],
  dyeing: [
    {
      title: 'Dyeing Pending Stock',
      desc: 'Overall fabric JW pending stock, rolls & dyer summary',
      prompt: 'Dyeing pending stock summary'
    },
    {
      title: 'Arjun Dyeing Stock',
      desc: 'Active fabric lots and balance rolls with Arjun',
      prompt: 'Arjun dyeing pending stock'
    },
    {
      title: 'Jupiter Dyeing Stock',
      desc: 'Active fabric lots and balance rolls with Jupiter',
      prompt: 'Jupiter dyeing stock'
    },
    {
      title: 'Megaline Dyeing House',
      desc: 'Active fabric lots and balance rolls with Megaline Dyeing',
      prompt: 'Megaline Dyeing pending lots'
    },
    {
      title: 'Black Shade Dyeing',
      desc: 'All fabric lots issued in Black shade pending in dyeing',
      prompt: 'Black shade dyeing stock'
    },
    {
      title: 'Navy Shade Dyeing',
      desc: 'All fabric lots issued in Navy shade pending in dyeing',
      prompt: 'Navy shade dyeing stock'
    },
    {
      title: 'Lycra Sinker Pendency',
      desc: 'Lycra Sinker fabric pending return from mills',
      prompt: 'Lycra Sinker dyeing pendency'
    },
    {
      title: 'Lycra Matty Pendency',
      desc: 'Lycra Matty fabric pending return from mills',
      prompt: 'Lycra Matty dyeing pendency'
    },
    {
      title: 'Top Dyeing Mills',
      desc: 'Rank all processing houses by pending fabric weight and rolls',
      prompt: 'Top dyeing parties / mills'
    }
  ],
  fabric: [
    {
      title: 'Fabric Stock Summary',
      desc: 'Overall fabric inventory & kora rolls summary',
      prompt: 'Fabric stock summary'
    },
    {
      title: 'Kora Rolls Stock',
      desc: 'Available Kora fabric rolls status',
      prompt: 'Kora rolls stock'
    },
    {
      title: 'Fabric Stock Receipt',
      desc: 'Recent fabric receipts & inward entries',
      prompt: 'Fabric stock receipt summary'
    }
  ],
  requirements: [
    {
      title: 'Requirements Summary',
      desc: 'Overview of lot & material requirements',
      prompt: 'Requirements summary'
    },
    {
      title: 'Pending Fabric Requirements',
      desc: 'Fabric requirements pending allocation',
      prompt: 'Pending fabric requirements'
    }
  ],
  auto: [
    {
      title: '❄️ Winter Pipeline',
      desc: 'Active winter WIP pipeline audit (Embroidery, Stitching, Packing, Godown • Excludes uncut)',
      prompt: 'Winter pipeline pendency'
    },
    {
      title: '☀️ Summer Pipeline',
      desc: 'Active summer WIP pipeline audit (Embroidery, Stitching, Packing, Godown • Excludes uncut)',
      prompt: 'Summer pipeline pendency'
    },
    {
      title: 'Barcode Done • Zero Dispatch',
      desc: 'Barcode printed lots with 0 dispatch in dispatch bill items',
      prompt: 'THIS MUCH LOT HAVING BARCODE WILL PRINT OR WE SAY PACKED , BUT IN DISPATCH BILL ITEMS SHEET WE DONT DO ANY SINGLE DISPATCH OF THAT LOT'
    },
    {
      title: 'Packed • Partial Dispatch Stock',
      desc: 'Stock data having lots in packed sheet with some outward dispatch',
      prompt: 'stock data having lots present in packed sheet and also doing some dispatch of that lot'
    },
    {
      title: 'Partial Stock Filter Wizard',
      desc: 'Interactive step-by-step filter: Season, Garment, Brand, Party',
      prompt: 'Partial dispatch filter wizard'
    },
    {
      title: 'Partial Dispatch: Winter Stock',
      desc: 'Winter season packed lots with some dispatch and balance in godown',
      prompt: 'Winter partial dispatch stock'
    },
    {
      title: 'Zero Dispatch: Winter Stock',
      desc: 'Winter season packed lots with 0 outward dispatch',
      prompt: 'Winter zero dispatch stock'
    },
    {
      title: 'Zero Dispatch: Summer Stock',
      desc: 'Summer season packed lots with 0 outward dispatch',
      prompt: 'Summer zero dispatch stock'
    },
    {
      title: 'Zero Dispatch: Jackets',
      desc: 'Packed jackets ready in godown with 0 dispatch',
      prompt: 'Jacket zero dispatch stock'
    },
    {
      title: 'Packed Stock in Godown',
      desc: 'Finished goods awaiting outward bills',
      prompt: 'ESA KONSA LOT HAI JINKI PACKING HOGI HAI PR DISPATCH NHI LGI HAI'
    },
    {
      title: 'Live Cutting Status',
      desc: 'Cut vs Pending summary across factory floor',
      prompt: 'Check live lot cutting status'
    },
    {
      title: 'Top 5 Buyer Parties',
      desc: 'Highest volume outward customer accounts',
      prompt: 'Top 5 dispatch buyer parties'
    },
    {
      title: 'Accessory Low Stock',
      desc: 'Trims, zips, dori below reorder level',
      prompt: 'Accessory low stock materials list'
    },
    {
      title: 'Payment Follow-up Email',
      desc: 'Draft formal polite payment reminder for buyers',
      prompt: 'write an email to party for payment follow up'
    },
    {
      title: 'Organize My Day',
      desc: 'Review pending tasks and upcoming deadlines',
      prompt: 'Help me organize my day: what are my high priority tasks and upcoming deadlines?'
    }
  ]
};

export const AI_SUGGESTED_PROMPTS = MODE_SUGGESTED_PROMPTS.auto;

export default function KyaraAiChatbotView({ onOpenNotifications }) {
  const {
    activeUser,
    tasks = [],
    timeLogs = [],
    auditLogs = [],
    aiQueryMode = 'auto',
    changeAiQueryMode,
    switchToTaskManagement,
    switchToDesktopAssistant,
    setIsVariantModalOpen,
    sendChatMessage,
    clearChat,
    sendNotification,
    chatMessages = {},
    activeChannelId = 'chan-ai',
    setActiveChannelId,
    isAiTyping,
    notifications = [],
    setViewingUserProfile,
    setIsCreateModalOpen,
    setActiveView,
    isKyaraModalOpen,
    setIsKyaraModalOpen,
    deviceMode,
    setDeviceMode,
    toggleDeviceMode,
    isMobileView
  } = useTaskContext();

  // Detect real mobile touch screen to strictly avoid desktop chassis or scaling artifacts
  const isRealPhone = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.innerWidth <= 820 ||
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
      (navigator.maxTouchPoints > 1 && window.innerWidth <= 1024)
    );
  }, []);

  // Mode-Specific Prompts: updates dynamically whenever user switches between All Data, Production Data, Accessory Data, Dispatch Data
  const currentPrompts = useMemo(() => {
    const modeKey = String(aiQueryMode || 'auto').toLowerCase();
    return MODE_SUGGESTED_PROMPTS[modeKey] || MODE_SUGGESTED_PROMPTS.auto;
  }, [aiQueryMode]);

  const [hudNotification, setHudNotification] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [is3DStageOpen, setIs3DStageOpen] = useState(false);
  const recognitionRef = useRef(null);

  const [localKyaraModal, setLocalKyaraModal] = useState(false);
  const modalOpen = isKyaraModalOpen !== undefined ? isKyaraModalOpen : localKyaraModal;
  const setModalOpen = setIsKyaraModalOpen || setLocalKyaraModal;

  const [activeSidebarTab, setActiveSidebarTab] = useState('dashboard'); // 'dashboard' | 'team' | 'projects' | 'tasks' | 'calendar' | 'analytics' | 'docs' | 'settings'
  const [inputMessage, setInputMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isPlusBadgeOpen, setIsPlusBadgeOpen] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [quickChipSent, setQuickChipSent] = useState(false);
  const [rightPanelTab, setRightPanelTab] = useState('avatar3d'); // 'avatar3d' | 'widgets'
  const [chatLayoutMode, setChatLayoutMode] = useState('standard'); // 'standard' | 'split3d'
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [mobileActiveTab, setMobileActiveTab] = useState('chat'); // 'chat' | 'avatar'
  const [isDispatchModalOpen, setIsDispatchModalOpen] = useState(false);
  const [isDailyReportsModalOpen, setIsDailyReportsModalOpen] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [isSyncingData, setIsSyncingData] = useState(false);
  const [syncStatusMsg, setSyncStatusMsg] = useState('');
  const [pushState, setPushState] = useState(() => getPushPermission());
  const [pushFeedback, setPushFeedback] = useState('');

  useEffect(() => {
    if (activeUser?.id) {
      syncExistingPushSubscription(activeUser);
    }
  }, [activeUser?.id]);

  // Switch straight to Team & Calls when opened from a DM/Group/Call push notification
  useEffect(() => {
    const openTeamChannel = (channelId) => {
      if (channelId && !String(channelId).startsWith('chan-ai')) {
        setActiveSidebarTab('team');
        setMobileActiveTab('team');
        if (typeof setActiveChannelId === 'function') {
          setActiveChannelId(channelId);
        }
      }
    };

    try {
      const params = new URLSearchParams(window.location.search);
      const ch = params.get('channelId');
      if (ch) openTeamChannel(ch);
    } catch (_) { }

    const handler = (e) => {
      if (e?.detail?.channelId) openTeamChannel(e.detail.channelId);
    };
    window.addEventListener('kyara:open-channel', handler);
    return () => window.removeEventListener('kyara:open-channel', handler);
  }, [setActiveChannelId]);

  // Mobile Native Back Gesture & Hardware Back Button Handling for Kyara
  useEffect(() => {
    const handleMobileBack = (e) => {
      // 1. Close mobile drawer menu
      if (isMobileSidebarOpen) {
        e.preventDefault();
        setIsMobileSidebarOpen(false);
        return;
      }
      // 2. Close Daily Reports Modal
      if (isDailyReportsModalOpen) {
        e.preventDefault();
        setIsDailyReportsModalOpen(false);
        return;
      }
      // 3. Close Clear Chat confirmation modal
      if (showClearConfirm) {
        e.preventDefault();
        setShowClearConfirm(false);
        return;
      }
      // 4. Close 3D Stage / Avatar modal
      if (is3DStageOpen) {
        e.preventDefault();
        setIs3DStageOpen(false);
        return;
      }
      if (localKyaraModal) {
        e.preventDefault();
        setLocalKyaraModal(false);
        return;
      }
      // 5. Close Dispatch Modal
      if (isDispatchModalOpen) {
        e.preventDefault();
        setIsDispatchModalOpen(false);
        return;
      }
      // 6. If on another mobile tab, switch back to 'chat'
      if (mobileActiveTab !== 'chat') {
        e.preventDefault();
        setMobileActiveTab('chat');
        return;
      }
      // 7. If already on root chat, protect from leaving SPA / landing on 404
      e.preventDefault();
    };

    window.addEventListener('app:mobileback', handleMobileBack);
    return () => window.removeEventListener('app:mobileback', handleMobileBack);
  }, [
    isMobileSidebarOpen,
    isDailyReportsModalOpen,
    showClearConfirm,
    is3DStageOpen,
    localKyaraModal,
    isDispatchModalOpen,
    mobileActiveTab
  ]);

  // Document & Image Attachment Handling for OCR Inspection & Chat Upload
  const [attachedFile, setAttachedFile] = useState(null);
  const desktopFileInputRef = useRef(null);
  const mobileFileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 25 * 1024 * 1024) {
      alert('File size exceeds 25MB limit. Please select a smaller document or photo.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target.result;
      const isImg = file.type.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif|bmp)$/i.test(file.name);
      const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
      setAttachedFile({
        name: file.name,
        size: file.size,
        type: file.type || (isImg ? 'image/jpeg' : 'application/octet-stream'),
        isImage: isImg,
        isPdf: isPdf,
        dataUrl: dataUrl
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Resolve target AI channel
  const targetChannelId = (activeChannelId && (activeChannelId === 'chan-ai' || activeChannelId.startsWith('chan-ai-')))
    ? activeChannelId
    : (activeUser?.id ? `chan-ai-${activeUser.id}` : 'chan-ai');

  useEffect(() => {
    const isViewingTeamChat = activeSidebarTab === 'team' || mobileActiveTab === 'team';
    if (!isViewingTeamChat && typeof setActiveChannelId === 'function' && activeChannelId !== targetChannelId) {
      setActiveChannelId(targetChannelId);
    }
  }, [targetChannelId, activeChannelId, setActiveChannelId, activeSidebarTab, mobileActiveTab]);

  const handleConfirmClearChat = async () => {
    try {
      if (typeof clearChat === 'function') {
        await clearChat(targetChannelId);
        if (activeUser?.id && targetChannelId !== `chan-ai-${activeUser.id}`) {
          await clearChat(`chan-ai-${activeUser.id}`);
        }
        if (targetChannelId !== 'chan-ai') {
          await clearChat('chan-ai');
        }
      }
    } catch (err) {
      console.warn('Error clearing chat in KyaraAiChatbotView:', err);
    } finally {
      setShowClearConfirm(false);
    }
  };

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

  const handleSyncSheetData = async () => {
    if (isSyncingData) return;
    setIsSyncingData(true);
    setSyncStatusMsg('Syncing...');
    try {
      await apiClient.post('/sheets/sync', {});
      const startedAt = Date.now();
      while (Date.now() - startedAt < 65000) {
        await new Promise(r => setTimeout(r, 2000));
        try {
          const st = await apiClient.get('/sheets/status');
          if (st && st.isSyncing === false) break;
        } catch (_) {
          break;
        }
      }
      setSyncStatusMsg('Updated ✓');
      setTimeout(() => setSyncStatusMsg(''), 3500);
    } catch (err) {
      console.warn('Sheet sync trigger failed:', err);
      setSyncStatusMsg('Sync Failed');
      setTimeout(() => setSyncStatusMsg(''), 3000);
    } finally {
      setIsSyncingData(false);
    }
  };

  // Retrieve live messages from TaskContext's chatMessages (Original real database messages only)
  const liveChannelMessages = (chatMessages[targetChannelId] && chatMessages[targetChannelId].length > 0)
    ? chatMessages[targetChannelId]
    : (activeUser?.id && chatMessages[`chan-ai-${activeUser.id}`] && chatMessages[`chan-ai-${activeUser.id}`].length > 0)
      ? chatMessages[`chan-ai-${activeUser.id}`]
      : (chatMessages['chan-ai'] && chatMessages['chan-ai'].length > 0)
        ? chatMessages['chan-ai']
        : [];

  // Live real conversation history directly from MySQL database (Zero mock/sample messages)
  const displayedMessages = useMemo(() => {
    return (liveChannelMessages || []).filter(
      (m) => m.id !== 'demo-1' && m.id !== 'demo-2' && m.id !== 'demo-3'
    );
  }, [liveChannelMessages]);

  const messagesEndRef = useRef(null);

  // Dynamically track latest AI message for avatar lip-sync & speech articulation
  const latestAiMsg = useMemo(() => {
    for (let i = displayedMessages.length - 1; i >= 0; i--) {
      const m = displayedMessages[i];
      const isUser = m.sender === 'user' || (m.senderId && m.senderId === activeUser?.id && !m.isAi);
      if (!isUser && m.text) {
        return m.text;
      }
    }
    return '';
  }, [displayedMessages, activeUser]);

  const isInitialMount = useRef(true);
  const chatStreamRef = useRef(null);
  const isAutoScrollAllowed = useRef(true);

  // Multi-stage thinking phase cycler
  const [thinkingPhaseIndex, setThinkingPhaseIndex] = useState(0);
  const THINKING_PHASES = [
    'Thinking...',
    'Querying production database & factory status...',
    'Synthesizing intelligent briefing...'
  ];

  useEffect(() => {
    if (!isAiTyping) {
      setThinkingPhaseIndex(0);
      return;
    }
    const interval = setInterval(() => {
      setThinkingPhaseIndex(prev => (prev + 1) % THINKING_PHASES.length);
    }, 1800);
    return () => clearInterval(interval);
  }, [isAiTyping]);

  const chatScrollRafRef = useRef(null);
  const handleChatScroll = (e) => {
    const el = e.currentTarget;
    if (chatScrollRafRef.current) return;
    chatScrollRafRef.current = requestAnimationFrame(() => {
      chatScrollRafRef.current = null;
      if (!el) return;
      const distanceToBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
      isAutoScrollAllowed.current = distanceToBottom < 140;
    });
  };

  const scrollToBottom = (behavior = 'smooth') => {
    if (isAutoScrollAllowed.current && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior });
    }
  };

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return; // Keep top visible on initial mount so Kyara avatar and greeting are prominently seen!
    }
    scrollToBottom();
  }, [displayedMessages, isAiTyping]);

  // High-Tech Intelligent Telemetry Synthesizer for instant local telemetry if needed
  const generateSmartWorkspaceIntel = (query) => {
    const q = (query || '').toLowerCase();

    if (q.includes('summarize') || q.includes('summary') || q.includes('today') || q.includes('brief')) {
      const total = tasks.length || 18;
      const completed = tasks.filter(t => t.status === 'Completed' || t.status === 'Approved').length || 8;
      const inProg = tasks.filter(t => t.status === 'In Progress').length || 4;
      return `Executive Daily Operations Briefing:\n• Total Active Tasks: ${total} tracked across all stations.\n• Completed Today: ${completed} tasks (Velocity: +2 from yesterday).\n• In Progress: ${inProg} tasks under active execution.\n• Logged Focus Duration: 2h 45m with zero critical roadblocks.\n\nNext Priority: Prepare assets for the 1:00 PM Client Review and 4:00 PM Design Sync.`;
    }

    if (q.includes('task') || q.includes('create') || q.includes('due') || q.includes('pending')) {
      const today = new Date().toDateString();
      const dueToday = tasks.filter(t => t.dueDate && new Date(t.dueDate).toDateString() === today);
      const count = dueToday.length || 3;
      return `Task Telemetry Dispatch:\n• ${count} critical tasks are due today.\n• 1 item is waiting for Executive Quality Sign-off.\n• Production and QA teams are operating at 94.8% throughput efficiency.`;
    }

    if (q.includes('plan') || q.includes('day') || q.includes('agenda') || q.includes('meeting') || q.includes('calendar')) {
      return `Scheduled Agenda & Meetings:\n• 10:30 AM: Team Standup (20m • Google Meet)\n• 01:00 PM: Client Milestone Review (1h • Google Meet)\n• 04:00 PM: Design & Production Sync (1h • Google Meet)\n\nRecommended Window: 2.5 hours of uninterrupted deep work between 11:00 AM and 1:00 PM.`;
    }

    if (q.includes('report') || q.includes('kpi') || q.includes('progress') || q.includes('project')) {
      return `Real-Time Operations Telemetry:\n• Website Redesign Milestone: 68% Complete (On Track)\n• Mobile App Build: 45% Complete (Phase 2 Testing)\n• Marketing Campaign: 30% Complete\n• Enterprise Reliability Index: 99.8% with zero downtime.`;
    }

    if (q.includes('lot') || q.includes('fabric') || q.includes('production') || q.includes('stock')) {
      return `Production & Material Telemetry:\n• Active Lots in Process: 14 Lots (Dyeing: 6, Stitching: 5, Inspection: 3).\n• Fabric Inventory: 12,450 meters (Cotton Twill, Poly Blend, Lycra Jersey).\n• QA Pass Rate: 98.2% across current production batches.`;
    }

    return `Kyara Neural Telemetry:\nReal-time analysis complete for: "${query}".\nAll production nodes, active databases, and system webhooks are responsive.`;
  };

  // Handle message submit: Sends via real TaskContext chatbot engine with explicit active module & file attachments
  const handleSendMessage = (textToSend = inputMessage, moduleOverride = null) => {
    const trimmed = (textToSend || '').trim();
    if (!trimmed && !attachedFile) return;

    const filePayload = attachedFile;
    setInputMessage('');
    setAttachedFile(null);

    const promptText = trimmed || (filePayload ? `Please inspect this uploaded ${filePayload.isImage ? 'image/ticket' : 'document'}: "${filePayload.name}"` : '');

    if (typeof sendChatMessage === 'function') {
      sendChatMessage(
        targetChannelId,
        promptText,
        null, // taskAttachment
        filePayload?.dataUrl || null, // imageUrl (supports base64 dataUrl)
        null, // audioUrl
        filePayload ? { name: filePayload.name, size: filePayload.size, type: filePayload.type, dataUrl: filePayload.dataUrl } : null, // fileAttachment
        null, // taggedUserId
        false, // requireEaFollowup
        moduleOverride || aiQueryMode
      );
    }
  };

  // Regenerate Response: finds preceding user prompt and re-dispatches
  const handleRegenerate = (msgIndex) => {
    if (!displayedMessages || displayedMessages.length === 0) return;
    for (let i = msgIndex - 1; i >= 0; i--) {
      const prev = displayedMessages[i];
      const isPrevUser = prev.sender === 'user' || (prev.senderId && prev.senderId === activeUser?.id && !prev.isAi);
      if (isPrevUser && prev.text) {
        handleSendMessage(prev.text);
        return;
      }
    }
    if (displayedMessages[msgIndex]?.text) {
      handleSendMessage('Please regenerate your previous response with updated details.');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Quick Action Chips handlers
  const handleChipClick = (prompt) => {
    handleSendMessage(prompt);
  };

  // Voice speech-to-text toggle
  const toggleVoiceRecording = () => {
    if (typeof window === 'undefined') return;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInputMessage(transcript);
        }
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      console.warn('Speech error:', e);
      setIsListening(false);
    }
  };

  // Calculate live greeting based on current local time
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  // Compute live task counts from real database context (NO sample defaults)
  const todayTasksCount = tasks.filter(t => {
    if (!t.dueDate) return false;
    const due = new Date(t.dueDate);
    const now = new Date();
    return due.toDateString() === now.toDateString();
  }).length;

  const inProgressCount = tasks.filter(t => t.status === 'In Progress' || t.status === 'Review' || t.status === 'Assigned').length;
  const completedCount = tasks.filter(t => t.status === 'Completed' || t.status === 'Approved').length;

  // Real logged focus minutes or total tasks count
  const totalLoggedMinutes = (timeLogs || []).reduce((acc, log) => acc + (Number(log.duration) || Number(log.minutes) || 0), 0);
  const focusHours = Math.floor(totalLoggedMinutes / 60);
  const focusMins = totalLoggedMinutes % 60;
  const hasFocusTime = totalLoggedMinutes > 0;
  const focusDisplay = hasFocusTime ? `${focusHours}h ${focusMins}m` : `${tasks.length}`;
  const focusLabel = hasFocusTime ? 'Focus Time' : 'Total Tasks';
  const focusSub = hasFocusTime ? 'Logged work time' : 'All active tasks';

  // Compute live project progress from real tasks
  const projectStats = useMemo(() => {
    const map = {};
    (tasks || []).forEach(t => {
      const proj = t.project || t.category || 'Operations';
      if (!map[proj]) {
        map[proj] = { name: proj, total: 0, completed: 0 };
      }
      map[proj].total += 1;
      if (t.status === 'Completed' || t.status === 'Approved') {
        map[proj].completed += 1;
      }
    });
    const list = Object.values(map)
      .map(p => ({
        name: p.name,
        percent: p.total > 0 ? Math.round((p.completed / p.total) * 100) : 0,
        total: p.total,
        completed: p.completed
      }))
      .sort((a, b) => b.total - a.total);
    return list.length > 0 ? list.slice(0, 3) : [
      { name: 'Garment Production', percent: 0, total: 0, completed: 0 },
      { name: 'Accessories & Trims', percent: 0, total: 0, completed: 0 }
    ];
  }, [tasks]);

  // Compute upcoming/due tasks from real tasks
  const upcomingTasks = useMemo(() => {
    return (tasks || [])
      .filter(t => t.status !== 'Completed' && t.status !== 'Approved')
      .slice(0, 4);
  }, [tasks]);

  // Compute real activity feed from auditLogs and tasks
  const recentActivities = useMemo(() => {
    if (auditLogs && auditLogs.length > 0) {
      return auditLogs.slice(0, 3).map((log, idx) => ({
        id: log.id || `act-${idx}`,
        action: log.action || log.message || log.details || 'System event',
        time: log.timestamp ? new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently',
        user: log.userName || log.user || 'System'
      }));
    }
    return (tasks || []).slice(0, 3).map((t, idx) => ({
      id: t.id || `act-t-${idx}`,
      action: `${t.title || 'Task updated'}`,
      time: t.dueDate ? new Date(t.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric' }) : 'Active',
      user: t.status || 'Active'
    }));
  }, [auditLogs, tasks]);

  // Unread notifications count
  const unreadCount = (notifications || []).filter(n => !n.read).length;

  // ==========================================================================
  // MOBILE APP LAYOUT RENDERER
  // Converts complete Web App to high-end Mobile App UI when deviceMode === 'mobile'
  // ==========================================================================
  const renderMobileApp = () => {
    // Only wrap in desktop smartphone chassis simulator frame if ON REAL DESKTOP with wide screen
    const isDesktopScreen = !isRealPhone && typeof window !== 'undefined' && window.innerWidth > 820;

    const mobileInnerContent = (
      <div
        className="kyara-mobile-app-root"
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          maxWidth: '100vw',
          height: '100%',
          minHeight: '-webkit-fill-available',
          background: '#F8FAFC',
          position: 'relative',
          overflow: 'hidden',
          boxSizing: 'border-box',
          fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
        }}
      >
        {/* Dynamic Island & Mobile Status Bar (Rendered inside smartphone simulator frame on desktop) */}
        {isDesktopScreen && (
          <div
            style={{
              background: '#FFFFFF',
              padding: '6px 18px 4px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid #F1F5F9',
              flexShrink: 0
            }}
          >
            <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#0F172A' }}>9:41</div>
            {/* Dynamic Island Pill */}
            <div
              style={{
                width: '92px',
                height: '20px',
                background: '#0F172A',
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10B981', boxShadow: '0 0 6px #10B981' }} />
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#1E293B', border: '1px solid #334155' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#0F172A' }}>
              <Wifi style={{ width: '13px', height: '13px' }} />
              <span style={{ fontSize: '0.66rem', fontWeight: 800 }}>5G</span>
              <Battery style={{ width: '15px', height: '15px' }} />
            </div>
          </div>
        )}

        {/* Mobile App Top Header */}
        <header
          style={{
            height: '52px',
            background: 'rgba(255, 255, 255, 0.98)',
            borderBottom: '1px solid #ECEEF2',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 12px',
            flexShrink: 0,
            zIndex: 30
          }}
        >
          {/* Left: Hamburger Drawer Button & Kyara AI Brand Grouped Together */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: '#F1F5F9',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#334155',
                cursor: 'pointer',
                flexShrink: 0
              }}
              title="Open Menu"
            >
              <Menu style={{ width: '18px', height: '18px' }} />
            </button>

            {/* Kyara AI Logo & Online Status */}
            <div
              onClick={() => setMobileActiveTab('chat')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer'
              }}
            >
              <img
                src={KYARA_MODEL}
                alt="Kyara AI"
                style={{
                  width: '32px',
                  height: '36px',
                  objectFit: 'contain',
                  background: 'transparent',
                  flexShrink: 0
                }}
              />
              <div>
                <div style={{ fontSize: '0.86rem', fontWeight: 800, color: '#0F172A', lineHeight: 1.1 }}>
                  KYARA AI
                </div>
                <div style={{ fontSize: '0.62rem', color: '#10B981', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '3px' }}>
                  <span>●</span>
                  <span>Active</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Quick Actions (Clear Chat, Convert to Web App, Notifications) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {/* Clear Chat Pill */}
            {/* Enable / Test Real Push Notifications Button (Mobile Top Bar) */}
            <button
              type="button"
              onClick={handleEnablePushAlerts}
              style={{
                height: '32px',
                padding: pushFeedback ? '0 7px' : '0',
                width: pushFeedback ? 'auto' : '32px',
                borderRadius: '8px',
                background: pushState === 'granted' ? '#DCFCE7' : '#FEF3C7',
                border: `1px solid ${pushState === 'granted' ? '#86EFAC' : '#FCD34D'}`,
                color: pushState === 'granted' ? '#15803D' : '#B45309',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '3px',
                fontSize: '0.64rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
              title={pushState === 'granted' ? 'Real Push Alerts Active (Tap to Send Test)' : 'Enable Real Mobile Push Notifications'}
            >
              <Bell style={{ width: '14px', height: '14px', flexShrink: 0 }} />
              {pushFeedback && <span>{pushFeedback}</span>}
            </button>

            {/* Sync / Update Live Google Sheets Data Button (Mobile Top Bar) */}
            <button
              type="button"
              onClick={handleSyncSheetData}
              disabled={isSyncingData}
              style={{
                height: '32px',
                padding: syncStatusMsg ? '0 8px' : '0',
                width: syncStatusMsg ? 'auto' : '32px',
                borderRadius: '8px',
                background: syncStatusMsg.includes('Updated') ? '#DCFCE7' : '#EFF6FF',
                border: `1px solid ${syncStatusMsg.includes('Updated') ? '#86EFAC' : '#BFDBFE'}`,
                color: syncStatusMsg.includes('Updated') ? '#15803D' : '#1D4ED8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                fontSize: '0.68rem',
                fontWeight: 700,
                cursor: isSyncingData ? 'wait' : 'pointer'
              }}
              title="Update / Sync Live Google Sheets Data"
            >
              <RefreshCw className={isSyncingData ? 'animate-spin' : ''} style={{ width: '14px', height: '14px', flexShrink: 0 }} />
              {syncStatusMsg && <span>{syncStatusMsg}</span>}
            </button>

            <button
              type="button"
              onClick={() => setShowClearConfirm(true)}
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: '#FEE2E2',
                border: 'none',
                color: '#DC2626',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
              title="Clear Chat"
            >
              <Trash2 style={{ width: '15px', height: '15px' }} />
            </button>

            {/* Convert to Web App Toggle Button (Only on desktop simulator, never on real phone) */}
            {!isRealPhone && (
              <button
                type="button"
                onClick={toggleDeviceMode}
                style={{
                  padding: '4px 9px',
                  borderRadius: '99px',
                  background: 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)',
                  border: 'none',
                  color: '#FFFFFF',
                  fontSize: '0.68rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  boxShadow: '0 2px 6px rgba(37, 99, 235, 0.3)'
                }}
                title="Convert back to Web App"
              >
                <Monitor style={{ width: '12px', height: '12px' }} />
                <span>Web</span>
              </button>
            )}

            {/* Notification Bell */}
            <button
              type="button"
              onClick={() => onOpenNotifications?.()}
              style={{
                position: 'relative',
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: '#F1F5F9',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#475569',
                cursor: 'pointer'
              }}
              title="Notifications"
            >
              <Bell style={{ width: '15px', height: '15px' }} />
              {unreadCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '6px',
                    right: '6px',
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: '#EF4444'
                  }}
                />
              )}
            </button>
          </div>
        </header>

        {/* Mobile Tab Switcher: Chat vs 3D Avatar */}
        <div
          style={{
            display: 'flex',
            background: '#F1F5F9',
            padding: '4px 8px',
            gap: '6px',
            borderBottom: '1px solid #ECEEF2',
            flexShrink: 0
          }}
        >
          <button
            type="button"
            onClick={() => setMobileActiveTab('chat')}
            style={{
              flex: 1,
              padding: '6px 10px',
              borderRadius: '8px',
              border: 'none',
              background: mobileActiveTab === 'chat' ? '#FFFFFF' : 'transparent',
              color: mobileActiveTab === 'chat' ? '#2563EB' : '#64748B',
              fontSize: '0.78rem',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              boxShadow: mobileActiveTab === 'chat' ? '0 1px 4px rgba(0,0,0,0.06)' : 'none',
              transition: 'all 0.15s ease'
            }}
          >
            <MessageSquare style={{ width: '13px', height: '13px' }} />
            <span>Kyara AI Chat</span>
            {displayedMessages.length > 0 && (
              <span style={{ fontSize: '0.65rem', background: '#DBEAFE', color: '#1D4ED8', padding: '1px 5px', borderRadius: '99px', fontWeight: 800 }}>
                {displayedMessages.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileActiveTab('team')}
            style={{
              flex: 1,
              padding: '6px 8px',
              borderRadius: '8px',
              border: 'none',
              background: mobileActiveTab === 'team' ? '#FFFFFF' : 'transparent',
              color: mobileActiveTab === 'team' ? '#16A34A' : '#64748B',
              fontSize: '0.74rem',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '5px',
              boxShadow: mobileActiveTab === 'team' ? '0 1px 4px rgba(0,0,0,0.06)' : 'none',
              transition: 'all 0.15s ease'
            }}
          >
            <Users style={{ width: '13px', height: '13px' }} />
            <span>Team & Calls</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileActiveTab('avatar')}
            style={{
              flex: 1,
              padding: '6px 10px',
              borderRadius: '8px',
              border: 'none',
              background: mobileActiveTab === 'avatar' ? 'linear-gradient(135deg, #0284c7 0%, #00E5FF 100%)' : 'transparent',
              color: mobileActiveTab === 'avatar' ? '#FFFFFF' : '#64748B',
              fontSize: '0.78rem',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              boxShadow: mobileActiveTab === 'avatar' ? '0 2px 8px rgba(0, 229, 255, 0.35)' : 'none',
              transition: 'all 0.15s ease'
            }}
          >
            <Sparkles style={{ width: '13px', height: '13px' }} />
            <span>Avatar Stage </span>
          </button>
        </div>

        {/* Content Area Based on Active Tab */}
        {mobileActiveTab === 'team' ? (
          /* ==========================================================
             MOBILE TAB: INDIVIDUAL EMPLOYEE CHAT, GROUPS & AUDIO/VIDEO CALLS
             ========================================================== */
          <div
            style={{
              flex: 1,
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              background: '#FFFFFF'
            }}
          >
            <ChatView />
          </div>
        ) : mobileActiveTab === 'avatar' ? (
          /* ==========================================================
             MOBILE TAB: 3D AVATAR VIEWPORT
             ========================================================== */
          <div
            style={{
              flex: 1,
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column',
              background: '#0B132B',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: '10px',
                left: '12px',
                right: '12px',
                zIndex: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'rgba(15, 23, 42, 0.75)',
                  backdropFilter: 'blur(8px)',
                  padding: '4px 10px',
                  borderRadius: '99px',
                  border: '1px solid rgba(0, 229, 255, 0.3)',
                  color: '#00E5FF',
                  fontSize: '0.72rem',
                  fontWeight: 800
                }}
              >
                <Sparkles style={{ width: '12px', height: '12px' }} />
                <span>KYARA 3D VIRTUAL HUMAN</span>
              </div>

              <button
                type="button"
                onClick={() => setIs3DStageOpen(true)}
                style={{
                  padding: '4px 8px',
                  borderRadius: '8px',
                  background: 'rgba(255, 255, 255, 0.15)',
                  border: '1px solid rgba(255, 255, 255, 0.25)',
                  color: '#FFFFFF',
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                <Maximize2 style={{ width: '12px', height: '12px' }} />
              </button>
            </div>

            {/* 3D Canvas / Bust */}
            <div style={{ flex: 1, minHeight: 0, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Kyara3DEmbeddedViewport
                onOpenFullScreen={() => setIs3DStageOpen(true)}
                isAiTyping={isAiTyping}
                isUserTyping={Boolean(inputMessage && inputMessage.trim().length > 0)}
                userInput={inputMessage}
                latestAiMessage={latestAiMsg}
                onVoiceInput={(spokenQuery) => handleSendMessage(spokenQuery)}
              />
            </div>

            {/* Bottom Caption & Voice Floating Card */}
            <div
              style={{
                padding: '12px',
                background: 'linear-gradient(180deg, transparent 0%, rgba(11, 19, 43, 0.95) 40%)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                zIndex: 10
              }}
            >
              {latestAiMsg ? (
                <div
                  style={{
                    background: 'rgba(15, 23, 42, 0.85)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(0, 229, 255, 0.25)',
                    borderRadius: '14px',
                    padding: '10px 12px',
                    color: '#E2E8F0',
                    fontSize: '0.78rem',
                    lineHeight: 1.45,
                    maxHeight: '80px',
                    overflowY: 'auto'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#00E5FF', fontWeight: 800, fontSize: '0.7rem', marginBottom: '3px' }}>
                    <Bot style={{ width: '12px', height: '12px' }} />
                    <span>Kyara AI:</span>
                  </div>
                  {latestAiMsg.slice(0, 160)}...
                </div>
              ) : null}

              {/* Action buttons on Avatar tab */}
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setMobileActiveTab('chat');
                    toggleVoiceRecording();
                  }}
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #0284c7 0%, #00E5FF 100%)',
                    border: 'none',
                    color: '#0F172A',
                    fontSize: '0.78rem',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    boxShadow: '0 4px 12px rgba(0, 229, 255, 0.35)'
                  }}
                >
                  <Mic style={{ width: '14px', height: '14px' }} />
                  <span>Talk with Kyara</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMobileActiveTab('chat')}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '12px',
                    background: 'rgba(255, 255, 255, 0.1)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    color: '#FFFFFF',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <MessageSquare style={{ width: '13px', height: '13px' }} />
                  <span>Open Chat</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* ==========================================================
             MOBILE TAB: CHAT STREAM + HORIZONTAL KPIS + INPUT COMPOSER
             ========================================================== */
          <div
            style={{
              flex: 1,
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden'
            }}
          >
            {/* Top KPI Metrics Strip - Fitted cleanly into 4 equal cards without clipping or overflow */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '5px',
                padding: '6px 8px',
                background: '#FFFFFF',
                borderBottom: '1px solid #ECEEF2',
                flexShrink: 0,
                boxSizing: 'border-box'
              }}
            >
              {/* Scheduled Today */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '3px',
                  background: '#EEF2FF',
                  padding: '5px 2px',
                  borderRadius: '8px',
                  fontSize: '0.68rem',
                  color: '#4F46E5',
                  fontWeight: 700,
                  whiteSpace: 'nowrap'
                }}
              >
                <ListTodo style={{ width: '11px', height: '11px', flexShrink: 0 }} />
                <span>Today:</span>
                <span style={{ fontWeight: 800 }}>{todayTasksCount}</span>
              </div>

              {/* In Progress */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '3px',
                  background: '#FFF7ED',
                  padding: '5px 2px',
                  borderRadius: '8px',
                  fontSize: '0.68rem',
                  color: '#EA580C',
                  fontWeight: 700,
                  whiteSpace: 'nowrap'
                }}
              >
                <Clock style={{ width: '11px', height: '11px', flexShrink: 0 }} />
                <span>Active:</span>
                <span style={{ fontWeight: 800 }}>{inProgressCount}</span>
              </div>

              {/* Completed */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '3px',
                  background: '#ECFDF5',
                  padding: '5px 2px',
                  borderRadius: '8px',
                  fontSize: '0.68rem',
                  color: '#059669',
                  fontWeight: 700,
                  whiteSpace: 'nowrap'
                }}
              >
                <CheckCheck style={{ width: '11px', height: '11px', flexShrink: 0 }} />
                <span>Done:</span>
                <span style={{ fontWeight: 800 }}>{completedCount}</span>
              </div>

              {/* Total Tasks */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '3px',
                  background: '#F1F5F9',
                  padding: '5px 2px',
                  borderRadius: '8px',
                  fontSize: '0.68rem',
                  color: '#334155',
                  fontWeight: 700,
                  whiteSpace: 'nowrap'
                }}
              >
                <CheckSquare style={{ width: '11px', height: '11px', flexShrink: 0 }} />
                <span>Total:</span>
                <span style={{ fontWeight: 800 }}>{tasks.length}</span>
              </div>
            </div>

            {/* Mobile Query Mode Switcher Chips */}
            <div
              style={{
                display: 'flex',
                gap: '6px',
                padding: '6px 10px',
                background: '#F8FAFC',
                borderBottom: '1px solid #ECEEF2',
                overflowX: 'auto',
                flexShrink: 0
              }}
              className="kyara-mobile-chips-scroll"
            >
              <button
                type="button"
                onClick={() => changeAiQueryMode && changeAiQueryMode('auto')}
                style={{
                  padding: '3px 9px',
                  borderRadius: '99px',
                  border: '1px solid',
                  borderColor: aiQueryMode === 'auto' ? '#0284C7' : '#E2E8F0',
                  background: aiQueryMode === 'auto' ? '#E0F2FE' : '#FFFFFF',
                  color: aiQueryMode === 'auto' ? '#0369A1' : '#64748B',
                  fontSize: '0.68rem',
                  fontWeight: aiQueryMode === 'auto' ? 800 : 600,
                  flexShrink: 0,
                  cursor: 'pointer'
                }}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => changeAiQueryMode && changeAiQueryMode('production')}
                style={{
                  padding: '3px 9px',
                  borderRadius: '99px',
                  border: '1px solid',
                  borderColor: aiQueryMode === 'production' ? '#16A34A' : '#E2E8F0',
                  background: aiQueryMode === 'production' ? '#DCFCE7' : '#FFFFFF',
                  color: aiQueryMode === 'production' ? '#15803D' : '#64748B',
                  fontSize: '0.68rem',
                  fontWeight: aiQueryMode === 'production' ? 800 : 600,
                  flexShrink: 0,
                  cursor: 'pointer'
                }}
              >
                Production
              </button>
              <button
                type="button"
                onClick={() => changeAiQueryMode && changeAiQueryMode('accessory')}
                style={{
                  padding: '3px 9px',
                  borderRadius: '99px',
                  border: '1px solid',
                  borderColor: aiQueryMode === 'accessory' ? '#9333EA' : '#E2E8F0',
                  background: aiQueryMode === 'accessory' ? '#F3E8FF' : '#FFFFFF',
                  color: aiQueryMode === 'accessory' ? '#7E22CE' : '#64748B',
                  fontSize: '0.68rem',
                  fontWeight: aiQueryMode === 'accessory' ? 800 : 600,
                  flexShrink: 0,
                  cursor: 'pointer'
                }}
              >
                Accessory
              </button>
              <button
                type="button"
                onClick={() => changeAiQueryMode && changeAiQueryMode('dispatch')}
                style={{
                  padding: '3px 9px',
                  borderRadius: '99px',
                  border: '1px solid',
                  borderColor: aiQueryMode === 'dispatch' ? '#F59E0B' : '#E2E8F0',
                  background: aiQueryMode === 'dispatch' ? '#FEF3C7' : '#FFFFFF',
                  color: aiQueryMode === 'dispatch' ? '#B45309' : '#64748B',
                  fontSize: '0.68rem',
                  fontWeight: aiQueryMode === 'dispatch' ? 800 : 600,
                  flexShrink: 0,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
                title="Dispatch Bills, Staging & Vehicle Gatepass Hub"
              >
                <span>Dispatch</span>
              </button>
              <button
                type="button"
                onClick={() => changeAiQueryMode && changeAiQueryMode('dyeing')}
                style={{
                  padding: '3px 9px',
                  borderRadius: '99px',
                  border: '1px solid',
                  borderColor: aiQueryMode === 'dyeing' ? '#EC4899' : '#E2E8F0',
                  background: aiQueryMode === 'dyeing' ? '#FCE7F3' : '#FFFFFF',
                  color: aiQueryMode === 'dyeing' ? '#BE185D' : '#64748B',
                  fontSize: '0.68rem',
                  fontWeight: aiQueryMode === 'dyeing' ? 800 : 600,
                  flexShrink: 0,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
                title="Fabric Dyeing & Processing Job Work Hub"
              >
                <span>Dyeing</span>
              </button>
              <button
                type="button"
                onClick={() => changeAiQueryMode && changeAiQueryMode('fabric')}
                style={{
                  padding: '3px 9px',
                  borderRadius: '99px',
                  border: '1px solid',
                  borderColor: aiQueryMode === 'fabric' ? '#0D9488' : '#E2E8F0',
                  background: aiQueryMode === 'fabric' ? '#CCFBF1' : '#FFFFFF',
                  color: aiQueryMode === 'fabric' ? '#0F766E' : '#64748B',
                  fontSize: '0.68rem',
                  fontWeight: aiQueryMode === 'fabric' ? 800 : 600,
                  flexShrink: 0,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
                title="Fabric Stock, Kora Rolls & Master Fabric Hub"
              >
                <span>Fabric</span>
              </button>
              <button
                type="button"
                onClick={() => changeAiQueryMode && changeAiQueryMode('requirements')}
                style={{
                  padding: '3px 9px',
                  borderRadius: '99px',
                  border: '1px solid',
                  borderColor: aiQueryMode === 'requirements' ? '#4F46E5' : '#E2E8F0',
                  background: aiQueryMode === 'requirements' ? '#E0E7FF' : '#FFFFFF',
                  color: aiQueryMode === 'requirements' ? '#4338CA' : '#64748B',
                  fontSize: '0.68rem',
                  fontWeight: aiQueryMode === 'requirements' ? 800 : 600,
                  flexShrink: 0,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
                title="Lot & Material Requirements Hub"
              >
                <span>Requirements</span>
              </button>
            </div>

            {/* Mobile Messages Stream */}
            <div
              style={{
                flex: 1,
                minHeight: 0,
                overflowY: 'auto',
                overflowX: 'hidden',
                padding: '10px 10px 6px 10px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                boxSizing: 'border-box'
              }}
              className="kyara-mobile-messages-scroll"
            >
              {displayedMessages.length === 0 ? (
                <div style={{ textAlign: 'center', margin: 'auto 0', padding: '10px 10px 4px 10px' }}>
                  <KyaraLivingPresenceAvatar
                    src={KYARA_MODEL}
                    size={90}
                    title="Kyara AI Assistant"
                    subtitle="Main aapki factory ERP, lot status, stitching aur trims ki complete inquiry mein madad ke liye taiyar hoon."
                    showBadge={true}
                  />
                </div>
              ) : (
                displayedMessages.map((msg, idx) => {
                  const isUser = msg.sender === 'user' || (msg.senderId && msg.senderId === activeUser?.id && !msg.isAi);
                  return (
                    <div
                      key={msg.id || idx}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: isUser ? 'flex-end' : 'flex-start',
                        gap: '4px',
                        width: '100%',
                        maxWidth: '100%',
                        boxSizing: 'border-box'
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          justifyContent: isUser ? 'flex-end' : 'flex-start',
                          gap: '6px',
                          width: '100%',
                          maxWidth: '100%',
                          boxSizing: 'border-box'
                        }}
                      >
                        {!isUser && (
                          <img
                            src={KYARA_MODEL}
                            alt="Kyara AI"
                            style={{
                              width: '30px',
                              height: '36px',
                              objectFit: 'contain',
                              background: 'transparent',
                              flexShrink: 0,
                              marginTop: '2px'
                            }}
                          />
                        )}

                        <div
                          style={{
                            maxWidth: isUser ? '86%' : 'calc(100% - 36px)',
                            flex: isUser ? 'initial' : 1,
                            minWidth: 0,
                            padding: isUser ? '8px 12px' : '10px 12px',
                            borderRadius: isUser ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                            background: isUser ? '#E2E8F0' : '#FFFFFF',
                            color: '#1E293B',
                            fontSize: '0.74rem',
                            lineHeight: 1.42,
                            boxShadow: isUser ? 'none' : '0 1px 4px rgba(0,0,0,0.04)',
                            border: isUser ? 'none' : '1px solid #ECEEF2',
                            wordBreak: 'break-word',
                            overflowWrap: 'break-word',
                            boxSizing: 'border-box',
                            overflow: 'hidden'
                          }}
                        >
                          {/* Image Attachment Preview if user uploaded an image */}
                          {msg.imageUrl && (
                            <div style={{ marginBottom: '6px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #CBD5E1', maxWidth: '220px' }}>
                              <img
                                src={msg.imageUrl}
                                alt="Attachment"
                                style={{ width: '100%', maxHeight: '180px', objectFit: 'contain', display: 'block', cursor: 'pointer', background: '#0F172A' }}
                                onClick={() => window.open(msg.imageUrl, '_blank')}
                              />
                            </div>
                          )}

                          {/* File Document Attachment Preview */}
                          {msg.fileAttachment && !msg.imageUrl && (
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '5px 10px', background: '#F1F5F9', border: '1px solid #E2E8F0', borderRadius: '8px', marginBottom: '6px' }}>
                              <FileText style={{ width: '14px', height: '14px', color: '#0284C7', flexShrink: 0 }} />
                              <span style={{ fontSize: '0.72rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {msg.fileAttachment.name || 'Document'}
                              </span>
                            </div>
                          )}

                          {isUser ? (
                            <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', overflowWrap: 'break-word' }}>{msg.text}</div>
                          ) : (
                            <PulseBotMessageRenderer
                              text={msg.text}
                              pdfInfo={msg.pdfAttachment}
                              customFollowups={msg.customFollowups}
                              onSendFollowup={(promptText) => handleSendMessage(promptText)}
                              onRegenerate={() => handleRegenerate(idx)}
                              isLast={idx === displayedMessages.length - 1}
                              messageId={msg.id}
                            />
                          )}
                        </div>

                        {isUser && (
                          <img
                            src={activeUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                            alt="User"
                            style={{
                              width: '24px',
                              height: '24px',
                              borderRadius: '50%',
                              objectFit: 'cover',
                              flexShrink: 0,
                              marginTop: '2px'
                            }}
                          />
                        )}
                      </div>
                    </div>
                  );
                })
              )}

              {/* AI Thinking Phase Indicator on Mobile */}
              {isAiTyping && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 10px', background: '#FFFFFF', borderRadius: '12px', border: '1px solid #ECEEF2', width: 'fit-content' }}>
                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#0284C7', animation: 'aiThinkingPulse 1.4s infinite ease-in-out' }} />
                  <Sparkles style={{ width: '12px', height: '12px', color: '#0284C7' }} />
                  <span style={{ fontSize: '0.74rem', color: '#334155', fontWeight: 600 }}>{THINKING_PHASES[thinkingPhaseIndex]}</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Mobile Quick Suggestion Prompts strip (Horizontally scrollable, mode-specific) */}
            <div
              style={{
                display: 'flex',
                gap: '6px',
                padding: '6px 10px',
                overflowX: 'auto',
                background: '#FFFFFF',
                borderTop: '1px solid #ECEEF2',
                flexShrink: 0
              }}
              className="kyara-mobile-prompts-scroll"
            >
              {currentPrompts.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleChipClick(item.prompt)}
                  style={{
                    padding: '5px 11px',
                    borderRadius: '99px',
                    background:
                      aiQueryMode === 'production'
                        ? '#DCFCE7'
                        : aiQueryMode === 'accessory'
                          ? '#F3E8FF'
                          : aiQueryMode === 'dispatch'
                            ? '#FEF3C7'
                            : '#F1F5F9',
                    border: `1px solid ${aiQueryMode === 'production'
                      ? '#86EFAC'
                      : aiQueryMode === 'accessory'
                        ? '#D8B4FE'
                        : aiQueryMode === 'dispatch'
                          ? '#FCD34D'
                          : '#E2E8F0'
                      }`,
                    color:
                      aiQueryMode === 'production'
                        ? '#15803D'
                        : aiQueryMode === 'accessory'
                          ? '#7E22CE'
                          : aiQueryMode === 'dispatch'
                            ? '#B45309'
                            : '#334155',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    flexShrink: 0,
                    transition: 'all 0.15s ease'
                  }}
                  title={item.prompt}
                >
                  <span>{item.title}</span>
                </button>
              ))}
            </div>

            {/* Mobile Fixed Bottom Input Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if ((inputMessage.trim() || attachedFile) && !isAiTyping) {
                  handleSendMessage();
                }
              }}
              style={{
                padding: '8px 10px 10px 10px',
                background: '#FFFFFF',
                borderTop: '1px solid #ECEEF2',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                flexShrink: 0
              }}
            >
              {/* Attachment Preview Box if file/document/image is selected */}
              {attachedFile && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '5px 10px',
                    background: '#EFF6FF',
                    border: '1px solid #BFDBFE',
                    borderRadius: '10px',
                    gap: '8px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                    {attachedFile.isImage ? (
                      <img
                        src={attachedFile.dataUrl}
                        alt="Preview"
                        style={{ width: '30px', height: '30px', borderRadius: '6px', objectFit: 'cover' }}
                      />
                    ) : (
                      <div style={{ width: '30px', height: '30px', borderRadius: '6px', background: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1D4ED8' }}>
                        <FileText style={{ width: '15px', height: '15px' }} />
                      </div>
                    )}
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '200px' }}>
                        {attachedFile.name}
                      </div>
                      <div style={{ fontSize: '0.62rem', color: '#64748B' }}>
                        {(attachedFile.size / 1024).toFixed(0)} KB • Ready to inspect
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setAttachedFile(null)}
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      background: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      color: '#64748B',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      flexShrink: 0
                    }}
                    title="Remove file"
                  >
                    <X style={{ width: '12px', height: '12px' }} />
                  </button>
                </div>
              )}

              {/* Hidden file input for mobile */}
              <input
                type="file"
                ref={mobileFileInputRef}
                onChange={handleFileSelect}
                accept="image/*,application/pdf,.doc,.docx,.txt"
                style={{ display: 'none' }}
              />

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%' }}>
                {/* Upload Button: Opens File/Photo Selector */}
                <button
                  type="button"
                  onClick={() => mobileFileInputRef.current?.click()}
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    background: attachedFile ? '#DBEAFE' : '#F1F5F9',
                    border: attachedFile ? '1.5px solid #2563EB' : '1px solid #E2E8F0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: attachedFile ? '#2563EB' : '#475569',
                    cursor: 'pointer',
                    flexShrink: 0,
                    transition: 'all 0.15s ease'
                  }}
                  title="Upload Document, Slip or Photo"
                >
                  <Paperclip style={{ width: '16px', height: '16px' }} />
                </button>

                <input
                  type="text"
                  placeholder={attachedFile ? `Ask about "${attachedFile.name}"...` : "Ask Kyara anything..."}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    padding: '9px 12px',
                    borderRadius: '99px',
                    border: '1px solid #E2E8F0',
                    background: '#F8FAFC',
                    fontSize: isRealPhone ? '16px' : '0.84rem',
                    color: '#1E293B',
                    outline: 'none'
                  }}
                />

                {/* Mic / Voice Recording Button */}
                <button
                  type="button"
                  onClick={toggleVoiceRecording}
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    background: isListening ? '#FEE2E2' : '#F1F5F9',
                    border: isListening ? '1.5px solid #EF4444' : '1px solid #E2E8F0',
                    color: isListening ? '#DC2626' : '#475569',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    flexShrink: 0
                  }}
                  title="Voice Input"
                >
                  <Mic style={{ width: '16px', height: '16px' }} />
                </button>

                {/* Send Button */}
                <button
                  type="submit"
                  disabled={(!inputMessage.trim() && !attachedFile) || isAiTyping}
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    background: ((inputMessage.trim() || attachedFile) && !isAiTyping)
                      ? 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)'
                      : '#E2E8F0',
                    border: 'none',
                    color: ((inputMessage.trim() || attachedFile) && !isAiTyping) ? '#FFFFFF' : '#94A3B8',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: ((inputMessage.trim() || attachedFile) && !isAiTyping) ? 'pointer' : 'not-allowed',
                    flexShrink: 0,
                    boxShadow: ((inputMessage.trim() || attachedFile) && !isAiTyping) ? '0 2px 8px rgba(37, 99, 235, 0.35)' : 'none'
                  }}
                  title="Send message"
                >
                  <Send style={{ width: '15px', height: '15px' }} />
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Mobile Slide-Over Navigation Drawer */}
        {isMobileSidebarOpen && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(15, 23, 42, 0.55)',
              backdropFilter: 'blur(4px)',
              zIndex: 9999
            }}
            onClick={() => setIsMobileSidebarOpen(false)}
          >
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                bottom: 0,
                width: '280px',
                background: '#FFFFFF',
                boxShadow: '4px 0 20px rgba(0,0,0,0.15)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '16px 14px',
                zIndex: 10000
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                {/* Header: Executive Profile & Close */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', paddingBottom: '12px', borderBottom: '1px solid var(--border-color, #ECEEF2)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ position: 'relative', width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 50%, #2563EB 100%)', padding: '2px' }}>
                      <img
                        src={activeUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                        alt={activeUser?.name}
                        style={{ width: '100%', height: '100%', borderRadius: '8px', objectFit: 'cover' }}
                      />
                      <span style={{ position: 'absolute', bottom: '-2px', right: '-2px', width: '9px', height: '9px', borderRadius: '50%', background: '#10B981', border: '2px solid #FFFFFF' }} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.86rem', fontWeight: 800, color: 'var(--text-primary, #0F172A)' }}>{activeUser?.name || 'Managing Director'}</div>
                      <div style={{ fontSize: '0.68rem', color: '#7C3AED', fontWeight: 700 }}>{activeUser?.role || 'MD'} • Executive Co-Pilot</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsMobileSidebarOpen(false)}
                    style={{ background: 'var(--bg-input, #F1F5F9)', border: 'none', color: '#64748B', cursor: 'pointer', padding: '6px', borderRadius: '8px' }}
                  >
                    <X style={{ width: '16px', height: '16px' }} />
                  </button>
                </div>

                {/* Quick Chat Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileSidebarOpen(false);
                      setMobileActiveTab('chat');
                      if (typeof clearChat === 'function') {
                        clearChat(targetChannelId);
                        if (activeUser?.id) clearChat(`chan-ai-${activeUser.id}`);
                        clearChat('chan-ai');
                      }
                    }}
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      padding: '8px 12px',
                      borderRadius: '10px',
                      background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                      border: 'none',
                      color: '#FFFFFF',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      boxShadow: '0 2px 8px rgba(37, 99, 235, 0.25)'
                    }}
                  >
                    <Plus style={{ width: '15px', height: '15px' }} />
                    <span>New Chat</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileSidebarOpen(false);
                      setShowClearConfirm(true);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '34px',
                      height: '34px',
                      borderRadius: '10px',
                      background: 'var(--bg-input, #F8FAFC)',
                      border: '1px solid var(--border-color, #E2E8F0)',
                      color: '#94A3B8',
                      cursor: 'pointer'
                    }}
                    className="kyara-clear-btn"
                    title="Clear Chat"
                  >
                    <Trash2 style={{ width: '15px', height: '15px' }} />
                  </button>
                </div>

                {/* Nav Links */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ fontSize: '0.64rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted, #94A3B8)', padding: '4px 6px' }}>
                    Intelligence Co-Pilot
                  </div>

                  {/* Kyara AI Chatbot */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileSidebarOpen(false);
                      setMobileActiveTab('chat');
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '8px 12px',
                      borderRadius: '10px',
                      background: mobileActiveTab === 'chat' ? 'linear-gradient(135deg, #2563EB 0%, #4F46E5 100%)' : 'transparent',
                      border: 'none',
                      color: mobileActiveTab === 'chat' ? '#FFFFFF' : 'var(--text-secondary, #475569)',
                      fontSize: '0.82rem',
                      fontWeight: mobileActiveTab === 'chat' ? 800 : 600,
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <LayoutDashboard style={{ width: '16px', height: '16px', color: mobileActiveTab === 'chat' ? '#FFFFFF' : '#3B82F6' }} />
                    <span style={{ flex: 1 }}>Dashboard</span>
                    {mobileActiveTab === 'chat' && <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#FFFFFF' }} />}
                  </button>

                  {/* 3D Kyara Assistant */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileSidebarOpen(false);
                      setMobileActiveTab('avatar');
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      borderRadius: '10px',
                      background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.06) 0%, rgba(6, 182, 212, 0.06) 100%)',
                      border: '1px solid rgba(124, 58, 237, 0.2)',
                      color: '#6D28D9',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Sparkles style={{ width: '15px', height: '15px', color: '#7C3AED' }} />
                      <span>3D Assistant</span>
                    </div>
                    <span style={{ fontSize: '0.6rem', fontWeight: 800, background: 'linear-gradient(135deg, #7C3AED 0%, #06B6D4 100%)', color: '#FFFFFF', padding: '2px 6px', borderRadius: '6px' }}>
                      3D Stage
                    </span>
                  </button>

                  {/* Daily Reports (Morning Auto-Generated Briefings in Chat) */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileSidebarOpen(false);
                      setMobileActiveTab('chat');
                      handleSendMessage('Show daily morning reports');
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      borderRadius: '10px',
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-secondary, #475569)',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <FileText style={{ width: '15px', height: '15px', color: '#0284C7' }} />
                      <span>Daily Reports</span>
                    </div>
                    <span style={{ fontSize: '0.62rem', background: 'rgba(2, 132, 199, 0.1)', color: '#0284C7', padding: '2px 6px', borderRadius: '6px', fontWeight: 700 }}>
                      Morning
                    </span>
                  </button>

                  <div style={{ fontSize: '0.64rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted, #94A3B8)', padding: '12px 6px 4px' }}>
                    Factory Operations
                  </div>

                  {/* Projects */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileSidebarOpen(false);
                      switchToTaskManagement('alltasks');
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '8px 12px',
                      borderRadius: '10px',
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-secondary, #475569)',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <FolderKanban style={{ width: '15px', height: '15px', color: '#6366F1' }} />
                    <span>Project</span>
                  </button>

                  {/* Tasks */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileSidebarOpen(false);
                      switchToTaskManagement('mytasks');
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '8px 12px',
                      borderRadius: '10px',
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-secondary, #475569)',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <CheckSquare style={{ width: '15px', height: '15px', color: '#10B981' }} />
                    <span>Task</span>
                  </button>

                  {/* Calendar */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileSidebarOpen(false);
                      switchToTaskManagement('calendar');
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '8px 12px',
                      borderRadius: '10px',
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-secondary, #475569)',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <CalendarIcon style={{ width: '15px', height: '15px', color: '#EC4899' }} />
                    <span>Calendar</span>
                  </button>

                  {/* Analytics */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileSidebarOpen(false);
                      switchToTaskManagement('reports');
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '8px 12px',
                      borderRadius: '10px',
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-secondary, #475569)',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <BarChart2 style={{ width: '15px', height: '15px', color: '#06B6D4' }} />
                    <span>Analytics</span>
                  </button>

                  {/* Settings */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileSidebarOpen(false);
                      switchToTaskManagement('settings');
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '8px 12px',
                      borderRadius: '10px',
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-secondary, #64748B)',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <Settings style={{ width: '15px', height: '15px', color: '#64748B' }} />
                    <span>Settings</span>
                  </button>
                </div>
              </div>

              {/* Bottom of Drawer: Return to Task Suite */}
              <button
                type="button"
                onClick={() => {
                  setIsMobileSidebarOpen(false);
                  switchToTaskManagement();
                }}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.08) 0%, rgba(79, 70, 229, 0.08) 100%)',
                  border: '1px solid rgba(37, 99, 235, 0.25)',
                  color: '#2563EB',
                  fontSize: '0.82rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckSquare style={{ width: '16px', height: '16px' }} />
                  <span>Return to Task Suite</span>
                </div>
                <ArrowRight style={{ width: '14px', height: '14px' }} />
              </button>
            </div>
          </div>
        )}

        {/* Mobile Bottom Navigation Bar */}
        <div
          style={{
            height: '56px',
            background: '#FFFFFF',
            borderTop: '1px solid #ECEEF2',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-around',
            flexShrink: 0,
            zIndex: 40
          }}
        >
          {/* Chat Tab */}
          <button
            type="button"
            onClick={() => setMobileActiveTab('chat')}
            style={{
              background: 'none',
              border: 'none',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '2px',
              color: mobileActiveTab === 'chat' ? '#2563EB' : '#94A3B8',
              cursor: 'pointer'
            }}
          >
            <MessageSquare style={{ width: '18px', height: '18px' }} />
            <span style={{ fontSize: '0.66rem', fontWeight: mobileActiveTab === 'chat' ? 800 : 600 }}>Chat</span>
          </button>

          {/* Team Chat & Calls */}
          <button
            type="button"
            onClick={() => setMobileActiveTab('team')}
            style={{
              background: 'none',
              border: 'none',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '2px',
              color: mobileActiveTab === 'team' ? '#16A34A' : '#94A3B8',
              cursor: 'pointer'
            }}
          >
            <Users style={{ width: '18px', height: '18px' }} />
            <span style={{ fontSize: '0.66rem', fontWeight: mobileActiveTab === 'team' ? 800 : 600 }}>Team</span>
          </button>

          {/* 3D Kyara */}
          <button
            type="button"
            onClick={() => setMobileActiveTab('avatar')}
            style={{
              background: 'none',
              border: 'none',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '2px',
              color: mobileActiveTab === 'avatar' ? '#0284C7' : '#94A3B8',
              cursor: 'pointer'
            }}
          >
            <Sparkles style={{ width: '18px', height: '18px' }} />
            <span style={{ fontSize: '0.66rem', fontWeight: mobileActiveTab === 'avatar' ? 800 : 600 }}>3D Kyara</span>
          </button>

          {/* Tasks Suite */}
          <button
            type="button"
            onClick={() => switchToTaskManagement('alltasks')}
            style={{
              background: 'none',
              border: 'none',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '2px',
              color: '#94A3B8',
              cursor: 'pointer'
            }}
          >
            <CheckSquare style={{ width: '18px', height: '18px' }} />
            <span style={{ fontSize: '0.66rem', fontWeight: 600 }}>Tasks</span>
          </button>

          {/* Clear Chat */}
          <button
            type="button"
            onClick={() => setShowClearConfirm(true)}
            style={{
              background: 'none',
              border: 'none',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '2px',
              color: '#DC2626',
              cursor: 'pointer'
            }}
          >
            <Trash2 style={{ width: '18px', height: '18px' }} />
            <span style={{ fontSize: '0.66rem', fontWeight: 600 }}>Clear</span>
          </button>

          {/* Menu / Web App Switcher */}
          {isRealPhone ? (
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              style={{
                background: 'none',
                border: 'none',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '2px',
                color: isMobileSidebarOpen ? '#2563EB' : '#64748B',
                cursor: 'pointer'
              }}
            >
              <Menu style={{ width: '18px', height: '18px' }} />
              <span style={{ fontSize: '0.66rem', fontWeight: 600 }}>Menu</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={toggleDeviceMode}
              style={{
                background: 'none',
                border: 'none',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '2px',
                color: '#4F46E5',
                cursor: 'pointer'
              }}
            >
              <Monitor style={{ width: '18px', height: '18px' }} />
              <span style={{ fontSize: '0.66rem', fontWeight: 700 }}>Web</span>
            </button>
          )}
        </div>
      </div>
    );

    // If on a desktop screen (user clicked "Convert to Mobile App" on desktop),
    // wrap inside the Smartphone Simulator Frame!
    if (isDesktopScreen) {
      return (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100vw',
            height: '100vh',
            background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
            position: 'relative',
            overflow: 'hidden',
            padding: '14px 16px'
          }}
        >
          {/* Top Simulator Control Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
              maxWidth: '430px',
              marginBottom: '10px',
              padding: '6px 14px',
              background: 'rgba(255, 255, 255, 0.08)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '99px',
              color: '#FFFFFF'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.76rem', fontWeight: 700 }}>
              <Smartphone style={{ width: '14px', height: '14px', color: '#38BDF8' }} />
              <span>Mobile App Mode Active</span>
            </div>

            <button
              type="button"
              onClick={toggleDeviceMode}
              style={{
                padding: '5px 14px',
                borderRadius: '99px',
                background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                border: 'none',
                color: '#FFFFFF',
                fontSize: '0.74rem',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                boxShadow: '0 2px 10px rgba(16, 185, 129, 0.4)'
              }}
              title="Return to Desktop Web App"
            >
              <Monitor style={{ width: '13px', height: '13px' }} />
              <span>Switch to Web App</span>
            </button>
          </div>

          {/* Smartphone Chassis Frame */}
          <div
            style={{
              width: '414px',
              maxWidth: '96vw',
              height: 'calc(100vh - 70px)',
              maxHeight: '880px',
              borderRadius: '46px',
              border: '10px solid #1E293B',
              boxShadow: '0 25px 70px -10px rgba(0, 0, 0, 0.75), 0 0 0 2px rgba(255, 255, 255, 0.1)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              background: '#F8FAFC',
              position: 'relative'
            }}
          >
            {mobileInnerContent}
          </div>
        </div>
      );
    }

    // On real mobile screens, render full viewport
    return (
      <div
        style={{
          width: '100%',
          maxWidth: '100vw',
          height: '100dvh',
          maxHeight: '100dvh',
          minHeight: '-webkit-fill-available',
          overflow: 'hidden',
          boxSizing: 'border-box'
        }}
      >
        {mobileInnerContent}
      </div>
    );
  };

  // If in Mobile App Mode, render dedicated mobile experience
  if (isMobileView || isRealPhone) {
    return (
      <div
        className="kyara-app-container kyara-mobile-mode-container"
        style={{
          width: '100%',
          maxWidth: '100vw',
          height: '100dvh',
          maxHeight: '100dvh',
          minHeight: '-webkit-fill-available',
          overflow: 'hidden',
          boxSizing: 'border-box',
          background: isRealPhone ? '#F8FAFC' : ((typeof window !== 'undefined' && window.innerWidth > 768) ? '#0F172A' : '#F8FAFC'),
          fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
        }}
      >
        {renderMobileApp()}

        {/* Holographic 3D Kyara Assistant Modal */}
        <KyaraHolographicModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          onSelectAction={(actionType, promptText) => {
            if (actionType === 'ask') {
              const inputEl = document.querySelector('input[placeholder*="Ask Kyara"]');
              if (inputEl) inputEl.focus();
            }
          }}
        />

        {/* Live Dispatch Hub Modal */}
        {isDispatchModalOpen && (
          <KyaraDispatchModal
            onClose={() => setIsDispatchModalOpen(false)}
            onAskKyara={(promptText) => {
              setIsDispatchModalOpen(false);
              handleSendMessage(promptText);
            }}
          />
        )}

        {/* Full-Screen 3D AI Assistant Virtual Human Stage Modal */}
        <Kyara3DStageModal
          isOpen={is3DStageOpen}
          onClose={() => setIs3DStageOpen(false)}
          chatMessages={displayedMessages}
          onSendMessage={(text) => handleSendMessage(text)}
          isAiTyping={isAiTyping}
          isUserTyping={Boolean(inputMessage && inputMessage.trim().length > 0)}
          userInput={inputMessage}
          activeUser={activeUser}
        />

        {/* Clear Chat Confirmation Modal */}
        {showClearConfirm && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(15, 23, 42, 0.55)',
              backdropFilter: 'blur(6px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 99999
            }}
            onClick={() => setShowClearConfirm(false)}
          >
            <div
              style={{
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '20px',
                padding: '26px 28px',
                maxWidth: '420px',
                width: '90%',
                boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.25)',
                textAlign: 'center'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: '50%',
                  background: '#FEE2E2',
                  color: '#DC2626',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px',
                  boxShadow: '0 4px 12px rgba(220, 38, 38, 0.15)'
                }}
              >
                <Trash2 style={{ width: '26px', height: '26px' }} />
              </div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0F172A', margin: '0 0 8px' }}>
                Clear Kyara AI Chat?
              </h3>
              <p style={{ fontSize: '0.86rem', color: '#64748B', lineHeight: '1.5', margin: '0 0 22px' }}>
                Kya aap is conversation ke sabhi messages ko clear karna chahte hain? Yeh chat history delete ho jayegi aur wapas nahi aayegi.
              </p>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                <button
                  type="button"
                  onClick={() => setShowClearConfirm(false)}
                  style={{
                    padding: '10px 20px',
                    borderRadius: '12px',
                    border: '1px solid #CBD5E1',
                    background: '#FFFFFF',
                    color: '#334155',
                    fontSize: '0.86rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmClearChat}
                  style={{
                    padding: '10px 22px',
                    borderRadius: '12px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
                    color: '#FFFFFF',
                    fontSize: '0.86rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 4px 14px rgba(220, 38, 38, 0.35)',
                    transition: 'all 0.15s ease'
                  }}
                >
                  Yes, Clear Chat
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className="kyara-app-container"
      style={{
        display: 'flex',
        height: '100vh',
        width: '100vw',
        overflow: 'hidden',
        background: '#F4F5F9',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        color: '#1E293B'
      }}
    >
      {/* ======================================================================
         LEFT SIDEBAR (DAILY AI / KYARA AI STYLE)
         ====================================================================== */}
      <aside
        className="kyara-sidebar"
        style={{
          width: '232px',
          background: 'var(--bg-card, #FFFFFF)',
          borderRight: '1px solid var(--border-color, #E2E8F0)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '1.25rem 0.85rem',
          flexShrink: 0,
          zIndex: 40,
          overflowY: 'auto'
        }}
      >
        {/* Top: Brand Header & Navigation Sections */}
        <div>
          {/* Brand Header with Kyara Medallion */}
          <div
            onClick={() => setActiveSidebarTab('dashboard')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '0.2rem 0.5rem 1rem 0.5rem',
              cursor: 'pointer',
              borderBottom: '1px solid var(--border-color, #F1F5F9)'
            }}
          >
            <div
              style={{
                position: 'relative',
                width: '32px',
                height: '32px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 50%, #2563EB 100%)',
                padding: '2px',
                boxShadow: '0 4px 12px rgba(124, 58, 237, 0.25)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <img
                src="/kyara-avatar.png"
                alt="Kyara"
                style={{ width: '100%', height: '100%', borderRadius: '8px', objectFit: 'cover' }}
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
              <span
                style={{
                  position: 'absolute',
                  bottom: '-2px',
                  right: '-2px',
                  width: '9px',
                  height: '9px',
                  borderRadius: '50%',
                  background: '#10B981',
                  border: '2px solid #FFFFFF',
                  boxShadow: '0 0 6px #10B981'
                }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '0.94rem', fontWeight: 900, letterSpacing: '0.03em', color: 'var(--text-primary, #0F172A)' }}>
                  KYARA AI
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ fontSize: '0.62rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#7C3AED' }}>
                  MD Executive Co-Pilot
                </span>
              </div>
            </div>
          </div>

          {/* Quick Chat Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '0.85rem', marginBottom: '0.85rem' }}>
            <button
              type="button"
              onClick={() => {
                setActiveSidebarTab('dashboard');
                if (typeof clearChat === 'function') {
                  clearChat(targetChannelId);
                  if (activeUser?.id) clearChat(`chan-ai-${activeUser.id}`);
                  clearChat('chan-ai');
                }
              }}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '8px 12px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                border: 'none',
                color: '#FFFFFF',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(37, 99, 235, 0.25)',
                transition: 'all 0.15s ease'
              }}
              title="Start a fresh conversation"
            >
              <Plus style={{ width: '15px', height: '15px' }} />
              <span>New Chat</span>
            </button>

            {/* Enable / Test Real Push Notifications Button (Mobile Top Bar) */}
            <button
              type="button"
              onClick={handleEnablePushAlerts}
              style={{
                height: '32px',
                padding: pushFeedback ? '0 7px' : '0',
                width: pushFeedback ? 'auto' : '32px',
                borderRadius: '8px',
                background: pushState === 'granted' ? '#DCFCE7' : '#FEF3C7',
                border: `1px solid ${pushState === 'granted' ? '#86EFAC' : '#FCD34D'}`,
                color: pushState === 'granted' ? '#15803D' : '#B45309',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '3px',
                fontSize: '0.64rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
              title={pushState === 'granted' ? 'Real Push Alerts Active (Tap to Send Test)' : 'Enable Real Mobile Push Notifications'}
            >
              <Bell style={{ width: '14px', height: '14px', flexShrink: 0 }} />
              {pushFeedback && <span>{pushFeedback}</span>}
            </button>

            {/* Sync / Update Live Google Sheets Data Button (Mobile Top Bar) */}
            <button
              type="button"
              onClick={handleSyncSheetData}
              disabled={isSyncingData}
              style={{
                height: '32px',
                padding: syncStatusMsg ? '0 8px' : '0',
                width: syncStatusMsg ? 'auto' : '32px',
                borderRadius: '8px',
                background: syncStatusMsg.includes('Updated') ? '#DCFCE7' : '#EFF6FF',
                border: `1px solid ${syncStatusMsg.includes('Updated') ? '#86EFAC' : '#BFDBFE'}`,
                color: syncStatusMsg.includes('Updated') ? '#15803D' : '#1D4ED8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                fontSize: '0.68rem',
                fontWeight: 700,
                cursor: isSyncingData ? 'wait' : 'pointer'
              }}
              title="Update / Sync Live Google Sheets Data"
            >
              <RefreshCw className={isSyncingData ? 'animate-spin' : ''} style={{ width: '14px', height: '14px', flexShrink: 0 }} />
              {syncStatusMsg && <span>{syncStatusMsg}</span>}
            </button>

            <button
              type="button"
              onClick={() => setShowClearConfirm(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '34px',
                height: '34px',
                borderRadius: '10px',
                background: 'var(--bg-input, #F8FAFC)',
                border: '1px solid var(--border-color, #E2E8F0)',
                color: '#94A3B8',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              className="kyara-clear-btn"
              title="Clear all messages in this conversation"
            >
              <Trash2 style={{ width: '15px', height: '15px' }} />
            </button>
          </div>

          {/* Section 1: AI INTELLIGENCE */}
          <div style={{ fontSize: '0.64rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted, #94A3B8)', padding: '6px 8px 6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span>Intelligence Co-Pilot</span>
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {/* Dashboard / Active Chat */}
            <button
              type="button"
              onClick={() => setActiveSidebarTab('dashboard')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '8px 12px',
                borderRadius: '11px',
                border: 'none',
                fontSize: '0.82rem',
                fontWeight: activeSidebarTab === 'dashboard' ? 800 : 600,
                cursor: 'pointer',
                textAlign: 'left',
                background: activeSidebarTab === 'dashboard'
                  ? 'linear-gradient(135deg, #2563EB 0%, #4F46E5 100%)'
                  : 'transparent',
                color: activeSidebarTab === 'dashboard' ? '#FFFFFF' : 'var(--text-secondary, #475569)',
                boxShadow: activeSidebarTab === 'dashboard'
                  ? '0 4px 12px rgba(37, 99, 235, 0.28)'
                  : 'none',
                transition: 'all 0.15s ease'
              }}
              className={activeSidebarTab === 'dashboard' ? '' : 'kyara-nav-link'}
            >
              <LayoutDashboard style={{ width: '16px', height: '16px', color: activeSidebarTab === 'dashboard' ? '#FFFFFF' : '#3B82F6' }} />
              <span style={{ flex: 1 }}>Dashboard</span>
              {activeSidebarTab === 'dashboard' && (
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#FFFFFF' }} />
              )}
            </button>

            {/* 3D Kyara Assistant */}
            <button
              type="button"
              onClick={() => {
                if (typeof switchToDesktopAssistant === 'function') {
                  switchToDesktopAssistant();
                } else {
                  setIs3DStageOpen(true);
                }
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 12px',
                borderRadius: '11px',
                background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.06) 0%, rgba(6, 182, 212, 0.06) 100%)',
                border: '1px solid rgba(124, 58, 237, 0.2)',
                color: '#6D28D9',
                fontSize: '0.82rem',
                fontWeight: 700,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.15s ease'
              }}
              className="kyara-nav-link"
              title="Launch 3D Holographic Kyara Interactive Stage"
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles style={{ width: '15px', height: '15px', color: '#7C3AED' }} />
                <span>3D Assistant</span>
              </div>
              <span
                style={{
                  fontSize: '0.6rem',
                  fontWeight: 800,
                  background: 'linear-gradient(135deg, #7C3AED 0%, #06B6D4 100%)',
                  color: '#FFFFFF',
                  padding: '2px 6px',
                  borderRadius: '6px'
                }}
              >
                3D Stage
              </span>
            </button>

            {/* Daily Morning Reports */}
            <button
              type="button"
              onClick={() => handleSendMessage('Show daily morning reports')}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 12px',
                borderRadius: '11px',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-secondary, #475569)',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.15s ease'
              }}
              className="kyara-nav-link"
              title="Daily Morning Automated Factory Briefings"
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileText style={{ width: '15px', height: '15px', color: '#0284C7' }} />
                <span>Daily Reports</span>
              </div>
              <span
                style={{
                  fontSize: '0.62rem',
                  background: 'rgba(2, 132, 199, 0.1)',
                  color: '#0284C7',
                  padding: '2px 6px',
                  borderRadius: '6px',
                  fontWeight: 700
                }}
              >
                Morning
              </span>
            </button>
          </nav>

          {/* Section 2: FACTORY OPERATIONS */}
          <div style={{ fontSize: '0.64rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted, #94A3B8)', padding: '14px 8px 6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span>Factory Operations</span>
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            {/* Project */}
            <button
              type="button"
              onClick={() => switchToTaskManagement('alltasks')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '8px 12px',
                borderRadius: '10px',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-secondary, #475569)',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.15s ease'
              }}
              className="kyara-nav-link"
            >
              <FolderKanban style={{ width: '15px', height: '15px', color: '#6366F1' }} />
              <span>Project</span>
            </button>

            {/* Task */}
            <button
              type="button"
              onClick={() => switchToTaskManagement('mytasks')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '8px 12px',
                borderRadius: '10px',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-secondary, #475569)',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.15s ease'
              }}
              className="kyara-nav-link"
            >
              <CheckSquare style={{ width: '15px', height: '15px', color: '#10B981' }} />
              <span>Task</span>
            </button>

            {/* AI Models */}
            <button
              type="button"
              onClick={() => setIsVariantModalOpen(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '8px 12px',
                borderRadius: '10px',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-secondary, #475569)',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.15s ease'
              }}
              className="kyara-nav-link"
            >
              <Sparkles style={{ width: '15px', height: '15px', color: '#F59E0B' }} />
              <span>AI Models</span>
            </button>

            {/* Calendar */}
            <button
              type="button"
              onClick={() => switchToTaskManagement('calendar')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '8px 12px',
                borderRadius: '10px',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-secondary, #475569)',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.15s ease'
              }}
              className="kyara-nav-link"
            >
              <CalendarIcon style={{ width: '15px', height: '15px', color: '#EC4899' }} />
              <span>Calendar</span>
            </button>

            {/* Analytics */}
            <button
              type="button"
              onClick={() => switchToTaskManagement('reports')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '8px 12px',
                borderRadius: '10px',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-secondary, #475569)',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.15s ease'
              }}
              className="kyara-nav-link"
            >
              <BarChart2 style={{ width: '15px', height: '15px', color: '#06B6D4' }} />
              <span>Analytics</span>
            </button>

            {/* Document */}
            <button
              type="button"
              onClick={() => switchToTaskManagement('workspace')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '8px 12px',
                borderRadius: '10px',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-secondary, #475569)',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.15s ease'
              }}
              className="kyara-nav-link"
            >
              <FileText style={{ width: '15px', height: '15px', color: '#8B5CF6' }} />
              <span>Document</span>
            </button>

            {/* Team */}
            <button
              type="button"
              onClick={() => setActiveSidebarTab(activeSidebarTab === 'team' ? 'dashboard' : 'team')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '8px 12px',
                borderRadius: '10px',
                background: activeSidebarTab === 'team' ? 'rgba(37, 99, 235, 0.1)' : 'transparent',
                border: 'none',
                color: activeSidebarTab === 'team' ? '#2563EB' : 'var(--text-secondary, #475569)',
                fontSize: '0.82rem',
                fontWeight: activeSidebarTab === 'team' ? 800 : 600,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.15s ease'
              }}
              className="kyara-nav-link"
              title="View all team channels & direct messages"
            >
              <Users style={{ width: '15px', height: '15px', color: '#3B82F6' }} />
              <span>Team</span>
            </button>
          </nav>
        </div>

        {/* Footer Section: MD Profile Card, Settings & Switch to Task Suite */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '10px', borderTop: '1px solid var(--border-color, #E2E8F0)' }}>
          {/* User Status Card */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '9px',
              padding: '6px 8px',
              borderRadius: '10px',
              background: 'var(--bg-input, #F8FAFC)',
              border: '1px solid var(--border-color, #E2E8F0)'
            }}
          >
            <img
              src={activeUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
              alt={activeUser?.name}
              style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--text-primary, #0F172A)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {activeUser?.name || 'Managing Director'}
              </div>
              <div style={{ fontSize: '0.64rem', color: '#10B981', fontWeight: 700 }}>
                {activeUser?.role || 'MD'} • Online
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => switchToTaskManagement('settings')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '7px 12px',
              borderRadius: '10px',
              background: 'transparent',
              border: 'none',
              color: 'var(--text-secondary, #64748B)',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
              textAlign: 'left'
            }}
            className="kyara-nav-link"
          >
            <Settings style={{ width: '15px', height: '15px', color: '#64748B' }} />
            <span>Settings</span>
          </button>

          {/* Prominent Switch to Task Suite Button */}
          <button
            type="button"
            onClick={() => switchToTaskManagement()}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 12px',
              borderRadius: '11px',
              background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.08) 0%, rgba(79, 70, 229, 0.08) 100%)',
              border: '1px solid rgba(37, 99, 235, 0.25)',
              color: '#2563EB',
              fontSize: '0.78rem',
              fontWeight: 800,
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
            className="kyara-suite-btn"
            title="Switch to full Task Management Suite"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <CheckSquare style={{ width: '14px', height: '14px' }} />
              <span>Task Suite</span>
            </div>
            <ArrowRight style={{ width: '13px', height: '13px' }} />
          </button>
        </div>
      </aside>

      {/* ======================================================================
         CENTER & RIGHT MAIN WORKSPACE
         ====================================================================== */}
      <div
        className="kyara-main-workspace"
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          height: '100vh',
          overflow: 'hidden'
        }}
      >
        {/* Top Header Bar */}
        <header
          style={{
            height: '60px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 1.5rem',
            background: 'transparent',
            flexShrink: 0
          }}
        >
          {/* Greeting: Good Morning, NexUxlab */}
          <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#1E293B', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>{getGreeting()},</span>
            <span style={{ color: '#0F172A', fontWeight: 800 }}>{activeUser?.name || 'NexUxlab'}</span>
          </div>

          {/* Search Pill: Search task, project, notes */}
          <div
            style={{
              position: 'relative',
              width: '340px',
              maxWidth: '360px'
            }}
          >
            <Search
              style={{
                position: 'absolute',
                left: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '15px',
                height: '15px',
                color: '#94A3B8'
              }}
            />
            <input
              type="text"
              placeholder="Search task, project, notes"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 14px 8px 36px',
                borderRadius: '99px',
                border: '1px solid #E2E8F0',
                background: '#FFFFFF',
                fontSize: '0.82rem',
                color: '#1E293B',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.02)',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>

          {/* Top Right: Notification Bell & User Profile Pill */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* Enable / Test Real Push Notifications Button (Desktop Top Bar) */}
            <button
              type="button"
              onClick={handleEnablePushAlerts}
              style={{
                padding: '6px 12px',
                borderRadius: '99px',
                background: pushState === 'granted' ? '#DCFCE7' : '#FEF3C7',
                border: `1px solid ${pushState === 'granted' ? '#86EFAC' : '#FCD34D'}`,
                color: pushState === 'granted' ? '#15803D' : '#B45309',
                fontSize: '0.75rem',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                transition: 'all 0.18s ease'
              }}
              title={pushState === 'granted' ? 'Real Push Alerts Active (Click to Test)' : 'Enable Real Push Notifications'}
            >
              <Bell style={{ width: '13px', height: '13px' }} />
              <span>{pushFeedback || (pushState === 'granted' ? 'Alerts On' : 'Enable Alerts')}</span>
            </button>

            {/* Sync / Update Live Google Sheets Data Button (Desktop Top Bar) */}
            <button
              type="button"
              onClick={handleSyncSheetData}
              disabled={isSyncingData}
              style={{
                padding: '6px 12px',
                borderRadius: '99px',
                background: syncStatusMsg.includes('Updated') ? '#DCFCE7' : '#EFF6FF',
                border: `1px solid ${syncStatusMsg.includes('Updated') ? '#86EFAC' : '#BFDBFE'}`,
                color: syncStatusMsg.includes('Updated') ? '#15803D' : '#1D4ED8',
                fontSize: '0.75rem',
                fontWeight: 800,
                cursor: isSyncingData ? 'wait' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.18s ease'
              }}
              title="Sync & Update Latest Google Sheets Data"
            >
              <RefreshCw className={isSyncingData ? 'animate-spin' : ''} style={{ width: '13px', height: '13px' }} />
              <span>{isSyncingData ? 'Syncing...' : (syncStatusMsg || 'Sync Data')}</span>
            </button>

            {/* Quick Switcher to 3D Digital Human Assistant */}
            <button
              type="button"
              onClick={() => {
                if (typeof switchToDesktopAssistant === 'function') {
                  switchToDesktopAssistant();
                } else {
                  setIs3DStageOpen(true);
                }
              }}
              style={{
                padding: '6px 14px',
                borderRadius: '99px',
                background: 'linear-gradient(135deg, #0284c7 0%, #00E5FF 100%)',
                border: 'none',
                color: '#FFFFFF',
                fontSize: '0.75rem',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 2px 10px rgba(0, 229, 255, 0.35)',
                transition: 'all 0.18s ease'
              }}
              title="Launch Full 3D Digital Human Assistant Stage"
            >
              <Sparkles style={{ width: '13px', height: '13px' }} />
              <span>3D Digital Human</span>
            </button>

            {/* Quick Switcher back to Tasks */}
            <button
              type="button"
              onClick={() => switchToTaskManagement()}
              style={{
                padding: '5px 12px',
                borderRadius: '99px',
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                color: '#2563EB',
                fontSize: '0.74rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}
              title="Open full Task Management Suite"
            >
              <CheckSquare style={{ width: '13px', height: '13px' }} />
              <span>Tasks</span>
            </button>

            {/* Convert Mobile App / Switch to Web App Button */}
            <button
              type="button"
              onClick={toggleDeviceMode}
              style={{
                padding: '7px 16px',
                borderRadius: '99px',
                background: isMobileView
                  ? 'linear-gradient(135deg, #10B981 0%, #059669 100%)'
                  : 'linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)',
                border: 'none',
                color: '#FFFFFF',
                fontSize: '0.78rem',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                boxShadow: isMobileView
                  ? '0 3px 12px rgba(16, 185, 129, 0.4)'
                  : '0 3px 12px rgba(99, 102, 241, 0.4)',
                transition: 'all 0.18s ease'
              }}
              title={isMobileView ? "Switch back to full Web App layout" : "Convert entire Web App into Mobile App UI"}
            >
              {isMobileView ? (
                <>
                  <Monitor style={{ width: '14px', height: '14px' }} />
                  <span>Convert to Web App</span>
                </>
              ) : (
                <>
                  <Smartphone style={{ width: '14px', height: '14px' }} />
                  <span>Convert to Mobile App</span>
                </>
              )}
            </button>

            {/* Notification Bell (Opens Notification Drawer with real-time AI responses) */}
            <button
              type="button"
              onClick={() => onOpenNotifications?.()}
              style={{
                position: 'relative',
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
              }}
              title="Open Notifications & AI Intel Drawer"
            >
              <Bell style={{ width: '16px', height: '16px', color: '#475569' }} />
              {unreadCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '8px',
                    right: '8px',
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: '#EF4444'
                  }}
                />
              )}
            </button>

            {/* User Profile Pill */}
            <div
              onClick={() => setViewingUserProfile(activeUser?.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '9px',
                padding: '3px 10px 3px 4px',
                borderRadius: '99px',
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                cursor: 'pointer',
                boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
              }}
            >
              <img
                src={activeUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                alt={activeUser?.name || 'NexUxlab'}
                style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  objectFit: 'cover'
                }}
              />
              <div style={{ textAlign: 'left', lineHeight: 1.15 }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#1E293B', whiteSpace: 'nowrap' }}>
                  {activeUser?.name || 'NexUxlab'}
                </div>
                <div style={{ fontSize: '0.66rem', color: '#94A3B8', fontWeight: 600 }}>
                  {activeUser?.role === 'Admin' ? 'Product Designer' : (activeUser?.role || 'Product Designer')}
                </div>
              </div>
              <ChevronDown style={{ width: '14px', height: '14px', color: '#94A3B8', marginLeft: '2px' }} />
            </div>
          </div>
        </header>

        {/* If user clicked 'team', render full WhatsApp-style team channels roster */}
        {activeSidebarTab === 'team' ? (
          <div style={{ flex: 1, minHeight: 0, padding: '0 1.5rem 1.5rem', overflow: 'hidden' }}>
            <div style={{ height: '100%', background: '#FFFFFF', borderRadius: '24px', overflow: 'hidden', border: '1px solid #ECEEF2' }}>
              <ChatView />
            </div>
          </div>
        ) : (
          /* ======================================================================
             THE EXACT KYARA AI THEME LAYOUT (MATCHING UPLOADED IMAGE)
             ====================================================================== */
          <div
            style={{
              flex: 1,
              display: 'flex',
              gap: '16px',
              padding: '0 1.5rem 1.5rem 1.5rem',
              overflow: 'hidden',
              minHeight: 0
            }}
          >
            {/* Center Area: 4 Top KPI Cards + Main Chat Workspace */}
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                minWidth: 0,
                height: '100%',
                overflow: 'hidden'
              }}
            >
              {/* 4 Metric Cards Row */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: '14px',
                  flexShrink: 0
                }}
              >
                {/* Card 1: Task Today */}
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: '18px',
                    padding: '14px 18px',
                    border: '1px solid #ECEEF2',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '24px', height: '24px', borderRadius: '7px', background: '#EEF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4F46E5' }}>
                      <ListTodo style={{ width: '14px', height: '14px' }} />
                    </div>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>Tasks Today</span>
                  </div>
                  <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em', marginTop: '2px' }}>
                    {todayTasksCount}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#4F46E5', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <span>●</span>
                    <span>Scheduled for today</span>
                  </div>
                </div>

                {/* Card 2: In Progress */}
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: '18px',
                    padding: '14px 18px',
                    border: '1px solid #ECEEF2',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '24px', height: '24px', borderRadius: '7px', background: '#FFF7ED', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#EA580C' }}>
                      <Clock style={{ width: '14px', height: '14px' }} />
                    </div>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>In Progress</span>
                  </div>
                  <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em', marginTop: '2px' }}>
                    {inProgressCount}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#EA580C', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <span>●</span>
                    <span>Active execution</span>
                  </div>
                </div>

                {/* Card 3: Completed */}
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: '18px',
                    padding: '14px 18px',
                    border: '1px solid #ECEEF2',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '24px', height: '24px', borderRadius: '7px', background: '#ECFDF5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#059669' }}>
                      <CheckCheck style={{ width: '14px', height: '14px' }} />
                    </div>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>Completed</span>
                  </div>
                  <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em', marginTop: '2px' }}>
                    {completedCount}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#059669', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <span>●</span>
                    <span>Finished & verified</span>
                  </div>
                </div>

                {/* Card 4: Focus Time / Total Tasks */}
                <div
                  style={{
                    background: '#FFFFFF',
                    borderRadius: '18px',
                    padding: '14px 18px',
                    border: '1px solid #ECEEF2',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '24px', height: '24px', borderRadius: '7px', background: '#F0F9FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0284C7' }}>
                      <Clock style={{ width: '14px', height: '14px' }} />
                    </div>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>{focusLabel}</span>
                  </div>
                  <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em', marginTop: '2px' }}>
                    {focusDisplay}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#0284C7', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <span>●</span>
                    <span>{focusSub}</span>
                  </div>
                </div>
              </div>

              {/* Main AI Chat Workspace Container */}
              <div
                style={{
                  flex: 1,
                  background: '#F6F8FB',
                  borderRadius: '24px',
                  border: '1px solid #ECEEF2',
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.02)',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                  position: 'relative'
                }}
              >
                {/* Top Bar with AI Module Switcher (All / Production / Accessory) */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 18px 0 18px',
                    flexShrink: 0
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setChatLayoutMode(chatLayoutMode === 'split3d' ? 'standard' : 'split3d')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      background: chatLayoutMode === 'split3d' ? '#E0F2FE' : '#FFFFFF',
                      border: '1px solid ' + (chatLayoutMode === 'split3d' ? '#BAE6FD' : '#E2E8F0'),
                      borderRadius: '99px',
                      padding: '4px 11px',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: chatLayoutMode === 'split3d' ? '#0284C7' : '#64748B',
                      cursor: 'pointer',
                      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.03)'
                    }}
                    title="Toggle Split-Screen 3D Full-Body Stage"
                  >
                    <Bot style={{ width: '13px', height: '13px' }} />
                    <span>{chatLayoutMode === 'split3d' ? 'Chat View' : '3D Split View'}</span>
                  </button>

                  {/* Prominent Module Switcher */}
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '3px',
                      background: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '99px',
                      padding: '3px 4px',
                      boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)'
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => changeAiQueryMode && changeAiQueryMode('auto')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '4px 12px',
                        borderRadius: '99px',
                        fontSize: '0.72rem',
                        fontWeight: aiQueryMode === 'auto' ? 800 : 600,
                        background: aiQueryMode === 'auto' ? '#0284C7' : 'transparent',
                        color: aiQueryMode === 'auto' ? '#FFFFFF' : '#64748B',
                        border: 'none',
                        cursor: 'pointer',
                        boxShadow: aiQueryMode === 'auto' ? '0 2px 6px rgba(2, 132, 199, 0.28)' : 'none',
                        transition: 'all 0.15s ease'
                      }}
                      title="Smart Auto-route across all modules"
                    >
                      <span>All</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => changeAiQueryMode && changeAiQueryMode('production')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '4px 12px',
                        borderRadius: '99px',
                        fontSize: '0.72rem',
                        fontWeight: aiQueryMode === 'production' ? 800 : 600,
                        background: aiQueryMode === 'production' ? '#16A34A' : 'transparent',
                        color: aiQueryMode === 'production' ? '#FFFFFF' : '#64748B',
                        border: 'none',
                        cursor: 'pointer',
                        boxShadow: aiQueryMode === 'production' ? '0 2px 6px rgba(22, 163, 74, 0.28)' : 'none',
                        transition: 'all 0.15s ease'
                      }}
                      title="Garment Production (Cutting, Lots, Job Orders, WIP)"
                    >
                      <span>Production Data</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => changeAiQueryMode && changeAiQueryMode('accessory')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '4px 12px',
                        borderRadius: '99px',
                        fontSize: '0.72rem',
                        fontWeight: aiQueryMode === 'accessory' ? 800 : 600,
                        background: aiQueryMode === 'accessory' ? '#8B5CF6' : 'transparent',
                        color: aiQueryMode === 'accessory' ? '#FFFFFF' : '#64748B',
                        border: 'none',
                        cursor: 'pointer',
                        boxShadow: aiQueryMode === 'accessory' ? '0 2px 6px rgba(139, 92, 246, 0.28)' : 'none',
                        transition: 'all 0.15s ease'
                      }}
                      title="Trims & Accessories (Stock, Godown Racks, Issue Logs)"
                    >
                      <span>Accessory</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => changeAiQueryMode && changeAiQueryMode('dispatch')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '4px 12px',
                        borderRadius: '99px',
                        fontSize: '0.72rem',
                        fontWeight: aiQueryMode === 'dispatch' ? 800 : 600,
                        background: aiQueryMode === 'dispatch' ? '#F59E0B' : 'transparent',
                        color: aiQueryMode === 'dispatch' ? '#FFFFFF' : '#64748B',
                        border: 'none',
                        cursor: 'pointer',
                        boxShadow: aiQueryMode === 'dispatch' ? '0 2px 6px rgba(245, 158, 11, 0.28)' : 'none',
                        transition: 'all 0.15s ease'
                      }}
                      title="Dispatch Bills, Staging & Vehicle Gatepass Hub"
                    >
                      <Truck style={{ width: '13px', height: '13px' }} />
                      <span>Dispatch Hub</span>
                    </button>
                  </div>

                  {/* Clear Chat Button in Header */}
                  <button
                    type="button"
                    onClick={() => setShowClearConfirm(true)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      background: '#FFFFFF',
                      border: '1px solid #FECACA',
                      borderRadius: '99px',
                      padding: '4px 11px',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: '#DC2626',
                      cursor: 'pointer',
                      boxShadow: '0 1px 3px rgba(220, 38, 38, 0.08)',
                      transition: 'all 0.15s ease'
                    }}
                    title="Clear all messages in this conversation"
                    className="kyara-clear-chat-pill"
                  >
                    <Trash2 style={{ width: '13px', height: '13px', color: '#DC2626' }} />
                    <span>Clear Chat</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsFullscreen(!isFullscreen)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#94A3B8',
                      padding: '4px'
                    }}
                    title="Fullscreen"
                  >
                    <Maximize2 style={{ width: '16px', height: '16px' }} />
                  </button>
                </div>

                {/* Floating Tooling Pill (Right edge) */}
                <div
                  style={{
                    position: 'absolute',
                    right: '18px',
                    top: '55%',
                    transform: 'translateY(-50%)',
                    background: '#FFFFFF',
                    borderRadius: '99px',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                    border: '1px solid #ECEEF2',
                    padding: '8px 5px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    zIndex: 10
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setIs3DStageOpen(true)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: '#0284C7' }}
                    title="Open Full-Screen 3D AI Virtual Assistant"
                  >
                    <Wand2 style={{ width: '15px', height: '15px' }} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIs3DStageOpen(true)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: '#64748B' }}
                    title="AI Assistant 3D Stage"
                  >
                    <Sliders style={{ width: '15px', height: '15px' }} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalOpen(true)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: '#64748B' }}
                    title="Assistant Settings"
                  >
                    <Settings style={{ width: '15px', height: '15px' }} />
                  </button>
                </div>

                {/* Messages Stream Area */}
                <div
                  ref={chatStreamRef}
                  onScroll={handleChatScroll}
                  className="chat-messages-feed kyara-chat-feed"
                  style={{
                    flex: 1,
                    overflowY: 'auto',
                    overscrollBehavior: 'contain',
                    WebkitOverflowScrolling: 'touch',
                    padding: '10px 24px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                    position: 'relative',
                    transform: 'translateZ(0)',
                    willChange: 'scroll-position',
                    contain: 'content'
                  }}
                >
                  {/* High-Tech 3D Neural Link Status Banner */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 14px',
                      borderRadius: '16px',
                      background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.06) 0%, rgba(0, 229, 255, 0.08) 100%)',
                      border: '1px solid rgba(0, 229, 255, 0.25)',
                      marginTop: '4px',
                      marginBottom: '8px',
                      position: 'relative',
                      zIndex: 5
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          background: isAiTyping ? '#3B82F6' : '#00E5FF',
                          boxShadow: '0 0 10px #00E5FF',
                          animation: 'pulse 1.2s infinite'
                        }}
                      />
                      <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#0369A1', letterSpacing: '0.02em' }}>
                        KYARA 3D FULL-BODY AI ASSISTANT
                      </span>
                      <span style={{ fontSize: '0.68rem', color: '#64748B', fontWeight: 600 }}>
                        {isAiTyping ? '• Processing response...' : '• Real-time Rig Active'}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => {
                          setRightPanelTab('avatar3d');
                          setIs3DStageOpen(true);
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px',
                          background: '#FFFFFF',
                          border: '1px solid #BAE6FD',
                          borderRadius: '99px',
                          padding: '4px 10px',
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          color: '#0284C7',
                          cursor: 'pointer',
                          boxShadow: '0 1px 4px rgba(2, 132, 199, 0.1)'
                        }}
                        title="Open Fullscreen 3D Stage"
                      >
                        <Sparkles style={{ width: '11px', height: '11px' }} />
                        <span>Full Stage</span>
                      </button>
                    </div>
                  </div>

                  {/* Empty State: Real-Time Kyara AI Hub (When no messages yet) */}
                  {displayedMessages.length === 0 && (
                    <div
                      style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '24px 16px',
                        textAlign: 'center'
                      }}
                    >
                      <KyaraLivingPresenceAvatar
                        src={KYARA_MODEL}
                        size={110}
                        title="Kyara AI Enterprise Copilot"
                        subtitle="Direct real-time connection to verified enterprise records, garment production lots, cutting floor, and accessory inventory."
                        showBadge={false}
                      />

                      {/* Real Database Telemetry Badges */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '20px' }}>
                        <span style={{ fontSize: '0.74rem', fontWeight: 700, padding: '4px 11px', borderRadius: '99px', background: '#ECFDF5', color: '#059669', border: '1px solid #A7F3D0' }}>
                          ● Live Operations: {tasks.length} Active Tasks
                        </span>
                        <span style={{
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          padding: '4px 11px',
                          borderRadius: '99px',
                          background:
                            aiQueryMode === 'production'
                              ? '#DCFCE7'
                              : aiQueryMode === 'accessory'
                                ? '#F3E8FF'
                                : aiQueryMode === 'dispatch'
                                  ? '#FEF3C7'
                                  : '#F0F9FF',
                          color:
                            aiQueryMode === 'production'
                              ? '#15803D'
                              : aiQueryMode === 'accessory'
                                ? '#7E22CE'
                                : aiQueryMode === 'dispatch'
                                  ? '#B45309'
                                  : '#0284C7',
                          border: `1px solid ${aiQueryMode === 'production'
                            ? '#86EFAC'
                            : aiQueryMode === 'accessory'
                              ? '#D8B4FE'
                              : aiQueryMode === 'dispatch'
                                ? '#FCD34D'
                                : '#BAE6FD'
                            }`
                        }}>
                          ● Active Module: {aiQueryMode === 'production' ? 'Production Floor' : aiQueryMode === 'accessory' ? 'Accessory Store' : aiQueryMode === 'dispatch' ? 'Dispatch & Godown' : 'All Factory Data'}
                        </span>
                      </div>

                      {/* Mode-Specific Zero-API Suggested Prompts Grid */}
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(2, 1fr)',
                          gap: '10px',
                          maxWidth: '680px',
                          width: '100%',
                          textAlign: 'left'
                        }}
                      >
                        {currentPrompts.map((item, idx) => (
                          <div
                            key={idx}
                            onClick={() => handleSendMessage(item.prompt)}
                            style={{
                              padding: '12px 14px',
                              borderRadius: '14px',
                              background: '#FFFFFF',
                              border: `1px solid ${aiQueryMode === 'production'
                                ? '#BBF7D0'
                                : aiQueryMode === 'accessory'
                                  ? '#E9D5FF'
                                  : aiQueryMode === 'dispatch'
                                    ? '#FDE68A'
                                    : '#ECEEF2'
                                }`,
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'flex-start',
                              gap: '10px',
                              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.02)',
                              transition: 'all 0.15s ease'
                            }}
                            className="kyara-chip-btn"
                          >
                            <div>
                              <div style={{
                                fontSize: '0.84rem',
                                fontWeight: 800,
                                color:
                                  aiQueryMode === 'production'
                                    ? '#14532D'
                                    : aiQueryMode === 'accessory'
                                      ? '#581C87'
                                      : aiQueryMode === 'dispatch'
                                        ? '#78350F'
                                        : '#1E293B'
                              }}>
                                {item.title}
                              </div>
                              <div style={{ fontSize: '0.72rem', color: '#64748B', marginTop: '3px', lineHeight: 1.35 }}>{item.desc}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Render Live Real-Time Message Thread */}
                  {displayedMessages.map((msg, idx) => {
                    const isUser = msg.sender === 'user' || (msg.senderId && msg.senderId === activeUser?.id && !msg.isAi);

                    return (
                      <div
                        key={msg.id || msg._id || `msg-${idx}-${msg.timestamp || 'k'}`}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '10px',
                          justifyContent: isUser ? 'flex-end' : 'flex-start',
                          paddingLeft: isUser ? '80px' : '0',
                          paddingRight: isUser ? '0' : '80px'
                        }}
                      >
                        {!isUser && (
                          <img
                            src={KYARA_MODEL}
                            alt="Kyara AI"
                            style={{
                              width: '34px',
                              height: '40px',
                              objectFit: 'contain',
                              background: 'transparent',
                              flexShrink: 0,
                              marginTop: '2px'
                            }}
                          />
                        )}

                        <div
                          style={{
                            maxWidth: isUser ? '75%' : '88%',
                            width: isUser ? 'auto' : '100%',
                            padding: isUser ? '10px 16px' : '14px 18px',
                            borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                            background: isUser ? '#E6E9EE' : '#FFFFFF',
                            color: '#1E293B',
                            fontSize: '0.80rem',
                            lineHeight: 1.5,
                            boxShadow: isUser ? 'none' : '0 2px 12px rgba(0,0,0,0.04)',
                            border: isUser ? 'none' : '1px solid #ECEEF2',
                            wordBreak: 'break-word',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          {/* Image Attachment Preview if user uploaded an image */}
                          {msg.imageUrl && (
                            <div style={{ marginBottom: '8px', borderRadius: '10px', overflow: 'hidden', border: '1px solid #CBD5E1', maxWidth: '320px' }}>
                              <img
                                src={msg.imageUrl}
                                alt="Attachment"
                                style={{ width: '100%', maxHeight: '240px', objectFit: 'contain', display: 'block', cursor: 'pointer', background: '#0F172A' }}
                                onClick={() => window.open(msg.imageUrl, '_blank')}
                              />
                            </div>
                          )}

                          {/* File Document Attachment Preview */}
                          {msg.fileAttachment && !msg.imageUrl && (
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 12px', background: '#F1F5F9', border: '1px solid #E2E8F0', borderRadius: '10px', marginBottom: '8px' }}>
                              <FileText style={{ width: '16px', height: '16px', color: '#0284C7', flexShrink: 0 }} />
                              <span style={{ fontSize: '0.78rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {msg.fileAttachment.name || 'Document'}
                              </span>
                            </div>
                          )}

                          {isUser ? (
                            <div style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</div>
                          ) : (
                            <PulseBotMessageRenderer
                              text={msg.text}
                              pdfInfo={msg.pdfAttachment}
                              customFollowups={msg.customFollowups}
                              onSendFollowup={(promptText) => handleSendMessage(promptText)}
                              onRegenerate={() => handleRegenerate(idx)}
                              isLast={idx === displayedMessages.length - 1}
                              messageId={msg.id}
                            />
                          )}
                        </div>

                        {isUser && (
                          <img
                            src={activeUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                            alt="User"
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '50%',
                              objectFit: 'cover',
                              flexShrink: 0,
                              marginTop: '2px',
                              border: '1.5px solid #FFFFFF'
                            }}
                          />
                        )}
                      </div>
                    );
                  })}

                  {/* Enhanced Multi-Stage Thinking Indicator */}
                  {isAiTyping && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <img
                        src={KYARA_MODEL}
                        alt="Kyara AI"
                        style={{
                          width: '34px',
                          height: '40px',
                          objectFit: 'contain',
                          background: 'transparent',
                          flexShrink: 0
                        }}
                      />
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '9px 16px',
                          borderRadius: '16px',
                          background: '#FFFFFF',
                          border: '1px solid #ECEEF2',
                          color: '#475569',
                          fontSize: '0.82rem',
                          fontWeight: 600,
                          boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
                        }}
                      >
                        <span
                          style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            background: '#0284C7',
                            animation: 'aiThinkingPulse 1.4s infinite ease-in-out',
                            flexShrink: 0
                          }}
                        />
                        <Sparkles style={{ width: '13px', height: '13px', color: '#0284C7', animation: 'spin 3s linear infinite' }} />
                        <span style={{ color: '#1E293B', fontWeight: 600 }}>
                          {THINKING_PHASES[thinkingPhaseIndex]}
                        </span>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* Bottom Control Section: Module Status & Dynamic Suggestion Chips & Input Composer */}
                <div style={{ padding: '0 24px 18px 24px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {/* Module Status & Quick Switch Bar */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '5px 12px',
                      background: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '12px',
                      boxShadow: '0 1px 4px rgba(15, 23, 42, 0.02)',
                      gap: '8px',
                      flexWrap: 'wrap'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Sparkles style={{ width: '12px', height: '12px', color: aiQueryMode === 'production' ? '#16A34A' : aiQueryMode === 'accessory' ? '#8B5CF6' : aiQueryMode === 'dispatch' ? '#D97706' : aiQueryMode === 'dyeing' ? '#EC4899' : '#0284C7' }} />
                        <span>AI Module:</span>
                      </span>

                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: '6px',
                          background:
                            aiQueryMode === 'production'
                              ? '#ECFDF5'
                              : aiQueryMode === 'accessory'
                                ? '#F5F3FF'
                                : aiQueryMode === 'dispatch'
                                  ? '#FEF3C7'
                                  : aiQueryMode === 'dyeing'
                                    ? '#FCE7F3'
                                    : aiQueryMode === 'fabric'
                                      ? '#CCFBF1'
                                      : aiQueryMode === 'requirements'
                                        ? '#E0E7FF'
                                        : '#F0F9FF',
                          color:
                            aiQueryMode === 'production'
                              ? '#16A34A'
                              : aiQueryMode === 'accessory'
                                ? '#8B5CF6'
                                : aiQueryMode === 'dispatch'
                                  ? '#B45309'
                                  : aiQueryMode === 'dyeing'
                                    ? '#BE185D'
                                    : aiQueryMode === 'fabric'
                                      ? '#0F766E'
                                      : aiQueryMode === 'requirements'
                                        ? '#4338CA'
                                        : '#0284C7',
                          border: `1px solid ${aiQueryMode === 'production'
                            ? '#A7F3D0'
                            : aiQueryMode === 'accessory'
                              ? '#DDD6FE'
                              : aiQueryMode === 'dispatch'
                                ? '#FCD34D'
                                : aiQueryMode === 'dyeing'
                                  ? '#FBCFE8'
                                  : aiQueryMode === 'fabric'
                                    ? '#99F6E4'
                                    : aiQueryMode === 'requirements'
                                      ? '#C7D2FE'
                                      : '#BAE6FD'
                            }`
                        }}
                      >
                        {aiQueryMode === 'production' && 'Garment Production Data'}
                        {aiQueryMode === 'accessory' && 'Trims & Accessory Data'}
                        {aiQueryMode === 'dispatch' && 'Finished Goods & Dispatch Data'}
                        {aiQueryMode === 'dyeing' && 'Fabric Dyeing & Processing Data'}
                        {aiQueryMode === 'fabric' && 'Fabric Inventory & Kora Data'}
                        {aiQueryMode === 'requirements' && 'Requirements & Material Planning Data'}
                        {aiQueryMode === 'auto' && 'All Factory Data (Smart Auto)'}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <button
                        type="button"
                        onClick={() => changeAiQueryMode && changeAiQueryMode('auto')}
                        style={{
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontSize: '0.7rem',
                          fontWeight: aiQueryMode === 'auto' ? 800 : 500,
                          background: aiQueryMode === 'auto' ? '#0284C7' : '#F8FAFC',
                          color: aiQueryMode === 'auto' ? '#FFFFFF' : '#64748B',
                          border: aiQueryMode === 'auto' ? '1px solid #0284C7' : '1px solid #E2E8F0',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        All
                      </button>
                      <button
                        type="button"
                        onClick={() => changeAiQueryMode && changeAiQueryMode('production')}
                        style={{
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontSize: '0.7rem',
                          fontWeight: aiQueryMode === 'production' ? 800 : 500,
                          background: aiQueryMode === 'production' ? '#16A34A' : '#F8FAFC',
                          color: aiQueryMode === 'production' ? '#FFFFFF' : '#64748B',
                          border: aiQueryMode === 'production' ? '1px solid #16A34A' : '1px solid #E2E8F0',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        Production
                      </button>
                      <button
                        type="button"
                        onClick={() => changeAiQueryMode && changeAiQueryMode('accessory')}
                        style={{
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontSize: '0.7rem',
                          fontWeight: aiQueryMode === 'accessory' ? 800 : 500,
                          background: aiQueryMode === 'accessory' ? '#8B5CF6' : '#F8FAFC',
                          color: aiQueryMode === 'accessory' ? '#FFFFFF' : '#64748B',
                          border: aiQueryMode === 'accessory' ? '1px solid #8B5CF6' : '1px solid #E2E8F0',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        Accessory
                      </button>
                      <button
                        type="button"
                        onClick={() => changeAiQueryMode && changeAiQueryMode('dispatch')}
                        style={{
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontSize: '0.7rem',
                          fontWeight: aiQueryMode === 'dispatch' ? 800 : 500,
                          background: aiQueryMode === 'dispatch' ? '#F59E0B' : '#F8FAFC',
                          color: aiQueryMode === 'dispatch' ? '#FFFFFF' : '#64748B',
                          border: aiQueryMode === 'dispatch' ? '1px solid #F59E0B' : '1px solid #E2E8F0',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        Dispatch
                      </button>
                      <button
                        type="button"
                        onClick={() => changeAiQueryMode && changeAiQueryMode('dyeing')}
                        style={{
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontSize: '0.7rem',
                          fontWeight: aiQueryMode === 'dyeing' ? 800 : 500,
                          background: aiQueryMode === 'dyeing' ? '#DB2777' : '#F8FAFC',
                          color: aiQueryMode === 'dyeing' ? '#FFFFFF' : '#64748B',
                          border: aiQueryMode === 'dyeing' ? '1px solid #DB2777' : '1px solid #E2E8F0',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        Dyeing
                      </button>
                      <button
                        type="button"
                        onClick={() => changeAiQueryMode && changeAiQueryMode('fabric')}
                        style={{
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontSize: '0.7rem',
                          fontWeight: aiQueryMode === 'fabric' ? 800 : 500,
                          background: aiQueryMode === 'fabric' ? '#0D9488' : '#F8FAFC',
                          color: aiQueryMode === 'fabric' ? '#FFFFFF' : '#64748B',
                          border: aiQueryMode === 'fabric' ? '1px solid #0D9488' : '1px solid #E2E8F0',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        Fabric
                      </button>
                      <button
                        type="button"
                        onClick={() => changeAiQueryMode && changeAiQueryMode('requirements')}
                        style={{
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontSize: '0.7rem',
                          fontWeight: aiQueryMode === 'requirements' ? 800 : 500,
                          background: aiQueryMode === 'requirements' ? '#4F46E5' : '#F8FAFC',
                          color: aiQueryMode === 'requirements' ? '#FFFFFF' : '#64748B',
                          border: aiQueryMode === 'requirements' ? '1px solid #4F46E5' : '1px solid #E2E8F0',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        Requirements
                      </button>
                    </div>
                  </div>

                  {/* Mode-Specific Zero-API Suggestion Chips Strip */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'flex-start',
                      gap: '8px',
                      overflowX: 'auto',
                      paddingBottom: '4px',
                      scrollbarWidth: 'none'
                    }}
                  >
                    {currentPrompts.map((item, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSendMessage(item.prompt)}
                        className="kyara-chip-btn"
                        style={{
                          padding: '6px 14px',
                          borderRadius: '99px',
                          background:
                            aiQueryMode === 'production'
                              ? '#DCFCE7'
                              : aiQueryMode === 'accessory'
                                ? '#F3E8FF'
                                : aiQueryMode === 'dispatch'
                                  ? '#FEF3C7'
                                  : aiQueryMode === 'dyeing'
                                    ? '#FCE7F3'
                                    : aiQueryMode === 'fabric'
                                      ? '#CCFBF1'
                                      : aiQueryMode === 'requirements'
                                        ? '#E0E7FF'
                                        : '#FFFFFF',
                          border: `1px solid ${aiQueryMode === 'production'
                            ? '#86EFAC'
                            : aiQueryMode === 'accessory'
                              ? '#D8B4FE'
                              : aiQueryMode === 'dispatch'
                                ? '#FCD34D'
                                : aiQueryMode === 'dyeing'
                                  ? '#F472B6'
                                  : aiQueryMode === 'fabric'
                                    ? '#5EEAD4'
                                    : aiQueryMode === 'requirements'
                                      ? '#A5B4FC'
                                      : '#E2E8F0'
                            }`,
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          color:
                            aiQueryMode === 'production'
                              ? '#15803D'
                              : aiQueryMode === 'accessory'
                                ? '#7E22CE'
                                : aiQueryMode === 'dispatch'
                                  ? '#B45309'
                                  : aiQueryMode === 'dyeing'
                                    ? '#9D174D'
                                    : aiQueryMode === 'fabric'
                                      ? '#0F766E'
                                      : aiQueryMode === 'requirements'
                                        ? '#4338CA'
                                        : '#475569',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                          whiteSpace: 'nowrap',
                          flexShrink: 0,
                          transition: 'all 0.15s ease'
                        }}
                        title={item.prompt}
                      >
                        <span>{item.title}</span>
                      </button>
                    ))}
                  </div>

                  {/* Attachment Preview Box for Desktop */}
                  {attachedFile && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '6px 14px',
                        background: '#EFF6FF',
                        border: '1px solid #BFDBFE',
                        borderRadius: '12px',
                        marginBottom: '8px',
                        gap: '12px'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                        {attachedFile.isImage ? (
                          <img
                            src={attachedFile.dataUrl}
                            alt="Preview"
                            style={{ width: '36px', height: '36px', borderRadius: '8px', objectFit: 'cover', border: '1px solid #93C5FD' }}
                          />
                        ) : (
                          <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1D4ED8' }}>
                            <FileText style={{ width: '18px', height: '18px' }} />
                          </div>
                        )}
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '360px' }}>
                            {attachedFile.name}
                          </div>
                          <div style={{ fontSize: '0.7rem', color: '#64748B' }}>
                            {(attachedFile.size / 1024).toFixed(0)} KB • Ready for AI OCR / Inspection
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setAttachedFile(null)}
                        style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          background: '#FFFFFF',
                          border: '1px solid #CBD5E1',
                          color: '#64748B',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          flexShrink: 0
                        }}
                        title="Remove file"
                      >
                        <X style={{ width: '13px', height: '13px' }} />
                      </button>
                    </div>
                  )}

                  {/* Hidden file input for desktop */}
                  <input
                    type="file"
                    ref={desktopFileInputRef}
                    onChange={handleFileSelect}
                    accept="image/*,application/pdf,.doc,.docx,.txt"
                    style={{ display: 'none' }}
                  />

                  {/* Glowing Aurora Input Composer Box (Matching Original Design) */}
                  <div
                    style={{
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      background: '#FFFFFF',
                      borderRadius: '99px',
                      padding: '6px 8px 6px 18px',
                      border: '1.5px solid rgba(255, 143, 171, 0.55)',
                      boxShadow: '0 0 18px rgba(255, 143, 171, 0.28), 0 0 28px rgba(107, 139, 255, 0.22)',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <input
                      type="text"
                      placeholder={attachedFile ? `Ask about "${attachedFile.name}"...` : "Type a message or ask anything"}
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyDown={handleKeyDown}
                      style={{
                        flex: 1,
                        border: 'none',
                        outline: 'none',
                        fontSize: '0.88rem',
                        color: '#1E293B',
                        background: 'transparent'
                      }}
                    />

                    {/* Action buttons: Paperclip, Mic, Send */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <button
                        type="button"
                        onClick={() => desktopFileInputRef.current?.click()}
                        style={{
                          background: attachedFile ? '#EFF6FF' : 'none',
                          border: attachedFile ? '1px solid #BFDBFE' : 'none',
                          borderRadius: '50%',
                          color: attachedFile ? '#2563EB' : '#94A3B8',
                          cursor: 'pointer',
                          padding: '6px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 0.15s ease'
                        }}
                        title="Upload Document, Slip or Photo"
                      >
                        <Paperclip style={{ width: '17px', height: '17px' }} />
                      </button>

                      <button
                        type="button"
                        onClick={toggleVoiceRecording}
                        style={{
                          background: isListening ? '#FEE2E2' : 'none',
                          border: 'none',
                          color: isListening ? '#EF4444' : '#94A3B8',
                          cursor: 'pointer',
                          padding: '6px',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 0.15s ease'
                        }}
                        title={isListening ? 'Listening... click to stop' : 'Voice Input'}
                      >
                        <Mic style={{ width: '17px', height: '17px', animation: isListening ? 'pulse 1s infinite' : 'none' }} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSendMessage()}
                        style={{
                          width: '34px',
                          height: '34px',
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #6B8BFF 0%, #FF8FAB 100%)',
                          border: 'none',
                          color: '#FFFFFF',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 2px 8px rgba(255, 143, 171, 0.4)',
                          transition: 'transform 0.15s ease'
                        }}
                        title="Send Message"
                      >
                        <Send style={{ width: '15px', height: '15px', marginLeft: '2px' }} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ==============================================================
               RIGHT WIDGETS COLUMN (3D FULL-BODY AVATAR / CALENDAR / PROGRESS)
               ============================================================== */}
            <div
              style={{
                width: '380px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                flexShrink: 0,
                overflowY: 'auto'
              }}
            >
              {/* Segmented Switcher Header */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: '#FFFFFF',
                  padding: '4px',
                  borderRadius: '16px',
                  border: '1px solid #ECEEF2',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                  flexShrink: 0
                }}
              >
                <button
                  type="button"
                  onClick={() => setRightPanelTab('avatar3d')}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: '8px 10px',
                    borderRadius: '12px',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '0.78rem',
                    fontWeight: rightPanelTab === 'avatar3d' ? 800 : 600,
                    background: rightPanelTab === 'avatar3d'
                      ? 'linear-gradient(135deg, #0284C7 0%, #00E5FF 100%)'
                      : 'transparent',
                    color: rightPanelTab === 'avatar3d' ? '#FFFFFF' : '#64748B',
                    boxShadow: rightPanelTab === 'avatar3d'
                      ? '0 3px 10px rgba(2, 132, 199, 0.35)'
                      : 'none',
                    transition: 'all 0.18s ease'
                  }}
                >
                  <Sparkles style={{ width: '13px', height: '13px' }} />
                  <span>3D Avatar (Full Body)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRightPanelTab('widgets')}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: '8px 10px',
                    borderRadius: '12px',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '0.78rem',
                    fontWeight: rightPanelTab === 'widgets' ? 800 : 600,
                    background: rightPanelTab === 'widgets'
                      ? 'linear-gradient(135deg, #475569 0%, #334155 100%)'
                      : 'transparent',
                    color: rightPanelTab === 'widgets' ? '#FFFFFF' : '#64748B',
                    boxShadow: rightPanelTab === 'widgets'
                      ? '0 3px 10px rgba(51, 65, 85, 0.35)'
                      : 'none',
                    transition: 'all 0.18s ease'
                  }}
                >
                  <LayoutDashboard style={{ width: '13px', height: '13px' }} />
                  <span>Widgets</span>
                </button>
              </div>

              {/* View 1: 3D FULL-BODY AVATAR STAGE (DEFAULT) */}
              {rightPanelTab === 'avatar3d' ? (
                <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
                  <Kyara3DEmbeddedViewport
                    onOpenFullScreen={() => setIs3DStageOpen(true)}
                    isAiTyping={isAiTyping}
                    isUserTyping={Boolean(inputMessage && inputMessage.trim().length > 0)}
                    userInput={inputMessage}
                    latestAiMessage={latestAiMsg}
                    autoSpeakNew={true}
                    height="100%"
                    minHeight="560px"
                    onVoiceInput={(spokenQuery) => handleSendMessage(spokenQuery)}
                  />
                </div>
              ) : (
                <>
                  {/* Widget 1: Calendar */}
                  <div
                    style={{
                      background: '#FFFFFF',
                      borderRadius: '20px',
                      padding: '16px 18px',
                      border: '1px solid #ECEEF2',
                      boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <h4 style={{ fontSize: '0.9rem', fontWeight: 800, color: '#1E293B', margin: 0 }}>Calendar</h4>
                      <button
                        type="button"
                        onClick={() => switchToTaskManagement('calendar')}
                        style={{ background: 'none', border: 'none', fontSize: '0.72rem', color: '#64748B', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                      >
                        View Calendar &gt;
                      </button>
                    </div>

                    <div style={{ fontSize: '0.72rem', color: '#94A3B8', fontWeight: 600, marginBottom: '12px' }}>
                      Today • {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>

                    {/* Real Upcoming Tasks List */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '14px' }}>
                      {upcomingTasks.length > 0 ? (
                        upcomingTasks.map((t, idx) => (
                          <div key={t.id || idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0, flex: 1 }}>
                              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: t.priority === 'High' || t.priority === 'Urgent' ? '#EF4444' : '#3B82F6', flexShrink: 0 }} />
                              <span style={{ fontWeight: 700, color: '#334155', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.title}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#94A3B8', fontSize: '0.72rem', flexShrink: 0, marginLeft: '8px' }}>
                              <span>{t.dueDate ? new Date(t.dueDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : (t.priority || 'Normal')}</span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div style={{ fontSize: '0.75rem', color: '#94A3B8', fontStyle: 'italic', padding: '6px 0' }}>
                          No pending tasks due today
                        </div>
                      )}
                    </div>

                    {/* Add Event Button (Soft Blue Pill) */}
                    <button
                      type="button"
                      onClick={() => setIsCreateModalOpen(true)}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        borderRadius: '99px',
                        background: '#C7DDFF',
                        border: 'none',
                        color: '#1E3A8A',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      Add Event
                    </button>
                  </div>

                  {/* Widget 2: Real Project Progress */}
                  <div
                    style={{
                      background: '#FFFFFF',
                      borderRadius: '20px',
                      padding: '16px 18px',
                      border: '1px solid #ECEEF2',
                      boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#1E293B' }} />
                        <h4 style={{ fontSize: '0.88rem', fontWeight: 800, color: '#1E293B', margin: 0 }}>Project Progress</h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => switchToTaskManagement('kanban')}
                        style={{ background: 'none', border: 'none', fontSize: '0.72rem', color: '#64748B', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                      >
                        View all
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {projectStats.map((p, idx) => {
                        const barColors = ['#10B981', '#F59E0B', '#8B5CF6'];
                        const color = barColors[idx % barColors.length];
                        return (
                          <div key={p.name || idx}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '180px' }}>{p.name}</span>
                              <span style={{ fontWeight: 800, color: '#1E293B' }}>{p.percent}% ({p.completed}/{p.total})</span>
                            </div>
                            <div style={{ height: '5px', background: '#F1F5F9', borderRadius: '99px', overflow: 'hidden' }}>
                              <div style={{ height: '100%', width: `${Math.max(p.percent, 3)}%`, background: color, borderRadius: '99px', transition: 'width 0.3s ease' }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Widget 3: Real Activity Feed */}
                  <div
                    style={{
                      background: '#FFFFFF',
                      borderRadius: '20px',
                      padding: '16px 18px',
                      border: '1px solid #ECEEF2',
                      boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#1E293B' }} />
                        <h4 style={{ fontSize: '0.88rem', fontWeight: 800, color: '#1E293B', margin: 0 }}>Activity Feed</h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => switchToTaskManagement('audit')}
                        style={{ background: 'none', border: 'none', fontSize: '0.72rem', color: '#64748B', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                      >
                        View all
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {recentActivities.map((act) => (
                        <div
                          key={act.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '9px',
                            padding: '7px 10px',
                            borderRadius: '12px',
                            background: '#F8FAFC'
                          }}
                        >
                          <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#0284C7', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <CheckCircle2 style={{ width: '12px', height: '12px' }} />
                          </div>
                          <div style={{ flex: 1, minWidth: 0, lineHeight: 1.25 }}>
                            <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {act.action}
                            </div>
                            <div style={{ fontSize: '0.66rem', color: '#94A3B8' }}>{act.time}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* High-Tech Cybernetic HUD Notification (Only for Desktop if enabled) */}
      {!isMobileView && hudNotification && (
        <KyaraHudNotification
          notification={hudNotification}
          onDismiss={() => setHudNotification(null)}
          onOpenNotificationsDrawer={onOpenNotifications}
        />
      )}

      {/* Holographic 3D Kyara Assistant Modal (Matching Exact Uploaded Hologram) */}
      <KyaraHolographicModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSelectAction={(actionType, promptText) => {
          if (actionType === 'ask') {
            const inputEl = document.querySelector('input[placeholder*="Type a message or ask anything"]');
            if (inputEl) inputEl.focus();
          }
        }}
      />

      {/* Full-Screen 3D AI Assistant Virtual Human Stage Modal */}
      <Kyara3DStageModal
        isOpen={is3DStageOpen}
        onClose={() => setIs3DStageOpen(false)}
        chatMessages={displayedMessages}
        onSendMessage={(text) => handleSendMessage(text)}
        isAiTyping={isAiTyping}
        isUserTyping={Boolean(inputMessage && inputMessage.trim().length > 0)}
        userInput={inputMessage}
        activeUser={activeUser}
      />

      {/* Live Dispatch Hub Modal */}
      {isDispatchModalOpen && (
        <KyaraDispatchModal
          onClose={() => setIsDispatchModalOpen(false)}
          onAskKyara={(promptText) => {
            setIsDispatchModalOpen(false);
            handleSendMessage(promptText);
          }}
        />
      )}

      {/* Clear Chat Confirmation Modal */}
      {showClearConfirm && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 99999
          }}
          onClick={() => setShowClearConfirm(false)}
        >
          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '20px',
              padding: '26px 28px',
              maxWidth: '420px',
              width: '90%',
              boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.25)',
              textAlign: 'center'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                width: '52px',
                height: '52px',
                borderRadius: '50%',
                background: '#FEE2E2',
                color: '#DC2626',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
                boxShadow: '0 4px 12px rgba(220, 38, 38, 0.15)'
              }}
            >
              <Trash2 style={{ width: '26px', height: '26px' }} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0F172A', margin: '0 0 8px' }}>
              Clear Kyara AI Chat?
            </h3>
            <p style={{ fontSize: '0.86rem', color: '#64748B', lineHeight: '1.5', margin: '0 0 22px' }}>
              Kya aap is conversation ke sabhi messages ko clear karna chahte hain? Yeh chat history delete ho jayegi aur wapas nahi aayegi.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => setShowClearConfirm(false)}
                style={{
                  padding: '10px 20px',
                  borderRadius: '12px',
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  color: '#334155',
                  fontSize: '0.86rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmClearChat}
                style={{
                  padding: '10px 22px',
                  borderRadius: '12px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
                  color: '#FFFFFF',
                  fontSize: '0.86rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(220, 38, 38, 0.35)',
                  transition: 'all 0.15s ease'
                }}
              >
                Yes, Clear Chat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

