import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  BarChart3,
  Building2,
  CheckCircle2,
  FileSpreadsheet,
  Filter,
  HardHat,
  IndianRupee,
  Layers,
  Printer,
  Star,
  Store,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { QUALITY_TIERS } from '../data/estimationData';
import {
  BuilderEmployee,
  formatShortDate,
  PROJECT_LIFECYCLE_STEPS,
} from '../data/projectLifecycle';
import {
  PaymentRequestStatus,
  ProjectHealthStatus,
  ProjectRequest,
  ProjectVendor,
} from '../types';
import { formatINR, formatINRCompact, formatNumberIN } from '../utils/formatters';

interface BuilderReportsTabProps {
  requests: ProjectRequest[];
  employees: BuilderEmployee[];
  architects: BuilderEmployee[];
  firmVendors: ProjectVendor[];
}

type ReportId =
  | 'projects_portfolio'
  | 'payments_cashflow'
  | 'stage_progress'
  | 'team_workload'
  | 'vendor_ratings';

const REPORT_CATALOG: {
  id: ReportId;
  title: string;
  shortTitle: string;
  description: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  {
    id: 'projects_portfolio',
    title: 'Project Portfolio & Health Report',
    shortTitle: 'Projects & Health',
    description:
      'Complete breakdown of all sites, contract values, stages, health status, and balances.',
    icon: Building2,
  },
  {
    id: 'payments_cashflow',
    title: 'Payments & Cashflow Collection Report',
    shortTitle: 'Payments & Cashflow',
    description:
      'Track collected milestones, pending receivables, withdrawn requests, and UTR proofs.',
    icon: Wallet,
  },
  {
    id: 'stage_progress',
    title: 'Stage-wise Progress & Bottlenecks',
    shortTitle: 'Stage Progress',
    description:
      'See where active projects are clustered across the 9 construction stages.',
    icon: Layers,
  },
  {
    id: 'team_workload',
    title: 'Site Engineer & Architect Workload',
    shortTitle: 'Team Workload',
    description:
      'Monitor active site assignments and portfolio value handled by each engineer & architect.',
    icon: HardHat,
  },
  {
    id: 'vendor_ratings',
    title: 'Vendor Performance & Ratings Report',
    shortTitle: 'Vendor Ratings',
    description:
      'Evaluate approved material vendors by category, brand portfolio, and star rating.',
    icon: Store,
  },
];

function downloadReportAsCSV(
  filename: string,
  headers: string[],
  rows: (string | number)[][]
): void {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ].join('\r\n');

  const blob = new Blob(['\uFEFF' + csv], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export const BuilderReportsTab: React.FC<BuilderReportsTabProps> = ({
  requests,
  employees,
  architects,
  firmVendors,
}) => {
  const [activeReport, setActiveReport] = useState<ReportId>('projects_portfolio');

  // Filters
  const [healthFilter, setHealthFilter] = useState<'all' | ProjectHealthStatus>('all');
  const [tierFilter, setTierFilter] = useState<string>('all');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<
    'all' | PaymentRequestStatus
  >('all');
  const [paymentProjectFilter, setPaymentProjectFilter] = useState<string>('all');
  const [teamRoleFilter, setTeamRoleFilter] = useState<
    'all' | 'engineer' | 'architect'
  >('all');
  const [vendorMinRating, setVendorMinRating] = useState<number>(0);

  const generatedAtLabel = useMemo(
    () =>
      new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    []
  );

  // ========================================================================
  // 1. PROJECT PORTFOLIO DATA
  // ========================================================================
  const portfolioRows = useMemo(() => {
    return requests
      .filter((r) => {
        const h = r.projectHealth ?? 'active';
        if (healthFilter !== 'all' && h !== healthFilter) return false;
        if (tierFilter !== 'all' && r.projectSnapshot.qualityTier !== tierFilter)
          return false;
        return true;
      })
      .map((r) => {
        const completedPaid = (r.paymentRequests ?? [])
          .filter((p) => p.status === 'completed')
          .reduce((s, p) => s + p.amount, 0);
        const pendingPaid = (r.paymentRequests ?? [])
          .filter((p) => p.status === 'pending')
          .reduce((s, p) => s + p.amount, 0);
        const grand = r.estimateSnapshot.grandTotal;
        const balance = Math.max(0, grand - completedPaid);
        const stepObj = PROJECT_LIFECYCLE_STEPS[r.currentStepIndex];
        const tierObj = QUALITY_TIERS.find(
          (t) => t.id === r.projectSnapshot.qualityTier
        );
        return {
          id: r.id,
          refCode: r.referenceCode,
          projectName: r.projectSnapshot.name || 'My New Home',
          shortName:
            (r.projectSnapshot.name || 'Home').length > 16
              ? (r.projectSnapshot.name || 'Home').slice(0, 15) + '…'
              : r.projectSnapshot.name || 'Home',
          customerName: r.customer.fullName,
          location: r.customer.siteAddress,
          tier: tierObj?.label ?? r.projectSnapshot.qualityTier,
          areaSqFt: r.estimateSnapshot.totalBuiltUpArea,
          stepLabel: `Step ${r.currentStepIndex + 1}/${PROJECT_LIFECYCLE_STEPS.length} · ${stepObj?.shortStatus ?? stepObj?.title ?? ''}`,
          health: (r.projectHealth ?? 'active') as ProjectHealthStatus,
          engineer: r.resourceAllocation?.siteEngineerName || 'Unassigned',
          architect: r.resourceAllocation?.architectName || 'Unassigned',
          grandTotal: grand,
          collected: completedPaid,
          pendingReq: pendingPaid,
          balance,
          collectionPct: grand > 0 ? Math.round((completedPaid / grand) * 100) : 0,
        };
      });
  }, [requests, healthFilter, tierFilter]);

  const portfolioSummary = useMemo(() => {
    const totalValue = portfolioRows.reduce((s, r) => s + r.grandTotal, 0);
    const totalCollected = portfolioRows.reduce((s, r) => s + r.collected, 0);
    const totalArea = portfolioRows.reduce((s, r) => s + r.areaSqFt, 0);
    const delayedOrHold = portfolioRows.filter((r) => r.health !== 'active').length;
    return { totalValue, totalCollected, totalArea, delayedOrHold };
  }, [portfolioRows]);

  // ========================================================================
  // 2. PAYMENTS & CASHFLOW DATA
  // ========================================================================
  const paymentRows = useMemo(() => {
    const all = requests.flatMap((r) =>
      (r.paymentRequests ?? []).map((p) => ({
        id: p.id,
        projectId: r.id,
        refCode: r.referenceCode,
        projectName: r.projectSnapshot.name || 'My New Home',
        customerName: r.customer.fullName,
        email: p.email,
        reason: p.reason,
        amount: p.amount,
        status: p.status,
        paymentMethod: p.paymentMethod || '—',
        paymentReference: p.paymentReference || '—',
        sentAt: p.sentAt,
        paidAt: p.paidAt,
      }))
    );

    return all
      .filter((row) => {
        if (paymentStatusFilter !== 'all' && row.status !== paymentStatusFilter)
          return false;
        if (paymentProjectFilter !== 'all' && row.projectId !== paymentProjectFilter)
          return false;
        return true;
      })
      .sort((a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime());
  }, [requests, paymentStatusFilter, paymentProjectFilter]);

  const paymentSummary = useMemo(() => {
    const completed = paymentRows
      .filter((p) => p.status === 'completed')
      .reduce((s, p) => s + p.amount, 0);
    const pending = paymentRows
      .filter((p) => p.status === 'pending')
      .reduce((s, p) => s + p.amount, 0);
    const withdrawn = paymentRows
      .filter((p) => p.status === 'withdrawn')
      .reduce((s, p) => s + p.amount, 0);
    const activeBilled = completed + pending;
    const rate = activeBilled > 0 ? Math.round((completed / activeBilled) * 100) : 0;
    return { completed, pending, withdrawn, activeBilled, rate };
  }, [paymentRows]);

  const paymentChartData = useMemo(
    () => [
      {
        label: 'Completed',
        amountLakhs: Number((paymentSummary.completed / 100000).toFixed(2)),
        fill: '#047857',
      },
      {
        label: 'Pending',
        amountLakhs: Number((paymentSummary.pending / 100000).toFixed(2)),
        fill: '#D97706',
      },
      {
        label: 'Withdrawn',
        amountLakhs: Number((paymentSummary.withdrawn / 100000).toFixed(2)),
        fill: '#78716C',
      },
    ],
    [paymentSummary]
  );

  // ========================================================================
  // 3. STAGE-WISE PROGRESS DATA
  // ========================================================================
  const stageRows = useMemo(() => {
    return PROJECT_LIFECYCLE_STEPS.map((step) => {
      const matching = requests.filter((r) => r.currentStepIndex === step.index);
      const totalVal = matching.reduce(
        (s, r) => s + r.estimateSnapshot.grandTotal,
        0
      );
      const activeCount = matching.filter(
        (r) => (r.projectHealth ?? 'active') === 'active'
      ).length;
      const delayedCount = matching.filter(
        (r) => r.projectHealth === 'delayed'
      ).length;
      const holdCount = matching.filter((r) => r.projectHealth === 'hold').length;
      return {
        stepNumber: step.index + 1,
        shortTitle: step.shortStatus,
        title: step.title,
        count: matching.length,
        totalVal,
        activeCount,
        delayedCount,
        holdCount,
        projectNames: matching
          .map((m) => m.projectSnapshot.name || m.referenceCode)
          .join(', '),
      };
    });
  }, [requests]);

  // ========================================================================
  // 4. TEAM WORKLOAD DATA
  // ========================================================================
  const teamRows = useMemo(() => {
    const engRows = employees.map((emp) => {
      const assigned = requests.filter(
        (r) =>
          r.resourceAllocation?.siteEngineerName?.toLowerCase() ===
          emp.name.toLowerCase()
      );
      const value = assigned.reduce((s, r) => s + r.estimateSnapshot.grandTotal, 0);
      return {
        id: emp.id,
        name: emp.name,
        role: emp.role,
        type: 'Site Engineer' as const,
        experienceYears: emp.experienceYears,
        phone: emp.phone,
        projectCount: assigned.length,
        portfolioValue: value,
        sites: assigned
          .map((a) => a.projectSnapshot.name || a.referenceCode)
          .join(', '),
      };
    });

    const archRows = architects.map((arc) => {
      const assigned = requests.filter(
        (r) =>
          r.resourceAllocation?.architectName?.toLowerCase() ===
          arc.name.toLowerCase()
      );
      const value = assigned.reduce((s, r) => s + r.estimateSnapshot.grandTotal, 0);
      return {
        id: arc.id,
        name: arc.name,
        role: arc.role,
        type: 'Architect' as const,
        experienceYears: arc.experienceYears,
        phone: arc.phone,
        projectCount: assigned.length,
        portfolioValue: value,
        sites: assigned
          .map((a) => a.projectSnapshot.name || a.referenceCode)
          .join(', '),
      };
    });

    const combined = [...engRows, ...archRows];
    return combined
      .filter((m) => {
        if (teamRoleFilter === 'engineer') return m.type === 'Site Engineer';
        if (teamRoleFilter === 'architect') return m.type === 'Architect';
        return true;
      })
      .sort((a, b) => b.projectCount - a.projectCount);
  }, [employees, architects, requests, teamRoleFilter]);

  // ========================================================================
  // 5. VENDOR RATINGS DATA
  // ========================================================================
  const vendorRows = useMemo(() => {
    return firmVendors
      .map((v) => {
        const activeSites = requests.filter((r) =>
          (r.vendors ?? []).some(
            (pv) =>
              pv.vendorName.toLowerCase() === v.vendorName.toLowerCase() &&
              pv.status === 'active'
          )
        ).length;
        return {
          id: v.id,
          category: v.category,
          vendorName: v.vendorName,
          brands: v.brands,
          contactPerson: v.contactPerson,
          phone: v.phone,
          rating: v.rating ?? 4.5,
          activeSites,
        };
      })
      .filter((v) => v.rating >= vendorMinRating)
      .sort((a, b) => b.rating - a.rating);
  }, [firmVendors, requests, vendorMinRating]);

  const vendorAvgRating = useMemo(() => {
    if (vendorRows.length === 0) return '0.0';
    const avg =
      vendorRows.reduce((s, v) => s + v.rating, 0) / vendorRows.length;
    return avg.toFixed(1);
  }, [vendorRows]);

  // ========================================================================
  // EXPORT HANDLER FOR CURRENT REPORT
  // ========================================================================
  const handleExportCurrentReport = () => {
    const dateSlug = new Date().toISOString().slice(0, 10);

    if (activeReport === 'projects_portfolio') {
      downloadReportAsCSV(
        `SpaceDesigners_Projects_Portfolio_${dateSlug}.csv`,
        [
          'Ref Code',
          'Project Name',
          'Customer',
          'Location',
          'Quality Tier',
          'Built-Up Area (sq.ft.)',
          'Current Stage',
          'Health',
          'Site Engineer',
          'Architect',
          'Contract Value (INR)',
          'Collected (INR)',
          'Balance (INR)',
          'Collection %',
        ],
        portfolioRows.map((r) => [
          r.refCode,
          r.projectName,
          r.customerName,
          r.location,
          r.tier,
          r.areaSqFt,
          r.stepLabel,
          r.health.toUpperCase(),
          r.engineer,
          r.architect,
          Math.round(r.grandTotal),
          Math.round(r.collected),
          Math.round(r.balance),
          `${r.collectionPct}%`,
        ])
      );
      return;
    }

    if (activeReport === 'payments_cashflow') {
      downloadReportAsCSV(
        `SpaceDesigners_Payments_Cashflow_${dateSlug}.csv`,
        [
          'Ref Code',
          'Project',
          'Customer',
          'Email',
          'Milestone Reason',
          'Amount (INR)',
          'Status',
          'Payment Mode',
          'UTR Reference',
          'Initiated On',
          'Paid On',
        ],
        paymentRows.map((p) => [
          p.refCode,
          p.projectName,
          p.customerName,
          p.email,
          p.reason,
          Math.round(p.amount),
          p.status.toUpperCase(),
          p.paymentMethod,
          p.paymentReference,
          formatShortDate(new Date(p.sentAt)),
          p.paidAt ? formatShortDate(new Date(p.paidAt)) : '—',
        ])
      );
      return;
    }

    if (activeReport === 'stage_progress') {
      downloadReportAsCSV(
        `SpaceDesigners_Stage_Progress_${dateSlug}.csv`,
        [
          'Stage #',
          'Stage Name',
          'Projects Count',
          'Active',
          'Delayed',
          'On Hold',
          'Total Stage Value (INR)',
          'Projects in Stage',
        ],
        stageRows.map((st) => [
          st.stepNumber,
          st.title,
          st.count,
          st.activeCount,
          st.delayedCount,
          st.holdCount,
          Math.round(st.totalVal),
          st.projectNames || '—',
        ])
      );
      return;
    }

    if (activeReport === 'team_workload') {
      downloadReportAsCSV(
        `SpaceDesigners_Team_Workload_${dateSlug}.csv`,
        [
          'Name',
          'Department',
          'Role',
          'Experience (Yrs)',
          'Phone',
          'Assigned Projects',
          'Portfolio Handled (INR)',
          'Assigned Sites',
        ],
        teamRows.map((t) => [
          t.name,
          t.type,
          t.role,
          t.experienceYears,
          t.phone,
          t.projectCount,
          Math.round(t.portfolioValue),
          t.sites || 'Available',
        ])
      );
      return;
    }

    downloadReportAsCSV(
      `SpaceDesigners_Vendor_Ratings_${dateSlug}.csv`,
      [
        'Category',
        'Vendor Name',
        'Brands',
        'Contact Person',
        'Phone',
        'Rating (out of 5)',
        'Active On Sites',
      ],
      vendorRows.map((v) => [
        v.category,
        v.vendorName,
        v.brands,
        v.contactPerson,
        v.phone,
        v.rating.toFixed(1),
        v.activeSites,
      ])
    );
  };

  const currentMeta =
    REPORT_CATALOG.find((r) => r.id === activeReport) ?? REPORT_CATALOG[0];

  return (
    <div className="space-y-6">
      {/* Top Report Selector Header */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-[#064E3B]">
                <BarChart3 className="h-4 w-4" />
              </span>
              <h2 className="font-display text-lg font-extrabold text-stone-900">
                Executive Reports & Analytics
              </h2>
            </div>
            <p className="mt-1 text-xs text-stone-500">
              Select a report below, apply filters, inspect live charts, and export to Excel or PDF.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              onClick={handleExportCurrentReport}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#064E3B] px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#053D2E] transition cursor-pointer"
            >
              <FileSpreadsheet className="h-4 w-4 text-amber-300" />
              <span>Export to Excel (CSV)</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-bold text-stone-700 hover:bg-stone-50 transition cursor-pointer"
            >
              <Printer className="h-4 w-4 text-stone-500" />
              <span>Print / PDF</span>
            </button>
          </div>
        </div>

        {/* 5 Report Cards */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5 no-print">
          {REPORT_CATALOG.map((rep) => {
            const Icon = rep.icon;
            const isActive = activeReport === rep.id;
            return (
              <button
                key={rep.id}
                type="button"
                onClick={() => setActiveReport(rep.id)}
                className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                  isActive
                    ? 'border-[#064E3B] bg-emerald-50/70 ring-1 ring-[#064E3B]'
                    : 'border-stone-200 bg-stone-50/60 hover:border-stone-300 hover:bg-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-lg ${
                      isActive
                        ? 'bg-[#064E3B] text-amber-300'
                        : 'bg-white text-stone-500 border border-stone-200'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span
                    className={`text-xs font-bold ${
                      isActive ? 'text-[#064E3B]' : 'text-stone-800'
                    }`}
                  >
                    {rep.shortTitle}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] leading-snug text-stone-500 line-clamp-2">
                  {rep.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Report Banner & Filters */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
          <div>
            <h3 className="font-display text-base font-extrabold text-stone-900">
              {currentMeta.title}
            </h3>
            <p className="text-xs text-stone-500">
              Space Designers and Constructions Pvt Limited · Generated on{' '}
              {generatedAtLabel}
            </p>
          </div>

          {/* Contextual Filters */}
          <div className="flex flex-wrap items-center gap-2 no-print">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-stone-500">
              <Filter className="h-3.5 w-3.5" /> Filters:
            </span>

            {activeReport === 'projects_portfolio' && (
              <>
                <select
                  value={healthFilter}
                  onChange={(e) =>
                    setHealthFilter(e.target.value as 'all' | ProjectHealthStatus)
                  }
                  className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-semibold text-stone-700"
                >
                  <option value="all">All Health Status</option>
                  <option value="active">Active Only</option>
                  <option value="delayed">Delayed Only</option>
                  <option value="hold">On Hold Only</option>
                </select>
                <select
                  value={tierFilter}
                  onChange={(e) => setTierFilter(e.target.value)}
                  className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-semibold text-stone-700"
                >
                  <option value="all">All Quality Tiers</option>
                  {QUALITY_TIERS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </>
            )}

            {activeReport === 'payments_cashflow' && (
              <>
                <select
                  value={paymentStatusFilter}
                  onChange={(e) =>
                    setPaymentStatusFilter(
                      e.target.value as 'all' | PaymentRequestStatus
                    )
                  }
                  className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-semibold text-stone-700"
                >
                  <option value="all">All Statuses</option>
                  <option value="completed">Completed</option>
                  <option value="pending">Pending</option>
                  <option value="withdrawn">Withdrawn</option>
                </select>
                <select
                  value={paymentProjectFilter}
                  onChange={(e) => setPaymentProjectFilter(e.target.value)}
                  className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-semibold text-stone-700"
                >
                  <option value="all">All Projects</option>
                  {requests.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.projectSnapshot.name || r.referenceCode}
                    </option>
                  ))}
                </select>
              </>
            )}

            {activeReport === 'team_workload' && (
              <select
                value={teamRoleFilter}
                onChange={(e) =>
                  setTeamRoleFilter(
                    e.target.value as 'all' | 'engineer' | 'architect'
                  )
                }
                className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-semibold text-stone-700"
              >
                <option value="all">All Team (Engineers & Architects)</option>
                <option value="engineer">Site Engineers Only</option>
                <option value="architect">Architects Only</option>
              </select>
            )}

            {activeReport === 'vendor_ratings' && (
              <select
                value={vendorMinRating}
                onChange={(e) => setVendorMinRating(Number(e.target.value))}
                className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-semibold text-stone-700"
              >
                <option value={0}>All Ratings</option>
                <option value={4.5}>4.5★ & Above</option>
                <option value={4.7}>4.7★ & Above (Top Tier)</option>
              </select>
            )}
          </div>
        </div>

        {/* ================================================================ */}
        {/* REPORT 1: PROJECT PORTFOLIO & HEALTH                            */}
        {/* ================================================================ */}
        {activeReport === 'projects_portfolio' && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
                <div className="text-[11px] font-semibold text-stone-500">
                  Projects Matched
                </div>
                <div className="mt-1 font-mono-num text-xl font-extrabold text-stone-900">
                  {portfolioRows.length}
                </div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
                <div className="text-[11px] font-semibold text-emerald-800">
                  Total Contract Value
                </div>
                <div className="mt-1 font-mono-num text-xl font-extrabold text-[#064E3B]">
                  {formatINRCompact(portfolioSummary.totalValue)}
                </div>
              </div>
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
                <div className="text-[11px] font-semibold text-stone-500">
                  Verified Collected
                </div>
                <div className="mt-1 font-mono-num text-xl font-extrabold text-[#3E8E2F]">
                  {formatINRCompact(portfolioSummary.totalCollected)}
                </div>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
                <div className="text-[11px] font-semibold text-amber-800">
                  Delayed / On Hold
                </div>
                <div className="mt-1 font-mono-num text-xl font-extrabold text-amber-700">
                  {portfolioSummary.delayedOrHold}
                </div>
              </div>
            </div>

            {portfolioRows.length > 0 && (
              <div className="rounded-xl border border-stone-200 bg-stone-50/40 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-700">
                    Contract Value vs. Collected Amount (₹ Lakhs)
                  </span>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={portfolioRows.map((r) => ({
                        name: r.shortName,
                        Contract: Number((r.grandTotal / 100000).toFixed(1)),
                        Collected: Number((r.collected / 100000).toFixed(1)),
                      }))}
                      margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} unit="L" />
                      <Tooltip
                        formatter={(value: number | string) => [
                          `₹${value} Lakhs`,
                          '',
                        ]}
                      />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Bar
                        dataKey="Contract"
                        fill="#064E3B"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="Collected"
                        fill="#4E9F3D"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            <div className="overflow-x-auto rounded-xl border border-stone-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 text-[11px] font-bold uppercase text-stone-500">
                  <tr>
                    <th className="px-3.5 py-2.5">Project</th>
                    <th className="px-3.5 py-2.5">Customer & Site</th>
                    <th className="px-3.5 py-2.5">Stage</th>
                    <th className="px-3.5 py-2.5">Health</th>
                    <th className="px-3.5 py-2.5">Team</th>
                    <th className="px-3.5 py-2.5 text-right">Contract Value</th>
                    <th className="px-3.5 py-2.5 text-right">Collected</th>
                    <th className="px-3.5 py-2.5 text-right">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {portfolioRows.map((r) => (
                    <tr key={r.id} className="hover:bg-stone-50/70">
                      <td className="px-3.5 py-2.5">
                        <div className="font-bold text-stone-900">
                          {r.projectName}
                        </div>
                        <div className="font-mono-num text-[10px] text-stone-400">
                          {r.refCode} · {formatNumberIN(r.areaSqFt)} sq.ft.
                        </div>
                      </td>
                      <td className="px-3.5 py-2.5">
                        <div className="font-semibold text-stone-800">
                          {r.customerName}
                        </div>
                        <div className="text-[11px] text-stone-500">
                          {r.location}
                        </div>
                      </td>
                      <td className="px-3.5 py-2.5 text-stone-700">
                        {r.stepLabel}
                      </td>
                      <td className="px-3.5 py-2.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            r.health === 'active'
                              ? 'bg-green-100 text-green-800'
                              : r.health === 'delayed'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-stone-200 text-stone-700'
                          }`}
                        >
                          {r.health}
                        </span>
                      </td>
                      <td className="px-3.5 py-2.5 text-[11px] text-stone-600">
                        <div>Eng: {r.engineer}</div>
                        <div>Arc: {r.architect}</div>
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono-num font-bold text-stone-900">
                        {formatINR(r.grandTotal)}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono-num font-semibold text-[#3E8E2F]">
                        {formatINR(r.collected)}
                        <div className="text-[10px] text-stone-400">
                          {r.collectionPct}%
                        </div>
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono-num font-semibold text-amber-700">
                        {formatINR(r.balance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* REPORT 2: PAYMENTS & CASHFLOW COLLECTION                        */}
        {/* ================================================================ */}
        {activeReport === 'payments_cashflow' && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
                <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-800">
                  <span>Collected (Completed)</span>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </div>
                <div className="mt-1 font-mono-num text-xl font-extrabold text-[#064E3B]">
                  {formatINRCompact(paymentSummary.completed)}
                </div>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
                <div className="flex items-center justify-between text-[11px] font-semibold text-amber-800">
                  <span>Pending Receivables</span>
                  <IndianRupee className="h-3.5 w-3.5" />
                </div>
                <div className="mt-1 font-mono-num text-xl font-extrabold text-amber-700">
                  {formatINRCompact(paymentSummary.pending)}
                </div>
              </div>
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
                <div className="flex items-center justify-between text-[11px] font-semibold text-stone-500">
                  <span>Collection Efficiency</span>
                  <TrendingUp className="h-3.5 w-3.5" />
                </div>
                <div className="mt-1 font-mono-num text-xl font-extrabold text-stone-900">
                  {paymentSummary.rate}%
                </div>
              </div>
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
                <div className="text-[11px] font-semibold text-stone-500">
                  Withdrawn / Revised
                </div>
                <div className="mt-1 font-mono-num text-xl font-extrabold text-stone-600">
                  {formatINRCompact(paymentSummary.withdrawn)}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50/40 p-4">
              <div className="mb-2 text-xs font-bold text-stone-700">
                Payment Status Breakdown (₹ Lakhs)
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={paymentChartData}
                    margin={{ top: 8, right: 20, left: 0, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 11 }} unit="L" />
                    <Tooltip
                      formatter={(value: number | string) => [
                        `₹${value} Lakhs`,
                        'Amount',
                      ]}
                    />
                    <Bar dataKey="amountLakhs" radius={[6, 6, 0, 0]} barSize={56}>
                      {paymentChartData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-stone-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 text-[11px] font-bold uppercase text-stone-500">
                  <tr>
                    <th className="px-3.5 py-2.5">Project</th>
                    <th className="px-3.5 py-2.5">Customer</th>
                    <th className="px-3.5 py-2.5">Milestone Reason</th>
                    <th className="px-3.5 py-2.5 text-right">Amount</th>
                    <th className="px-3.5 py-2.5">Status</th>
                    <th className="px-3.5 py-2.5">Mode / UTR</th>
                    <th className="px-3.5 py-2.5">Initiated</th>
                    <th className="px-3.5 py-2.5">Paid On</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {paymentRows.map((p) => (
                    <tr key={p.id} className="hover:bg-stone-50/70">
                      <td className="px-3.5 py-2.5">
                        <div className="font-bold text-stone-900">
                          {p.projectName}
                        </div>
                        <div className="font-mono-num text-[10px] text-stone-400">
                          {p.refCode}
                        </div>
                      </td>
                      <td className="px-3.5 py-2.5 font-semibold text-stone-800">
                        {p.customerName}
                      </td>
                      <td className="px-3.5 py-2.5 text-stone-700">{p.reason}</td>
                      <td className="px-3.5 py-2.5 text-right font-mono-num font-bold text-stone-900">
                        {formatINR(p.amount)}
                      </td>
                      <td className="px-3.5 py-2.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            p.status === 'completed'
                              ? 'bg-green-100 text-green-800'
                              : p.status === 'pending'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-stone-200 text-stone-600'
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="px-3.5 py-2.5 font-mono-num text-[11px] text-stone-600">
                        <div>{p.paymentMethod}</div>
                        {p.paymentReference !== '—' && (
                          <div className="text-[10px] text-stone-400">
                            {p.paymentReference}
                          </div>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 font-mono-num text-stone-600">
                        {formatShortDate(new Date(p.sentAt))}
                      </td>
                      <td className="px-3.5 py-2.5 font-mono-num text-stone-600">
                        {p.paidAt ? formatShortDate(new Date(p.paidAt)) : '—'}
                      </td>
                    </tr>
                  ))}
                  {paymentRows.length === 0 && (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-4 py-8 text-center text-stone-400"
                      >
                        No payment records match the selected filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* REPORT 3: STAGE-WISE PROGRESS & BOTTLENECKS                     */}
        {/* ================================================================ */}
        {activeReport === 'stage_progress' && (
          <div className="space-y-5">
            <div className="rounded-xl border border-stone-200 bg-stone-50/40 p-4">
              <div className="mb-2 text-xs font-bold text-stone-700">
                Projects Currently Active at Each Construction Stage
              </div>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stageRows}
                    margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                    <XAxis dataKey="shortTitle" tick={{ fontSize: 10 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar
                      dataKey="count"
                      name="Projects"
                      fill="#064E3B"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-stone-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 text-[11px] font-bold uppercase text-stone-500">
                  <tr>
                    <th className="px-3.5 py-2.5">Stage</th>
                    <th className="px-3.5 py-2.5 text-center">Projects</th>
                    <th className="px-3.5 py-2.5 text-center">Active</th>
                    <th className="px-3.5 py-2.5 text-center">Delayed / Hold</th>
                    <th className="px-3.5 py-2.5 text-right">Stage Value</th>
                    <th className="px-3.5 py-2.5">Sites in This Stage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {stageRows.map((st) => (
                    <tr key={st.stepNumber} className="hover:bg-stone-50/70">
                      <td className="px-3.5 py-2.5">
                        <span className="font-mono-num mr-1.5 rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-bold text-stone-600">
                          0{st.stepNumber}
                        </span>
                        <span className="font-bold text-stone-900">
                          {st.title}
                        </span>
                      </td>
                      <td className="px-3.5 py-2.5 text-center font-mono-num font-bold text-stone-900">
                        {st.count}
                      </td>
                      <td className="px-3.5 py-2.5 text-center font-mono-num text-[#3E8E2F] font-semibold">
                        {st.activeCount}
                      </td>
                      <td className="px-3.5 py-2.5 text-center font-mono-num">
                        {st.delayedCount + st.holdCount > 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                            <AlertTriangle className="h-3 w-3" />
                            {st.delayedCount + st.holdCount}
                          </span>
                        ) : (
                          <span className="text-stone-400">0</span>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono-num font-bold text-stone-900">
                        {st.totalVal > 0 ? formatINRCompact(st.totalVal) : '—'}
                      </td>
                      <td className="px-3.5 py-2.5 text-stone-600">
                        {st.projectNames || (
                          <span className="text-stone-400">None</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* REPORT 4: TEAM WORKLOAD (ENGINEERS & ARCHITECTS)                */}
        {/* ================================================================ */}
        {activeReport === 'team_workload' && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
                <div className="text-[11px] font-semibold text-stone-500">
                  Team Members Listed
                </div>
                <div className="mt-1 font-mono-num text-xl font-extrabold text-stone-900">
                  {teamRows.length}
                </div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
                <div className="text-[11px] font-semibold text-emerald-800">
                  Active Assignments
                </div>
                <div className="mt-1 font-mono-num text-xl font-extrabold text-[#064E3B]">
                  {teamRows.reduce((s, t) => s + t.projectCount, 0)}
                </div>
              </div>
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
                <div className="text-[11px] font-semibold text-stone-500">
                  Available / Bench
                </div>
                <div className="mt-1 font-mono-num text-xl font-extrabold text-amber-700">
                  {teamRows.filter((t) => t.projectCount === 0).length}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-stone-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 text-[11px] font-bold uppercase text-stone-500">
                  <tr>
                    <th className="px-3.5 py-2.5">Name & Role</th>
                    <th className="px-3.5 py-2.5">Department</th>
                    <th className="px-3.5 py-2.5">Contact</th>
                    <th className="px-3.5 py-2.5">Active Workload</th>
                    <th className="px-3.5 py-2.5 text-right">Portfolio Handled</th>
                    <th className="px-3.5 py-2.5">Assigned Sites</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {teamRows.map((t) => (
                    <tr key={t.id} className="hover:bg-stone-50/70">
                      <td className="px-3.5 py-2.5">
                        <div className="font-bold text-stone-900">{t.name}</div>
                        <div className="text-[11px] text-stone-500">
                          {t.role} · {t.experienceYears} yrs
                        </div>
                      </td>
                      <td className="px-3.5 py-2.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            t.type === 'Site Engineer'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {t.type}
                        </span>
                      </td>
                      <td className="px-3.5 py-2.5 font-mono-num text-stone-600">
                        {t.phone}
                      </td>
                      <td className="px-3.5 py-2.5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono-num font-bold text-stone-900">
                            {t.projectCount}
                          </span>
                          <div className="flex items-center gap-1">
                            {t.projectCount === 0 ? (
                              <span className="text-[10px] text-stone-400">
                                Available
                              </span>
                            ) : (
                              Array.from({ length: t.projectCount }).map(
                                (_, idx) => (
                                  <span
                                    key={idx}
                                    className="inline-block h-2.5 w-5 rounded-xs"
                                    style={{ backgroundColor: '#4E9F3D' }}
                                  />
                                )
                              )
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono-num font-bold text-stone-900">
                        {t.portfolioValue > 0
                          ? formatINRCompact(t.portfolioValue)
                          : '—'}
                      </td>
                      <td className="px-3.5 py-2.5 text-stone-600">
                        {t.sites || (
                          <span className="text-stone-400">Unassigned</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* REPORT 5: VENDOR PERFORMANCE & RATINGS                          */}
        {/* ================================================================ */}
        {activeReport === 'vendor_ratings' && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
                <div className="text-[11px] font-semibold text-stone-500">
                  Approved Vendors
                </div>
                <div className="mt-1 font-mono-num text-xl font-extrabold text-stone-900">
                  {vendorRows.length}
                </div>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
                <div className="text-[11px] font-semibold text-amber-800">
                  Average Quality Rating
                </div>
                <div className="mt-1 flex items-center gap-1.5 font-mono-num text-xl font-extrabold text-amber-700">
                  <span>{vendorAvgRating}</span>
                  <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                </div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
                <div className="text-[11px] font-semibold text-emerald-800">
                  Top-Tier Vendors (4.7★+)
                </div>
                <div className="mt-1 font-mono-num text-xl font-extrabold text-[#064E3B]">
                  {vendorRows.filter((v) => v.rating >= 4.7).length}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-stone-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 text-[11px] font-bold uppercase text-stone-500">
                  <tr>
                    <th className="px-3.5 py-2.5">Category</th>
                    <th className="px-3.5 py-2.5">Vendor Name</th>
                    <th className="px-3.5 py-2.5">Brands Supplied</th>
                    <th className="px-3.5 py-2.5">Contact</th>
                    <th className="px-3.5 py-2.5">Rating</th>
                    <th className="px-3.5 py-2.5 text-center">Active Sites</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {vendorRows.map((v) => (
                    <tr key={v.id} className="hover:bg-stone-50/70">
                      <td className="px-3.5 py-2.5 font-semibold text-[#064E3B]">
                        {v.category}
                      </td>
                      <td className="px-3.5 py-2.5 font-bold text-stone-900">
                        {v.vendorName}
                      </td>
                      <td className="px-3.5 py-2.5 text-stone-600">{v.brands}</td>
                      <td className="px-3.5 py-2.5">
                        <div className="font-semibold text-stone-800">
                          {v.contactPerson}
                        </div>
                        <div className="font-mono-num text-[11px] text-stone-500">
                          {v.phone}
                        </div>
                      </td>
                      <td className="px-3.5 py-2.5">
                        <div className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 font-mono-num font-bold text-amber-800 border border-amber-200">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                          {v.rating.toFixed(1)}
                        </div>
                      </td>
                      <td className="px-3.5 py-2.5 text-center font-mono-num font-bold text-stone-800">
                        {v.activeSites}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
