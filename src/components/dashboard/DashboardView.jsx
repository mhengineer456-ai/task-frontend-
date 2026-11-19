                                                                                                              import React, { useState, useMemo } from 'react';
import { useTaskContext } from '../../context/TaskContext';
import { PriorityPieChart, DepartmentBarChart } from './AnalyticsCharts';
import { formatDate, isDueToday, isOverdue, getTimeAgo } from '../../utils/dateUtils';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  AlertCircle,
  Calendar,
  TrendingUp,
  Activity,
  Layers,
  Plus,
  Sparkles,
  ListTodo,
  Zap,
  Check,
  X,
  ShieldCheck,
  Search,
  LayoutGrid,
  List
} from 'lucide-react';

export default function DashboardView() {
  const {
    tasks,
    departments,
    auditLogs,
    setSelectedTaskId,
    setIsCreateModalOpen,
    activeUser,
    isMDLevel,
    eaDailyTasks,
    eaMeetings,
    toggleEaDailyTask,
    setActiveView,
    isMobileView
  } = useTaskContext();

  const [routineFilter, setRoutineFilter] = useState('all'); // 'all' | 'pending' | 'completed'
  const [routineSearch, setRoutineSearch] = useState('');
  const [routineViewMode, setRoutineViewMode] = useState('grid'); // 'grid' | 'grouped'

  const dailyTasks = eaDailyTasks || [];
  const meetings = eaMeetings || [];
  const completedDailyCount = dailyTasks.filter(t => t.completed).length;
  const totalDailyCount = dailyTasks.length;
  const pendingDailyCount = totalDailyCount - completedDailyCount;
  const eaCompliancePercentage = totalDailyCount > 0 ? Math.round((completedDailyCount / totalDailyCount) * 100) : 100;

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'Completed' || t.status === 'Approved').length;
  const inProgressTasks = tasks.filter(t => t.status === 'In Progress' || t.status === 'Review').length;
  const dueTodayTasks = tasks.filter(t => isDueToday(t.dueDate));
  const overdueTasks = tasks.filter(t => isOverdue(t.dueDate, t.status));
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const totalEstimated = tasks.reduce((sum, t) => sum + (t.estimatedHours || 0), 0);
  const totalActual = tasks.reduce((sum, t) => sum + (t.actualHours || 0), 0);

  const upcomingDeadlines = tasks
    ? [...tasks]
      .filter(t => t.status !== 'Completed' && t.status !== 'Approved' && t.status !== 'Cancelled')
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5)
    : [];

  const getTaskPhaseInfo = (timeSlot = '') => {
    const t = String(timeSlot || '').trim().toUpperCase();
    if (t.includes('09:30') || t.includes('10:15') || t.includes('09:00') || t.includes('10:00')) {
      return {
        id: 'morning',
        name: 'Morning Shift & Lean Audits',
        timeRange: '09:30 AM - 10:15 AM',
        accentColor: '#0284c7',
        badgeBg: '#eff6ff',
        badgeBorder: '#bfdbfe'
      };
    }
    if (t.includes('11:00') || t.includes('11:20')) {
      return {
        id: 'fabric_dyeing',
        name: 'Fabric & Dyeing Reconciliation',
        timeRange: '11:00 AM - 11:20 AM',
        accentColor: '#7c3aed',
        badgeBg: '#f5f3ff',
        badgeBorder: '#ddd6fe'
      };
    }
    if (t.includes('12:20') || t.includes('12:00') || t.includes('01:00') || t.includes('1:00')) {
      return {
        id: 'production_challans',
        name: 'Challan & Production Reconciliation',
        timeRange: '12:20 PM',
        accentColor: '#d97706',
        badgeBg: '#fffbeb',
        badgeBorder: '#fde68a'
      };
    }
    if (t.includes('2:00') || t.includes('02:00') || t.includes('03:00') || t.includes('3:00')) {
      return {
        id: 'accessories_stitching',
        name: 'Accessories & Stitching Operations',
        timeRange: '02:00 PM',
        accentColor: '#059669',
        badgeBg: '#ecfdf5',
        badgeBorder: '#a7f3d0'
      };
    }
    return {
      id: 'general_routine',
      name: 'General Operational Routine',
      timeRange: timeSlot || 'Daily Routine',
      accentColor: '#475569',
      badgeBg: '#f8fafc',
      badgeBorder: '#cbd5e1'
    };
  };

  const filteredDailyTasks = useMemo(() => {
    return dailyTasks.filter(item => {
      const titleMatches = (item.title || '').toLowerCase().includes(routineSearch.toLowerCase());
      const slotMatches = (item.timeSlot || '').toLowerCase().includes(routineSearch.toLowerCase());
      const matchesSearch = !routineSearch || titleMatches || slotMatches;

      const matchesStatus =
        routineFilter === 'all' ? true :
          routineFilter === 'completed' ? Boolean(item.completed) :
            !item.completed;

      return matchesSearch && matchesStatus;
    });
  }, [dailyTasks, routineSearch, routineFilter]);

  const groupedDailyTasks = useMemo(() => {
    const groupOrder = ['morning', 'fabric_dyeing', 'production_challans', 'accessories_stitching', 'general_routine'];
    const groups = {};
    filteredDailyTasks.forEach(item => {
      const phase = getTaskPhaseInfo(item.timeSlot);
      if (!groups[phase.id]) {
        groups[phase.id] = {
          info: phase,
          tasks: []
        };
      }
      groups[phase.id].tasks.push(item);
    });
    return groupOrder
      .filter(id => Boolean(groups[id]))
      .map(id => groups[id]);
  }, [filteredDailyTasks]);

  return (
    <div className="view-container" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Welcome Hero Banner */}
      <div
        className="glass-panel dashboard-hero-banner"
        style={{
          position: 'relative',
          padding: '1.75rem 2rem',
          borderRadius: '22px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1.25rem',
          background: 'linear-gradient(135deg, #1e40af 0%, #2563eb 48%, #0284c7 100%)',
          border: '1px solid rgba(255, 255, 255, 0.25)',
          color: '#ffffff',
          boxShadow: '0 12px 32px -4px rgba(37, 99, 235, 0.28)',
          overflow: 'hidden'
        }}
      >
        {/* Subtle decorative glowing glass bubbles */}
        <div
          style={{
            position: 'absolute',
            right: '-30px',
            top: '-40px',
            width: '220px',
            height: '220px',
            background: 'radial-gradient(circle, rgba(255, 255, 255, 0.22) 0%, transparent 65%)',
            borderRadius: '50%',
            pointerEvents: 'none'
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: '35%',
            bottom: '-60px',
            width: '180px',
            height: '180px',
            background: 'radial-gradient(circle, rgba(255, 255, 255, 0.12) 0%, transparent 65%)',
            borderRadius: '50%',
            pointerEvents: 'none'
          }}
        />

        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.45rem', flexWrap: 'wrap' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.72rem',
                fontWeight: 800,
                background: 'rgba(255, 255, 255, 0.22)',
                color: '#ffffff',
                padding: '4px 12px',
                borderRadius: '99px',
                border: '1px solid rgba(255, 255, 255, 0.35)',
                letterSpacing: '0.04em',
                textTransform: 'uppercase'
              }}
            >
              <Zap style={{ width: '13px', height: '13px', color: '#fef08a' }} />
              Executive Dashboard
            </span>
            <span style={{ fontSize: '0.78rem', color: '#e0e7ff', fontWeight: 600 }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </span>
          </div>

          <h2 style={{ fontSize: '1.65rem', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em', margin: 0 }}>
            Welcome back, {activeUser?.name || 'Workspace Leader'}!
          </h2>
          <p style={{ fontSize: '0.88rem', color: '#e0e7ff', marginTop: '0.35rem', fontWeight: 500, maxWidth: '640px', lineHeight: 1.4 }}>
            Here is your live enterprise snapshot across projects, team workloads, and routine deliverables.
          </p>
        </div>

        <div style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="btn"
            style={{
              background: '#ffffff',
              color: '#2563eb',
              fontWeight: 800,
              padding: '0.65rem 1.35rem',
              borderRadius: '14px',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12)',
              border: 'none',
              transition: 'all 0.2s ease',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Plus style={{ width: '16px', height: '16px', color: '#2563eb' }} />
            <span>Create New Task</span>
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Quick Action Chips Bar */}
      <div className="mobile-quick-chips-bar" style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px', scrollbarWidth: 'none' }}>
        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="quick-action-chip brand-chip"
        >
          <Plus style={{ width: '14px', height: '14px' }} />
          <span>New Task</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveView('chat')}
          className="quick-action-chip ai-chip"
        >
          <Sparkles style={{ width: '14px', height: '14px' }} />
          <span>Ask PulseBot</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveView('mytasks')}
          className="quick-action-chip neutral-chip"
        >
          <ListTodo style={{ width: '14px', height: '14px' }} />
          <span>My Tasks ({tasks.filter(t => t.assigneeId === activeUser?.id).length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveView('approvals')}
          className="quick-action-chip warning-chip"
        >
          <CheckCircle2 style={{ width: '14px', height: '14px' }} />
          <span>Approvals ({tasks.filter(t => t.status === 'Review').length})</span>
        </button>
      </div>

      {/* EA Daily Routine Performance & Compliance Card (MD Live Monitor) */}
      {(isMDLevel || activeUser?.role === 'Admin' || activeUser?.role === 'EA' || activeUser?.role === 'MD') && (
        <div
          className="glass-panel"
          style={{
            padding: '1.4rem',
            background: 'var(--bg-panel)',
            border: '1.5px solid var(--border-color)',
            borderRadius: '20px',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.04)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem'
          }}
        >
          {/* Card Header & Live MD Progress */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
              <div style={{ position: 'relative' }}>
                <img
                  src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80"
                  alt="Rachel Green (EA)"
                  style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover', border: '2.5px solid #0284c7' }}
                />
                <span
                  style={{
                    position: 'absolute',
                    bottom: '0',
                    right: '0',
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    background: '#16a34a',
                    border: '2px solid #ffffff'
                  }}
                  title="Active on factory line"
                />
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <ShieldCheck style={{ width: '18px', height: '18px', color: '#0284c7' }} />
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.01em' }}>
                      EA Daily Routine Compliance Card
                    </h3>
                  </div>
                  <span
                    style={{
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      background: 'linear-gradient(135deg, #0284c7, #2563eb)',
                      color: '#ffffff',
                      padding: '3px 10px',
                      borderRadius: '99px',
                      boxShadow: '0 2px 6px rgba(2, 132, 199, 0.25)'
                    }}
                  >
                    Rachel Green (EA)
                  </span>
                  <span
                    style={{
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      background: '#f1f5f9',
                      color: '#475569',
                      padding: '2px 8px',
                      borderRadius: '6px',
                      border: '1px solid #e2e8f0'
                    }}
                  >
                    MD Monitor
                  </span>
                </div>
                <p style={{ fontSize: '0.78rem', color: '#64748b', margin: '3px 0 0 0', fontWeight: 500 }}>
                  Real-time MD monitor tracking EA daily operational compliance and factory execution lines.
                </p>
              </div>
            </div>

            {/* Live Progress Bar & Status Pill */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>Daily Sign-off:</span>
                  <span style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                    {completedDailyCount} / {totalDailyCount}
                  </span>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      padding: '2px 8px',
                      borderRadius: '99px',
                      background: eaCompliancePercentage >= 80 ? '#dcfce7' : '#eff6ff',
                      color: eaCompliancePercentage >= 80 ? '#15803d' : '#0284c7'
                    }}
                  >
                    {eaCompliancePercentage}% Done
                  </span>
                </div>
                <div style={{ width: '180px', height: '7px', background: '#e2e8f0', borderRadius: '99px', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${eaCompliancePercentage}%`,
                      height: '100%',
                      background: eaCompliancePercentage >= 80 ? 'linear-gradient(90deg, #10b981, #06b6d4)' : 'linear-gradient(90deg, #3b82f6, #0284c7)',
                      borderRadius: '99px',
                      transition: 'width 0.4s ease'
                    }}
                  />
                </div>
              </div>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.78rem',
                  fontWeight: 800,
                  padding: '6px 14px',
                  borderRadius: '99px',
                  background: eaCompliancePercentage >= 80 ? '#dcfce7' : '#fef3c7',
                  color: eaCompliancePercentage >= 80 ? '#15803d' : '#92400e',
                  border: eaCompliancePercentage >= 80 ? '1px solid #86efac' : '1px solid #fde68a'
                }}
              >
                {eaCompliancePercentage >= 80 ? (
                  <>
                    <CheckCircle2 style={{ width: '14px', height: '14px', color: '#16a34a' }} />
                    <span>On Track</span>
                  </>
                ) : (
                  <>
                    <AlertCircle style={{ width: '14px', height: '14px', color: '#d97706' }} />
                    <span>Action Pending ({pendingDailyCount} Left)</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Interactive Filter Toolbar */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
              paddingTop: '0.5rem',
              borderTop: '1px solid #f1f5f9'
            }}
          >
            {/* Filter Tabs */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setRoutineFilter('all')}
                style={{
                  padding: '5px 12px',
                  borderRadius: '8px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: '1px solid',
                  transition: 'all 0.15s ease',
                  background: routineFilter === 'all' ? '#0284c7' : '#f8fafc',
                  color: routineFilter === 'all' ? '#ffffff' : '#475569',
                  borderColor: routineFilter === 'all' ? '#0284c7' : '#e2e8f0'
                }}
              >
                All Routines ({totalDailyCount})
              </button>

              <button
                type="button"
                onClick={() => setRoutineFilter('pending')}
                style={{
                  padding: '5px 12px',
                  borderRadius: '8px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: '1px solid',
                  transition: 'all 0.15s ease',
                  background: routineFilter === 'pending' ? '#d97706' : '#fffbeb',
                  color: routineFilter === 'pending' ? '#ffffff' : '#b45309',
                  borderColor: routineFilter === 'pending' ? '#d97706' : '#fde68a'
                }}
              >
                Pending ({pendingDailyCount})
              </button>

              <button
                type="button"
                onClick={() => setRoutineFilter('completed')}
                style={{
                  padding: '5px 12px',
                  borderRadius: '8px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: '1px solid',
                  transition: 'all 0.15s ease',
                  background: routineFilter === 'completed' ? '#16a34a' : '#f0fdf4',
                  color: routineFilter === 'completed' ? '#ffffff' : '#15803d',
                  borderColor: routineFilter === 'completed' ? '#16a34a' : '#bbf7d0'
                }}
              >
                Completed ({completedDailyCount})
              </button>
            </div>

            {/* Search and View Switcher */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  padding: '4px 10px',
                  minWidth: '200px'
                }}
              >
                <Search style={{ width: '13px', height: '13px', color: '#94a3b8' }} />
                <input
                  type="text"
                  value={routineSearch}
                  onChange={(e) => setRoutineSearch(e.target.value)}
                  placeholder="Search routine tasks..."
                  style={{
                    border: 'none',
                    background: 'transparent',
                    fontSize: '0.75rem',
                    outline: 'none',
                    width: '100%',
                    color: 'var(--text-primary)'
                  }}
                />
                {routineSearch && (
                  <button
                    onClick={() => setRoutineSearch('')}
                    style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#94a3b8', padding: 0, display: 'flex', alignItems: 'center' }}
                    title="Clear search"
                  >
                    <X style={{ width: '12px', height: '12px' }} />
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', background: '#f1f5f9', borderRadius: '8px', padding: '2px', border: '1px solid #e2e8f0' }}>
                <button
                  type="button"
                  onClick={() => setRoutineViewMode('grid')}
                  title="Grid view"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    border: 'none',
                    cursor: 'pointer',
                    background: routineViewMode === 'grid' ? '#ffffff' : 'transparent',
                    color: routineViewMode === 'grid' ? '#0284c7' : '#64748b',
                    boxShadow: routineViewMode === 'grid' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
                  }}
                >
                  <LayoutGrid style={{ width: '12px', height: '12px' }} />
                  <span>Grid</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRoutineViewMode('grouped')}
                  title="Group by factory shifts"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    border: 'none',
                    cursor: 'pointer',
                    background: routineViewMode === 'grouped' ? '#ffffff' : 'transparent',
                    color: routineViewMode === 'grouped' ? '#0284c7' : '#64748b',
                    boxShadow: routineViewMode === 'grouped' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
                  }}
                >
                  <List style={{ width: '12px', height: '12px' }} />
                  <span>By Shift</span>
                </button>
              </div>
            </div>
          </div>

          {/* Render Daily Routine Tasks */}
          {filteredDailyTasks.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '2.5rem 1rem',
                background: '#f8fafc',
                borderRadius: '14px',
                border: '1px dashed #cbd5e1'
              }}
            >
              <Clock style={{ width: '28px', height: '28px', color: '#94a3b8', margin: '0 auto 0.5rem auto' }} />
              <p style={{ fontSize: '0.875rem', fontWeight: 700, color: '#475569', margin: 0 }}>
                No routine tasks match your current criteria
              </p>
              <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>
                Try clearing your search query or switching the status filter tab.
              </p>
            </div>
          ) : routineViewMode === 'grid' ? (
            <div
              className="ea-routine-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
                gap: '0.85rem'
              }}
            >
              {filteredDailyTasks.map(t => {
                const phase = getTaskPhaseInfo(t.timeSlot);
                return (
                  <div
                    key={t.id}
                    onClick={() => toggleEaDailyTask && toggleEaDailyTask(t.id)}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      background: t.completed ? 'rgba(34, 197, 94, 0.12)' : 'var(--bg-card)',
                      padding: '0.85rem 1rem',
                      borderRadius: '14px',
                      border: t.completed ? '1.5px solid rgba(34, 197, 94, 0.4)' : '1.5px solid var(--border-color)',
                      boxShadow: t.completed ? '0 2px 8px rgba(22, 163, 74, 0.08)' : 'var(--shadow-sm)',
                      cursor: 'pointer',
                      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                      position: 'relative'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 6px 18px rgba(0, 0, 0, 0.12)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'none';
                      e.currentTarget.style.boxShadow = t.completed ? '0 2px 8px rgba(22, 163, 74, 0.08)' : 'var(--shadow-sm)';
                    }}
                  >
                    <div>
                      {/* Card Top: Time slot badge & Circular Checkbox */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.65rem' }}>
                        <div
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '0.68rem',
                            fontWeight: 800,
                            padding: '3px 8px',
                            borderRadius: '6px',
                            background: t.completed ? 'rgba(34, 197, 94, 0.18)' : phase.badgeBg,
                            color: t.completed ? '#16a34a' : phase.accentColor,
                            border: `1px solid ${t.completed ? 'rgba(34, 197, 94, 0.35)' : phase.badgeBorder}`
                          }}
                        >
                          <Clock style={{ width: '10px', height: '10px' }} />
                          <span>{t.timeSlot}</span>
                        </div>

                        {/* Interactive Circle Checkbox */}
                        <div
                          role="checkbox"
                          aria-checked={t.completed}
                          style={{
                            width: '22px',
                            height: '22px',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: t.completed ? '#16a34a' : 'var(--bg-card)',
                            border: t.completed ? '2px solid #16a34a' : '2px solid var(--border-color)',
                            transition: 'all 0.15s ease',
                            flexShrink: 0
                          }}
                        >
                          {t.completed && <Check style={{ width: '13px', height: '13px', color: '#ffffff', strokeWidth: 3 }} />}
                        </div>
                      </div>

                      {/* Card Title */}
                      <div
                        style={{
                          fontSize: '0.8125rem',
                          fontWeight: 700,
                          color: t.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                          lineHeight: '1.35',
                          marginBottom: '0.65rem',
                          textDecoration: t.completed ? 'line-through' : 'none',
                          opacity: t.completed ? 0.75 : 1
                        }}
                      >
                        {t.title}
                      </div>
                    </div>

                    {/* Card Footer */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingTop: '0.5rem',
                        borderTop: t.completed ? '1px dashed rgba(34, 197, 94, 0.3)' : '1px dashed var(--border-color)'
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          color: t.completed ? '#16a34a' : '#d97706'
                        }}
                      >
                        {t.completed ? (
                          <>
                            <CheckCircle2 style={{ width: '12px', height: '12px' }} />
                            <span>Done</span>
                          </>
                        ) : (
                          <>
                            <Clock style={{ width: '12px', height: '12px' }} />
                            <span>Pending</span>
                          </>
                        )}
                      </span>

                      <span style={{ fontSize: '0.62rem', color: '#94a3b8', fontWeight: 600 }}>
                        {t.completed ? (t.completedAt ? getTimeAgo(t.completedAt) : 'Signed off') : 'Click to complete'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Grouped View by Factory Shifts */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {groupedDailyTasks.map(group => (
                <div
                  key={group.info.id}
                  style={{
                    background: 'var(--bg-secondary)',
                    borderRadius: '16px',
                    padding: '1rem',
                    border: '1px solid var(--border-color)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span
                        style={{
                          width: '10px',
                          height: '10px',
                          borderRadius: '50%',
                          background: group.info.accentColor
                        }}
                      />
                      <h4 style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                        {group.info.name}
                      </h4>
                      <span
                        style={{
                          fontSize: '0.68rem',
                          fontWeight: 800,
                          padding: '2px 8px',
                          borderRadius: '6px',
                          background: group.info.badgeBg,
                          color: group.info.accentColor,
                          border: `1px solid ${group.info.badgeBorder}`
                        }}
                      >
                        {group.info.timeRange}
                      </span>
                    </div>

                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                      {group.tasks.filter(x => x.completed).length} / {group.tasks.length} Signed Off
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
                      gap: '0.75rem'
                    }}
                  >
                    {group.tasks.map(t => (
                      <div
                        key={t.id}
                        onClick={() => toggleEaDailyTask && toggleEaDailyTask(t.id)}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          background: t.completed ? 'rgba(34, 197, 94, 0.12)' : 'var(--bg-card)',
                          padding: '0.85rem 1rem',
                          borderRadius: '12px',
                          border: t.completed ? '1.5px solid rgba(34, 197, 94, 0.4)' : '1.5px solid var(--border-color)',
                          boxShadow: 'var(--shadow-sm)',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                          <span style={{ fontSize: '0.68rem', fontWeight: 800, color: group.info.accentColor }}>
                            {t.timeSlot}
                          </span>
                          <div
                            style={{
                              width: '20px',
                              height: '20px',
                              borderRadius: '50%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              background: t.completed ? '#16a34a' : 'var(--bg-card)',
                              border: t.completed ? '2px solid #16a34a' : '2px solid var(--border-color)'
                            }}
                          >
                            {t.completed && <Check style={{ width: '12px', height: '12px', color: '#ffffff', strokeWidth: 3 }} />}
                          </div>
                        </div>

                        <div
                          style={{
                            fontSize: '0.8rem',
                            fontWeight: 700,
                            color: t.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                            lineHeight: '1.3',
                            marginBottom: '0.5rem',
                            textDecoration: t.completed ? 'line-through' : 'none',
                            opacity: t.completed ? 0.75 : 1
                          }}
                        >
                          {t.title}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.4rem', borderTop: '1px dashed var(--border-color)' }}>
                          <span style={{ fontSize: '0.65rem', fontWeight: 700, color: t.completed ? '#16a34a' : '#d97706' }}>
                            {t.completed ? 'Completed' : 'Pending'}
                          </span>
                          <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>
                            {t.completed ? 'Signed off' : 'Click to toggle'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 6 Core Metric Cards */}
      <div className="grid grid-cols-6 lg-grid-cols-3 sm-grid-cols-2 mobile-metrics-grid" style={{ gap: '0.85rem' }}>
        {/* Total Tasks */}
        <div className="glass-card" style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderRadius: '18px', borderTop: '3px solid #2563eb' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>Total Tasks</span>
            <div style={{ width: '38px', height: '38px', borderRadius: '12px', background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)', border: '1px solid #bfdbfe', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Layers style={{ width: '18px', height: '18px' }} />
            </div>
          </div>
          <div style={{ marginTop: '0.75rem' }}>
            <span style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', display: 'block' }}>{totalTasks}</span>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '3px' }}>Across 6 depts</p>
          </div>
        </div>

        {/* Due Today */}
        <div className="glass-card" style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderRadius: '18px', borderTop: '3px solid #0284c7' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>Due Today</span>
            <div style={{ width: '38px', height: '38px', borderRadius: '12px', background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)', border: '1px solid #bae6fd', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Calendar style={{ width: '18px', height: '18px' }} />
            </div>
          </div>
          <div style={{ marginTop: '0.75rem' }}>
            <span style={{ fontSize: '1.65rem', fontWeight: 800, color: '#0284c7', letterSpacing: '-0.02em', display: 'block' }}>{dueTodayTasks.length}</span>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '3px' }}>Needs focus today</p>
          </div>
        </div>

        {/* Overdue */}
        <div className="glass-card" style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderRadius: '18px', borderTop: '3px solid #f43f5e' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>Overdue</span>
            <div style={{ width: '38px', height: '38px', borderRadius: '12px', background: 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%)', border: '1px solid #fecdd3', color: '#f43f5e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <AlertTriangle style={{ width: '18px', height: '18px' }} />
            </div>
          </div>
          <div style={{ marginTop: '0.75rem' }}>
            <span style={{ fontSize: '1.65rem', fontWeight: 800, color: '#f43f5e', letterSpacing: '-0.02em', display: 'block' }}>{overdueTasks.length}</span>
            <p style={{ fontSize: '0.72rem', color: '#f43f5e', fontWeight: 600, marginTop: '3px' }}>Action required</p>
          </div>
        </div>

        {/* In Progress */}
        <div className="glass-card" style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderRadius: '18px', borderTop: '3px solid #8b5cf6' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>In Progress</span>
            <div style={{ width: '38px', height: '38px', borderRadius: '12px', background: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)', border: '1px solid #ddd6fe', color: '#8b5cf6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Clock style={{ width: '18px', height: '18px' }} />
            </div>
          </div>
          <div style={{ marginTop: '0.75rem' }}>
            <span style={{ fontSize: '1.65rem', fontWeight: 800, color: '#8b5cf6', letterSpacing: '-0.02em', display: 'block' }}>{inProgressTasks}</span>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '3px' }}>Active execution</p>
          </div>
        </div>

        {/* Completion % */}
        <div className="glass-card" style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderRadius: '18px', borderTop: '3px solid #10b981' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>Completion</span>
            <div style={{ width: '38px', height: '38px', borderRadius: '12px', background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)', border: '1px solid #a7f3d0', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <TrendingUp style={{ width: '18px', height: '18px' }} />
            </div>
          </div>
          <div style={{ marginTop: '0.75rem' }}>
            <span style={{ fontSize: '1.65rem', fontWeight: 800, color: '#10b981', letterSpacing: '-0.02em', display: 'block' }}>{completionRate}%</span>
            <div style={{ width: '100%', background: '#e2e8f0', borderRadius: '99px', height: '6px', marginTop: '8px', overflow: 'hidden' }}>
              <div style={{ background: 'linear-gradient(90deg, #10b981, #06b6d4)', height: '100%', width: `${completionRate}%`, borderRadius: '99px', transition: 'width 0.5s ease' }}></div>
            </div>
          </div>
        </div>

        {/* Time Logged */}
        <div className="glass-card" style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderRadius: '18px', borderTop: '3px solid #f59e0b' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>Time Logged</span>
            <div style={{ width: '38px', height: '38px', borderRadius: '12px', background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)', border: '1px solid #fde68a', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Activity style={{ width: '18px', height: '18px' }} />
            </div>
          </div>
          <div style={{ marginTop: '0.75rem' }}>
            <span style={{ fontSize: '1.65rem', fontWeight: 800, color: '#d97706', letterSpacing: '-0.02em', display: 'block' }}>
              {(Math.round(totalActual * 10) / 10).toFixed(1)}h
            </span>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '3px' }}>vs {totalEstimated}h est.</p>
          </div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-2 lg-grid-cols-1" style={{ gap: '1.5rem' }}>
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <h3 style={{ fontSize: '0.875rem', fontWeight: 800 }}>Priority Breakdown</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Task volume sorted by severity levels</p>
            </div>
            <span className="badge badge-brand">Live</span>
          </div>
          <PriorityPieChart tasks={tasks} />
        </div>

        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <h3 style={{ fontSize: '0.875rem', fontWeight: 800 }}>Department Workload Distribution</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Task state progress across teams</p>
            </div>
            <span className="badge badge-brand">Live</span>
          </div>
          <DepartmentBarChart tasks={tasks} departments={departments} />
        </div>
      </div>

      {/* Bottom Row: Deadlines & Activity Stream */}
      <div className="grid grid-cols-3 lg-grid-cols-1" style={{ gap: '1.5rem' }}>
        <div className="glass-panel" style={{ padding: '1.25rem', gridColumn: 'span 2' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <h3 style={{ fontSize: '0.875rem', fontWeight: 800 }}>Upcoming & Critical Deadlines</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tasks requiring immediate focus</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {upcomingDeadlines.map(t => {
              const late = isOverdue(t.dueDate, t.status);
              return (
                <div
                  key={t.id}
                  onClick={() => setSelectedTaskId(t.id)}
                  className="glass-card glass-card-hover"
                  style={{ padding: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span className="badge badge-brand" style={{ fontFamily: 'monospace' }}>{t.id}</span>
                    <div>
                      <h4 style={{ fontSize: '0.8125rem', fontWeight: 800, color: 'var(--text-primary)' }}>{t.title}</h4>
                      <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                        <span>{t.department}</span>
                        <span>|</span>
                        <span>{t.status}</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 800, color: late ? 'var(--color-danger)' : 'var(--text-secondary)' }}>
                      {formatDate(t.dueDate)}
                    </span>
                    <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{t.priority} Priority</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Activity Feed */}
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 800 }}>Recent Activity</h3>
            <Activity style={{ width: '16px', height: '16px', color: 'var(--text-muted)' }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', maxHeight: '320px', overflowY: 'auto' }}>
            {auditLogs.slice(0, 7).map(log => (
              <div key={log.id} style={{ display: 'flex', gap: '0.75rem', fontSize: '0.75rem' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--brand-primary)', marginTop: '6px', flexShrink: 0 }}></div>
                <div>
                  <p style={{ color: 'var(--text-secondary)', fontWeight: 500, lineHeight: '1.3' }}>{log.details}</p>
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '2px', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                    <span>{log.user}</span>
                    <span>|</span>
                    <span>{getTimeAgo(log.timestamp)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
