import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bell,
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardList,
  Compass,
  HardHat,
  IndianRupee,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  PauseCircle,
  Phone,
  Plus,
  Save,
  Send,
  Star,
  TrendingUp,
  User,
  Users,
  Wallet,
} from 'lucide-react';
import { QUALITY_TIERS } from '../data/estimationData';
import {
  BUILDER_ARCHITECTS,
  BUILDER_EMPLOYEES,
  BuilderEmployee,
  getStatusLabel,
  getStepEstimatedCost,
  PROJECT_LIFECYCLE_STEPS,
} from '../data/projectLifecycle';
import {
  ProjectHealthStatus,
  ProjectRequest,
  ResourceAllocationData,
} from '../types';
import {
  formatINR,
  formatINRCompact,
  formatNumberIN,
  getFloorLabel,
} from '../utils/formatters';

interface BuilderPortalProps {
  isLoggedIn: boolean;
  builderName: string;
  requests: ProjectRequest[];
  onLogin: (builderName: string) => void;
  onLogout: () => void;
  onMarkRead: (id: string) => void;
  onUpdateStep: (id: string, nextStepIndex: number, note?: string) => void;
  onUpdateHealth: (id: string, health: ProjectHealthStatus) => void;
  onSaveResourceAllocation: (
    id: string,
    allocation: ResourceAllocationData
  ) => void;
  onBackToCustomer: () => void;
}

const HEALTH_META: Record<
  ProjectHealthStatus,
  { label: string; badge: string; barColor: string }
> = {
  active: {
    label: 'Active',
    badge: 'bg-green-100 text-green-800',
    barColor: '#4E9F3D',
  },
  delayed: {
    label: 'Delayed',
    badge: 'bg-amber-100 text-amber-800',
    barColor: '#EA580C',
  },
  hold: {
    label: 'On Hold',
    badge: 'bg-stone-200 text-stone-700',
    barColor: '#78716C',
  },
};

export const BuilderPortal: React.FC<BuilderPortalProps> = ({
  isLoggedIn,
  builderName,
  requests,
  onLogin,
  onLogout,
  onMarkRead,
  onUpdateStep,
  onUpdateHealth,
  onSaveResourceAllocation,
  onBackToCustomer,
}) => {
  const [email, setEmail] = useState('builder@nirmaan.in');
  const [password, setPassword] = useState('••••••••');
  const [builderTab, setBuilderTab] = useState<
    'dashboard' | 'requests' | 'engineers' | 'architects'
  >('dashboard');
  const [healthFilter, setHealthFilter] = useState<'all' | ProjectHealthStatus>(
    'all'
  );
  const [employees, setEmployees] = useState<BuilderEmployee[]>(() => {
    try {
      const raw = localStorage.getItem('nirmaanest_builder_employees_v1');
      if (raw) {
        const parsed = JSON.parse(raw) as BuilderEmployee[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return BUILDER_EMPLOYEES;
  });
  const [architects, setArchitects] = useState<BuilderEmployee[]>(() => {
    try {
      const raw = localStorage.getItem('nirmaanest_builder_architects_v1');
      if (raw) {
        const parsed = JSON.parse(raw) as BuilderEmployee[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return BUILDER_ARCHITECTS;
  });
  const [showAddEngineer, setShowAddEngineer] = useState(false);
  const [newEmpName, setNewEmpName] = useState('');
  const [newEmpRole, setNewEmpRole] = useState('Civil Site Engineer');
  const [newEmpExp, setNewEmpExp] = useState(5);
  const [newEmpPhone, setNewEmpPhone] = useState('');

  const [showAddArchitect, setShowAddArchitect] = useState(false);
  const [newArchName, setNewArchName] = useState('');
  const [newArchRole, setNewArchRole] = useState('Residential Architect (B.Arch)');
  const [newArchExp, setNewArchExp] = useState(6);
  const [newArchPhone, setNewArchPhone] = useState('');

  const [selectedId, setSelectedId] = useState<string | null>(
    requests[0]?.id ?? null
  );
  const [noteDraft, setNoteDraft] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(
        'nirmaanest_builder_employees_v1',
        JSON.stringify(employees)
      );
    } catch {
      // ignore
    }
  }, [employees]);

  useEffect(() => {
    try {
      localStorage.setItem(
        'nirmaanest_builder_architects_v1',
        JSON.stringify(architects)
      );
    } catch {
      // ignore
    }
  }, [architects]);

  // Resource allocation form state (Step 04)
  const [engineerName, setEngineerName] = useState('');
  const [engineerPhone, setEngineerPhone] = useState('');
  const [architectName, setArchitectName] = useState('');
  const [architectPhone, setArchitectPhone] = useState('');
  const [workersCount, setWorkersCount] = useState<number>(10);
  const [allocationSavedMsg, setAllocationSavedMsg] = useState(false);

  const activeReqForSync =
    requests.find((r) => r.id === selectedId) ?? requests[0] ?? null;

  useEffect(() => {
    if (!activeReqForSync) return;
    const alloc = activeReqForSync.resourceAllocation;
    setEngineerName(alloc?.siteEngineerName ?? '');
    setEngineerPhone(alloc?.siteEngineerPhone ?? '');
    setArchitectName(alloc?.architectName ?? '');
    setArchitectPhone(alloc?.architectPhone ?? '');
    setWorkersCount(alloc?.workersCount ?? 10);
    setAllocationSavedMsg(false);
  }, [activeReqForSync?.id]);

  if (!isLoggedIn) {
    const handleSignIn = (e: React.FormEvent) => {
      e.preventDefault();
      const display = email.split('@')[0] || 'Builder';
      onLogin(
        display.charAt(0).toUpperCase() + display.slice(1) + ' Constructions'
      );
    };

    return (
      <div className="mx-auto max-w-md py-8">
        <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-900 text-orange-400 mb-4">
            <HardHat className="h-6 w-6" />
          </div>
          <h1 className="font-display text-xl font-extrabold text-stone-900">
            Builder Portal Login
          </h1>
          <p className="mt-1 text-xs text-stone-500">
            Sign in to view incoming customer project requests, review home
            estimates, and update construction progress.
          </p>

          {requests.length > 0 && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2.5 text-xs font-semibold text-orange-800">
              <Bell className="h-4 w-4 shrink-0 text-orange-600" />
              <span>
                You have {requests.length} customer project request
                {requests.length > 1 ? 's' : ''} waiting!
              </span>
            </div>
          )}

          <form onSubmit={handleSignIn} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Builder Email / ID
              </label>
              <input
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 focus:border-orange-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pl-9 pr-3.5 text-sm text-stone-900 focus:border-orange-500 focus:bg-white focus:outline-none"
                />
              </div>
              <p className="mt-1 text-[11px] text-stone-400">
                Demo credentials pre-filled — click Sign In to preview the
                builder inbox.
              </p>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-stone-900 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-stone-800 transition cursor-pointer"
            >
              Sign In to Builder Portal
            </button>
          </form>

          <button
            type="button"
            onClick={onBackToCustomer}
            className="mt-4 w-full text-center text-xs font-semibold text-stone-500 hover:text-stone-800 cursor-pointer"
          >
            ← Back to Customer View
          </button>
        </div>
      </div>
    );
  }

  const selectedRequest =
    requests.find((r) => r.id === selectedId) ?? requests[0] ?? null;
  const unreadCount = requests.filter((r) => !r.builderRead).length;

  const handleSelectRequest = (req: ProjectRequest) => {
    setSelectedId(req.id);
    setNoteDraft(req.builderNote || '');
    if (!req.builderRead) {
      onMarkRead(req.id);
    }
  };

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmpName.trim() || !newEmpPhone.trim()) return;
    const created: BuilderEmployee = {
      id: `emp-${Date.now().toString().slice(-3)}`,
      name: newEmpName.trim(),
      role: newEmpRole.trim() || 'Civil Site Engineer',
      experienceYears: Math.max(1, newEmpExp),
      phone: newEmpPhone.trim(),
    };
    setEmployees((prev) => [created, ...prev]);
    setNewEmpName('');
    setNewEmpPhone('');
    setNewEmpExp(5);
    setShowAddEngineer(false);
  };

  const handleAddArchitect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newArchName.trim() || !newArchPhone.trim()) return;
    const rawName = newArchName.trim();
    const formattedName = rawName.startsWith('Ar.') ? rawName : `Ar. ${rawName}`;
    const created: BuilderEmployee = {
      id: `arc-${Date.now().toString().slice(-3)}`,
      name: formattedName,
      role: newArchRole.trim() || 'Residential Architect (B.Arch)',
      experienceYears: Math.max(1, newArchExp),
      phone: newArchPhone.trim(),
    };
    setArchitects((prev) => [created, ...prev]);
    setNewArchName('');
    setNewArchPhone('');
    setNewArchExp(6);
    setShowAddArchitect(false);
  };

  return (
    <div className="space-y-6">
      {/* Builder Dashboard Header */}
      <div className="rounded-2xl bg-stone-900 px-6 pt-5 pb-0 text-white shadow-md overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-600 text-white">
              <HardHat className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-lg font-extrabold text-white">
                  {builderName}
                </h1>
                {unreadCount > 0 && (
                  <span className="rounded-full bg-orange-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    {unreadCount} New Request{unreadCount > 1 ? 's' : ''}
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-400">
                Builder Portal · Manage customer project requests & site
                engineers
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBackToCustomer}
              className="rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20 transition cursor-pointer"
            >
              Switch to Customer View
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-stone-300 hover:bg-white/10 transition cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Builder Portal Sub-Tabs */}
        <nav className="flex gap-2 overflow-x-auto border-t border-white/10 pt-1">
          <button
            type="button"
            onClick={() => setBuilderTab('dashboard')}
            className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
              builderTab === 'dashboard'
                ? 'border-orange-500 text-white'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Master Dashboard</span>
          </button>
          <button
            type="button"
            onClick={() => setBuilderTab('requests')}
            className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
              builderTab === 'requests'
                ? 'border-orange-500 text-white'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <ClipboardList className="h-4 w-4" />
            <span>Project Requests</span>
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold text-white">
              {requests.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setBuilderTab('engineers')}
            className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
              builderTab === 'engineers'
                ? 'border-orange-500 text-white'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Site Engineers</span>
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold text-white">
              {employees.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setBuilderTab('architects')}
            className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
              builderTab === 'architects'
                ? 'border-orange-500 text-white'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <Compass className="h-4 w-4" />
            <span>Architects</span>
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold text-white">
              {architects.length}
            </span>
          </button>
        </nav>
      </div>

      {builderTab === 'dashboard' ? (() => {
        const activeList = requests.filter(
          (r) => (r.projectHealth ?? 'active') === 'active'
        );
        const delayedList = requests.filter(
          (r) => r.projectHealth === 'delayed'
        );
        const holdList = requests.filter((r) => r.projectHealth === 'hold');
        const totalPortfolioValue = requests.reduce(
          (sum, r) => sum + r.estimateSnapshot.grandTotal,
          0
        );

        // Compute Financial & Cashflow Summary from completed & active stages
        let totalCollected = 0;
        let upcomingMilestoneBilling = 0;

        for (const r of requests) {
          const grand = r.estimateSnapshot.grandTotal;
          if (r.status === 'completed') {
            totalCollected += grand;
            continue;
          }
          // 10% booking advance once Agreement (step 2) is reached/passed
          let projCollected = r.currentStepIndex >= 3 ? grand * 0.1 : 0;
          for (const step of PROJECT_LIFECYCLE_STEPS) {
            if (step.index < r.currentStepIndex) {
              const c = getStepEstimatedCost(step, r.estimateSnapshot);
              if (c) projCollected += c * 0.9; // 90% stage value after 10% advance
            }
          }
          projCollected = Math.min(grand, projCollected);
          totalCollected += projCollected;

          const activeStepObj = PROJECT_LIFECYCLE_STEPS[r.currentStepIndex];
          const activeStageCost = activeStepObj
            ? getStepEstimatedCost(activeStepObj, r.estimateSnapshot)
            : null;
          if (activeStageCost) {
            upcomingMilestoneBilling += activeStageCost * 0.9;
          } else if (r.currentStepIndex <= 2) {
            upcomingMilestoneBilling += grand * 0.1;
          }
        }

        const totalPending = Math.max(0, totalPortfolioValue - totalCollected);
        const collectedPct =
          totalPortfolioValue > 0
            ? Math.round((totalCollected / totalPortfolioValue) * 100)
            : 0;
        const pendingPct = 100 - collectedPct;
        const totalCount = requests.length;
        const activePct =
          totalCount > 0 ? Math.round((activeList.length / totalCount) * 100) : 0;
        const delayedPct =
          totalCount > 0
            ? Math.round((delayedList.length / totalCount) * 100)
            : 0;
        const holdPct = Math.max(0, 100 - activePct - delayedPct);

        const filteredProjects =
          healthFilter === 'all'
            ? requests
            : requests.filter(
                (r) => (r.projectHealth ?? 'active') === healthFilter
              );

        return (
          <div className="space-y-6">
            {/* 1. Projects Summary KPI Cards (All, Active, Delayed, Hold) */}
            <div>
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-base font-bold text-stone-900">
                    1. Projects Summary
                  </h2>
                  <p className="text-xs text-stone-500">
                    Click any card to filter projects by status
                  </p>
                </div>
                <span className="rounded-full bg-stone-100 px-3 py-1 font-mono-num text-xs font-bold text-stone-700">
                  Portfolio: {formatINRCompact(totalPortfolioValue)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <button
                  type="button"
                  onClick={() => setHealthFilter('all')}
                  className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                    healthFilter === 'all'
                      ? 'border-stone-900 bg-stone-900 text-white shadow-sm'
                      : 'border-stone-200 bg-white hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span
                      className={
                        healthFilter === 'all'
                          ? 'text-stone-300'
                          : 'text-stone-500'
                      }
                    >
                      Total Projects
                    </span>
                    <Building2
                      className={`h-4 w-4 ${
                        healthFilter === 'all'
                          ? 'text-orange-400'
                          : 'text-stone-400'
                      }`}
                    />
                  </div>
                  <div className="mt-2 font-mono-num text-2xl font-extrabold">
                    {totalCount}
                  </div>
                  <div
                    className={`mt-0.5 text-[11px] ${
                      healthFilter === 'all'
                        ? 'text-stone-300'
                        : 'text-stone-500'
                    }`}
                  >
                    {formatINRCompact(totalPortfolioValue)} total value
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setHealthFilter('active')}
                  className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                    healthFilter === 'active'
                      ? 'border-[#4E9F3D] bg-green-50/70 ring-2 ring-[#4E9F3D]/20'
                      : 'border-stone-200 bg-white hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
                    <span>Active</span>
                    <Activity className="h-4 w-4 text-[#4E9F3D]" />
                  </div>
                  <div className="mt-2 font-mono-num text-2xl font-extrabold text-[#3E8E2F]">
                    {activeList.length}
                  </div>
                  <div className="mt-0.5 text-[11px] text-stone-500">
                    {activePct}% on schedule
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setHealthFilter('delayed')}
                  className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                    healthFilter === 'delayed'
                      ? 'border-orange-500 bg-orange-50/60 ring-2 ring-orange-500/20'
                      : 'border-stone-200 bg-white hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
                    <span>Delayed</span>
                    <AlertTriangle className="h-4 w-4 text-orange-600" />
                  </div>
                  <div className="mt-2 font-mono-num text-2xl font-extrabold text-orange-700">
                    {delayedList.length}
                  </div>
                  <div className="mt-0.5 text-[11px] text-stone-500">
                    {delayedPct}% need attention
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setHealthFilter('hold')}
                  className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                    healthFilter === 'hold'
                      ? 'border-stone-500 bg-stone-100 ring-2 ring-stone-400/20'
                      : 'border-stone-200 bg-white hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
                    <span>On Hold</span>
                    <PauseCircle className="h-4 w-4 text-stone-500" />
                  </div>
                  <div className="mt-2 font-mono-num text-2xl font-extrabold text-stone-700">
                    {holdList.length}
                  </div>
                  <div className="mt-0.5 text-[11px] text-stone-500">
                    {holdPct}% paused
                  </div>
                </button>
              </div>
            </div>

            {/* Stacked Health Distribution Bar */}
            {totalCount > 0 && (
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2.5">
                  <span className="font-display font-bold text-stone-900">
                    Project Health Distribution
                  </span>
                  <div className="flex items-center gap-4 text-[11px] text-stone-600">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#4E9F3D]" />
                      Active ({activeList.length})
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-orange-600" />
                      Delayed ({delayedList.length})
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-stone-400" />
                      On Hold ({holdList.length})
                    </span>
                  </div>
                </div>
                <div className="flex h-3 w-full overflow-hidden rounded-full bg-stone-100">
                  {activeList.length > 0 && (
                    <div
                      style={{
                        width: `${(activeList.length / totalCount) * 100}%`,
                        backgroundColor: HEALTH_META.active.barColor,
                      }}
                      className="transition-all duration-300"
                    />
                  )}
                  {delayedList.length > 0 && (
                    <div
                      style={{
                        width: `${(delayedList.length / totalCount) * 100}%`,
                        backgroundColor: HEALTH_META.delayed.barColor,
                      }}
                      className="transition-all duration-300"
                    />
                  )}
                  {holdList.length > 0 && (
                    <div
                      style={{
                        width: `${(holdList.length / totalCount) * 100}%`,
                        backgroundColor: HEALTH_META.hold.barColor,
                      }}
                      className="transition-all duration-300"
                    />
                  )}
                </div>
              </div>
            )}

            {/* 2. Financial & Cashflow Summary */}
            <div className="space-y-3">
              <div>
                <h2 className="font-display text-base font-bold text-stone-900">
                  2. Financial & Cashflow Summary
                </h2>
                <p className="text-xs text-stone-500">
                  Live contract value, milestone collections, and pending
                  receivables across all projects
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
                  <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
                    <span>Total Contract Value</span>
                    <IndianRupee className="h-4 w-4 text-stone-500" />
                  </div>
                  <div className="mt-2 font-mono-num text-xl font-extrabold text-stone-900">
                    {formatINRCompact(totalPortfolioValue)}
                  </div>
                  <div className="mt-0.5 font-mono-num text-[11px] text-stone-400">
                    {formatINR(totalPortfolioValue)}
                  </div>
                </div>

                <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
                  <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
                    <span>Collected So Far</span>
                    <Wallet className="h-4 w-4 text-[#4E9F3D]" />
                  </div>
                  <div className="mt-2 font-mono-num text-xl font-extrabold text-[#3E8E2F]">
                    {formatINRCompact(totalCollected)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-stone-500">
                    {collectedPct}% of contract value
                  </div>
                </div>

                <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
                  <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
                    <span>Pending Receivables</span>
                    <TrendingUp className="h-4 w-4 text-orange-600" />
                  </div>
                  <div className="mt-2 font-mono-num text-xl font-extrabold text-orange-700">
                    {formatINRCompact(totalPending)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-stone-500">
                    {pendingPct}% remaining to bill
                  </div>
                </div>

                <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
                  <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
                    <span>Current Stage Due</span>
                    <Activity className="h-4 w-4 text-teal-600" />
                  </div>
                  <div className="mt-2 font-mono-num text-xl font-extrabold text-teal-800">
                    {formatINRCompact(upcomingMilestoneBilling)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-stone-500">
                    Expected on active milestones
                  </div>
                </div>
              </div>

              {/* Collection Progress Bar */}
              {totalPortfolioValue > 0 && (
                <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                    <span className="font-semibold text-stone-700">
                      Overall Revenue Collection Progress
                    </span>
                    <span className="font-mono-num text-xs font-bold text-stone-900">
                      {formatINRCompact(totalCollected)} /{' '}
                      {formatINRCompact(totalPortfolioValue)} ({collectedPct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-100">
                    <div
                      className="h-full rounded-full bg-[#4E9F3D] transition-all duration-500"
                      style={{ width: `${collectedPct}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Projects Overview Table */}
            <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
              <div className="flex items-center justify-between border-b border-stone-100 px-5 py-3.5">
                <h3 className="font-display text-sm font-bold text-stone-900">
                  {healthFilter === 'all'
                    ? 'All Projects'
                    : `${HEALTH_META[healthFilter].label} Projects`}{' '}
                  ({filteredProjects.length})
                </h3>
                {healthFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setHealthFilter('all')}
                    className="text-xs font-semibold text-orange-700 hover:text-orange-800 cursor-pointer"
                  >
                    Show all
                  </button>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 bg-stone-50/70 text-[10px] font-bold uppercase tracking-wider text-stone-500">
                      <th className="py-3 pl-5 pr-3">Project</th>
                      <th className="px-3 py-3">Customer</th>
                      <th className="px-3 py-3">Site Engineer</th>
                      <th className="px-3 py-3">Current Stage</th>
                      <th className="px-3 py-3 text-right">Budget</th>
                      <th className="px-3 py-3 text-center">Status</th>
                      <th className="py-3 pl-3 pr-5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredProjects.map((proj) => {
                      const health: ProjectHealthStatus =
                        proj.projectHealth ?? 'active';
                      const stepTitle =
                        PROJECT_LIFECYCLE_STEPS[proj.currentStepIndex]?.title ??
                        '';
                      return (
                        <tr
                          key={proj.id}
                          className="hover:bg-stone-50/70 transition-colors"
                        >
                          <td className="py-3 pl-5 pr-3">
                            <div className="font-bold text-stone-900">
                              {proj.projectSnapshot.name || 'My New Home'}
                            </div>
                            <div className="font-mono-num text-[10px] text-stone-400">
                              {proj.referenceCode} · {proj.customer.siteAddress}
                            </div>
                          </td>
                          <td className="px-3 py-3 font-medium text-stone-700">
                            {proj.customer.fullName}
                          </td>
                          <td className="px-3 py-3 text-stone-600">
                            {proj.resourceAllocation?.siteEngineerName || (
                              <span className="text-stone-400 italic">
                                Unassigned
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-3 text-stone-700">
                            <span className="font-mono-num font-semibold text-stone-900">
                              {proj.currentStepIndex + 1}/
                              {PROJECT_LIFECYCLE_STEPS.length}
                            </span>{' '}
                            · {stepTitle}
                          </td>
                          <td className="px-3 py-3 text-right font-mono-num font-bold text-stone-900">
                            {formatINRCompact(proj.estimateSnapshot.grandTotal)}
                          </td>
                          <td className="px-3 py-3 text-center">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${HEALTH_META[health].badge}`}
                            >
                              {HEALTH_META[health].label}
                            </span>
                          </td>
                          <td className="py-3 pl-3 pr-5 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                handleSelectRequest(proj);
                                setBuilderTab('requests');
                              }}
                              className="font-semibold text-orange-700 hover:text-orange-900 cursor-pointer"
                            >
                              Open →
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })() : builderTab === 'architects' ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
            <div>
              <h2 className="font-display text-base font-bold text-stone-900">
                Firm Architects Directory ({architects.length})
              </h2>
              <p className="text-xs text-stone-500">
                All residential architects available for design, drawings &
                municipal approvals
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddArchitect((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-orange-700 transition cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Architect
            </button>
          </div>

          {showAddArchitect && (
            <form
              onSubmit={handleAddArchitect}
              className="rounded-2xl border border-orange-200 bg-orange-50/40 p-5 shadow-xs space-y-4"
            >
              <h3 className="font-display text-sm font-bold text-stone-900">
                Add New Architect to Firm Panel
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <input
                  type="text"
                  required
                  value={newArchName}
                  onChange={(e) => setNewArchName(e.target.value)}
                  placeholder="Full Name *"
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-900 focus:border-orange-500 focus:outline-none"
                />
                <input
                  type="text"
                  value={newArchRole}
                  onChange={(e) => setNewArchRole(e.target.value)}
                  placeholder="Specialization"
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-stone-900 focus:border-orange-500 focus:outline-none"
                />
                <input
                  type="tel"
                  required
                  value={newArchPhone}
                  onChange={(e) => setNewArchPhone(e.target.value)}
                  placeholder="Phone Number *"
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 font-mono-num text-xs text-stone-900 focus:border-orange-500 focus:outline-none"
                />
                <input
                  type="number"
                  min={1}
                  max={40}
                  value={newArchExp}
                  onChange={(e) => setNewArchExp(Number(e.target.value))}
                  placeholder="Exp (yrs)"
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 font-mono-num text-xs text-stone-900 focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddArchitect(false)}
                  className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-stone-900 px-4 py-2 text-xs font-bold text-white hover:bg-stone-800 cursor-pointer"
                >
                  Save Architect
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {architects.map((arch) => {
              const assignedProjects = requests.filter(
                (r) =>
                  r.resourceAllocation?.architectName === arch.name &&
                  r.status !== 'completed'
              );
              const isAssigned = assignedProjects.length > 0;
              const cleanName = arch.name.replace(/^Ar\.\s*/i, '');

              return (
                <div
                  key={arch.id}
                  className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 font-display text-sm font-extrabold text-teal-800">
                          {cleanName
                            .split(' ')
                            .map((p) => p[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-display text-sm font-bold text-stone-900">
                            {arch.name}
                          </h3>
                          <span className="font-mono-num text-[10px] font-semibold uppercase text-stone-400">
                            ID: {arch.id}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          isAssigned
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-teal-100 text-teal-800'
                        }`}
                      >
                        {isAssigned ? 'Assigned' : 'Available'}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2 text-xs text-stone-600">
                      <div className="flex items-center gap-2">
                        <Briefcase className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                        <span>
                          {arch.role} ·{' '}
                          <strong className="text-stone-800">
                            {arch.experienceYears} yrs
                          </strong>
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                        <span className="font-mono-num font-semibold text-stone-800">
                          {arch.phone}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Active Project Count & Leaf Green Bars */}
                  <div className="mt-4 border-t border-stone-100 pt-3.5">
                    <div className="flex items-center justify-between text-[11px] mb-2">
                      <span className="font-semibold text-stone-600">
                        Active Projects
                      </span>
                      <span className="font-mono-num font-bold text-stone-900">
                        {assignedProjects.length}
                      </span>
                    </div>

                    {isAssigned ? (
                      <div className="flex items-center gap-1.5">
                        {assignedProjects.map((proj) => {
                          const totalSteps = PROJECT_LIFECYCLE_STEPS.length;
                          const pct = Math.round(
                            ((proj.currentStepIndex + 1) / totalSteps) * 100
                          );
                          return (
                            <button
                              key={proj.id}
                              type="button"
                              onClick={() => {
                                handleSelectRequest(proj);
                                setBuilderTab('requests');
                              }}
                              title={`${proj.projectSnapshot.name || proj.referenceCode} (${pct}%)`}
                              className="h-2.5 flex-1 max-w-12 rounded-full bg-[#4E9F3D] hover:bg-[#3E8E2F] transition cursor-pointer"
                            />
                          );
                        })}
                      </div>
                    ) : (
                      <div className="h-2.5 w-12 rounded-full bg-stone-100" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : builderTab === 'engineers' ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
            <div>
              <h2 className="font-display text-base font-bold text-stone-900">
                Firm Site Engineers Directory ({employees.length})
              </h2>
              <p className="text-xs text-stone-500">
                All civil site engineers available for allocation on customer
                projects
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddEngineer((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-orange-700 transition cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Site Engineer
            </button>
          </div>

          {showAddEngineer && (
            <form
              onSubmit={handleAddEmployee}
              className="rounded-2xl border border-orange-200 bg-orange-50/40 p-5 shadow-xs space-y-4"
            >
              <h3 className="font-display text-sm font-bold text-stone-900">
                Add New Site Engineer to Employee DB
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <input
                  type="text"
                  required
                  value={newEmpName}
                  onChange={(e) => setNewEmpName(e.target.value)}
                  placeholder="Full Name *"
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-900 focus:border-orange-500 focus:outline-none"
                />
                <input
                  type="text"
                  value={newEmpRole}
                  onChange={(e) => setNewEmpRole(e.target.value)}
                  placeholder="Role / Specialization"
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-stone-900 focus:border-orange-500 focus:outline-none"
                />
                <input
                  type="tel"
                  required
                  value={newEmpPhone}
                  onChange={(e) => setNewEmpPhone(e.target.value)}
                  placeholder="Phone Number *"
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 font-mono-num text-xs text-stone-900 focus:border-orange-500 focus:outline-none"
                />
                <input
                  type="number"
                  min={1}
                  max={40}
                  value={newEmpExp}
                  onChange={(e) => setNewEmpExp(Number(e.target.value))}
                  placeholder="Exp (yrs)"
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 font-mono-num text-xs text-stone-900 focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddEngineer(false)}
                  className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-stone-900 px-4 py-2 text-xs font-bold text-white hover:bg-stone-800 cursor-pointer"
                >
                  Save Engineer
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {employees.map((emp) => {
              const assignedProjects = requests.filter(
                (r) =>
                  r.resourceAllocation?.siteEngineerName === emp.name &&
                  r.status !== 'completed'
              );
              const isAssigned = assignedProjects.length > 0;

              return (
                <div
                  key={emp.id}
                  className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-stone-100 font-display text-sm font-extrabold text-stone-700">
                          {emp.name
                            .split(' ')
                            .map((p) => p[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-display text-sm font-bold text-stone-900">
                            {emp.name}
                          </h3>
                          <span className="font-mono-num text-[10px] font-semibold uppercase text-stone-400">
                            ID: {emp.id}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          isAssigned
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-teal-100 text-teal-800'
                        }`}
                      >
                        {isAssigned ? 'On Site' : 'Available'}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2 text-xs text-stone-600">
                      <div className="flex items-center gap-2">
                        <Briefcase className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                        <span>
                          {emp.role} ·{' '}
                          <strong className="text-stone-800">
                            {emp.experienceYears} yrs
                          </strong>
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                        <span className="font-mono-num font-semibold text-stone-800">
                          {emp.phone}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Active Project Count & Bars */}
                  <div className="mt-4 border-t border-stone-100 pt-3.5">
                    <div className="flex items-center justify-between text-[11px] mb-2">
                      <span className="font-semibold text-stone-600">
                        Active Projects
                      </span>
                      <span className="font-mono-num font-bold text-stone-900">
                        {assignedProjects.length}
                      </span>
                    </div>

                    {isAssigned ? (
                      <div className="flex items-center gap-1.5">
                        {assignedProjects.map((proj) => {
                          const totalSteps = PROJECT_LIFECYCLE_STEPS.length;
                          const pct = Math.round(
                            ((proj.currentStepIndex + 1) / totalSteps) * 100
                          );
                          return (
                            <button
                              key={proj.id}
                              type="button"
                              onClick={() => {
                                handleSelectRequest(proj);
                                setBuilderTab('requests');
                              }}
                              title={`${proj.projectSnapshot.name || proj.referenceCode} (${pct}%)`}
                              className="h-2.5 flex-1 max-w-12 rounded-full bg-[#4E9F3D] hover:bg-[#3E8E2F] transition cursor-pointer"
                            />
                          );
                        })}
                      </div>
                    ) : (
                      <div className="h-2.5 w-12 rounded-full bg-stone-100" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : requests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center">
          <Building2 className="mx-auto h-10 w-10 text-stone-300" />
          <h2 className="mt-3 font-display text-base font-bold text-stone-900">
            No project requests yet
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            When a customer reviews their home estimate and clicks{' '}
            <strong>Initiate Project</strong>, their request will appear here
            instantly.
          </p>
          <button
            type="button"
            onClick={onBackToCustomer}
            className="mt-4 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-700 transition cursor-pointer"
          >
            Go to Customer Estimator
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Incoming Requests List */}
          <div className="space-y-3 lg:col-span-5">
            <div className="flex items-center justify-between px-1">
              <h2 className="font-display text-sm font-bold text-stone-800">
                Project Requests ({requests.length})
              </h2>
            </div>

            {requests.map((req) => {
              const isSelected = selectedRequest?.id === req.id;
              return (
                <button
                  key={req.id}
                  type="button"
                  onClick={() => handleSelectRequest(req)}
                  className={`w-full text-left rounded-2xl border p-4 transition cursor-pointer ${
                    isSelected
                      ? 'border-orange-500 bg-orange-50/40 ring-2 ring-orange-500/15'
                      : 'border-stone-200 bg-white hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {!req.builderRead && (
                          <span className="h-2 w-2 rounded-full bg-orange-600 shrink-0" />
                        )}
                        <span className="font-display text-sm font-bold text-stone-900 truncate">
                          {req.customer.fullName}
                        </span>
                      </div>
                      <p className="text-xs text-stone-500 truncate">
                        {req.projectSnapshot.name || 'My New Home'} ·{' '}
                        {req.customer.siteAddress}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        req.status === 'initiated'
                          ? 'bg-orange-100 text-orange-800'
                          : req.status === 'completed'
                            ? 'bg-teal-100 text-teal-800'
                            : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {getStatusLabel(req.status)}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-2.5 text-xs">
                    <span className="font-mono-num font-bold text-stone-900">
                      {formatINRCompact(req.estimateSnapshot.grandTotal)}
                    </span>
                    <span className="text-[11px] text-stone-500">
                      {formatNumberIN(req.estimateSnapshot.totalBuiltUpArea)}{' '}
                      sq.ft. · {req.referenceCode}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Selected Request Detail & Stage Controls */}
          {selectedRequest && (
            <div className="lg:col-span-7 space-y-5">
              <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-xs">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 pb-4">
                  <div>
                    <span className="font-mono-num text-[11px] font-semibold text-stone-400">
                      {selectedRequest.referenceCode} · Requested{' '}
                      {new Date(selectedRequest.createdAt).toLocaleDateString(
                        'en-IN'
                      )}
                    </span>
                    <h2 className="mt-0.5 font-display text-lg font-extrabold text-stone-900">
                      {selectedRequest.projectSnapshot.name || 'My New Home'}
                    </h2>
                  </div>
                  <div className="text-right">
                    <div className="font-display text-xl font-extrabold text-orange-700">
                      {formatINRCompact(
                        selectedRequest.estimateSnapshot.grandTotal
                      )}
                    </div>
                    <div className="font-mono-num text-[11px] text-stone-500">
                      {formatINR(selectedRequest.estimateSnapshot.grandTotal)}
                    </div>
                  </div>
                </div>

                {/* Customer Info */}
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                  <div className="flex items-center gap-2 rounded-xl bg-stone-50 p-3">
                    <User className="h-4 w-4 text-stone-400 shrink-0" />
                    <div>
                      <div className="text-[10px] uppercase text-stone-400 font-bold">
                        Customer
                      </div>
                      <div className="font-bold text-stone-900">
                        {selectedRequest.customer.fullName}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-stone-50 p-3">
                    <Phone className="h-4 w-4 text-stone-400 shrink-0" />
                    <div>
                      <div className="text-[10px] uppercase text-stone-400 font-bold">
                        Contact Phone
                      </div>
                      <div className="font-mono-num font-bold text-stone-900">
                        {selectedRequest.customer.phone}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 rounded-xl bg-stone-50 p-3 sm:col-span-2">
                    <MapPin className="mt-0.5 h-4 w-4 text-stone-400 shrink-0" />
                    <div>
                      <div className="text-[10px] uppercase text-stone-400 font-bold">
                        Site Location & Preferred Start
                      </div>
                      <div className="font-semibold text-stone-900">
                        {selectedRequest.customer.siteAddress} ·{' '}
                        <span className="text-teal-700">
                          {selectedRequest.customer.preferredStart}
                        </span>
                      </div>
                      {selectedRequest.customer.notes && (
                        <p className="mt-1 text-stone-600">
                          Note: “{selectedRequest.customer.notes}”
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Home Specs Recap */}
                <div className="mt-4 grid grid-cols-3 gap-2.5 rounded-xl border border-stone-200/80 bg-stone-50/50 p-3.5 text-center text-xs">
                  <div>
                    <div className="text-[10px] uppercase text-stone-500">
                      Living Area
                    </div>
                    <div className="mt-0.5 font-mono-num font-bold text-stone-900">
                      {formatNumberIN(
                        selectedRequest.estimateSnapshot.totalBuiltUpArea
                      )}{' '}
                      sq.ft.
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-stone-500">
                      Floors
                    </div>
                    <div className="mt-0.5 font-bold text-stone-900">
                      {getFloorLabel(selectedRequest.projectSnapshot.floors)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-stone-500">
                      Package / Rate
                    </div>
                    <div className="mt-0.5 font-bold text-stone-900">
                      {selectedRequest.projectSnapshot.useCustomRatePerSqFt
                        ? `₹${formatNumberIN(selectedRequest.projectSnapshot.customRatePerSqFt)}/sft`
                        : (QUALITY_TIERS.find(
                            (t) =>
                              t.id ===
                              selectedRequest.projectSnapshot.qualityTier
                          )?.label ??
                          selectedRequest.projectSnapshot.qualityTier)}
                    </div>
                  </div>
                </div>

                {/* Builder Stage Progression Controls */}
                <div className="mt-5 border-t border-stone-100 pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <h3 className="font-display text-sm font-bold text-stone-900">
                      Update Project Progress (Synced Live to Customer Tracker)
                    </h3>
                    <div className="inline-flex items-center gap-1 rounded-xl bg-stone-100 p-1">
                      {(['active', 'delayed', 'hold'] as ProjectHealthStatus[]).map(
                        (h) => {
                          const currentH =
                            selectedRequest.projectHealth ?? 'active';
                          return (
                            <button
                              key={h}
                              type="button"
                              onClick={() =>
                                onUpdateHealth(selectedRequest.id, h)
                              }
                              className={`rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase transition cursor-pointer ${
                                currentH === h
                                  ? h === 'active'
                                    ? 'bg-[#4E9F3D] text-white'
                                    : h === 'delayed'
                                      ? 'bg-orange-600 text-white'
                                      : 'bg-stone-700 text-white'
                                  : 'text-stone-600 hover:text-stone-900'
                              }`}
                            >
                              {HEALTH_META[h].label}
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 mb-4">
                    {PROJECT_LIFECYCLE_STEPS.map((step) => {
                      const isDone =
                        step.index < selectedRequest.currentStepIndex ||
                        selectedRequest.status === 'completed';
                      const isCurr =
                        step.index === selectedRequest.currentStepIndex &&
                        selectedRequest.status !== 'completed';
                      return (
                        <button
                          key={step.id}
                          type="button"
                          onClick={() =>
                            onUpdateStep(
                              selectedRequest.id,
                              step.index,
                              noteDraft
                            )
                          }
                          className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                            isCurr
                              ? 'bg-orange-600 text-white shadow-xs'
                              : isDone
                                ? 'bg-teal-50 text-teal-800 border border-teal-200'
                                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                          }`}
                        >
                          {step.index + 1}. {step.title.split(' ')[0]}
                        </button>
                      );
                    })}
                  </div>

                  {/* Step 04: Site Engineer & Crew Allocation (shown only on Step 4) */}
                  {selectedRequest.currentStepIndex === 3 && (
                    <div className="mb-5 rounded-2xl border border-orange-200 bg-orange-50/40 p-4 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <HardHat className="h-4 w-4 text-orange-600" />
                          <h4 className="font-display text-sm font-bold text-stone-900">
                            Step 04 · Site Engineer, Architect & Crew Allocation
                          </h4>
                        </div>
                        {allocationSavedMsg && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-teal-100 px-2.5 py-0.5 text-[11px] font-bold text-teal-800">
                            <CheckCircle2 className="h-3 w-3" />
                            Saved & Synced
                          </span>
                        )}
                      </div>

                      {/* Site Engineer (from Employee DB) & Crew */}
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div>
                          <label className="mb-1 block text-[11px] font-semibold text-stone-700">
                            Site Engineer (Employee DB) *
                          </label>
                          <select
                            value={engineerName}
                            onChange={(e) => {
                              const selectedName = e.target.value;
                              const emp = employees.find(
                                (item) => item.name === selectedName
                              );
                              setEngineerName(selectedName);
                              setEngineerPhone(emp?.phone ?? '');
                              setAllocationSavedMsg(false);
                            }}
                            aria-label="Select Site Engineer"
                            className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-900 focus:border-orange-500 focus:outline-none cursor-pointer"
                          >
                            <option value="">-- Select Site Engineer --</option>
                            {employees.map((emp) => (
                              <option key={emp.id} value={emp.name}>
                                {emp.name} — {emp.role} ({emp.experienceYears}y)
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 flex items-center justify-between text-[11px] font-semibold text-stone-700">
                            <span>Engineer Phone</span>
                            {engineerPhone && (
                              <span className="text-[10px] font-medium text-teal-700">
                                Auto-filled
                              </span>
                            )}
                          </label>
                          <input
                            type="tel"
                            readOnly
                            value={engineerPhone}
                            placeholder="Select engineer to autofill"
                            className="w-full rounded-xl border border-stone-200 bg-stone-100/80 px-3 py-2 font-mono-num text-xs font-semibold text-stone-700 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-stone-700">
                            <Users className="h-3 w-3 text-stone-400" />
                            Workers / Crew Size
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={100}
                            value={workersCount}
                            onChange={(e) => {
                              setWorkersCount(Math.max(1, Number(e.target.value)));
                              setAllocationSavedMsg(false);
                            }}
                            className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 font-mono-num text-xs font-bold text-stone-900 focus:border-orange-500 focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Architect Allocation */}
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-[11px] font-semibold text-stone-700">
                            Architect (Firm Panel) *
                          </label>
                          <select
                            value={architectName}
                            onChange={(e) => {
                              const selectedArch = e.target.value;
                              const arch = architects.find(
                                (item) => item.name === selectedArch
                              );
                              setArchitectName(selectedArch);
                              setArchitectPhone(arch?.phone ?? '');
                              setAllocationSavedMsg(false);
                            }}
                            aria-label="Select Architect"
                            className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-900 focus:border-orange-500 focus:outline-none cursor-pointer"
                          >
                            <option value="">-- Select Architect --</option>
                            {architects.map((arch) => (
                              <option key={arch.id} value={arch.name}>
                                {arch.name} — {arch.role} ({arch.experienceYears}y)
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 flex items-center justify-between text-[11px] font-semibold text-stone-700">
                            <span>Architect Phone</span>
                            {architectPhone && (
                              <span className="text-[10px] font-medium text-teal-700">
                                Auto-filled
                              </span>
                            )}
                          </label>
                          <input
                            type="tel"
                            readOnly
                            value={architectPhone}
                            placeholder="Select architect to autofill"
                            className="w-full rounded-xl border border-stone-200 bg-stone-100/80 px-3 py-2 font-mono-num text-xs font-semibold text-stone-700 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            onSaveResourceAllocation(selectedRequest.id, {
                              siteEngineerName:
                                engineerName.trim() || 'Assigned Site Engineer',
                              siteEngineerPhone: engineerPhone.trim(),
                              architectName: architectName.trim() || undefined,
                              architectPhone: architectPhone.trim() || undefined,
                              workersCount,
                              allocatedMaterials: [],
                              updatedAt: new Date().toISOString(),
                            });
                            setAllocationSavedMsg(true);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2 text-xs font-bold text-white hover:bg-stone-800 transition cursor-pointer"
                        >
                          <Save className="h-3.5 w-3.5 text-orange-400" />
                          Save Assignment
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Message to customer */}
                  <div className="space-y-2.5">
                    <label className="block text-xs font-semibold text-stone-700">
                      Send an update note to {selectedRequest.customer.fullName}
                    </label>
                    <textarea
                      rows={2}
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="e.g., Received your request! Our engineer can visit your plot this Saturday at 10 AM."
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs text-stone-900 focus:border-orange-500 focus:bg-white focus:outline-none"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateStep(
                            selectedRequest.id,
                            selectedRequest.currentStepIndex,
                            noteDraft
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
                      >
                        <Send className="h-3.5 w-3.5 text-teal-600" />
                        Save Note
                      </button>

                      {selectedRequest.currentStepIndex <
                      PROJECT_LIFECYCLE_STEPS.length - 1 ? (
                        <button
                          type="button"
                          onClick={() => {
                            const nextIdx =
                              selectedRequest.currentStepIndex + 1;
                            onUpdateStep(
                              selectedRequest.id,
                              nextIdx,
                              noteDraft ||
                                `Moved project to: ${PROJECT_LIFECYCLE_STEPS[nextIdx].title}`
                            );
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-teal-800 transition cursor-pointer"
                        >
                          <span>
                            {selectedRequest.currentStepIndex === 0
                              ? 'Accept Request & Start Site Review'
                              : `Advance to Step ${selectedRequest.currentStepIndex + 2}: ${PROJECT_LIFECYCLE_STEPS[selectedRequest.currentStepIndex + 1].title}`}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-teal-50 px-3.5 py-2 text-xs font-bold text-teal-800">
                          <CheckCircle2 className="h-4 w-4" />
                          Project Handed Over!
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Customer Stage Ratings Received */}
                {selectedRequest.stepRatings &&
                  Object.keys(selectedRequest.stepRatings).length > 0 && (
                    <div className="mt-5 border-t border-stone-100 pt-5">
                      <h3 className="font-display text-sm font-bold text-stone-900 flex items-center gap-1.5 mb-3">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                        Customer Stage Ratings
                      </h3>
                      <div className="space-y-2">
                        {Object.entries(selectedRequest.stepRatings).map(
                          ([idxStr, rating]) => {
                            const step = PROJECT_LIFECYCLE_STEPS[Number(idxStr)];
                            if (!step) return null;
                            return (
                              <div
                                key={idxStr}
                                className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-amber-200/70 bg-amber-50/40 px-3.5 py-2.5 text-xs"
                              >
                                <div>
                                  <div className="font-bold text-stone-900">
                                    Step {step.index + 1}: {step.title}
                                  </div>
                                  {rating.comment && (
                                    <p className="mt-0.5 text-stone-600 italic">
                                      “{rating.comment}”
                                    </p>
                                  )}
                                </div>
                                <div className="flex items-center gap-0.5 shrink-0">
                                  {[1, 2, 3, 4, 5].map((s) => (
                                    <Star
                                      key={s}
                                      className={`h-3.5 w-3.5 ${
                                        s <= rating.stars
                                          ? 'fill-amber-400 text-amber-500'
                                          : 'text-stone-300'
                                      }`}
                                    />
                                  ))}
                                  <span className="ml-1 font-mono-num font-bold text-amber-800">
                                    {rating.stars}/5
                                  </span>
                                </div>
                              </div>
                            );
                          }
                        )}
                      </div>
                    </div>
                  )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
