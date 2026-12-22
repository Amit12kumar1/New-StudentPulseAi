import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ReferenceLine
} from 'recharts';
import {
  ArrowRight,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  FileCheck2,
  Milestone,
  FolderGit2,
  TrendingUp,
  TrendingDown,
  Target,
  Activity,
  ChevronRight
} from 'lucide-react';
import api from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const THRESHOLD = 60;

const buildOfflinePreview = (user) => ({
  student_name: user?.name || 'Guest User',
  user_type: user?.user_type || 'student',
  target_role: 'Full Stack Developer',
  career_readiness_score: 64,
  total_skills: 5,
  verified_skills: 3,
  assessments_completed: 2,
  average_assessment_score: 72,
  projects_count: 2,
  roadmap_progress_percentage: 55,
  available_roles: ['Full Stack Developer', 'Java Developer', 'Python Developer', 'Data Scientist', 'AI/ML Engineer'],
  radar_data: [
    { subject: 'Programming', score: 78 },
    { subject: 'Web Dev', score: 68 },
    { subject: 'Backend Dev', score: 54 },
    { subject: 'Database', score: 72 },
    { subject: 'Core CS', score: 64 },
    { subject: 'AI / ML', score: 42 },
  ],
  readiness_breakdown: [
    { metric: 'Skills', score: 19, max: 25, pct: 76 },
    { metric: 'Assessments', score: 18, max: 25, pct: 72 },
    { metric: 'Roadmap', score: 11, max: 20, pct: 55 },
    { metric: 'Projects', score: 12, max: 20, pct: 60 },
    { metric: 'Interviews', score: 4, max: 10, pct: 40 },
  ],
  assessment_trend: [
    { label: '#1 Java', category: 'Programming Skills', score: 66, date: 'Day 1' },
    { label: '#2 SQL', category: 'Database Management', score: 78, date: 'Day 3' },
  ],
  gap_history_trend: [],
  recommended_next_action: {
    title: 'Complete a mock technical interview to boost your readiness',
    description: 'Practice role-specific questions with instant feedback.',
    action_url: '/interview',
    action_text: 'Start Drill',
  },
  is_offline_preview: true,
});

const CustomTooltip = ({ active, payload, label, isDark, green, red }) => {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0];
  const val = Number(item.value ?? 0);
  const ok = val >= THRESHOLD;
  const c = ok ? green : red;
  return (
    <div
      className="rounded-xl px-4 py-3 border min-w-[180px]"
      style={{
        backgroundColor: isDark ? '#151B23' : '#FFFFFF',
        borderColor: ok ? (isDark ? 'rgba(74,222,128,0.45)' : '#86EFAC') : (isDark ? 'rgba(248,113,113,0.45)' : '#FCA5A5'),
        boxShadow: isDark ? '0 14px 30px rgba(0,0,0,0.55)' : '0 12px 28px rgba(17,24,39,0.12)',
      }}
    >
      <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: isDark ? '#9AA5B4' : '#6B7280' }}>
        {label}
      </p>
      <div className="flex items-baseline justify-between gap-4 mt-1">
        <span className="font-mono text-2xl font-bold tabular" style={{ color: c }}>
          {val}%
        </span>
        <span
          className="text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{
            backgroundColor: ok ? (isDark ? 'rgba(34,197,94,0.18)' : '#DCFCE7') : (isDark ? 'rgba(248,113,113,0.18)' : '#FEE2E2'),
            color: c,
          }}
        >
          {ok ? 'Strong' : 'Needs Work'}
        </span>
      </div>
      {item.payload?.detail && (
        <p className="text-xs mt-1.5" style={{ color: isDark ? '#CBD5E1' : '#4B5563' }}>
          {item.payload.detail}
        </p>
      )}
    </div>
  );
};

const DashboardPage = () => {
  const { isDark } = useTheme();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [updatingRole, setUpdatingRole] = useState(false);
  const [chartTab, setChartTab] = useState('overview');
  const [lastUpdated, setLastUpdated] = useState(null);
  const [secondsAgo, setSecondsAgo] = useState(0);

  const fetchDashboard = useCallback(async (silent = false) => {
    if (!silent) setError('');
    if (silent) setRefreshing(true);
    const isLocalGuest = localStorage.getItem('studentpulse_token') === 'local_guest';
    if (isLocalGuest) {
      setData(buildOfflinePreview(user));
      setLastUpdated(Date.now());
      setSecondsAgo(0);
      setLoading(false);
      setRefreshing(false);
      return;
    }
    try {
      const res = await api.get('/dashboard/summary');
      setData(res.data);
      setLastUpdated(Date.now());
      setSecondsAgo(0);
    } catch {
      if (!silent) setError('Failed to load readiness view. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    fetchDashboard(false);
    const pollId = setInterval(() => fetchDashboard(true), 15000);
    return () => clearInterval(pollId);
  }, [fetchDashboard]);

  useEffect(() => {
    if (!lastUpdated) return;
    const tick = setInterval(() => {
      setSecondsAgo(Math.floor((Date.now() - lastUpdated) / 1000));
    }, 1000);
    return () => clearInterval(tick);
  }, [lastUpdated]);

  const handleRoleChange = async (newRole) => {
    if (!newRole || newRole === data?.target_role) return;
    setUpdatingRole(true);
    try {
      await api.post('/career/goals', { target_role: newRole });
      await fetchDashboard(true);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to update target role.');
    } finally {
      setUpdatingRole(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-6xl mx-auto">
        <div className="h-36 paper-card animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-32 paper-card animate-pulse" />
          ))}
        </div>
        <div className="h-[440px] paper-card animate-pulse" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="paper-card p-6 flex items-center justify-between gap-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-3 text-base text-[#DC2626]">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error || 'Unable to load readiness summary.'}</span>
        </div>
        <button onClick={() => { setLoading(true); fetchDashboard(false); }} className="btn-secondary">
          <RefreshCw className="w-4 h-4" /> Retry
        </button>
      </div>
    );
  }

  const {
    student_name,
    user_type = 'student',
    target_role,
    career_readiness_score,
    total_skills,
    verified_skills,
    assessments_completed,
    average_assessment_score,
    projects_count,
    roadmap_progress_percentage,
    available_roles = [],
    radar_data = [],
    readiness_breakdown = [],
    assessment_trend = [],
    gap_history_trend = [],
    recommended_next_action
  } = data;

  const isPro = user_type === 'working_professional';
  const isGoodOverall = career_readiness_score >= THRESHOLD;

  // High-craft Red & Green palette
  const GREEN = isDark ? '#4ADE80' : '#15803D';
  const GREEN_SOLID = isDark ? '#22C55E' : '#16A34A';
  const RED = isDark ? '#F87171' : '#DC2626';
  const RED_SOLID = isDark ? '#EF4444' : '#DC2626';

  const GREEN_BG = isDark ? 'rgba(34, 197, 94, 0.10)' : '#F0FDF4';
  const RED_BG = isDark ? 'rgba(239, 68, 68, 0.10)' : '#FEF2F2';
  const GREEN_SOFT = isDark ? 'rgba(34, 197, 94, 0.18)' : '#DCFCE7';
  const RED_SOFT = isDark ? 'rgba(239, 68, 68, 0.18)' : '#FEE2E2';
  const GREEN_BORDER = isDark ? 'rgba(74, 222, 128, 0.35)' : '#BBF7D0';
  const RED_BORDER = isDark ? 'rgba(248, 113, 113, 0.35)' : '#FECACA';

  const surface = isDark ? '#151B23' : '#FFFFFF';
  const chartInk = isDark ? '#F0F4F8' : '#111827';
  const chartMuted = isDark ? '#9AA5B4' : '#6B7280';
  const chartGrid = isDark ? '#1F2733' : '#E5E7EB';

  const overallColor = isGoodOverall ? GREEN : RED;
  const overallBg = isGoodOverall ? GREEN_BG : RED_BG;
  const overallBorder = isGoodOverall ? GREEN_BORDER : RED_BORDER;
  const overallSoft = isGoodOverall ? GREEN_SOFT : RED_SOFT;

  const statusColor = (val) => (val >= THRESHOLD ? GREEN_SOLID : RED_SOLID);

  const overviewSeries = readiness_breakdown.map((item) => ({
    name: item.metric,
    value: item.pct,
    detail: `${item.score} / ${item.max} pts earned`,
  }));

  const domainSeries = radar_data.map((d) => ({
    name: d.subject,
    value: d.score,
    detail: `${d.score}% proficiency`,
  }));

  const trendSeries = assessment_trend.length > 0
    ? assessment_trend.map((a) => ({
        name: a.label,
        value: a.score,
        detail: `${a.category} · ${a.date}`,
      }))
    : gap_history_trend.map((g) => ({
        name: g.label,
        value: g.readiness,
        detail: g.role,
      }));

  const activeSeries =
    chartTab === 'overview' ? overviewSeries : chartTab === 'domains' ? domainSeries : trendSeries;
  const maxVal = activeSeries.length ? Math.max(...activeSeries.map((d) => d.value), THRESHOLD) : 100;
  const minVal = activeSeries.length ? Math.min(...activeSeries.map((d) => d.value), 0) : 0;
  const greenStop =
    maxVal === minVal
      ? maxVal >= THRESHOLD ? 1 : 0
      : Math.max(0, Math.min(1, (maxVal - THRESHOLD) / (maxVal - minVal)));

  const renderDataDot = (props) => {
    const { cx, cy, payload } = props;
    if (cx == null || cy == null) return null;
    const c = statusColor(payload.value);
    return (
      <g key={`${payload.name}-${cx}`}>
        <circle cx={cx} cy={cy} r={10} fill={c} fillOpacity={0.14} />
        <circle cx={cx} cy={cy} r={5.5} fill={surface} stroke={c} strokeWidth={3} />
      </g>
    );
  };

  const renderActiveDot = (props) => {
    const { cx, cy, payload } = props;
    if (cx == null || cy == null) return null;
    const c = statusColor(payload.value);
    return (
      <g>
        <circle cx={cx} cy={cy} r={13} fill={c} fillOpacity={0.22} />
        <circle cx={cx} cy={cy} r={7.5} fill={c} stroke={surface} strokeWidth={3} />
      </g>
    );
  };

  // Ring geometry
  const ringRadius = 46;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc - (Math.min(100, Math.max(0, career_readiness_score)) / 100) * ringCirc;

  const skillsPct = total_skills > 0 ? Math.round((verified_skills / total_skills) * 100) : 0;
  const projectPct = Math.min(100, projects_count * 50);

  const stats = [
    {
      label: 'Skills Verified',
      value: `${total_skills}`,
      sub: `${verified_skills} of ${total_skills || 0} tested`,
      pct: skillsPct,
      ok: verified_skills > 0,
      icon: CheckCircle2,
      to: '/skills',
    },
    {
      label: 'Assessments',
      value: `${average_assessment_score}%`,
      sub: `${assessments_completed} completed`,
      pct: Math.min(100, average_assessment_score),
      ok: average_assessment_score >= THRESHOLD,
      icon: FileCheck2,
      to: '/assessments',
    },
    {
      label: 'Roadmap',
      value: `${roadmap_progress_percentage}%`,
      sub: roadmap_progress_percentage >= THRESHOLD ? 'on schedule' : 'keep pushing',
      pct: Math.min(100, roadmap_progress_percentage),
      ok: roadmap_progress_percentage >= THRESHOLD,
      icon: Milestone,
      to: '/roadmap',
    },
    {
      label: 'Projects',
      value: `${projects_count}`,
      sub: projects_count >= 1 ? 'active portfolio' : 'add your first',
      pct: projectPct,
      ok: projects_count >= 1,
      icon: FolderGit2,
      to: '/projects',
    },
  ];

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'domains', label: 'Skills' },
    { id: 'trend', label: 'Progress' },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-4">
      {/* 1. Hero Readiness Card with Circular Gauge */}
      <section
        className="rounded-2xl p-6 sm:p-8 border transition-all duration-300"
        style={{
          backgroundColor: overallBg,
          borderColor: overallBorder,
          boxShadow: isDark ? '0 10px 30px -12px rgba(0,0,0,0.5)' : '0 8px 28px -12px rgba(17,24,39,0.08)',
        }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wide"
                style={{ backgroundColor: overallSoft, color: overallColor }}
              >
                {isGoodOverall ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                {isGoodOverall ? 'On Track' : 'Needs Focus'}
              </span>

              <span
                className="px-3 py-1 rounded-full text-xs font-semibold border"
                style={{ backgroundColor: surface, borderColor: overallBorder, color: chartInk }}
              >
                {isPro ? 'Working Professional' : 'Student'}
              </span>

              <label
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border"
                style={{ backgroundColor: surface, borderColor: isDark ? '#2A3441' : '#D1D5DB', color: chartMuted }}
              >
                <Target className="w-3.5 h-3.5" style={{ color: overallColor }} />
                <select
                  value={target_role}
                  onChange={(e) => handleRoleChange(e.target.value)}
                  disabled={updatingRole}
                  className="bg-transparent font-bold focus:outline-none cursor-pointer"
                  style={{ color: chartInk }}
                >
                  {available_roles.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </label>
            </div>

            <div>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-[#1D2629]">
                {student_name}
              </h2>
              <p className="text-base mt-1.5 font-medium" style={{ color: chartMuted }}>
                {isGoodOverall
                  ? 'Strong momentum — keep building verified evidence to stay role-ready.'
                  : 'Complete a few high-impact tasks to cross the 60% green target line.'}
              </p>
            </div>
          </div>

          {/* Animated Circular Readiness Gauge */}
          <div
            className="flex items-center gap-5 p-4 pr-6 rounded-2xl border self-start md:self-center flex-shrink-0"
            style={{ backgroundColor: surface, borderColor: overallBorder }}
          >
            <div className="relative w-28 h-28 flex items-center justify-center flex-shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 112 112">
                <circle
                  cx="56"
                  cy="56"
                  r={ringRadius}
                  fill="none"
                  stroke={isDark ? '#26303B' : '#E5E7EB'}
                  strokeWidth="10"
                />
                <circle
                  cx="56"
                  cy="56"
                  r={ringRadius}
                  fill="none"
                  stroke={overallColor}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringOffset}
                  style={{ transition: 'stroke-dashoffset 900ms cubic-bezier(0.22, 1, 0.36, 1), stroke 300ms ease' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-2xl font-extrabold tabular leading-none" style={{ color: overallColor }}>
                  {career_readiness_score}
                </span>
                <span className="text-[11px] font-semibold mt-0.5" style={{ color: chartMuted }}>
                  of 100
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider block" style={{ color: chartMuted }}>
                Readiness Score
              </span>
              <span className="text-lg font-bold block" style={{ color: overallColor }}>
                {career_readiness_score >= 75 ? 'Role Ready' : isGoodOverall ? 'Good Progress' : 'Action Needed'}
              </span>
              <span className="text-xs font-medium block" style={{ color: chartMuted }}>
                Target: {THRESHOLD}%+ Green
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Polished 4-Card Stat Row with Icons & Mini Progress Bars */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((st) => {
          const Icon = st.icon;
          const c = st.ok ? GREEN : RED;
          const bg = st.ok ? GREEN_BG : RED_BG;
          const soft = st.ok ? GREEN_SOFT : RED_SOFT;
          const border = st.ok ? GREEN_BORDER : RED_BORDER;
          return (
            <Link
              key={st.label}
              to={st.to}
              className="group rounded-2xl p-5 border transition-all duration-200 hover:-translate-y-0.5"
              style={{
                backgroundColor: surface,
                borderColor: border,
                borderTopWidth: '3px',
                borderTopColor: c,
                boxShadow: isDark ? 'none' : '0 2px 10px -4px rgba(17,24,39,0.06)',
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold" style={{ color: chartMuted }}>
                  {st.label}
                </span>
                <span
                  className="w-9 h-9 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-105"
                  style={{ backgroundColor: soft, color: c }}
                >
                  <Icon className="w-5 h-5" />
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-3xl font-extrabold tabular" style={{ color: c }}>
                  {st.value}
                </span>
                <ChevronRight className="w-4 h-4 opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" style={{ color: c }} />
              </div>

              <p className="text-xs font-medium mt-1" style={{ color: chartMuted }}>
                {st.sub}
              </p>

              <div
                className="w-full h-2 rounded-full mt-3.5 overflow-hidden"
                style={{ backgroundColor: bg }}
              >
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{ width: `${Math.max(st.pct, st.ok ? 10 : 6)}%`, backgroundColor: c }}
                />
              </div>
            </Link>
          );
        })}
      </section>

      {/* 3. Single Hero Animated Red & Green Graph */}
      <section
        className="rounded-2xl border overflow-hidden"
        style={{
          backgroundColor: surface,
          borderColor: isDark ? '#2A3441' : '#E2E7EE',
          boxShadow: isDark ? '0 10px 30px -12px rgba(0,0,0,0.45)' : '0 8px 28px -12px rgba(17,24,39,0.08)',
        }}
      >
        {/* Top Graph Toolbar */}
        <div
          className="px-6 py-5 border-b flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          style={{ borderColor: isDark ? '#1F2733' : '#EDF1F6' }}
        >
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: overallSoft, color: overallColor }}
              >
                <Activity className="w-5 h-5" />
              </span>
              <h3 className="font-display font-bold text-xl text-[#1D2629]">
                Live Performance Graph
              </h3>
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold"
                style={{ backgroundColor: overallSoft, color: overallColor }}
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: overallColor }} />
                  <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: overallColor }} />
                </span>
                Live
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full" style={{ backgroundColor: GREEN_SOFT, color: GREEN }}>
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: GREEN_SOLID }} />
                Strong · 60% and above
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full" style={{ backgroundColor: RED_SOFT, color: RED }}>
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: RED_SOLID }} />
                Needs Work · below 60%
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              className="inline-flex p-1 rounded-xl border"
              style={{
                backgroundColor: isDark ? '#0D1117' : '#F3F4F6',
                borderColor: isDark ? '#2A3441' : '#E5E7EB',
              }}
              role="tablist"
              aria-label="Graph view"
            >
              {tabs.map((t) => {
                const active = chartTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setChartTab(t.id)}
                    className="px-4 py-1.5 rounded-lg text-sm font-semibold transition-all"
                    style={
                      active
                        ? {
                            backgroundColor: surface,
                            color: chartInk,
                            boxShadow: isDark ? '0 2px 8px rgba(0,0,0,0.4)' : '0 2px 6px rgba(17,24,39,0.08)',
                          }
                        : { color: chartMuted }
                    }
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => fetchDashboard(true)}
              disabled={refreshing}
              className="btn-secondary !py-2 !px-3.5 !rounded-xl font-mono tabular !text-xs"
              title="Refresh now (auto-syncs every 15s)"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{secondsAgo < 3 ? 'Synced now' : `${secondsAgo}s ago`}</span>
            </button>
          </div>
        </div>

        {/* Chart Canvas */}
        <div className="p-5 sm:p-6">
          <div className="h-[370px] w-full">
            {chartTab === 'overview' && (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={overviewSeries} margin={{ top: 20, right: 28, left: 0, bottom: 10 }}>
                  <defs>
                    <linearGradient id="rgStroke" x1="0" y1="0" x2="0" y2="1">
                      <stop offset={greenStop} stopColor={GREEN_SOLID} />
                      <stop offset={greenStop} stopColor={RED_SOLID} />
                    </linearGradient>
                    <linearGradient id="rgFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={GREEN_SOLID} stopOpacity={isDark ? 0.36 : 0.24} />
                      <stop offset={greenStop} stopColor={GREEN_SOLID} stopOpacity={0.07} />
                      <stop offset={greenStop} stopColor={RED_SOLID} stopOpacity={0.14} />
                      <stop offset="100%" stopColor={RED_SOLID} stopOpacity={isDark ? 0.30 : 0.20} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 4" stroke={chartGrid} vertical={false} />
                  <XAxis dataKey="name" stroke={chartMuted} tick={{ fontSize: 13, fontWeight: 600, fill: chartInk }} tickLine={false} axisLine={{ stroke: chartGrid }} dy={6} />
                  <YAxis domain={[0, 100]} stroke={chartMuted} tick={{ fontSize: 13, fontWeight: 500, fill: chartMuted }} tickLine={false} axisLine={false} unit="%" />
                  <ReferenceLine
                    y={THRESHOLD}
                    stroke={GREEN_SOLID}
                    strokeDasharray="6 6"
                    strokeOpacity={0.65}
                    label={{ value: '60% Target', position: 'insideTopRight', fill: GREEN, fontSize: 12, fontWeight: 700 }}
                  />
                  <Tooltip content={<CustomTooltip isDark={isDark} green={GREEN} red={RED} />} />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="url(#rgStroke)"
                    strokeWidth={3.5}
                    fill="url(#rgFill)"
                    dot={renderDataDot}
                    activeDot={renderActiveDot}
                    isAnimationActive
                    animationDuration={900}
                    animationEasing="ease-out"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}

            {chartTab === 'domains' && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={domainSeries} margin={{ top: 20, right: 28, left: 0, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 4" stroke={chartGrid} vertical={false} />
                  <XAxis dataKey="name" stroke={chartMuted} tick={{ fontSize: 12, fontWeight: 600, fill: chartInk }} tickLine={false} axisLine={{ stroke: chartGrid }} dy={6} />
                  <YAxis domain={[0, 100]} stroke={chartMuted} tick={{ fontSize: 13, fontWeight: 500, fill: chartMuted }} tickLine={false} axisLine={false} unit="%" />
                  <ReferenceLine
                    y={THRESHOLD}
                    stroke={GREEN_SOLID}
                    strokeDasharray="6 6"
                    strokeOpacity={0.65}
                    label={{ value: '60% Target', position: 'insideTopRight', fill: GREEN, fontSize: 12, fontWeight: 700 }}
                  />
                  <Tooltip content={<CustomTooltip isDark={isDark} green={GREEN} red={RED} />} />
                  <Bar
                    dataKey="value"
                    radius={[10, 10, 0, 0]}
                    barSize={48}
                    isAnimationActive
                    animationDuration={750}
                    animationEasing="ease-out"
                  >
                    {domainSeries.map((entry, idx) => (
                      <Cell key={idx} fill={statusColor(entry.value)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}

            {chartTab === 'trend' && (
              trendSeries.length === 0 ? (
                <div
                  className="h-full flex flex-col items-center justify-center text-center space-y-3 border-2 border-dashed rounded-xl px-6"
                  style={{ borderColor: RED_BORDER, backgroundColor: RED_BG }}
                >
                  <p className="text-xl font-bold" style={{ color: RED }}>No progress history yet</p>
                  <p className="text-base text-[#5A656A] max-w-md">
                    Complete one MCQ assessment or run a skill-gap check to watch your live Red/Green curve animate.
                  </p>
                  <Link
                    to="/assessments"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-opacity hover:opacity-90 mt-1"
                    style={{ backgroundColor: '#DC2626' }}
                  >
                    Start Assessment <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendSeries} margin={{ top: 20, right: 28, left: 0, bottom: 10 }}>
                    <defs>
                      <linearGradient id="trendRgStroke" x1="0" y1="0" x2="0" y2="1">
                        <stop offset={greenStop} stopColor={GREEN_SOLID} />
                        <stop offset={greenStop} stopColor={RED_SOLID} />
                      </linearGradient>
                      <linearGradient id="trendRgFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={GREEN_SOLID} stopOpacity={isDark ? 0.36 : 0.24} />
                        <stop offset={greenStop} stopColor={GREEN_SOLID} stopOpacity={0.07} />
                        <stop offset={greenStop} stopColor={RED_SOLID} stopOpacity={0.14} />
                        <stop offset="100%" stopColor={RED_SOLID} stopOpacity={isDark ? 0.30 : 0.20} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 4" stroke={chartGrid} vertical={false} />
                    <XAxis dataKey="name" stroke={chartMuted} tick={{ fontSize: 13, fontWeight: 600, fill: chartInk }} tickLine={false} axisLine={{ stroke: chartGrid }} dy={6} />
                    <YAxis domain={[0, 100]} stroke={chartMuted} tick={{ fontSize: 13, fontWeight: 500, fill: chartMuted }} tickLine={false} axisLine={false} unit="%" />
                    <ReferenceLine
                      y={THRESHOLD}
                      stroke={GREEN_SOLID}
                      strokeDasharray="6 6"
                      strokeOpacity={0.65}
                      label={{ value: '60% Target', position: 'insideTopRight', fill: GREEN, fontSize: 12, fontWeight: 700 }}
                    />
                    <Tooltip content={<CustomTooltip isDark={isDark} green={GREEN} red={RED} />} />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="url(#trendRgStroke)"
                      strokeWidth={3.5}
                      fill="url(#trendRgFill)"
                      dot={renderDataDot}
                      activeDot={renderActiveDot}
                      isAnimationActive
                      animationDuration={900}
                      animationEasing="ease-out"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )
            )}
          </div>
        </div>
      </section>

      {/* 4. Attractive Next Step Action Banner */}
      {recommended_next_action && (
        <section
          className="rounded-2xl p-6 border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{
            backgroundColor: overallBg,
            borderColor: overallBorder,
            borderLeftWidth: '5px',
            borderLeftColor: overallColor,
          }}
        >
          <div className="flex items-start gap-4">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: overallSoft, color: overallColor }}
            >
              {isGoodOverall ? <TrendingUp className="w-6 h-6" /> : <Target className="w-6 h-6" />}
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider block" style={{ color: overallColor }}>
                {isGoodOverall ? 'Keep going' : 'Priority step to reach green'}
              </span>
              <p className="text-lg font-bold text-[#1D2629] mt-0.5">{recommended_next_action.title}</p>
              <p className="text-sm mt-0.5" style={{ color: chartMuted }}>{recommended_next_action.description}</p>
            </div>
          </div>

          <Link
            to={recommended_next_action.action_url}
            className="group inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white self-start sm:self-center flex-shrink-0 transition-all hover:opacity-90"
            style={{ backgroundColor: isGoodOverall ? '#15803D' : '#DC2626' }}
          >
            <span>{recommended_next_action.action_text}</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </section>
      )}
    </div>
  );
};

export default DashboardPage;
