import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Truck,
  Package,
  FileText,
  Search,
  RefreshCw,
  Calendar,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  User,
  ShieldCheck,
  Building,
  Phone,
  Tag,
  Clock,
  Layers,
  Sparkles
} from 'lucide-react';

export default function KyaraDispatchModal({ onClose, onAskKyara }) {
  const [data, setData] = useState({ stats: {}, bills: [], drivers: [] });
  const [lotStock, setLotStock] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDateFilter, setSelectedDateFilter] = useState('today'); // 'today' | 'yesterday' | 'all'
  const [expandedBillNo, setExpandedBillNo] = useState(null);

  const fetchDispatchData = async (query = '') => {
    try {
      setIsLoading(true);
      const lotMatch = query.match(/\b(\d{3,7})\b/);
      const url = lotMatch
        ? `/api/sheets/dispatch?lot=${lotMatch[1]}`
        : '/api/sheets/dispatch';

      const res = await fetch(url);
      if (res.ok) {
        const json = await res.json();
        setData(json);
        if (json.lotStock) {
          setLotStock(json.lotStock);
          setSelectedDateFilter('all');
        } else if (!lotMatch) {
          setLotStock(null);
        }
        // Automatically expand the first bill if available
        if (json.bills && json.bills.length > 0) {
          setExpandedBillNo(json.bills[0].billNumber);
        }
      }
    } catch (err) {
      console.error('Failed to load dispatch data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDispatchData('');
  }, []);

  // Debounced search when lot query is entered
  useEffect(() => {
    const lotMatch = searchQuery.match(/\b(\d{3,7})\b/);
    if (lotMatch) {
      const handler = setTimeout(() => {
        fetchDispatchData(searchQuery);
      }, 250);
      return () => clearTimeout(handler);
    } else if (lotStock) {
      setLotStock(null);
    }
  }, [searchQuery]);

  const stats = data.stats || {};
  const bills = data.bills || [];
  const drivers = data.drivers || [];

  // Filter bills based on search query and date tab
  const filteredBills = useMemo(() => {
    const lotMatch = searchQuery.match(/\b(\d{3,7})\b/);
    const cleanLot = lotMatch ? lotMatch[1] : '';

    return bills.filter(b => {
      // If a lot is searched and lotStock exists, prioritize matching lot items across all dates
      if (lotStock && cleanLot) {
        const hasLot = (b.items || []).some(it =>
          String(it.lotNumber || '').includes(cleanLot) ||
          String(it.barcode || '').includes(cleanLot)
        );
        return hasLot;
      }

      // Date tab filter
      if (selectedDateFilter === 'today') {
        const isToday = b.billDate === stats.todayDateStr || b.createdDate?.startsWith('2026-11-17');
        if (!isToday) return false;
      } else if (selectedDateFilter === 'yesterday') {
        const isYest = b.billDate === stats.yesterdayDateStr || b.createdDate?.startsWith('2026-11-16');
        if (!isYest) return false;
      }

      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesBillNo = (b.billNumber || '').toLowerCase().includes(q);
        const matchesParty = (b.partyName || '').toLowerCase().includes(q);
        const matchesPrepared = (b.preparedBy || '').toLowerCase().includes(q);
        const matchesItems = (b.items || []).some(it => {
          const itLot = String(it.lotNumber || '').toLowerCase();
          const itBc = String(it.barcode || '').toLowerCase();
          if (cleanLot && (itLot.includes(cleanLot) || itBc.includes(cleanLot))) return true;
          return itLot.includes(q) ||
            (it.brand || '').toLowerCase().includes(q) ||
            itBc.includes(q) ||
            (it.itemName || '').toLowerCase().includes(q);
        });
        return matchesBillNo || matchesParty || matchesPrepared || matchesItems;
      }

      return true;
    });
  }, [bills, selectedDateFilter, searchQuery, stats, lotStock]);

  const handleAskKyaraForBill = (billNumber, partyName) => {
    if (onAskKyara) {
      onAskKyara(`${billNumber} dispatch bill complete details`);
      if (onClose) onClose();
    }
  };

  const handleAskKyaraForLot = (lotNumber) => {
    if (onAskKyara) {
      onAskKyara(`Lot ${lotNumber} complete dispatch history`);
      if (onClose) onClose();
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(15, 23, 42, 0.75)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '12px'
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '920px',
          maxHeight: '92vh',
          background: '#FFFFFF',
          borderRadius: '20px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          border: '1px solid #E2E8F0'
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 20px',
            background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #0284C7 0%, #00E5FF 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#0F172A'
              }}
            >
              <Truck style={{ width: '20px', height: '20px' }} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
                  Dispatch & Finished Goods Hub
                </h2>
                <span
                  style={{
                    background: 'rgba(0, 229, 255, 0.2)',
                    color: '#00E5FF',
                    border: '1px solid rgba(0, 229, 255, 0.4)',
                    padding: '2px 8px',
                    borderRadius: '99px',
                    fontSize: '0.65rem',
                    fontWeight: 700
                  }}
                >
                  LIVE SYNCED
                </span>
              </div>
              <p style={{ margin: '2px 0 0 0', fontSize: '0.75rem', color: '#94A3B8' }}>
                Real-time finished goods packing lists, lot dispatches, party bills, and vehicle tracking
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              onClick={fetchDispatchData}
              disabled={isLoading}
              style={{
                background: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: '#FFFFFF',
                borderRadius: '8px',
                padding: '6px 10px',
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}
              title="Refresh Live Google Sheet"
            >
              <RefreshCw style={{ width: '13px', height: '13px', animation: isLoading ? 'spin 1s linear infinite' : 'none' }} />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'rgba(255, 255, 255, 0.1)',
                border: 'none',
                color: '#94A3B8',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <X style={{ width: '18px', height: '18px' }} />
            </button>
          </div>
        </div>

        {/* Live KPI Ribbon */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '10px',
            padding: '12px 18px',
            background: '#F8FAFC',
            borderBottom: '1px solid #E2E8F0'
          }}
        >
          {/* Card 1: Today's Dispatched Pieces */}
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: '12px',
              padding: '10px 14px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#64748B', fontSize: '0.72rem', fontWeight: 600 }}>
              <span>Today Dispatched</span>
              <Truck style={{ width: '13px', height: '13px', color: '#0284C7' }} />
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F172A', marginTop: '4px' }}>
              {(stats.todayPieces || 0).toLocaleString('en-IN')} <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748B' }}>Pcs</span>
            </div>
            <div style={{ fontSize: '0.68rem', color: '#0284C7', fontWeight: 600, marginTop: '2px' }}>
              {stats.todayBillsCount || 0} bills generated today
            </div>
          </div>

          {/* Card 2: Yesterday Dispatched */}
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: '12px',
              padding: '10px 14px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#64748B', fontSize: '0.72rem', fontWeight: 600 }}>
              <span>Yesterday Dispatched</span>
              <Calendar style={{ width: '13px', height: '13px', color: '#8B5CF6' }} />
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F172A', marginTop: '4px' }}>
              {(stats.yesterdayPieces || 0).toLocaleString('en-IN')} <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748B' }}>Pcs</span>
            </div>
            <div style={{ fontSize: '0.68rem', color: '#8B5CF6', fontWeight: 600, marginTop: '2px' }}>
              {stats.yesterdayBillsCount || 0} bills on {stats.yesterdayDateStr || 'Yesterday'}
            </div>
          </div>

          {/* Card 3: Total Recorded Bills */}
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: '12px',
              padding: '10px 14px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#64748B', fontSize: '0.72rem', fontWeight: 600 }}>
              <span>Total Factory Bills</span>
              <FileText style={{ width: '13px', height: '13px', color: '#10B981' }} />
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F172A', marginTop: '4px' }}>
              {(stats.totalBillsCount || 0).toLocaleString('en-IN')} <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748B' }}>Bills</span>
            </div>
            <div style={{ fontSize: '0.68rem', color: '#10B981', fontWeight: 600, marginTop: '2px' }}>
              {(stats.totalDispatchedPcs || 0).toLocaleString('en-IN')} total pcs logged
            </div>
          </div>

          {/* Card 4: Registered Transporters */}
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: '12px',
              padding: '10px 14px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#64748B', fontSize: '0.72rem', fontWeight: 600 }}>
              <span>Registered Drivers</span>
              <ShieldCheck style={{ width: '13px', height: '13px', color: '#F59E0B' }} />
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F172A', marginTop: '4px' }}>
              {drivers.length} <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748B' }}>Vehicles</span>
            </div>
            <div style={{ fontSize: '0.68rem', color: '#F59E0B', fontWeight: 600, marginTop: '2px' }}>
              Transport & Gatepass Staging
            </div>
          </div>
        </div>

        {/* Search Bar & Date Tabs */}
        <div
          style={{
            padding: '10px 18px',
            background: '#FFFFFF',
            borderBottom: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap'
          }}
        >
          {/* Date Selector Tabs */}
          <div style={{ display: 'flex', gap: '6px', background: '#F1F5F9', padding: '3px', borderRadius: '10px' }}>
            <button
              type="button"
              onClick={() => setSelectedDateFilter('today')}
              style={{
                padding: '5px 12px',
                borderRadius: '8px',
                border: 'none',
                background: selectedDateFilter === 'today' ? '#FFFFFF' : 'transparent',
                color: selectedDateFilter === 'today' ? '#0284C7' : '#64748B',
                fontSize: '0.75rem',
                fontWeight: selectedDateFilter === 'today' ? 800 : 600,
                cursor: 'pointer',
                boxShadow: selectedDateFilter === 'today' ? '0 1px 3px rgba(0,0,0,0.06)' : 'none',
                transition: 'all 0.15s ease'
              }}
            >
              Today ({stats.todayBillsCount || 0})
            </button>
            <button
              type="button"
              onClick={() => setSelectedDateFilter('yesterday')}
              style={{
                padding: '5px 12px',
                borderRadius: '8px',
                border: 'none',
                background: selectedDateFilter === 'yesterday' ? '#FFFFFF' : 'transparent',
                color: selectedDateFilter === 'yesterday' ? '#0284C7' : '#64748B',
                fontSize: '0.75rem',
                fontWeight: selectedDateFilter === 'yesterday' ? 800 : 600,
                cursor: 'pointer',
                boxShadow: selectedDateFilter === 'yesterday' ? '0 1px 3px rgba(0,0,0,0.06)' : 'none',
                transition: 'all 0.15s ease'
              }}
            >
              Yesterday ({stats.yesterdayBillsCount || 0})
            </button>
            <button
              type="button"
              onClick={() => setSelectedDateFilter('all')}
              style={{
                padding: '5px 12px',
                borderRadius: '8px',
                border: 'none',
                background: selectedDateFilter === 'all' ? '#FFFFFF' : 'transparent',
                color: selectedDateFilter === 'all' ? '#0284C7' : '#64748B',
                fontSize: '0.75rem',
                fontWeight: selectedDateFilter === 'all' ? 800 : 600,
                cursor: 'pointer',
                boxShadow: selectedDateFilter === 'all' ? '0 1px 3px rgba(0,0,0,0.06)' : 'none',
                transition: 'all 0.15s ease'
              }}
            >
              All Recent Bills
            </button>
          </div>

          {/* Search Input */}
          <div style={{ position: 'relative', flex: 1, minWidth: '220px', maxWidth: '380px' }}>
            <Search style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', width: '14px', height: '14px', color: '#94A3B8' }} />
            <input
              type="text"
              placeholder="Search Bill No (PL-2345), Lot, Party, or Brand..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '7px 12px 7px 32px',
                borderRadius: '10px',
                border: '1px solid #CBD5E1',
                fontSize: '0.78rem',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>
        </div>

        {/* Scrollable Bills List */}
        <div
          style={{
            flex: 1,
            minHeight: '280px',
            overflowY: 'auto',
            padding: '16px 18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            background: '#F8FAFC'
          }}
        >
          {/* Active Lot Stock Balance Intelligence Card */}
          {lotStock && (
            <div
              style={{
                background: 'linear-gradient(145deg, #0F172A 0%, #1E293B 100%)',
                borderRadius: '16px',
                padding: '16px 20px',
                color: '#FFFFFF',
                border: '1px solid rgba(0, 229, 255, 0.35)',
                boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.4), 0 0 15px rgba(0, 229, 255, 0.15)',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                marginBottom: '4px'
              }}
            >
              {/* Card Header: Lot No, Brand, Style, Status Badge & Ask Kyara */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    style={{
                      background: 'linear-gradient(135deg, #0284C7 0%, #00E5FF 100%)',
                      color: '#0F172A',
                      padding: '5px 12px',
                      borderRadius: '10px',
                      fontWeight: 900,
                      fontSize: '0.88rem',
                      letterSpacing: '0.04em',
                      fontFamily: 'monospace',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <Layers style={{ width: '15px', height: '15px' }} />
                    <span>LOT {lotStock.lotNumber}</span>
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '1rem', fontWeight: 800, color: '#F8FAFC' }}>
                        {lotStock.brand}
                      </span>
                      <span style={{ color: '#94A3B8' }}>•</span>
                      <span style={{ fontSize: '0.9rem', color: '#E2E8F0', fontWeight: 600 }}>
                        {lotStock.garment} {lotStock.style ? `(${lotStock.style})` : ''}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#94A3B8', marginTop: '2px' }}>
                      Packing Supervisor: <strong style={{ color: '#CBD5E1' }}>{lotStock.packingSupervisor}</strong> • Date: <strong style={{ color: '#CBD5E1' }}>{lotStock.packingDate}</strong> • Barcode: <code style={{ color: '#38BDF8' }}>{lotStock.barcode}</code>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span
                    style={{
                      padding: '4px 12px',
                      borderRadius: '99px',
                      fontSize: '0.74rem',
                      fontWeight: 800,
                      background: lotStock.pendingStock > 0 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(56, 189, 248, 0.2)',
                      color: lotStock.pendingStock > 0 ? '#34D399' : '#38BDF8',
                      border: lotStock.pendingStock > 0 ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid rgba(56, 189, 248, 0.4)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}
                  >
                    <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: lotStock.pendingStock > 0 ? '#10B981' : '#38BDF8' }}></span>
                    <span>{lotStock.pendingStock > 0 ? `${lotStock.pendingStock.toLocaleString('en-IN')} Pcs In Stock` : '100% Dispatched'}</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => handleAskKyaraForLot(lotStock.lotNumber)}
                    style={{
                      background: 'linear-gradient(135deg, #0284C7 0%, #00E5FF 100%)',
                      color: '#0F172A',
                      border: 'none',
                      borderRadius: '9px',
                      padding: '6px 12px',
                      fontSize: '0.75rem',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      boxShadow: '0 2px 8px rgba(0, 229, 255, 0.3)'
                    }}
                    title="Ask Kyara AI about this Lot"
                  >
                    <Sparkles style={{ width: '13px', height: '13px' }} />
                    <span>Ask Kyara</span>
                  </button>
                </div>
              </div>

              {/* 3 Prominent Stat Cards in Row */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '12px',
                  padding: '12px 14px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '12px',
                  border: '1px solid rgba(255, 255, 255, 0.08)'
                }}
              >
                {/* 1. Total Packed Pcs */}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem', color: '#94A3B8', fontWeight: 600 }}>
                    <Package style={{ width: '13px', height: '13px', color: '#38BDF8' }} />
                    <span>Total Packed Pcs</span>
                  </div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#FFFFFF', marginTop: '4px' }}>
                    {(lotStock.totalPacked || 0).toLocaleString('en-IN')} <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#94A3B8' }}>Pcs</span>
                  </div>
                  <div style={{ fontSize: '0.68rem', color: '#38BDF8', fontWeight: 600, marginTop: '2px' }}>
                    Live Barcode Finishing Sheet
                  </div>
                </div>

                {/* 2. Total Dispatched Pcs */}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem', color: '#94A3B8', fontWeight: 600 }}>
                    <Truck style={{ width: '13px', height: '13px', color: '#F59E0B' }} />
                    <span>Total Dispatched Pcs</span>
                  </div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#FDE047', marginTop: '4px' }}>
                    {(lotStock.totalDispatched || 0).toLocaleString('en-IN')} <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#94A3B8' }}>Pcs</span>
                  </div>
                  <div style={{ fontSize: '0.68rem', color: '#F59E0B', fontWeight: 600, marginTop: '2px' }}>
                    Across {lotStock.partyBreakdown?.length || 0} client parties
                  </div>
                </div>

                {/* 3. Total Pending in Stock */}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem', color: '#94A3B8', fontWeight: 600 }}>
                    <Building style={{ width: '13px', height: '13px', color: '#10B981' }} />
                    <span>Total Pending in Stock</span>
                  </div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 900, color: lotStock.pendingStock > 0 ? '#34D399' : '#94A3B8', marginTop: '4px' }}>
                    {(lotStock.pendingStock || 0).toLocaleString('en-IN')} <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#94A3B8' }}>{lotStock.pendingStock === 1 ? 'Pc' : 'Pcs'}</span>
                  </div>
                  <div style={{ fontSize: '0.68rem', color: lotStock.pendingStock > 0 ? '#34D399' : '#94A3B8', fontWeight: 600, marginTop: '2px' }}>
                    {lotStock.pendingStock > 0 ? 'Available in Factory Godown' : 'Fully Dispatched (0 Godown Balance)'}
                  </div>
                </div>
              </div>

              {/* Dispatched Parties Breakdown Section */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#CBD5E1', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <User style={{ width: '13px', height: '13px', color: '#00E5FF' }} />
                  <span>This Lot Dispatched To Following Parties ({lotStock.partyBreakdown?.length || 0} Parties):</span>
                </div>

                {lotStock.partyBreakdown && lotStock.partyBreakdown.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {lotStock.partyBreakdown.map((p, idx) => {
                      const pct = lotStock.totalDispatched > 0 ? ((p.totalQty / lotStock.totalDispatched) * 100).toFixed(1) : '0';
                      const billInfo = p.bills?.map(b => `${b.billNo} (${b.billDate})`).join(', ');
                      const primaryBillNo = p.bills?.[0]?.billNo;
                      return (
                        <div
                          key={idx}
                          style={{
                            background: 'rgba(255, 255, 255, 0.04)',
                            borderRadius: '10px',
                            padding: '8px 12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '12px',
                            border: '1px solid rgba(255, 255, 255, 0.06)'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span
                              style={{
                                width: '20px',
                                height: '20px',
                                borderRadius: '50%',
                                background: 'rgba(0, 229, 255, 0.15)',
                                color: '#00E5FF',
                                fontSize: '0.7rem',
                                fontWeight: 800,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}
                            >
                              {idx + 1}
                            </span>
                            <div>
                              <span style={{ fontWeight: 800, fontSize: '0.82rem', color: '#FFFFFF' }}>
                                {p.party}
                              </span>
                              <div style={{ fontSize: '0.7rem', color: '#94A3B8', marginTop: '1px' }}>
                                Bills: <span style={{ color: '#38BDF8', fontFamily: 'monospace' }}>{billInfo || '-'}</span>
                              </div>
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ textAlign: 'right' }}>
                              <div style={{ fontSize: '0.85rem', fontWeight: 900, color: '#FDE047' }}>
                                {p.totalQty.toLocaleString('en-IN')} Pcs
                              </div>
                              <div style={{ fontSize: '0.65rem', color: '#94A3B8' }}>
                                {pct}% of dispatch
                              </div>
                            </div>

                            {primaryBillNo && (
                              <button
                                type="button"
                                onClick={() => setExpandedBillNo(primaryBillNo)}
                                style={{
                                  background: 'rgba(255, 255, 255, 0.1)',
                                  border: '1px solid rgba(255, 255, 255, 0.2)',
                                  borderRadius: '6px',
                                  color: '#FFFFFF',
                                  padding: '4px 8px',
                                  fontSize: '0.68rem',
                                  fontWeight: 700,
                                  cursor: 'pointer'
                                }}
                                title="Expand Bill Details Below"
                              >
                                View Bill
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div style={{ padding: '10px 12px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '8px', fontSize: '0.75rem', color: '#94A3B8' }}>
                    Abhi tak is lot ka koi bhi dispatch bill generate nahi hua hai. Poora maal godown mein pending stock hai.
                  </div>
                )}
              </div>
            </div>
          )}
          {isLoading ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748B' }}>
              <RefreshCw style={{ width: '28px', height: '28px', animation: 'spin 1s linear infinite', margin: '0 auto 10px auto', color: '#0284C7' }} />
              <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 600 }}>Streaming Live Dispatch Records from Google Sheets...</p>
            </div>
          ) : filteredBills.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748B' }}>
              <Package style={{ width: '32px', height: '32px', margin: '0 auto 10px auto', color: '#94A3B8' }} />
              <h3 style={{ margin: '0 0 4px 0', fontSize: '0.95rem', fontWeight: 700, color: '#1E293B' }}>
                No Dispatch Bills Found
              </h3>
              <p style={{ margin: 0, fontSize: '0.78rem' }}>
                {searchQuery ? `No records matched "${searchQuery}"` : `No bills recorded for this filter.`}
              </p>
            </div>
          ) : (
            filteredBills.map((b) => {
              const isExpanded = expandedBillNo === b.billNumber;
              return (
                <div
                  key={b.billNumber}
                  style={{
                    background: '#FFFFFF',
                    borderRadius: '14px',
                    border: '1px solid',
                    borderColor: isExpanded ? '#BAE6FD' : '#E2E8F0',
                    boxShadow: isExpanded ? '0 4px 12px rgba(2, 132, 199, 0.08)' : '0 1px 3px rgba(0,0,0,0.03)',
                    overflow: 'hidden',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {/* Bill Card Header */}
                  <div
                    style={{
                      padding: '12px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      background: isExpanded ? '#F0F9FF' : '#FFFFFF',
                      userSelect: 'none'
                    }}
                    onClick={() => setExpandedBillNo(isExpanded ? null : b.billNumber)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div
                        style={{
                          padding: '4px 10px',
                          borderRadius: '8px',
                          background: '#0F172A',
                          color: '#00E5FF',
                          fontWeight: 800,
                          fontSize: '0.75rem',
                          letterSpacing: '0.02em',
                          fontFamily: 'monospace'
                        }}
                      >
                        {b.billNumber}
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: 800, fontSize: '0.88rem', color: '#0F172A' }}>
                            {b.partyName}
                          </span>
                          <span
                            style={{
                              fontSize: '0.65rem',
                              fontWeight: 700,
                              padding: '2px 6px',
                              borderRadius: '6px',
                              background: b.status === 'FINAL' ? '#DCFCE7' : '#FEF3C7',
                              color: b.status === 'FINAL' ? '#15803D' : '#B45309'
                            }}
                          >
                            {b.status}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.72rem', color: '#64748B', marginTop: '2px' }}>
                          <span>📅 {b.billDate}</span>
                          <span>•</span>
                          <span>📦 {b.totalQuantity.toLocaleString('en-IN')} Pcs ({b.totalSets || 0} Sets)</span>
                          <span>•</span>
                          <span>👤 By {b.preparedBy}</span>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAskKyaraForBill(b.billNumber, b.partyName);
                        }}
                        style={{
                          background: 'linear-gradient(135deg, #0284C7 0%, #00E5FF 100%)',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '6px 10px',
                          color: '#0F172A',
                          fontSize: '0.72rem',
                          fontWeight: 800,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px',
                          boxShadow: '0 2px 6px rgba(0, 229, 255, 0.25)'
                        }}
                        title="Ask Kyara AI about this Bill"
                      >
                        <MessageSquare style={{ width: '12px', height: '12px' }} />
                        <span>Ask Kyara</span>
                      </button>

                      <div style={{ color: '#64748B' }}>
                        {isExpanded ? <ChevronUp style={{ width: '18px', height: '18px' }} /> : <ChevronDown style={{ width: '18px', height: '18px' }} />}
                      </div>
                    </div>
                  </div>

                  {/* Expanded Items Table */}
                  {isExpanded && (
                    <div style={{ padding: '0 16px 14px 16px', background: '#FFFFFF' }}>
                      <div style={{ overflowX: 'auto', border: '1px solid #E2E8F0', borderRadius: '10px', marginTop: '6px' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.75rem', textAlign: 'left' }}>
                          <thead>
                            <tr style={{ background: '#F8FAFC', color: '#475569', borderBottom: '1px solid #E2E8F0' }}>
                              <th style={{ padding: '8px 10px', fontWeight: 700 }}>#</th>
                              <th style={{ padding: '8px 10px', fontWeight: 700 }}>Lot No</th>
                              <th style={{ padding: '8px 10px', fontWeight: 700 }}>Barcode</th>
                              <th style={{ padding: '8px 10px', fontWeight: 700 }}>Brand</th>
                              <th style={{ padding: '8px 10px', fontWeight: 700 }}>Garment / Style</th>
                              <th style={{ padding: '8px 10px', fontWeight: 700 }}>Sets</th>
                              <th style={{ padding: '8px 10px', fontWeight: 700, textAlign: 'right' }}>Total Pcs</th>
                              <th style={{ padding: '8px 10px', fontWeight: 700, textAlign: 'right' }}>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {b.items && b.items.length > 0 ? (
                              b.items.map((it, idx) => (
                                <tr key={idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                                  <td style={{ padding: '8px 10px', color: '#94A3B8' }}>{idx + 1}</td>
                                  <td style={{ padding: '8px 10px', fontWeight: 800, color: '#0F172A' }}>{it.lotNumber}</td>
                                  <td style={{ padding: '8px 10px', fontFamily: 'monospace', color: '#0284C7' }}>{it.barcode}</td>
                                  <td style={{ padding: '8px 10px', fontWeight: 700, color: '#334155' }}>{it.brand}</td>
                                  <td style={{ padding: '8px 10px', color: '#475569' }}>{it.itemName}</td>
                                  <td style={{ padding: '8px 10px', color: '#64748B' }}>{it.sets} (x{it.pcsPerSet})</td>
                                  <td style={{ padding: '8px 10px', fontWeight: 800, color: '#0F172A', textAlign: 'right' }}>
                                    {it.totalQty.toLocaleString('en-IN')} Pcs
                                  </td>
                                  <td style={{ padding: '8px 10px', textAlign: 'right' }}>
                                    <button
                                      type="button"
                                      onClick={() => handleAskKyaraForLot(it.lotNumber)}
                                      style={{
                                        background: '#F1F5F9',
                                        border: '1px solid #CBD5E1',
                                        borderRadius: '6px',
                                        padding: '3px 7px',
                                        fontSize: '0.68rem',
                                        fontWeight: 700,
                                        color: '#334155',
                                        cursor: 'pointer'
                                      }}
                                    >
                                      Lot History
                                    </button>
                                  </td>
                                </tr>
                              ))
                            ) : (
                              <tr>
                                <td colSpan="8" style={{ padding: '16px', textAlign: 'center', color: '#94A3B8' }}>
                                  No item breakdown records attached to this bill.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>

                      {/* Driver & Vehicle info footer if attached */}
                      {(b.driverName || b.driverVehicle) && (
                        <div
                          style={{
                            marginTop: '10px',
                            padding: '8px 12px',
                            background: '#F8FAFC',
                            borderRadius: '8px',
                            fontSize: '0.72rem',
                            color: '#475569',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px'
                          }}
                        >
                          <span>🚛 <strong>Vehicle:</strong> {b.driverVehicle || 'N/A'}</span>
                          <span>👤 <strong>Driver:</strong> {b.driverName || 'N/A'}</span>
                          {b.driverContact && <span>📞 <strong>Contact:</strong> {b.driverContact}</span>}
                          <span>🎫 <strong>Gatepass:</strong> {b.gatepassStatus}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Drivers Directory Footer Strip */}
        <div
          style={{
            padding: '10px 18px',
            background: '#FFFFFF',
            borderTop: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.72rem',
            color: '#64748B'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldCheck style={{ width: '14px', height: '14px', color: '#10B981' }} />
            <span>Active Transporters:</span>
            {drivers.slice(0, 3).map((d, i) => (
              <span key={i} style={{ background: '#F1F5F9', padding: '2px 8px', borderRadius: '6px', fontWeight: 600, color: '#334155' }}>
                {d.name} ({d.vehicle})
              </span>
            ))}
            {drivers.length > 3 && (
              <span style={{ color: '#0284C7', fontWeight: 700 }}>+{drivers.length - 3} more</span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#0284C7', fontWeight: 700 }}>
            <Sparkles style={{ width: '13px', height: '13px' }} />
            <span>Powered by Factory Suite Pro Dispatch AI</span>
          </div>
        </div>
      </div>
    </div>
  );
}

