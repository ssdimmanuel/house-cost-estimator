import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Database,
  Eye,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  HardHat,
  IndianRupee,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  PauseCircle,
  Phone,
  Plus,
  Save,
  Send,
  Star,
  Store,
  TrendingUp,
  User,
  Users,
  Video,
  Wallet,
  X,
} from 'lucide-react';
import { SiteCamModal } from './SiteCamModal';
import { BuilderReportsTab } from './BuilderReportsTab';
import { ProjectDocumentsPanel } from './ProjectDocumentsPanel';
import { StagePhotoGallery } from './StagePhotoGallery';
import { ProjectProfitTracker } from './ProjectProfitTracker';
import {
  fetchArchitectsFromDB,
  fetchSiteEngineersFromDB,
  fetchVendorsFromDB,
  insertArchitectToDB,
  insertSiteEngineerToDB,
  insertVendorToDB,
  isSupabaseConfigured,
  updateVendorRatingInDB,
} from '../lib/supabase';
import { QUALITY_TIERS } from '../data/estimationData';
import {
  BUILDER_ARCHITECTS,
  BUILDER_EMPLOYEES,
  BuilderEmployee,
  createDefaultProjectVendors,
  formatShortDate,
  getStepDisplayDates,
  getStepEstimatedCost,
  PROJECT_LIFECYCLE_STEPS,
} from '../data/projectLifecycle';
import {
  PaymentRequestRecord,
  PaymentRequestStatus,
  ProjectDocument,
  ProjectHealthStatus,
  ProjectRequest,
  ProjectVendor,
  ResourceAllocationData,
  SiteExpenseRecord,
  StagePhoto,
  VendorEngagementStatus,
} from '../types';
import {
  exportPaymentsToExcel,
  formatINR,
  formatINRCompact,
  formatNumberIN,
  getFloorLabel,
} from '../utils/formatters';
import {
  buildDocumentReminderWhatsAppMessage,
  buildPaymentRequestWhatsAppMessage,
  buildStageUpdateWhatsAppMessage,
  openWhatsAppMessage,
} from '../utils/whatsapp';
import { openWelcomeLetterPDF } from '../utils/welcomeLetter';

interface BuilderPortalProps {
  isLoggedIn: boolean;
  builderName: string;
  requests: ProjectRequest[];
  projectsDbStatus?: 'local' | 'syncing' | 'connected' | 'error';
  onLogin: (builderName: string) => void;
  onLogout: () => void;
  onMarkRead: (id: string) => void;
  onUpdateStep: (id: string, nextStepIndex: number, note?: string) => void;
  onUpdateHealth: (id: string, health: ProjectHealthStatus) => void;
  onSaveResourceAllocation: (
    id: string,
    allocation: ResourceAllocationData
  ) => void;
  onSendPaymentRequest: (
    id: string,
    paymentReq: Omit<PaymentRequestRecord, 'id' | 'sentAt' | 'status'>
  ) => void;
  onUpdatePaymentStatus: (
    requestId: string,
    paymentId: string,
    status: PaymentRequestStatus
  ) => void;
  onUpdateVendorStatus: (
    requestId: string,
    vendorId: string,
    status: VendorEngagementStatus
  ) => void;
  onAddProjectVendor: (
    requestId: string,
    vendor: Omit<ProjectVendor, 'id'>
  ) => void;
  onAddProjectDocument: (
    requestId: string,
    doc: Omit<ProjectDocument, 'id' | 'uploadedAt'>
  ) => void;
  onDeleteProjectDocument: (requestId: string, docId: string) => void;
  onAddStagePhoto: (
    requestId: string,
    photo: Omit<StagePhoto, 'id' | 'uploadedAt'>
  ) => void;
  onDeleteStagePhoto: (requestId: string, photoId: string) => void;
  onAddSiteExpense: (
    requestId: string,
    expense: Omit<SiteExpenseRecord, 'id'>
  ) => void;
  onDeleteSiteExpense: (requestId: string, expenseId: string) => void;
  onBackToCustomer: () => void;
}

const PAYMENT_REASONS = [
  'Booking & Mobilization Advance',
  'Foundation & Plinth Stage Milestone',
  'Structure & Roof Slab Casting Milestone',
  'Walls & Plastering Stage Milestone',
  'Flooring, Doors & Windows Milestone',
  'Painting, Fittings & Handover Settlement',
  'Material Procurement / Extra Works',
  'Architect & Plan Approval Fees',
];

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
  projectsDbStatus = 'local',
  onLogin,
  onLogout,
  onMarkRead,
  onUpdateStep,
  onUpdateHealth,
  onSaveResourceAllocation,
  onSendPaymentRequest,
  onUpdatePaymentStatus,
  onUpdateVendorStatus,
  onAddProjectVendor,
  onAddProjectDocument,
  onDeleteProjectDocument,
  onAddStagePhoto,
  onDeleteStagePhoto,
  onAddSiteExpense,
  onDeleteSiteExpense,
  onBackToCustomer,
}) => {
  const [email, setEmail] = useState('admin@spacedesigners.in');
  const [password, setPassword] = useState('••••••••');
  const [builderTab, setBuilderTab] = useState<
    | 'dashboard'
    | 'projects'
    | 'payments'
    | 'reports'
    | 'requests'
    | 'engineers'
    | 'architects'
    | 'vendors'
  >('dashboard');
  const [healthFilter, setHealthFilter] = useState<'all' | ProjectHealthStatus>(
    'all'
  );
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<
    'all' | PaymentRequestStatus
  >('all');
  const [modalProject, setModalProject] = useState<ProjectRequest | null>(null);
  const [camModalProject, setCamModalProject] = useState<ProjectRequest | null>(
    null
  );
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [payAmount, setPayAmount] = useState<number>(0);
  const [payEmail, setPayEmail] = useState('');
  const [payReason, setPayReason] = useState(PAYMENT_REASONS[0]);
  const [payNote, setPayNote] = useState('');
  const [paymentSentToast, setPaymentSentToast] = useState(false);

  // Add Vendor inline form state (Manage Project page)
  const [showAddVendor, setShowAddVendor] = useState(false);
  const [newVenCategory, setNewVenCategory] = useState('');
  const [newVenName, setNewVenName] = useState('');
  const [newVenBrands, setNewVenBrands] = useState('');
  const [newVenContact, setNewVenContact] = useState('');
  const [newVenPhone, setNewVenPhone] = useState('');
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
  const [firmVendors, setFirmVendors] = useState<ProjectVendor[]>(() => {
    try {
      const raw = localStorage.getItem('nirmaanest_builder_vendors_v1');
      if (raw) {
        const parsed = JSON.parse(raw) as ProjectVendor[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return createDefaultProjectVendors(4);
  });
  const [vendorCategoryFilter, setVendorCategoryFilter] = useState<string>('All');
  const [showAddFirmVendor, setShowAddFirmVendor] = useState(false);
  const [firmVenCategory, setFirmVenCategory] = useState('');
  const [firmVenName, setFirmVenName] = useState('');
  const [firmVenBrands, setFirmVenBrands] = useState('');
  const [firmVenContact, setFirmVenContact] = useState('');
  const [firmVenPhone, setFirmVenPhone] = useState('');
  const [firmVenRating, setFirmVenRating] = useState<number>(4.5);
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
  const [dbStatus, setDbStatus] = useState<'local' | 'syncing' | 'connected' | 'error'>(
    isSupabaseConfigured ? 'syncing' : 'local'
  );

  const [selectedId, setSelectedId] = useState<string | null>(
    requests[0]?.id ?? null
  );
  const [viewedStepIndex, setViewedStepIndex] = useState<number>(
    requests[0]?.currentStepIndex ?? 0
  );
  const [noteDraft, setNoteDraft] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let cancelled = false;
    setDbStatus('syncing');
    Promise.all([
      fetchSiteEngineersFromDB(),
      fetchArchitectsFromDB(),
      fetchVendorsFromDB(),
    ])
      .then(([dbEngineers, dbArchitects, dbVendors]) => {
        if (cancelled) return;
        if (dbEngineers && dbArchitects) {
          if (dbEngineers.length > 0) setEmployees(dbEngineers);
          if (dbArchitects.length > 0) setArchitects(dbArchitects);
          if (dbVendors && dbVendors.length > 0) setFirmVendors(dbVendors);
          setDbStatus('connected');
        } else {
          setDbStatus('error');
        }
      })
      .catch(() => {
        if (!cancelled) setDbStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, []);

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

  useEffect(() => {
    try {
      localStorage.setItem(
        'nirmaanest_builder_vendors_v1',
        JSON.stringify(firmVendors)
      );
    } catch {
      // ignore
    }
  }, [firmVendors]);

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
    setViewedStepIndex(activeReqForSync.currentStepIndex);
    setAllocationSavedMsg(false);
  }, [activeReqForSync?.id, activeReqForSync?.currentStepIndex]);

  if (!isLoggedIn) {
    const handleSignIn = (e: React.FormEvent) => {
      e.preventDefault();
      onLogin('Space Designers and Constructions Pvt Limited');
    };

    return (
      <div className="mx-auto max-w-md py-8">
        <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#064E3B] text-amber-300 mb-4">
            <HardHat className="h-6 w-6" />
          </div>
          <h1 className="font-display text-xl font-extrabold text-stone-900">
            Space Designers and Constructions Pvt Limited
          </h1>
          <p className="mt-1 text-xs text-stone-500">
            Builder Portal Login · View incoming customer project requests,
            review home estimates, and update construction progress.
          </p>

          {requests.length > 0 && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-900">
              <Bell className="h-4 w-4 shrink-0 text-amber-600" />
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
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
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
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pl-9 pr-3.5 text-sm text-stone-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
                />
              </div>
              <p className="mt-1 text-[11px] text-stone-400">
                Demo credentials pre-filled — click Sign In to preview the
                builder inbox.
              </p>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#064E3B] py-2.5 text-sm font-bold text-white shadow-xs hover:bg-[#053D2E] transition cursor-pointer"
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

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmpName.trim() || !newEmpPhone.trim()) return;
    const created: BuilderEmployee = {
      id: `emp-${Date.now().toString().slice(-4)}`,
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
    if (isSupabaseConfigured) {
      const ok = await insertSiteEngineerToDB(created);
      setDbStatus(ok ? 'connected' : 'error');
    }
  };

  const handleAddArchitect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newArchName.trim() || !newArchPhone.trim()) return;
    const rawName = newArchName.trim();
    const formattedName = rawName.startsWith('Ar.') ? rawName : `Ar. ${rawName}`;
    const created: BuilderEmployee = {
      id: `arc-${Date.now().toString().slice(-4)}`,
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
    if (isSupabaseConfigured) {
      const ok = await insertArchitectToDB(created);
      setDbStatus(ok ? 'connected' : 'error');
    }
  };

  const handleAddFirmVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firmVenCategory.trim() || !firmVenName.trim() || !firmVenPhone.trim())
      return;
    const created: ProjectVendor = {
      id: `ven-${Date.now().toString().slice(-4)}`,
      category: firmVenCategory.trim(),
      vendorName: firmVenName.trim(),
      brands: firmVenBrands.trim() || 'Standard Supply',
      contactPerson: firmVenContact.trim() || 'Sales Desk',
      phone: firmVenPhone.trim(),
      rating: firmVenRating,
      status: 'active',
    };
    setFirmVendors((prev) => [created, ...prev]);
    setFirmVenCategory('');
    setFirmVenName('');
    setFirmVenBrands('');
    setFirmVenContact('');
    setFirmVenPhone('');
    setFirmVenRating(4.5);
    setShowAddFirmVendor(false);
    if (isSupabaseConfigured) {
      await insertVendorToDB(created);
    }
  };

  const handleRateFirmVendor = async (vendorId: string, stars: number) => {
    setFirmVendors((prev) =>
      prev.map((v) => (v.id === vendorId ? { ...v, rating: stars } : v))
    );
    if (isSupabaseConfigured) {
      await updateVendorRatingInDB(vendorId, stars);
    }
  };

  return (
    <div className="space-y-6">
      {/* Builder Dashboard Header */}
      <div className="rounded-2xl bg-[#064E3B] px-6 pt-5 pb-0 text-white shadow-md overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#065F46] text-white">
              <HardHat className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-lg font-extrabold text-white">
                  {builderName}
                </h1>
                {projectsDbStatus === 'connected' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-green-500/20 px-2.5 py-0.5 text-[10px] font-bold text-green-300 ring-1 ring-inset ring-green-400/30">
                    <Database className="h-3 w-3" />
                    Cloud DB Live
                  </span>
                )}
                {unreadCount > 0 && (
                  <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    {unreadCount} New Request{unreadCount > 1 ? 's' : ''}
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-400">
                Space Designers and Constructions Pvt Limited · Manage projects,
                site engineers, architects &amp; vendors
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
                ? 'border-amber-500 text-white'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Master Dashboard</span>
          </button>
          <button
            type="button"
            onClick={() => setBuilderTab('projects')}
            className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
              builderTab === 'projects' || builderTab === 'requests'
                ? 'border-amber-500 text-white'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <FolderKanban className="h-4 w-4" />
            <span>Projects</span>
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold text-white">
              {requests.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setBuilderTab('payments')}
            className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
              builderTab === 'payments'
                ? 'border-amber-500 text-white'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <Wallet className="h-4 w-4" />
            <span>Payments</span>
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold text-white">
              {requests.reduce(
                (sum, r) => sum + (r.paymentRequests?.length ?? 0),
                0
              )}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (
                builderTab !== 'engineers' &&
                builderTab !== 'architects' &&
                builderTab !== 'vendors'
              ) {
                setBuilderTab('engineers');
              }
            }}
            className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
              builderTab === 'engineers' ||
              builderTab === 'architects' ||
              builderTab === 'vendors'
                ? 'border-amber-500 text-white'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Team Directory</span>
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold text-white">
              {employees.length + architects.length + firmVendors.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setBuilderTab('reports')}
            className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
              builderTab === 'reports'
                ? 'border-amber-500 text-white'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            <span>Reports</span>
            <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
              5
            </span>
          </button>
        </nav>
      </div>

      {/* Team Directory Sub-Navigation Bar */}
      {(builderTab === 'engineers' ||
        builderTab === 'architects' ||
        builderTab === 'vendors') && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white px-4 py-3 shadow-xs">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#064E3B]" />
            <span className="font-display text-sm font-extrabold text-stone-900">
              Team Directory
            </span>
            <span className="hidden sm:inline text-xs text-stone-400">
              · Manage your site engineers, architects & approved vendors
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setBuilderTab('engineers')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                builderTab === 'engineers'
                  ? 'bg-[#064E3B] text-white shadow-xs'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              <HardHat className="h-3.5 w-3.5" />
              <span>Site Engineers</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  builderTab === 'engineers'
                    ? 'bg-white/20 text-white'
                    : 'bg-white text-stone-700'
                }`}
              >
                {employees.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setBuilderTab('architects')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                builderTab === 'architects'
                  ? 'bg-[#064E3B] text-white shadow-xs'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Architects</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  builderTab === 'architects'
                    ? 'bg-white/20 text-white'
                    : 'bg-white text-stone-700'
                }`}
              >
                {architects.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setBuilderTab('vendors')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                builderTab === 'vendors'
                  ? 'bg-[#064E3B] text-white shadow-xs'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              <Store className="h-3.5 w-3.5" />
              <span>Vendors</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  builderTab === 'vendors'
                    ? 'bg-white/20 text-white'
                    : 'bg-white text-stone-700'
                }`}
              >
                {firmVendors.length}
              </span>
            </button>
          </div>
        </div>
      )}

      {builderTab === 'reports' ? (
        <BuilderReportsTab
          requests={requests}
          employees={employees}
          architects={architects}
          firmVendors={firmVendors}
        />
      ) : builderTab === 'dashboard' ? (() => {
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
                    Click any card to open those projects in the Projects tab
                  </p>
                </div>
                <span className="rounded-full bg-stone-100 px-3 py-1 font-mono-num text-xs font-bold text-stone-700">
                  Portfolio: {formatINRCompact(totalPortfolioValue)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <button
                  type="button"
                  onClick={() => {
                    setHealthFilter('all');
                    setBuilderTab('projects');
                  }}
                  className="rounded-2xl border border-[#064E3B] bg-[#064E3B] p-4 text-left text-white shadow-sm hover:bg-[#053D2E] transition cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-stone-300">Total Projects</span>
                    <Building2 className="h-4 w-4 text-amber-300" />
                  </div>
                  <div className="mt-2 font-mono-num text-2xl font-extrabold">
                    {totalCount}
                  </div>
                  <div className="mt-0.5 text-[11px] text-stone-300">
                    {formatINRCompact(totalPortfolioValue)} total value
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setHealthFilter('active');
                    setBuilderTab('projects');
                  }}
                  className="rounded-2xl border border-stone-200 bg-white p-4 text-left hover:border-[#4E9F3D] hover:bg-green-50/40 transition cursor-pointer"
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
                  onClick={() => {
                    setHealthFilter('delayed');
                    setBuilderTab('projects');
                  }}
                  className="rounded-2xl border border-stone-200 bg-white p-4 text-left hover:border-amber-400 hover:bg-amber-50/40 transition cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
                    <span>Delayed</span>
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                  </div>
                  <div className="mt-2 font-mono-num text-2xl font-extrabold text-emerald-800">
                    {delayedList.length}
                  </div>
                  <div className="mt-0.5 text-[11px] text-stone-500">
                    {delayedPct}% need attention
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setHealthFilter('hold');
                    setBuilderTab('projects');
                  }}
                  className="rounded-2xl border border-stone-200 bg-white p-4 text-left hover:border-stone-400 hover:bg-stone-50 transition cursor-pointer"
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
                      <span className="h-2.5 w-2.5 rounded-full bg-[#065F46]" />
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
                    <TrendingUp className="h-4 w-4 text-amber-600" />
                  </div>
                  <div className="mt-2 font-mono-num text-xl font-extrabold text-emerald-800">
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
          </div>
        );
      })() : builderTab === 'projects' ? (() => {
        const filteredProjects =
          healthFilter === 'all'
            ? requests
            : requests.filter(
                (r) => (r.projectHealth ?? 'active') === healthFilter
              );
        return (
          <div className="space-y-5">
            {/* Projects Filter Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
              <div>
                <h2 className="font-display text-base font-bold text-stone-900">
                  All Projects ({filteredProjects.length})
                </h2>
                <p className="text-xs text-stone-500">
                  Click <strong>Open</strong> to view full details or{' '}
                  <strong>Manage</strong> to update stages & crew
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'active', label: 'Active' },
                    { id: 'delayed', label: 'Delayed' },
                    { id: 'hold', label: 'On Hold' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setHealthFilter(f.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      healthFilter === f.id
                        ? 'bg-[#064E3B] text-white'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Projects List Grid */}
            <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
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
                      <th className="py-3 pl-3 pr-5 text-right">Actions</th>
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
                            <div className="flex items-center gap-1.5 font-bold text-stone-900">
                              {!proj.builderRead && (
                                <span className="rounded-full bg-[#065F46] px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                                  New
                                </span>
                              )}
                              <span>
                                {proj.projectSnapshot.name || 'My New Home'}
                              </span>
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
                          <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setModalProject(proj)}
                                className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-stone-700 hover:bg-stone-50 hover:border-stone-300 transition cursor-pointer"
                              >
                                <Eye className="h-3 w-3 text-stone-500" />
                                Open
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  handleSelectRequest(proj);
                                  setBuilderTab('requests');
                                }}
                                className="inline-flex items-center gap-1 rounded-lg bg-[#065F46] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#064E3B] transition cursor-pointer"
                              >
                                Manage
                              </button>
                            </div>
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
      })() : builderTab === 'payments' ? (() => {
        const allPayments = requests
          .flatMap((req) =>
            (req.paymentRequests ?? []).map((pr) => ({
              requestId: req.id,
              projectName: req.projectSnapshot.name || 'My New Home',
              referenceCode: req.referenceCode,
              customerName: req.customer.fullName,
              email: pr.email,
              payment: pr,
            }))
          )
          .sort(
            (a, b) =>
              new Date(b.payment.sentAt).getTime() -
              new Date(a.payment.sentAt).getTime()
          );

        const filteredPayments =
          paymentStatusFilter === 'all'
            ? allPayments
            : allPayments.filter(
                (row) => row.payment.status === paymentStatusFilter
              );

        const completedTotal = allPayments
          .filter((r) => r.payment.status === 'completed')
          .reduce((s, r) => s + r.payment.amount, 0);
        const pendingTotal = allPayments
          .filter((r) => r.payment.status === 'pending')
          .reduce((s, r) => s + r.payment.amount, 0);

        const handleExportExcel = () => {
          exportPaymentsToExcel(
            filteredPayments.map((row) => ({
              projectName: row.projectName,
              referenceCode: row.referenceCode,
              customerName: row.customerName,
              email: row.email,
              reason: row.payment.reason,
              amount: row.payment.amount,
              status: row.payment.status,
              initiatedOn: formatShortDate(row.payment.sentAt),
              doneOn:
                row.payment.status === 'completed' && row.payment.paidAt
                  ? formatShortDate(row.payment.paidAt)
                  : '-',
            }))
          );
        };

        return (
          <div className="space-y-5">
            {/* Payments Header & Filter Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
              <div>
                <h2 className="font-display text-base font-bold text-stone-900">
                  Customer Payments Ledger ({filteredPayments.length})
                </h2>
                <p className="mt-0.5 text-xs text-stone-500">
                  Completed:{' '}
                  <strong className="font-mono-num text-[#3E8E2F]">
                    {formatINRCompact(completedTotal)}
                  </strong>{' '}
                  · Pending:{' '}
                  <strong className="font-mono-num text-amber-700">
                    {formatINRCompact(pendingTotal)}
                  </strong>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex flex-wrap items-center gap-1">
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'completed', label: 'Completed' },
                      { id: 'pending', label: 'Pending' },
                      { id: 'withdrawn', label: 'Withdrawn' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setPaymentStatusFilter(f.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        paymentStatusFilter === f.id
                          ? 'bg-[#064E3B] text-white'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleExportExcel}
                  disabled={filteredPayments.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4E9F3D] px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#3E8E2F] disabled:opacity-40 transition cursor-pointer"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                  Download to Excel
                </button>
              </div>
            </div>

            {/* Payments Grid */}
            <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 bg-stone-50/70 text-[10px] font-bold uppercase tracking-wider text-stone-500">
                      <th className="py-3 pl-5 pr-3">Project</th>
                      <th className="px-3 py-3">Customer Name</th>
                      <th className="px-3 py-3 text-right">Request Amount</th>
                      <th className="px-3 py-3 text-center">Payment Status</th>
                      <th className="px-3 py-3">Payment Initiated On</th>
                      <th className="px-3 py-3">Payment Done On</th>
                      <th className="py-3 pl-3 pr-5 text-right">Notify</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredPayments.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="py-10 text-center text-stone-400"
                        >
                          No payment records found for this filter.
                        </td>
                      </tr>
                    ) : (
                      filteredPayments.map((row) => {
                        const pr = row.payment;
                        const statusStyle =
                          pr.status === 'completed'
                            ? 'border-green-200 bg-green-50 text-green-800'
                            : pr.status === 'withdrawn'
                              ? 'border-stone-200 bg-stone-100 text-stone-600'
                              : 'border-amber-200 bg-amber-50 text-amber-800';
                        return (
                          <tr
                            key={pr.id}
                            className="hover:bg-stone-50/70 transition-colors"
                          >
                            <td className="py-3 pl-5 pr-3">
                              <div className="font-bold text-stone-900">
                                {row.projectName}
                              </div>
                              <div className="text-[10px] text-stone-500">
                                <span className="font-mono-num text-stone-400">
                                  {row.referenceCode}
                                </span>{' '}
                                · {pr.reason}
                                {pr.paymentMethod ? ` · ${pr.paymentMethod}` : ''}
                                {pr.paymentReference
                                  ? ` (${pr.paymentReference})`
                                  : ''}
                              </div>
                            </td>
                            <td className="px-3 py-3">
                              <div className="font-semibold text-stone-800">
                                {row.customerName}
                              </div>
                              <div className="font-mono-num text-[10px] text-stone-400">
                                {row.email}
                              </div>
                            </td>
                            <td className="px-3 py-3 text-right font-mono-num font-extrabold text-stone-900 whitespace-nowrap">
                              {formatINR(pr.amount)}
                            </td>
                            <td className="px-3 py-3 text-center">
                              <select
                                value={pr.status}
                                onChange={(e) =>
                                  onUpdatePaymentStatus(
                                    row.requestId,
                                    pr.id,
                                    e.target.value as PaymentRequestStatus
                                  )
                                }
                                aria-label={`Payment status for ${row.projectName}`}
                                className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase focus:outline-none cursor-pointer ${statusStyle}`}
                              >
                                <option value="pending">Pending</option>
                                <option value="completed">Completed</option>
                                <option value="withdrawn">Withdrawn</option>
                              </select>
                            </td>
                            <td className="px-3 py-3 font-mono-num text-stone-600 whitespace-nowrap">
                              {formatShortDate(pr.sentAt)}
                            </td>
                            <td className="px-3 py-3 font-mono-num whitespace-nowrap">
                              {pr.status === 'completed' && pr.paidAt ? (
                                <span className="font-semibold text-[#3E8E2F]">
                                  {formatShortDate(pr.paidAt)}
                                </span>
                              ) : (
                                <span className="text-stone-400">—</span>
                              )}
                            </td>
                            <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => {
                                  const proj = requests.find(
                                    (r) => r.id === row.requestId
                                  );
                                  if (!proj) return;
                                  openWhatsAppMessage(
                                    buildPaymentRequestWhatsAppMessage(proj, pr),
                                    proj.customer.phone
                                  );
                                }}
                                title="Send pre-filled payment message on WhatsApp"
                                className="inline-flex items-center gap-1 rounded-lg bg-[#25D366]/15 border border-[#25D366]/40 px-2.5 py-1 text-[11px] font-bold text-[#15803D] hover:bg-[#25D366]/25 transition cursor-pointer"
                              >
                                <MessageCircle className="h-3.5 w-3.5" />
                                <span>WhatsApp</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })() : builderTab === 'vendors' ? (() => {
        const categories = [
          'All',
          ...Array.from(new Set(firmVendors.map((v) => v.category))),
        ];
        const filteredVendors =
          vendorCategoryFilter === 'All'
            ? firmVendors
            : firmVendors.filter((v) => v.category === vendorCategoryFilter);

        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-base font-bold text-stone-900">
                    Firm Vendors & Suppliers Directory ({filteredVendors.length})
                  </h2>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      dbStatus === 'connected'
                        ? 'bg-green-100 text-green-800'
                        : dbStatus === 'error'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    <Database className="h-3 w-3" />
                    {dbStatus === 'connected'
                      ? 'Supabase DB Synced'
                      : dbStatus === 'syncing'
                        ? 'Syncing Supabase…'
                        : dbStatus === 'error'
                          ? 'Supabase Error (Local fallback)'
                          : 'Local Storage'}
                  </span>
                </div>
                <p className="text-xs text-stone-500">
                  Approved material suppliers for Cement & Sand, Steel, Tiles,
                  Paint, UPVC Windows, Doors, Grill & more
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddFirmVendor((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#065F46] px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#064E3B] transition cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Vendor
              </button>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setVendorCategoryFilter(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    vendorCategoryFilter === cat
                      ? 'bg-[#064E3B] text-white'
                      : 'border border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {showAddFirmVendor && (
              <form
                onSubmit={handleAddFirmVendor}
                className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5 shadow-xs space-y-3.5"
              >
                <h3 className="font-display text-sm font-bold text-stone-900">
                  Add New Vendor to Firm Directory
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    required
                    value={firmVenCategory}
                    onChange={(e) => setFirmVenCategory(e.target.value)}
                    placeholder="Category (e.g., Cement & Sand, Steel) *"
                    className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-900 focus:border-emerald-700 focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={firmVenName}
                    onChange={(e) => setFirmVenName(e.target.value)}
                    placeholder="Vendor / Supplier Name *"
                    className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-900 focus:border-emerald-700 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={firmVenBrands}
                    onChange={(e) => setFirmVenBrands(e.target.value)}
                    placeholder="Brands / Specialty"
                    className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-stone-900 focus:border-emerald-700 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                  <input
                    type="text"
                    value={firmVenContact}
                    onChange={(e) => setFirmVenContact(e.target.value)}
                    placeholder="Contact Person"
                    className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-stone-900 focus:border-emerald-700 focus:outline-none"
                  />
                  <input
                    type="tel"
                    required
                    value={firmVenPhone}
                    onChange={(e) => setFirmVenPhone(e.target.value)}
                    placeholder="Phone Number *"
                    className="rounded-xl border border-stone-200 bg-white px-3 py-2 font-mono-num text-xs text-stone-900 focus:border-emerald-700 focus:outline-none"
                  />
                  <select
                    value={firmVenRating}
                    onChange={(e) => setFirmVenRating(Number(e.target.value))}
                    aria-label="Vendor Rating"
                    className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-900 focus:border-emerald-700 focus:outline-none cursor-pointer"
                  >
                    <option value={5}>5.0 ★ (Top Rated)</option>
                    <option value={4.5}>4.5 ★ (Very Good)</option>
                    <option value={4}>4.0 ★ (Good)</option>
                    <option value={3.5}>3.5 ★ (Average)</option>
                    <option value={3}>3.0 ★ (Fair)</option>
                  </select>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddFirmVendor(false)}
                      className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-[#064E3B] px-4 py-2 text-xs font-bold text-white hover:bg-[#053D2E] cursor-pointer"
                    >
                      Save Vendor
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredVendors.map((ven) => {
                const supplyingProjects = requests.filter((r) => {
                  if (r.status === 'completed') return false;
                  const list =
                    r.vendors && r.vendors.length > 0
                      ? r.vendors
                      : createDefaultProjectVendors(r.currentStepIndex);
                  return list.some(
                    (pv) =>
                      pv.vendorName === ven.vendorName && pv.status === 'active'
                  );
                });
                const isSupplying = supplyingProjects.length > 0;

                return (
                  <div
                    key={ven.id}
                    className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 text-[10px] font-bold uppercase text-amber-900">
                          {ven.category}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            isSupplying
                              ? 'bg-green-100 text-green-800'
                              : 'bg-stone-100 text-stone-600'
                          }`}
                        >
                          {isSupplying ? 'Active Supply' : 'On Standby'}
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-sm font-bold text-stone-900">
                        {ven.vendorName}
                      </h3>
                      <p className="mt-0.5 text-xs text-stone-500">
                        {ven.brands}
                      </p>

                      {/* Vendor 5-Star Rating (clickable to update live in Supabase) */}
                      <div className="mt-2.5 flex items-center gap-1.5">
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => {
                            const score = ven.rating ?? 4.5;
                            const filled = star <= Math.round(score);
                            return (
                              <button
                                key={star}
                                type="button"
                                onClick={() =>
                                  handleRateFirmVendor(ven.id, star)
                                }
                                title={`Set rating to ${star}.0 / 5`}
                                aria-label={`Rate ${ven.vendorName} ${star} stars`}
                                className="p-0.5 transition-transform hover:scale-110 cursor-pointer"
                              >
                                <Star
                                  className={`h-3.5 w-3.5 ${
                                    filled
                                      ? 'fill-amber-400 text-amber-500'
                                      : 'text-stone-300'
                                  }`}
                                />
                              </button>
                            );
                          })}
                        </div>
                        <span className="font-mono-num text-xs font-bold text-stone-800">
                          {(ven.rating ?? 4.5).toFixed(1)}
                        </span>
                        <span className="text-[10px] text-stone-400">/ 5</span>
                      </div>

                      <div className="mt-3 space-y-1.5 text-xs text-stone-600">
                        <div className="flex items-center gap-2">
                          <User className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                          <span>{ven.contactPerson}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                          <span className="font-mono-num font-semibold text-stone-800">
                            {ven.phone}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Active Projects Count & Leaf Green Bars */}
                    <div className="mt-4 border-t border-stone-100 pt-3.5">
                      <div className="flex items-center justify-between text-[11px] mb-2">
                        <span className="font-semibold text-stone-600">
                          Active Projects
                        </span>
                        <span className="font-mono-num font-bold text-stone-900">
                          {supplyingProjects.length}
                        </span>
                      </div>

                      {isSupplying ? (
                        <div className="flex items-center gap-1.5">
                          {supplyingProjects.map((proj) => (
                            <button
                              key={proj.id}
                              type="button"
                              onClick={() => {
                                handleSelectRequest(proj);
                                setBuilderTab('requests');
                              }}
                              title={
                                proj.projectSnapshot.name || proj.referenceCode
                              }
                              className="h-2.5 flex-1 max-w-12 rounded-full bg-[#4E9F3D] hover:bg-[#3E8E2F] transition cursor-pointer"
                            />
                          ))}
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
        );
      })() : builderTab === 'architects' ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-base font-bold text-stone-900">
                  Firm Architects Directory ({architects.length})
                </h2>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    dbStatus === 'connected'
                      ? 'bg-green-100 text-green-800'
                      : dbStatus === 'error'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  <Database className="h-3 w-3" />
                  {dbStatus === 'connected'
                    ? 'Supabase DB Synced'
                    : dbStatus === 'syncing'
                      ? 'Syncing Supabase…'
                      : dbStatus === 'error'
                        ? 'Supabase Error (Local fallback)'
                        : 'Local Storage (Add .env for Supabase)'}
                </span>
              </div>
              <p className="text-xs text-stone-500">
                All residential architects available for design, drawings &
                municipal approvals
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddArchitect((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#065F46] px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#064E3B] transition cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Architect
            </button>
          </div>

          {showAddArchitect && (
            <form
              onSubmit={handleAddArchitect}
              className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5 shadow-xs space-y-4"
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
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-900 focus:border-emerald-700 focus:outline-none"
                />
                <input
                  type="text"
                  value={newArchRole}
                  onChange={(e) => setNewArchRole(e.target.value)}
                  placeholder="Specialization"
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-stone-900 focus:border-emerald-700 focus:outline-none"
                />
                <input
                  type="tel"
                  required
                  value={newArchPhone}
                  onChange={(e) => setNewArchPhone(e.target.value)}
                  placeholder="Phone Number *"
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 font-mono-num text-xs text-stone-900 focus:border-emerald-700 focus:outline-none"
                />
                <input
                  type="number"
                  min={1}
                  max={40}
                  value={newArchExp}
                  onChange={(e) => setNewArchExp(Number(e.target.value))}
                  placeholder="Exp (yrs)"
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 font-mono-num text-xs text-stone-900 focus:border-emerald-700 focus:outline-none"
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
                  className="rounded-xl bg-[#064E3B] px-4 py-2 text-xs font-bold text-white hover:bg-[#053D2E] cursor-pointer"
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
                            ? 'bg-amber-100 text-amber-900'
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
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-base font-bold text-stone-900">
                  Firm Site Engineers Directory ({employees.length})
                </h2>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    dbStatus === 'connected'
                      ? 'bg-green-100 text-green-800'
                      : dbStatus === 'error'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  <Database className="h-3 w-3" />
                  {dbStatus === 'connected'
                    ? 'Supabase DB Synced'
                    : dbStatus === 'syncing'
                      ? 'Syncing Supabase…'
                      : dbStatus === 'error'
                        ? 'Supabase Error (Local fallback)'
                        : 'Local Storage (Add .env for Supabase)'}
                </span>
              </div>
              <p className="text-xs text-stone-500">
                All civil site engineers available for allocation on customer
                projects
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddEngineer((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#065F46] px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#064E3B] transition cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Site Engineer
            </button>
          </div>

          {showAddEngineer && (
            <form
              onSubmit={handleAddEmployee}
              className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5 shadow-xs space-y-4"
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
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-900 focus:border-emerald-700 focus:outline-none"
                />
                <input
                  type="text"
                  value={newEmpRole}
                  onChange={(e) => setNewEmpRole(e.target.value)}
                  placeholder="Role / Specialization"
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-stone-900 focus:border-emerald-700 focus:outline-none"
                />
                <input
                  type="tel"
                  required
                  value={newEmpPhone}
                  onChange={(e) => setNewEmpPhone(e.target.value)}
                  placeholder="Phone Number *"
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 font-mono-num text-xs text-stone-900 focus:border-emerald-700 focus:outline-none"
                />
                <input
                  type="number"
                  min={1}
                  max={40}
                  value={newEmpExp}
                  onChange={(e) => setNewEmpExp(Number(e.target.value))}
                  placeholder="Exp (yrs)"
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 font-mono-num text-xs text-stone-900 focus:border-emerald-700 focus:outline-none"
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
                  className="rounded-xl bg-[#064E3B] px-4 py-2 text-xs font-bold text-white hover:bg-[#053D2E] cursor-pointer"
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
                            ? 'bg-amber-100 text-amber-900'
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
            className="mt-4 rounded-xl bg-[#065F46] px-4 py-2 text-xs font-bold text-white hover:bg-[#064E3B] transition cursor-pointer"
          >
            Go to Customer Estimator
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Back to Project List + Request Payment bar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setBuilderTab('projects')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 shadow-2xs hover:bg-stone-50 hover:border-stone-300 transition cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-stone-500" />
              Back to Project List
            </button>

            {selectedRequest && (
              <div className="flex flex-wrap items-center gap-2">
                {paymentSentToast && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal-100 px-3 py-1 text-xs font-bold text-teal-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Payment request sent!
                  </span>
                )}
                <button
                  type="button"
                  onClick={() =>
                    openWelcomeLetterPDF(selectedRequest, builderName)
                  }
                  title={`Open Welcome Letter PDF for ${selectedRequest.customer.fullName}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 shadow-2xs hover:bg-amber-100 transition cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5 text-amber-600" />
                  Welcome Letter
                </button>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    selectedRequest.customer.siteAddress || 'India'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-bold text-stone-800 shadow-2xs hover:bg-stone-50 hover:border-stone-300 transition"
                  title={`Open ${selectedRequest.customer.siteAddress} in Google Maps`}
                >
                  <MapPin className="h-3.5 w-3.5 text-amber-600" />
                  Location
                </a>
                <button
                  type="button"
                  onClick={() =>
                    openWhatsAppMessage(
                      buildStageUpdateWhatsAppMessage(selectedRequest),
                      selectedRequest.customer.phone
                    )
                  }
                  title={`Send stage progress update to ${selectedRequest.customer.fullName} on WhatsApp`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#1EBE5D] transition cursor-pointer"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp Update
                </button>
                <button
                  type="button"
                  onClick={() => setCamModalProject(selectedRequest)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#064E3B] px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#053D2E] transition cursor-pointer"
                >
                  <Video className="h-3.5 w-3.5 text-red-400" />
                  View Project CAM
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const step =
                      PROJECT_LIFECYCLE_STEPS[selectedRequest.currentStepIndex];
                    const stageCost = step
                      ? getStepEstimatedCost(
                          step,
                          selectedRequest.estimateSnapshot
                        )
                      : null;
                    const defaultAmt = Math.round(
                      stageCost ??
                        selectedRequest.estimateSnapshot.grandTotal * 0.1
                    );
                    const defaultEmail =
                      selectedRequest.customer.email ||
                      `${selectedRequest.customer.fullName
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, '.')}@gmail.com`;
                    setPayAmount(defaultAmt);
                    setPayEmail(defaultEmail);
                    setPayReason(
                      selectedRequest.currentStepIndex <= 4
                        ? PAYMENT_REASONS[0]
                        : selectedRequest.currentStepIndex === 5
                          ? PAYMENT_REASONS[1]
                          : selectedRequest.currentStepIndex === 6
                            ? PAYMENT_REASONS[2]
                            : selectedRequest.currentStepIndex === 7
                              ? PAYMENT_REASONS[3]
                              : selectedRequest.currentStepIndex === 8
                                ? PAYMENT_REASONS[4]
                                : PAYMENT_REASONS[5]
                    );
                    setPayNote('');
                    setPaymentModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4E9F3D] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#3E8E2F] transition cursor-pointer"
                >
                  <IndianRupee className="h-3.5 w-3.5" />
                  Request Payment
                </button>
              </div>
            )}
          </div>

          {/* Dedicated Single-Project Manage View */}
          {selectedRequest && (
            <div className="space-y-5">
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
                    <div className="font-display text-xl font-extrabold text-emerald-800">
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
                                      ? 'bg-[#065F46] text-white'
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

                  <div className="flex flex-wrap items-center gap-1.5 mb-3">
                    {PROJECT_LIFECYCLE_STEPS.map((step) => {
                      const isDone =
                        step.index < selectedRequest.currentStepIndex ||
                        selectedRequest.status === 'completed';
                      const isCurr =
                        step.index === selectedRequest.currentStepIndex &&
                        selectedRequest.status !== 'completed';
                      const isViewing = viewedStepIndex === step.index;
                      return (
                        <button
                          key={step.id}
                          type="button"
                          onClick={() => setViewedStepIndex(step.index)}
                          title={
                            isDone
                              ? 'Completed (Locked) — click to view details'
                              : isCurr
                                ? 'Current active step'
                                : 'Upcoming step — click to preview details'
                          }
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                            isCurr
                              ? 'bg-[#065F46] text-white shadow-xs'
                              : isDone
                                ? 'bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100/70'
                                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                          } ${isViewing ? 'ring-2 ring-amber-500 ring-offset-1' : ''}`}
                        >
                          {isDone && (
                            <Lock className="h-2.5 w-2.5 text-teal-600 shrink-0" />
                          )}
                          <span>
                            {step.index + 1}. {step.title.split(' ')[0]}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Read-only Step Details Panel when viewing a Completed or Upcoming Step */}
                  {(() => {
                    const inspectedStep =
                      PROJECT_LIFECYCLE_STEPS[viewedStepIndex];
                    if (
                      !inspectedStep ||
                      (viewedStepIndex === selectedRequest.currentStepIndex &&
                        selectedRequest.status !== 'completed')
                    ) {
                      return null;
                    }
                    const isDone =
                      inspectedStep.index < selectedRequest.currentStepIndex ||
                      selectedRequest.status === 'completed';
                    const dates = getStepDisplayDates(
                      selectedRequest,
                      inspectedStep.index
                    );
                    const stepCost = getStepEstimatedCost(
                      inspectedStep,
                      selectedRequest.estimateSnapshot
                    );
                    const rating =
                      selectedRequest.stepRatings?.[inspectedStep.index];

                    return (
                      <div
                        className={`mb-4 rounded-2xl border p-4 text-xs ${
                          isDone
                            ? 'border-teal-200 bg-teal-50/40'
                            : 'border-stone-200 bg-stone-50/70'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono-num text-[10px] font-bold text-stone-400">
                                STEP 0{inspectedStep.index + 1}
                              </span>
                              <h4 className="font-display text-sm font-bold text-stone-900">
                                {inspectedStep.title}
                              </h4>
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                  isDone
                                    ? 'bg-teal-100 text-teal-800'
                                    : 'bg-stone-200 text-stone-600'
                                }`}
                              >
                                {isDone && <Lock className="h-2.5 w-2.5" />}
                                {isDone ? 'Completed · Locked' : 'Upcoming'}
                              </span>
                            </div>
                            <p className="mt-1 text-stone-600">
                              {inspectedStep.description}
                            </p>
                          </div>

                          {selectedRequest.status !== 'completed' && (
                            <button
                              type="button"
                              onClick={() =>
                                setViewedStepIndex(
                                  selectedRequest.currentStepIndex
                                )
                              }
                              className="shrink-0 text-[11px] font-bold text-emerald-800 hover:underline cursor-pointer"
                            >
                              Return to Current Step →
                            </button>
                          )}
                        </div>

                        {/* Dates & Stage Cost */}
                        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="inline-flex items-center gap-1 rounded-md border border-stone-200 bg-white px-2.5 py-1 font-mono-num text-stone-700">
                            <Calendar className="h-3 w-3 text-stone-400" />
                            {dates.isEstimatedStart ? 'Est. Start:' : 'Start:'}{' '}
                            <strong>{dates.startDateLabel}</strong>
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-md border border-stone-200 bg-white px-2.5 py-1 font-mono-num text-stone-700">
                            <CheckCircle2 className="h-3 w-3 text-teal-600" />
                            {dates.isEstimatedEnd ? 'Est. End:' : 'End:'}{' '}
                            <strong>{dates.endDateLabel}</strong>
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-md border border-stone-200 bg-white px-2.5 py-1 font-mono-num text-stone-700">
                            <Clock className="h-3 w-3 text-amber-600" />
                            {dates.durationDays}{' '}
                            {dates.durationDays === 1 ? 'day' : 'days'}
                          </span>
                          {stepCost && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-white border border-stone-200 px-2.5 py-1 font-mono-num font-bold text-emerald-800">
                              Est. {formatINRCompact(stepCost)}
                            </span>
                          )}
                        </div>

                        {/* Step 04 Document Collection Panel (view & upload documents) */}
                        {inspectedStep.id === 'document_collection' && (
                          <div className="mt-3">
                            <ProjectDocumentsPanel
                              documents={selectedRequest.documents ?? []}
                              role="builder"
                              uploaderName={builderName || 'Space Designers Team'}
                              onAddDocument={(doc) =>
                                onAddProjectDocument(selectedRequest.id, doc)
                              }
                              onDeleteDocument={(docId) =>
                                onDeleteProjectDocument(selectedRequest.id, docId)
                              }
                            />
                          </div>
                        )}

                        {/* Stage-Wise Site Photo Gallery when inspecting Construction Steps (Steps 06-10) */}
                        {inspectedStep.index >= 5 && (
                          <div className="mt-3">
                            <StagePhotoGallery
                              photos={selectedRequest.stagePhotos ?? []}
                              stepIndex={inspectedStep.index}
                              canUpload
                              uploaderName={
                                selectedRequest.resourceAllocation
                                  ?.siteEngineerName ||
                                builderName ||
                                'Site Engineer'
                              }
                              onAddPhoto={(photo) =>
                                onAddStagePhoto(selectedRequest.id, photo)
                              }
                              onDeletePhoto={(photoId) =>
                                onDeleteStagePhoto(selectedRequest.id, photoId)
                              }
                            />
                          </div>
                        )}

                        {/* Read-only Resource Allocation Recap */}
                        {inspectedStep.id === 'resource_allocation' &&
                          selectedRequest.resourceAllocation && (
                            <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-[11px]">
                              <span>
                                Site Engineer:{' '}
                                <strong className="text-stone-900">
                                  {
                                    selectedRequest.resourceAllocation
                                      .siteEngineerName
                                  }
                                </strong>
                              </span>
                              {selectedRequest.resourceAllocation
                                .architectName && (
                                <span>
                                  · Architect:{' '}
                                  <strong className="text-stone-900">
                                    {
                                      selectedRequest.resourceAllocation
                                        .architectName
                                    }
                                  </strong>
                                </span>
                              )}
                              {selectedRequest.resourceAllocation
                                .workersCount && (
                                <span>
                                  · Crew:{' '}
                                  <strong className="text-stone-900">
                                    {
                                      selectedRequest.resourceAllocation
                                        .workersCount
                                    }{' '}
                                    Workers
                                  </strong>
                                </span>
                              )}
                            </div>
                          )}

                        {/* Customer Rating if rated */}
                        {rating && (
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/60 px-3 py-2 text-[11px]">
                            <span className="font-semibold text-stone-800">
                              Customer Rating:{' '}
                              <strong className="text-amber-800">
                                {rating.stars}/5 ★
                              </strong>
                            </span>
                            {rating.comment && (
                              <span className="italic text-stone-600">
                                “{rating.comment}”
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Step 04: Document Collection Panel (shown when Document Collection is the active step) */}
                  {PROJECT_LIFECYCLE_STEPS[selectedRequest.currentStepIndex]
                    ?.id === 'document_collection' && (
                    <div className="mb-5 space-y-2.5">
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            openWhatsAppMessage(
                              buildDocumentReminderWhatsAppMessage(
                                selectedRequest
                              ),
                              selectedRequest.customer.phone
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366]/15 border border-[#25D366]/40 px-3 py-1.5 text-xs font-bold text-[#15803D] hover:bg-[#25D366]/25 transition cursor-pointer"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          Remind Pending Docs on WhatsApp
                        </button>
                      </div>
                      <ProjectDocumentsPanel
                        documents={selectedRequest.documents ?? []}
                        role="builder"
                        uploaderName={builderName || 'Space Designers Team'}
                        onAddDocument={(doc) =>
                          onAddProjectDocument(selectedRequest.id, doc)
                        }
                        onDeleteDocument={(docId) =>
                          onDeleteProjectDocument(selectedRequest.id, docId)
                        }
                      />
                    </div>
                  )}

                  {/* Active Construction Stage Photo Gallery (Steps 06-10) */}
                  {selectedRequest.currentStepIndex >= 5 && (
                    <div className="mb-5">
                      <StagePhotoGallery
                        photos={selectedRequest.stagePhotos ?? []}
                        stepIndex={selectedRequest.currentStepIndex}
                        canUpload
                        uploaderName={
                          selectedRequest.resourceAllocation
                            ?.siteEngineerName ||
                          builderName ||
                          'Site Engineer'
                        }
                        onAddPhoto={(photo) =>
                          onAddStagePhoto(selectedRequest.id, photo)
                        }
                        onDeletePhoto={(photoId) =>
                          onDeleteStagePhoto(selectedRequest.id, photoId)
                        }
                      />
                    </div>
                  )}

                  {/* Step 05: Site Engineer & Crew Allocation (shown only on Resource Allocation step) */}
                  {PROJECT_LIFECYCLE_STEPS[selectedRequest.currentStepIndex]
                    ?.id === 'resource_allocation' && (
                    <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50/40 p-4 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <HardHat className="h-4 w-4 text-amber-600" />
                          <h4 className="font-display text-sm font-bold text-stone-900">
                            Step 05 · Site Engineer, Architect & Crew Allocation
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
                            className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-900 focus:border-emerald-700 focus:outline-none cursor-pointer"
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
                            className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 font-mono-num text-xs font-bold text-stone-900 focus:border-emerald-700 focus:outline-none"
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
                            className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-900 focus:border-emerald-700 focus:outline-none cursor-pointer"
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
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#064E3B] px-4 py-2 text-xs font-bold text-white hover:bg-[#053D2E] transition cursor-pointer"
                        >
                          <Save className="h-3.5 w-3.5 text-amber-300" />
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
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs text-stone-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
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

                {/* Payment Requests Sent History */}
                {selectedRequest.paymentRequests &&
                  selectedRequest.paymentRequests.length > 0 && (
                    <div className="mt-5 border-t border-stone-100 pt-5">
                      <h3 className="font-display text-sm font-bold text-stone-900 flex items-center gap-1.5 mb-3">
                        <Wallet className="h-4 w-4 text-[#4E9F3D]" />
                        Payment Requests Sent (
                        {selectedRequest.paymentRequests.length})
                      </h3>
                      <div className="space-y-2">
                        {selectedRequest.paymentRequests.map((pr) => (
                          <div
                            key={pr.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200/80 bg-stone-50/70 px-3.5 py-2.5 text-xs"
                          >
                            <div className="min-w-0">
                              <div className="font-bold text-stone-900">
                                {pr.reason}
                              </div>
                              <div className="text-[11px] text-stone-500">
                                Sent to <span className="font-mono-num">{pr.email}</span> ·{' '}
                                {new Date(pr.sentAt).toLocaleDateString('en-IN')}
                                {pr.note ? ` · “${pr.note}”` : ''}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="font-mono-num font-extrabold text-stone-900">
                                {formatINR(pr.amount)}
                              </span>
                              <select
                                value={pr.status}
                                onChange={(e) =>
                                  onUpdatePaymentStatus(
                                    selectedRequest.id,
                                    pr.id,
                                    e.target.value as PaymentRequestStatus
                                  )
                                }
                                aria-label={`Payment status for ${pr.reason}`}
                                className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase focus:outline-none cursor-pointer ${
                                  pr.status === 'completed'
                                    ? 'border-green-200 bg-green-100 text-green-800'
                                    : pr.status === 'withdrawn'
                                      ? 'border-stone-200 bg-stone-200 text-stone-600'
                                      : 'border-amber-200 bg-amber-100 text-amber-800'
                                }`}
                              >
                                <option value="pending">Pending</option>
                                <option value="completed">Completed</option>
                                <option value="withdrawn">Withdrawn</option>
                              </select>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                {/* Related Project Vendors & Suppliers */}
                {(() => {
                  const projectVendors =
                    selectedRequest.vendors && selectedRequest.vendors.length > 0
                      ? selectedRequest.vendors
                      : createDefaultProjectVendors(
                          selectedRequest.currentStepIndex
                        );
                  return (
                    <div className="mt-5 border-t border-stone-100 pt-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div>
                          <h3 className="font-display text-sm font-bold text-stone-900 flex items-center gap-1.5">
                            <Store className="h-4 w-4 text-amber-600" />
                            Project Vendors & Suppliers ({projectVendors.length})
                          </h3>
                          <p className="text-[11px] text-stone-500">
                            Cement & Sand, Steel, Tiles, Paint, UPVC Windows,
                            Doors, Grill & more
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowAddVendor((v) => !v)}
                          className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 transition cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5 text-amber-600" />
                          Add Vendor
                        </button>
                      </div>

                      {showAddVendor && (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!newVenCategory.trim() || !newVenName.trim())
                              return;
                            onAddProjectVendor(selectedRequest.id, {
                              category: newVenCategory.trim(),
                              vendorName: newVenName.trim(),
                              brands:
                                newVenBrands.trim() || 'Standard Supply',
                              contactPerson:
                                newVenContact.trim() || 'Sales Desk',
                              phone: newVenPhone.trim() || '+91 98450 00000',
                              status: 'scheduled',
                            });
                            setNewVenCategory('');
                            setNewVenName('');
                            setNewVenBrands('');
                            setNewVenContact('');
                            setNewVenPhone('');
                            setShowAddVendor(false);
                          }}
                          className="mb-3 rounded-xl border border-amber-200 bg-amber-50/40 p-3.5 space-y-2.5"
                        >
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                            <input
                              type="text"
                              required
                              value={newVenCategory}
                              onChange={(e) =>
                                setNewVenCategory(e.target.value)
                              }
                              placeholder="Category (e.g., Solar / Kitchen) *"
                              className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-900 focus:border-emerald-700 focus:outline-none"
                            />
                            <input
                              type="text"
                              required
                              value={newVenName}
                              onChange={(e) => setNewVenName(e.target.value)}
                              placeholder="Vendor / Supplier Name *"
                              className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-900 focus:border-emerald-700 focus:outline-none"
                            />
                            <input
                              type="text"
                              value={newVenBrands}
                              onChange={(e) => setNewVenBrands(e.target.value)}
                              placeholder="Brands / Specialty"
                              className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs text-stone-900 focus:border-emerald-700 focus:outline-none"
                            />
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap gap-2 flex-1">
                              <input
                                type="text"
                                value={newVenContact}
                                onChange={(e) =>
                                  setNewVenContact(e.target.value)
                                }
                                placeholder="Contact Person"
                                className="w-40 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs text-stone-900 focus:border-emerald-700 focus:outline-none"
                              />
                              <input
                                type="tel"
                                value={newVenPhone}
                                onChange={(e) => setNewVenPhone(e.target.value)}
                                placeholder="Phone Number"
                                className="w-40 rounded-lg border border-stone-200 bg-white px-3 py-1.5 font-mono-num text-xs text-stone-900 focus:border-emerald-700 focus:outline-none"
                              />
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setShowAddVendor(false)}
                                className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                className="rounded-lg bg-[#064E3B] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#053D2E] cursor-pointer"
                              >
                                Save Vendor
                              </button>
                            </div>
                          </div>
                        </form>
                      )}

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {projectVendors.map((ven, idx) => {
                          const statusStyle =
                            ven.status === 'completed'
                              ? 'border-green-200 bg-green-50 text-green-800'
                              : ven.status === 'active'
                                ? 'border-amber-200 bg-amber-50 text-amber-900'
                                : 'border-stone-200 bg-stone-100 text-stone-600';
                          return (
                            <div
                              key={ven.id}
                              className="flex items-start justify-between gap-2.5 rounded-xl border border-stone-200/80 bg-stone-50/60 p-3 text-xs"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-mono-num text-[10px] font-bold text-stone-400">
                                    {idx + 1}.
                                  </span>
                                  <span className="rounded-md bg-white border border-stone-200 px-1.5 py-0.5 text-[10px] font-bold text-stone-800">
                                    {ven.category}
                                  </span>
                                </div>
                                <div className="mt-1 font-bold text-stone-900 truncate">
                                  {ven.vendorName}
                                </div>
                                <div className="text-[11px] text-stone-500 truncate">
                                  {ven.brands}
                                </div>
                                <div className="mt-1 flex items-center gap-1.5 text-[10px] text-stone-500">
                                  <Phone className="h-3 w-3 text-stone-400 shrink-0" />
                                  <span>{ven.contactPerson}</span>
                                  <span>·</span>
                                  <span className="font-mono-num font-semibold text-stone-700">
                                    {ven.phone}
                                  </span>
                                </div>
                              </div>

                              <select
                                value={ven.status}
                                onChange={(e) =>
                                  onUpdateVendorStatus(
                                    selectedRequest.id,
                                    ven.id,
                                    e.target.value as VendorEngagementStatus
                                  )
                                }
                                aria-label={`Status for ${ven.category} vendor`}
                                className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase focus:outline-none cursor-pointer ${statusStyle}`}
                              >
                                <option value="scheduled">Scheduled</option>
                                <option value="active">Active</option>
                                <option value="completed">Completed</option>
                              </select>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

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

              {/* Private Builder-Only Site Expense & Profit Margin Tracker */}
              <ProjectProfitTracker
                project={selectedRequest}
                onAddExpense={(exp) =>
                  onAddSiteExpense(selectedRequest.id, exp)
                }
                onDeleteExpense={(expId) =>
                  onDeleteSiteExpense(selectedRequest.id, expId)
                }
              />
            </div>
          )}
        </div>
      )}

      {/* Project Details Modal (opened via "Open" button in Projects tab) */}
      {modalProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-xs"
          onClick={() => setModalProject(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-stone-200 bg-white shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 border-b border-stone-100 bg-stone-50 px-6 py-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-num text-[11px] font-semibold text-stone-400">
                    {modalProject.referenceCode}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      HEALTH_META[modalProject.projectHealth ?? 'active'].badge
                    }`}
                  >
                    {HEALTH_META[modalProject.projectHealth ?? 'active'].label}
                  </span>
                </div>
                <h3 className="mt-1 font-display text-lg font-extrabold text-stone-900">
                  {modalProject.projectSnapshot.name || 'My New Home'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalProject(null)}
                aria-label="Close details modal"
                className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-200/70 hover:text-stone-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="space-y-4 p-6 text-xs">
              {/* Budget & Stage Banner */}
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#064E3B] p-4 text-white">
                <div>
                  <div className="text-[10px] uppercase text-stone-400 font-semibold">
                    Estimated Budget
                  </div>
                  <div className="mt-0.5 font-display text-xl font-extrabold text-amber-300">
                    {formatINRCompact(modalProject.estimateSnapshot.grandTotal)}
                  </div>
                  <div className="font-mono-num text-[11px] text-stone-400">
                    {formatINR(modalProject.estimateSnapshot.grandTotal)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] uppercase text-stone-400 font-semibold">
                    Current Stage
                  </div>
                  <div className="mt-0.5 font-display text-sm font-bold text-white">
                    Step {modalProject.currentStepIndex + 1}/
                    {PROJECT_LIFECYCLE_STEPS.length}
                  </div>
                  <div className="text-[11px] text-teal-300">
                    {
                      PROJECT_LIFECYCLE_STEPS[modalProject.currentStepIndex]
                        ?.title
                    }
                  </div>
                </div>
              </div>

              {/* Customer & Site Details */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="rounded-xl bg-stone-50 p-3">
                  <div className="text-[10px] uppercase font-bold text-stone-400">
                    Customer
                  </div>
                  <div className="mt-0.5 font-bold text-stone-900">
                    {modalProject.customer.fullName}
                  </div>
                  <div className="font-mono-num text-stone-600">
                    {modalProject.customer.phone}
                  </div>
                </div>
                <div className="rounded-xl bg-stone-50 p-3">
                  <div className="text-[10px] uppercase font-bold text-stone-400">
                    Site Location
                  </div>
                  <div className="mt-0.5 font-semibold text-stone-900">
                    {modalProject.customer.siteAddress}
                  </div>
                  <div className="text-stone-500">
                    Start: {modalProject.customer.preferredStart}
                  </div>
                </div>
              </div>

              {/* Home Specs */}
              <div className="grid grid-cols-3 gap-2.5 rounded-xl border border-stone-200 p-3 text-center">
                <div>
                  <div className="text-[10px] uppercase text-stone-400">
                    Living Area
                  </div>
                  <div className="mt-0.5 font-mono-num font-bold text-stone-900">
                    {formatNumberIN(
                      modalProject.estimateSnapshot.totalBuiltUpArea
                    )}{' '}
                    sq.ft.
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-stone-400">
                    Floors
                  </div>
                  <div className="mt-0.5 font-bold text-stone-900">
                    {getFloorLabel(modalProject.projectSnapshot.floors)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-stone-400">
                    Package / Rate
                  </div>
                  <div className="mt-0.5 font-bold text-stone-900">
                    {modalProject.projectSnapshot.useCustomRatePerSqFt
                      ? `₹${formatNumberIN(modalProject.projectSnapshot.customRatePerSqFt)}/sft`
                      : (QUALITY_TIERS.find(
                          (t) =>
                            t.id === modalProject.projectSnapshot.qualityTier
                        )?.label ?? modalProject.projectSnapshot.qualityTier)}
                  </div>
                </div>
              </div>

              {/* Assigned Team */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="rounded-xl border border-stone-200/80 bg-white p-3">
                  <div className="text-[10px] uppercase font-bold text-stone-400">
                    Site Engineer
                  </div>
                  <div className="mt-0.5 font-bold text-stone-900">
                    {modalProject.resourceAllocation?.siteEngineerName ||
                      'Unassigned'}
                  </div>
                  {modalProject.resourceAllocation?.siteEngineerPhone && (
                    <div className="font-mono-num text-stone-500">
                      {modalProject.resourceAllocation.siteEngineerPhone}
                    </div>
                  )}
                </div>
                <div className="rounded-xl border border-stone-200/80 bg-white p-3">
                  <div className="text-[10px] uppercase font-bold text-stone-400">
                    Architect
                  </div>
                  <div className="mt-0.5 font-bold text-stone-900">
                    {modalProject.resourceAllocation?.architectName ||
                      'Unassigned'}
                  </div>
                  {modalProject.resourceAllocation?.architectPhone && (
                    <div className="font-mono-num text-stone-500">
                      {modalProject.resourceAllocation.architectPhone}
                    </div>
                  )}
                </div>
              </div>

              {modalProject.builderNote && (
                <div className="rounded-xl border border-teal-200 bg-teal-50/60 px-3.5 py-2.5 text-teal-950">
                  <span className="font-bold">Latest Update:</span> “
                  {modalProject.builderNote}”
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-2 border-t border-stone-100 bg-stone-50 px-6 py-3.5">
              <button
                type="button"
                onClick={() => setModalProject(null)}
                className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = modalProject;
                  setModalProject(null);
                  handleSelectRequest(target);
                  setBuilderTab('requests');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#065F46] px-4 py-2 text-xs font-bold text-white hover:bg-[#064E3B] transition cursor-pointer"
              >
                Manage Project
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Request Payment Modal */}
      {paymentModalOpen && selectedRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-xs"
          onClick={() => setPaymentModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-stone-200 bg-white shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-100 bg-stone-50 px-6 py-4">
              <div>
                <h3 className="font-display text-base font-extrabold text-stone-900">
                  Request Payment
                </h3>
                <p className="text-xs text-stone-500">
                  {selectedRequest.projectSnapshot.name || 'My New Home'} ·{' '}
                  {selectedRequest.customer.fullName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPaymentModalOpen(false)}
                aria-label="Close payment modal"
                className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-200/70 hover:text-stone-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (payAmount <= 0 || !payEmail.trim()) return;
                onSendPaymentRequest(selectedRequest.id, {
                  amount: payAmount,
                  email: payEmail.trim(),
                  reason: payReason,
                  note: payNote.trim() || undefined,
                });
                setPaymentModalOpen(false);
                setPaymentSentToast(true);
                window.setTimeout(() => setPaymentSentToast(false), 3500);
              }}
              className="space-y-4 p-6"
            >
              {/* Pre-filled Customer Email */}
              <div>
                <label className="mb-1 flex items-center justify-between text-xs font-semibold text-stone-700">
                  <span className="flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-stone-400" />
                    Customer Email *
                  </span>
                  <span className="text-[10px] font-medium text-teal-700">
                    Pre-filled from Customer DB
                  </span>
                </label>
                <input
                  type="email"
                  required
                  value={payEmail}
                  onChange={(e) => setPayEmail(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 font-mono-num text-xs font-semibold text-stone-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
                />
              </div>

              {/* Amount to Pay */}
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-semibold text-stone-700">
                    Amount to Pay (₹ INR) *
                  </label>
                  <span className="font-mono-num text-xs font-bold text-[#3E8E2F]">
                    {formatINRCompact(payAmount)}
                  </span>
                </div>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono-num text-sm font-bold text-stone-400">
                    ₹
                  </span>
                  <input
                    type="number"
                    required
                    min={1000}
                    step={1000}
                    value={payAmount}
                    onChange={(e) =>
                      setPayAmount(Math.max(0, Number(e.target.value)))
                    }
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pl-8 pr-3.5 font-mono-num text-base font-bold text-stone-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Reason Dropdown */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Payment Reason *
                </label>
                <select
                  value={payReason}
                  onChange={(e) => setPayReason(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-stone-900 focus:border-emerald-700 focus:outline-none cursor-pointer"
                >
                  {PAYMENT_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              {/* Optional Note */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Note for Customer (Optional)
                </label>
                <input
                  type="text"
                  value={payNote}
                  onChange={(e) => setPayNote(e.target.value)}
                  placeholder="e.g., Due within 5 working days via NEFT / UPI"
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs text-stone-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPaymentModalOpen(false)}
                  className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#064E3B] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#053D2E] transition cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  Send Request
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!selectedRequest || payAmount <= 0 || !payEmail.trim())
                      return;
                    const payload = {
                      amount: payAmount,
                      email: payEmail.trim(),
                      reason: payReason,
                      note: payNote.trim() || undefined,
                    };
                    onSendPaymentRequest(selectedRequest.id, payload);
                    setPaymentModalOpen(false);
                    setPaymentSentToast(true);
                    setTimeout(() => setPaymentSentToast(false), 3000);
                    openWhatsAppMessage(
                      buildPaymentRequestWhatsAppMessage(selectedRequest, {
                        ...payload,
                        status: 'pending',
                      }),
                      selectedRequest.customer.phone
                    );
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#1EBE5D] transition cursor-pointer"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Send &amp; Notify on WhatsApp
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Site CCTV Live Cam Modal */}
      <SiteCamModal
        project={camModalProject}
        onClose={() => setCamModalProject(null)}
      />
    </div>
  );
};
