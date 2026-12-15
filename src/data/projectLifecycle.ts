import {
  CalculationResult,
  ProjectConfig,
  ProjectDocument,
  ProjectDocumentCategory,
  ProjectHealthStatus,
  ProjectRequest,
  ProjectRequestStatus,
  ProjectVendor,
  SiteExpenseCategory,
  SiteExpenseRecord,
  StagePhoto,
  StepDateRecord,
} from '../types';

export const SITE_EXPENSE_CATEGORIES: SiteExpenseCategory[] = [
  'Cement & Sand',
  'Steel & TMT',
  'Bricks & Blocks',
  'Labor & Mason Payout',
  'Tiles, Granite & Flooring',
  'Plumbing & Electrical',
  'Doors, Windows & Grills',
  'Paint & Finishing',
  'Approvals & Misc',
];

export const PROJECT_DOCUMENT_CATEGORIES: ProjectDocumentCategory[] = [
  'Sale Deed',
  'Patta / Khata / Chitta',
  'Floor Plan',
  'Plan Approval (Panchayat / Online)',
  'Fee Payment Receipts',
  'Soil Test / Structural Drawing',
  'Other Document',
];

export const CORE_DOCUMENT_CHECKLIST: ProjectDocumentCategory[] = [
  'Sale Deed',
  'Patta / Khata / Chitta',
  'Floor Plan',
  'Plan Approval (Panchayat / Online)',
  'Fee Payment Receipts',
];
import { calculateEstimate } from '../utils/calculator';
import { createDefaultProject } from './estimationData';

export interface LifecycleStep {
  index: number;
  id: string;
  title: string;
  shortStatus: string;
  description: string;
  mappedStatus: ProjectRequestStatus;
  stageIds?: string[]; // links to CalculationResult.stages for approximate payment display
}

export const PROJECT_LIFECYCLE_STEPS: LifecycleStep[] = [
  {
    index: 0,
    id: 'initiated',
    title: 'Project Initiated',
    shortStatus: 'Initiated',
    description:
      'You reviewed your home budget plan and submitted your project request. Your builder has been notified.',
    mappedStatus: 'initiated',
  },
  {
    index: 1,
    id: 'builder_review',
    title: 'Builder Review & Site Visit',
    shortStatus: 'Under Review',
    description:
      'Builder reviews your requirements, contacts you, and visits your plot for measurement & soil check.',
    mappedStatus: 'reviewing',
  },
  {
    index: 2,
    id: 'agreement',
    title: 'Final Quote & Agreement',
    shortStatus: 'Agreement',
    description:
      'Finalize floor plan, brand specifications, exact quotation, and sign the construction agreement.',
    mappedStatus: 'agreement',
  },
  {
    index: 3,
    id: 'document_collection',
    title: 'Document Collection',
    shortStatus: 'Documents',
    description:
      'Customer or builder uploads legal & approval documents: Sale Deed, Patta, Floor Plan, Panchayat/Online Plan Approval & Fee Receipts.',
    mappedStatus: 'agreement',
  },
  {
    index: 4,
    id: 'resource_allocation',
    title: 'Resource Allocation',
    shortStatus: 'Mobilizing',
    description:
      'Builder assigns a dedicated site engineer, architect, and construction crew to mobilize work on the plot.',
    mappedStatus: 'in_progress',
  },
  {
    index: 5,
    id: 'foundation_plinth',
    title: 'Foundation & Plinth',
    shortStatus: 'In Progress',
    description:
      'Site excavation, foundation footings, plinth beam, anti-termite treatment & ground base.',
    mappedStatus: 'in_progress',
    stageIds: ['foundation', 'plinth'],
  },
  {
    index: 6,
    id: 'structure_roof',
    title: 'Structure & Roof Slabs',
    shortStatus: 'In Progress',
    description:
      'RCC pillars, beams, staircase, and casting of all floor roof slabs.',
    mappedStatus: 'in_progress',
    stageIds: ['superstructure'],
  },
  {
    index: 7,
    id: 'walls_plastering',
    title: 'Walls & Plastering',
    shortStatus: 'In Progress',
    description:
      'Brick/block walls, door/window frames, concealed plumbing & electrical pipes, and smooth plastering.',
    mappedStatus: 'in_progress',
    stageIds: ['masonry'],
  },
  {
    index: 8,
    id: 'flooring_doors',
    title: 'Flooring, Doors & Windows',
    shortStatus: 'In Progress',
    description:
      'Waterproofing, floor & bathroom tiles, granite kitchen counter, windows, grills & railings.',
    mappedStatus: 'in_progress',
    stageIds: ['flooring_joinery'],
  },
  {
    index: 9,
    id: 'handover',
    title: 'Painting, Fittings & Key Handover',
    shortStatus: 'Completed',
    description:
      'Interior & exterior painting, bathroom/electrical fixtures, deep cleaning & keys handed over!',
    mappedStatus: 'completed',
    stageIds: ['mep_handover'],
  },
];

export function getStepEstimatedCost(
  step: LifecycleStep,
  estimate: CalculationResult
): number | null {
  if (!step.stageIds || step.stageIds.length === 0) return null;
  const total = estimate.stages
    .filter((s) => step.stageIds?.includes(s.id))
    .reduce((sum, s) => sum + s.cost, 0);
  return total > 0 ? total : null;
}

export function getStatusLabel(status: ProjectRequestStatus): string {
  switch (status) {
    case 'initiated':
      return 'Initiated';
    case 'reviewing':
      return 'Builder Reviewing';
    case 'agreement':
      return 'Agreement Stage';
    case 'in_progress':
      return 'Construction In Progress';
    case 'completed':
      return 'Completed';
  }
}

function addDays(base: Date, days: number): Date {
  const next = new Date(base);
  next.setDate(next.getDate() + Math.round(days));
  return next;
}

export function formatShortDate(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

// Realistic duration in days for each lifecycle step based on the home's estimated build timeline
export function getRealisticStepDurationDays(
  request: ProjectRequest,
  stepIndex: number
): number {
  if (stepIndex === 0) return 2; // Project initiation & handoff
  if (stepIndex === 1) return 5; // Builder review & site visit
  if (stepIndex === 2) return 10; // Final quote, drawings & agreement
  if (stepIndex === 3) return 12; // Document collection & panchayat/online plan approvals
  if (stepIndex === 4) return 7; // Resource allocation: engineer, architect & crew setup

  const step = PROJECT_LIFECYCLE_STEPS[stepIndex];
  if (!step?.stageIds || step.stageIds.length === 0) return 30;

  const totalMonths = request.estimateSnapshot.stages
    .filter((s) => step.stageIds?.includes(s.id))
    .reduce((sum, s) => sum + s.durationMonths, 0);

  return Math.max(15, Math.round(totalMonths * 30));
}

export function getRealisticStepWindow(
  request: ProjectRequest,
  stepIndex: number
): { startDate: Date; endDate: Date; durationDays: number } {
  let cursor = new Date(request.createdAt);
  for (let i = 0; i < stepIndex; i++) {
    cursor = addDays(cursor, getRealisticStepDurationDays(request, i));
  }
  const durationDays = getRealisticStepDurationDays(request, stepIndex);
  const startDate = cursor;
  const endDate = addDays(cursor, durationDays);
  return { startDate, endDate, durationDays };
}

export function getStepDisplayDates(
  request: ProjectRequest,
  stepIndex: number
): {
  startDateLabel: string;
  endDateLabel: string;
  durationDays: number;
  isCompleted: boolean;
  isEstimatedStart: boolean;
  isEstimatedEnd: boolean;
} {
  const totalSteps = PROJECT_LIFECYCLE_STEPS.length;
  const isCompleted =
    stepIndex < request.currentStepIndex ||
    (stepIndex === totalSteps - 1 && request.status === 'completed');
  const isCurrent =
    stepIndex === request.currentStepIndex && request.status !== 'completed';

  const realistic = getRealisticStepWindow(request, stepIndex);
  const saved = request.stepDates?.[stepIndex];

  if (isCompleted) {
    // Use saved dates only if they span a realistic duration; otherwise use the chained realistic window
    const savedStart = saved?.startDate ? new Date(saved.startDate) : null;
    const savedEnd = saved?.endDate ? new Date(saved.endDate) : null;
    const savedDiffDays =
      savedStart && savedEnd
        ? Math.round(
            (savedEnd.getTime() - savedStart.getTime()) / (1000 * 60 * 60 * 24)
          )
        : 0;

    if (savedStart && savedEnd && savedDiffDays >= 2) {
      return {
        startDateLabel: formatShortDate(savedStart),
        endDateLabel: formatShortDate(savedEnd),
        durationDays: savedDiffDays,
        isCompleted: true,
        isEstimatedStart: false,
        isEstimatedEnd: false,
      };
    }

    return {
      startDateLabel: formatShortDate(realistic.startDate),
      endDateLabel: formatShortDate(realistic.endDate),
      durationDays: realistic.durationDays,
      isCompleted: true,
      isEstimatedStart: false,
      isEstimatedEnd: false,
    };
  }

  if (isCurrent) {
    return {
      startDateLabel: formatShortDate(realistic.startDate),
      endDateLabel: formatShortDate(realistic.endDate),
      durationDays: realistic.durationDays,
      isCompleted: false,
      isEstimatedStart: false,
      isEstimatedEnd: true,
    };
  }

  // Upcoming step -> show projected realistic start & end dates
  return {
    startDateLabel: formatShortDate(realistic.startDate),
    endDateLabel: formatShortDate(realistic.endDate),
    durationDays: realistic.durationDays,
    isCompleted: false,
    isEstimatedStart: true,
    isEstimatedEnd: true,
  };
}

export interface InventoryItem {
  id: string;
  name: string;
  unit: string;
  availableStock: number;
  defaultAllocateQty: number;
  category: 'Structural' | 'Masonry' | 'Site Setup' | 'MEP';
}

export const BUILDER_INVENTORY: InventoryItem[] = [
  {
    id: 'inv-cement',
    name: 'UltraTech OPC 53 Cement',
    unit: 'Bags',
    availableStock: 1200,
    defaultAllocateQty: 250,
    category: 'Structural',
  },
  {
    id: 'inv-steel',
    name: 'TMT Fe550D Steel Bars',
    unit: 'kg',
    availableStock: 18000,
    defaultAllocateQty: 2500,
    category: 'Structural',
  },
  {
    id: 'inv-sand',
    name: 'River Sand / M-Sand',
    unit: 'cft',
    availableStock: 6500,
    defaultAllocateQty: 1200,
    category: 'Structural',
  },
  {
    id: 'inv-aggregate',
    name: '20mm Crushed Aggregate',
    unit: 'cft',
    availableStock: 4800,
    defaultAllocateQty: 900,
    category: 'Structural',
  },
  {
    id: 'inv-bricks',
    name: 'Red Bricks / AAC Blocks',
    unit: 'Nos',
    availableStock: 35000,
    defaultAllocateQty: 6000,
    category: 'Masonry',
  },
  {
    id: 'inv-waterproofing',
    name: 'Waterproofing Compound',
    unit: 'Litres',
    availableStock: 450,
    defaultAllocateQty: 60,
    category: 'Site Setup',
  },
  {
    id: 'inv-shuttering',
    name: 'Shuttering Plywood & Steel Props',
    unit: 'Sets',
    availableStock: 120,
    defaultAllocateQty: 25,
    category: 'Site Setup',
  },
  {
    id: 'inv-plumbing',
    name: 'CPVC / UPVC Plumbing Pipes',
    unit: 'Lengths',
    availableStock: 600,
    defaultAllocateQty: 80,
    category: 'MEP',
  },
  {
    id: 'inv-electrical',
    name: 'FRLS Copper Electrical Wire',
    unit: 'Coils',
    availableStock: 250,
    defaultAllocateQty: 30,
    category: 'MEP',
  },
];

export interface BuilderEmployee {
  id: string;
  name: string;
  role: string;
  experienceYears: number;
  phone: string;
}

export const BUILDER_EMPLOYEES: BuilderEmployee[] = [
  {
    id: 'emp-101',
    name: 'Suresh Kumar',
    role: 'Senior Site Engineer (B.E. Civil)',
    experienceYears: 11,
    phone: '+91 98450 22341',
  },
  {
    id: 'emp-102',
    name: 'Ananya Deshmukh',
    role: 'Project Engineer (Structural)',
    experienceYears: 8,
    phone: '+91 98801 44512',
  },
  {
    id: 'emp-103',
    name: 'Karthik Reddy',
    role: 'Site Supervisor & Execution Lead',
    experienceYears: 9,
    phone: '+91 97412 88903',
  },
  {
    id: 'emp-104',
    name: 'Mohammed Irfan',
    role: 'Civil Site Engineer (Turnkey)',
    experienceYears: 6,
    phone: '+91 99002 61745',
  },
  {
    id: 'emp-105',
    name: 'Priya Nair',
    role: 'Quality & Finishing Engineer',
    experienceYears: 7,
    phone: '+91 98456 30918',
  },
  {
    id: 'emp-106',
    name: 'Ramesh Gowda',
    role: 'Lead Mason & Site Coordinator',
    experienceYears: 14,
    phone: '+91 96114 77290',
  },
];

export const BUILDER_ARCHITECTS: BuilderEmployee[] = [
  {
    id: 'arc-201',
    name: 'Ar. Meenakshi Iyer',
    role: 'Principal Architect (B.Arch · Vastu)',
    experienceYears: 12,
    phone: '+91 98452 70114',
  },
  {
    id: 'arc-202',
    name: 'Ar. Siddharth Verma',
    role: 'Senior Residential Architect',
    experienceYears: 9,
    phone: '+91 98804 51290',
  },
  {
    id: 'arc-203',
    name: 'Ar. Kavya Shetty',
    role: 'Modern & Duplex Design Specialist',
    experienceYears: 7,
    phone: '+91 97409 38821',
  },
  {
    id: 'arc-204',
    name: 'Ar. Rohan Deshpande',
    role: 'Structural & Municipal Approval Lead',
    experienceYears: 10,
    phone: '+91 99008 64312',
  },
];

function buildSeedProject(opts: {
  id: string;
  refCode: string;
  projectName: string;
  customerName: string;
  customerPhone: string;
  siteAddress: string;
  daysAgo: number;
  stepIndex: number;
  builtUpPerFloor: number;
  floors: number;
  parkingArea: number;
  qualityTier: ProjectConfig['qualityTier'];
  cityTier: ProjectConfig['cityTier'];
  engineerIndex: number;
  workersCount: number;
  projectHealth?: ProjectHealthStatus;
  builderNote: string;
}): ProjectRequest {
  const base = createDefaultProject();
  const projectSnapshot: ProjectConfig = {
    ...base,
    id: opts.id,
    name: opts.projectName,
    locationNote: opts.siteAddress,
    builtUpAreaPerFloor: opts.builtUpPerFloor,
    floors: opts.floors,
    parkingArea: opts.parkingArea,
    qualityTier: opts.qualityTier,
    cityTier: opts.cityTier,
  };
  const estimateSnapshot = calculateEstimate(projectSnapshot);
  const createdDate = new Date();
  createdDate.setDate(createdDate.getDate() - opts.daysAgo);
  const createdAt = createdDate.toISOString();

  const emp = BUILDER_EMPLOYEES[opts.engineerIndex] ?? BUILDER_EMPLOYEES[0];
  const arch =
    BUILDER_ARCHITECTS[opts.engineerIndex % BUILDER_ARCHITECTS.length];

  const draftRequest: ProjectRequest = {
    id: opts.id,
    referenceCode: opts.refCode,
    createdAt,
    status: PROJECT_LIFECYCLE_STEPS[opts.stepIndex].mappedStatus,
    projectHealth: opts.projectHealth ?? 'active',
    currentStepIndex: opts.stepIndex,
    builderRead: true,
    builderNote: opts.builderNote,
    customer: {
      fullName: opts.customerName,
      email: `${opts.customerName.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@gmail.com`,
      phone: opts.customerPhone,
      siteAddress: opts.siteAddress,
      preferredStart: 'Immediately',
      notes: 'Turnkey construction with regular milestone updates.',
    },
    projectSnapshot,
    estimateSnapshot,
    resourceAllocation: {
      siteEngineerName: emp.name,
      siteEngineerPhone: emp.phone,
      architectName: arch.name,
      architectPhone: arch.phone,
      workersCount: opts.workersCount,
      allocatedMaterials: [],
      updatedAt: createdAt,
    },
  };

  // Populate realistic chained stepDates up to current step
  const stepDates: Record<number, StepDateRecord> = {};
  for (let i = 0; i <= opts.stepIndex; i++) {
    const win = getRealisticStepWindow(draftRequest, i);
    stepDates[i] = {
      startDate: win.startDate.toISOString(),
      ...(i < opts.stepIndex ? { endDate: win.endDate.toISOString() } : {}),
    };
  }
  draftRequest.stepDates = stepDates;

  // Populate realistic customer payment history for this project
  const custEmail = draftRequest.customer.email ?? '';
  const grand = estimateSnapshot.grandTotal;
  const seedPayments: NonNullable<ProjectRequest['paymentRequests']> = [];

  if (opts.stepIndex >= 3) {
    const advSent = addDays(createdDate, 8);
    const advPaid = addDays(createdDate, 10);
    seedPayments.push({
      id: `${opts.id}-pay-1`,
      amount: Math.round(grand * 0.1),
      email: custEmail,
      reason: 'Booking & Mobilization Advance',
      sentAt: advSent.toISOString(),
      paidAt: advPaid.toISOString(),
      status: 'completed',
    });
  }

  if (opts.stepIndex >= 5) {
    const fndSent = addDays(createdDate, 28);
    const fndPaid = addDays(createdDate, 31);
    seedPayments.push({
      id: `${opts.id}-pay-2`,
      amount: Math.round(grand * 0.2),
      email: custEmail,
      reason: 'Foundation & Plinth Stage Milestone',
      sentAt: fndSent.toISOString(),
      paidAt: fndPaid.toISOString(),
      status: 'completed',
    });
  }

  if (opts.stepIndex >= 6) {
    const slabSent = addDays(createdDate, 102);
    const slabPaid = addDays(createdDate, 106);
    seedPayments.push({
      id: `${opts.id}-pay-3`,
      amount: Math.round(grand * 0.24),
      email: custEmail,
      reason: 'Structure & Roof Slab Casting Milestone',
      sentAt: slabSent.toISOString(),
      paidAt: slabPaid.toISOString(),
      status: 'completed',
    });
  }

  // Add a realistic pending or withdrawn payment on selected projects
  if (opts.id === 'demo-req-2' || opts.id === 'demo-req-4') {
    seedPayments.unshift({
      id: `${opts.id}-pay-pending`,
      amount: Math.round(grand * 0.16),
      email: custEmail,
      reason:
        opts.id === 'demo-req-2'
          ? 'Structure & Roof Slab Casting Milestone'
          : 'Foundation & Plinth Stage Milestone',
      sentAt: addDays(new Date(), -3).toISOString(),
      status: 'pending',
    });
  } else if (opts.id === 'demo-req-6') {
    seedPayments.unshift({
      id: `${opts.id}-pay-withdrawn`,
      amount: Math.round(grand * 0.15),
      email: custEmail,
      reason: 'Flooring, Doors & Windows Milestone',
      note: 'Revised after customer paused tile selection',
      sentAt: addDays(new Date(), -6).toISOString(),
      status: 'withdrawn',
    });
  }

  draftRequest.paymentRequests = seedPayments;
  draftRequest.vendors = createDefaultProjectVendors(opts.stepIndex);
  draftRequest.documents =
    opts.stepIndex >= 3
      ? createDefaultProjectDocuments(
          opts.id,
          opts.customerName,
          createdDate,
          opts.stepIndex > 3
        )
      : [];
  draftRequest.stagePhotos =
    opts.stepIndex >= 5
      ? createDefaultStagePhotos(
          opts.id,
          opts.stepIndex,
          draftRequest.resourceAllocation?.siteEngineerName || 'Site Engineer',
          createdDate
        )
      : [];
  draftRequest.siteExpenses =
    opts.stepIndex >= 5
      ? createDefaultSiteExpenses(
          opts.id,
          opts.stepIndex,
          estimateSnapshot.grandTotal,
          createdDate
        )
      : [];

  return draftRequest;
}

export function createDefaultSiteExpenses(
  projectId: string,
  currentStepIndex: number,
  grandTotal: number,
  createdDate: Date
): SiteExpenseRecord[] {
  const isoDay = (offset: number) =>
    addDays(createdDate, offset).toISOString().slice(0, 10);

  const items: {
    minStep: number;
    dayOffset: number;
    category: SiteExpenseCategory;
    vendorOrPayee: string;
    description: string;
    pctOfGrand: number;
    paymentMode: SiteExpenseRecord['paymentMode'];
    billRef: string;
  }[] = [
    {
      minStep: 5,
      dayOffset: 24,
      category: 'Approvals & Misc',
      vendorOrPayee: 'Panchayat & Survey Office',
      description: 'Plan sanction fee, soil test & temporary EB connection',
      pctOfGrand: 0.018,
      paymentMode: 'UPI',
      billRef: 'CHLN-2026-104',
    },
    {
      minStep: 5,
      dayOffset: 34,
      category: 'Cement & Sand',
      vendorOrPayee: 'Sri Venkateswara Building Supplies',
      description: '320 bags UltraTech OPC 53 + 2 loads M-Sand (Foundation)',
      pctOfGrand: 0.052,
      paymentMode: 'NEFT/RTGS',
      billRef: 'INV-SVB-4412',
    },
    {
      minStep: 5,
      dayOffset: 38,
      category: 'Steel & TMT',
      vendorOrPayee: 'Deccan TMT & Steel Traders',
      description: '4.2 Tonnes Tata Tiscon Fe550D TMT bars (Footings & Plinth)',
      pctOfGrand: 0.068,
      paymentMode: 'NEFT/RTGS',
      billRef: 'INV-DEC-8821',
    },
    {
      minStep: 5,
      dayOffset: 46,
      category: 'Labor & Mason Payout',
      vendorOrPayee: 'Ramesh Bar-Bending & Excavation Crew',
      description: 'Foundation excavation, footing & plinth beam labor bill',
      pctOfGrand: 0.045,
      paymentMode: 'UPI',
      billRef: 'LAB-WK-06',
    },
    {
      minStep: 6,
      dayOffset: 82,
      category: 'Steel & TMT',
      vendorOrPayee: 'Deccan TMT & Steel Traders',
      description: '5.5 Tonnes Fe550D steel for columns & roof slab casting',
      pctOfGrand: 0.082,
      paymentMode: 'NEFT/RTGS',
      billRef: 'INV-DEC-9104',
    },
    {
      minStep: 6,
      dayOffset: 92,
      category: 'Cement & Sand',
      vendorOrPayee: 'Sri Venkateswara Building Supplies',
      description: 'RMC concrete + shuttering rental for Ground & 1st roof slab',
      pctOfGrand: 0.078,
      paymentMode: 'NEFT/RTGS',
      billRef: 'INV-SVB-5018',
    },
    {
      minStep: 7,
      dayOffset: 138,
      category: 'Bricks & Blocks',
      vendorOrPayee: 'Namma EcoBlock & Clay Works',
      description: 'Renacon AAC blocks & plastering river sand supply',
      pctOfGrand: 0.056,
      paymentMode: 'NEFT/RTGS',
      billRef: 'INV-ECO-2219',
    },
    {
      minStep: 7,
      dayOffset: 152,
      category: 'Plumbing & Electrical',
      vendorOrPayee: 'Cauvery Bath & Shakti Electricals',
      description: 'Concealed CPVC pipes, Finolex FRLS conduits & junction boxes',
      pctOfGrand: 0.048,
      paymentMode: 'UPI',
      billRef: 'INV-MEP-3310',
    },
    {
      minStep: 8,
      dayOffset: 196,
      category: 'Tiles, Granite & Flooring',
      vendorOrPayee: 'Kajaria & Somany Tile Studio',
      description: 'Vitrified floor tiles, bathroom wall tiles & granite slabs',
      pctOfGrand: 0.075,
      paymentMode: 'NEFT/RTGS',
      billRef: 'INV-KAJ-7741',
    },
  ];

  return items
    .filter((it) => it.minStep <= currentStepIndex)
    .map((it, idx) => ({
      id: `${projectId}-exp-${idx + 1}`,
      date: isoDay(it.dayOffset),
      category: it.category,
      vendorOrPayee: it.vendorOrPayee,
      description: it.description,
      amount: Math.round((grandTotal * it.pctOfGrand) / 500) * 500,
      paymentMode: it.paymentMode,
      billRef: it.billRef,
    }));
}

export function createDefaultStagePhotos(
  projectId: string,
  currentStepIndex: number,
  engineerName: string,
  createdDate: Date
): StagePhoto[] {
  const catalog: {
    stepIndex: number;
    caption: string;
    imageUrl: string;
    dayOffset: number;
  }[] = [
    {
      stepIndex: 5, // Foundation & Plinth
      caption: 'Footing excavation, PCC bed & steel reinforcement mat inspection',
      imageUrl:
        'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=900&q=80',
      dayOffset: 36,
    },
    {
      stepIndex: 5,
      caption: 'Plinth beam shuttering & anti-termite soil treatment completed',
      imageUrl:
        'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80',
      dayOffset: 48,
    },
    {
      stepIndex: 6, // Structure & Roof Slabs
      caption: 'RCC columns & ground floor roof slab shuttering ready for concreting',
      imageUrl:
        'https://images.unsplash.com/photo-1590650153855-d9e808231d41?auto=format&fit=crop&w=900&q=80',
      dayOffset: 88,
    },
    {
      stepIndex: 6,
      caption: 'First floor slab casting & curing ponding check completed',
      imageUrl:
        'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=900&q=80',
      dayOffset: 112,
    },
    {
      stepIndex: 7, // Walls & Plastering
      caption: 'AAC block masonry walls & concealed electrical conduit chasing',
      imageUrl:
        'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=900&q=80',
      dayOffset: 145,
    },
    {
      stepIndex: 7,
      caption: 'Internal smooth cement plastering & wall plumb-level verification',
      imageUrl:
        'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=900&q=80',
      dayOffset: 162,
    },
    {
      stepIndex: 8, // Flooring, Doors & Windows
      caption: 'Vitrified floor tile laying & granite kitchen platform installation',
      imageUrl:
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
      dayOffset: 205,
    },
    {
      stepIndex: 9, // Painting & Handover
      caption: 'Final exterior elevation paint & deep-cleaned handover readiness',
      imageUrl:
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80',
      dayOffset: 250,
    },
  ];

  return catalog
    .filter((item) => item.stepIndex <= currentStepIndex)
    .map((item, idx) => ({
      id: `${projectId}-photo-${idx + 1}`,
      stepIndex: item.stepIndex,
      caption: item.caption,
      imageUrl: item.imageUrl,
      uploadedBy: engineerName || 'Site Engineer',
      uploadedAt: addDays(createdDate, item.dayOffset).toISOString(),
    }));
}

export function createDefaultProjectDocuments(
  projectId: string,
  customerName: string,
  createdDate: Date,
  isCompletedStep = true
): ProjectDocument[] {
  const docs: ProjectDocument[] = [
    {
      id: `${projectId}-doc-1`,
      category: 'Sale Deed',
      title: 'Registered Plot Sale Deed Copy',
      fileName: `Sale_Deed_${projectId}.pdf`,
      fileType: 'application/pdf',
      fileSizeBytes: 842000,
      uploadedBy: 'customer',
      uploaderName: customerName,
      uploadedAt: addDays(createdDate, 12).toISOString(),
      note: 'Verified original registered sale deed scan',
    },
    {
      id: `${projectId}-doc-2`,
      category: 'Patta / Khata / Chitta',
      title: 'Latest Patta & Tax Paid Receipt',
      fileName: `Patta_Extract_${projectId}.pdf`,
      fileType: 'application/pdf',
      fileSizeBytes: 415000,
      uploadedBy: 'customer',
      uploaderName: customerName,
      uploadedAt: addDays(createdDate, 13).toISOString(),
      note: 'Updated revenue patta copy',
    },
    {
      id: `${projectId}-doc-3`,
      category: 'Floor Plan',
      title: 'Final Approved Architectural Floor Plan',
      fileName: `Approved_Floor_Plan_${projectId}.pdf`,
      fileType: 'application/pdf',
      fileSizeBytes: 1240000,
      uploadedBy: 'builder',
      uploaderName: 'Space Designers Team',
      uploadedAt: addDays(createdDate, 15).toISOString(),
      note: 'Vastu-compliant G+1 working floor plan signed by architect',
    },
  ];

  if (isCompletedStep) {
    docs.push(
      {
        id: `${projectId}-doc-4`,
        category: 'Plan Approval (Panchayat / Online)',
        title: 'Online Panchayat Building Plan Permit',
        fileName: `Panchayat_Plan_Approval_${projectId}.pdf`,
        fileType: 'application/pdf',
        fileSizeBytes: 628000,
        uploadedBy: 'builder',
        uploaderName: 'Space Designers Team',
        uploadedAt: addDays(createdDate, 18).toISOString(),
        note: 'Approved via online portal with sanction number',
      },
      {
        id: `${projectId}-doc-5`,
        category: 'Fee Payment Receipts',
        title: 'Plan Sanction & Scrutiny Fee Challan',
        fileName: `Approval_Fee_Receipts_${projectId}.pdf`,
        fileType: 'application/pdf',
        fileSizeBytes: 295000,
        uploadedBy: 'builder',
        uploaderName: 'Space Designers Team',
        uploadedAt: addDays(createdDate, 18).toISOString(),
        note: 'Government fee & betterment charge receipts',
      }
    );
  }

  return docs;
}

export function createDefaultProjectVendors(stepIndex = 0): ProjectVendor[] {
  const statusFor = (startStep: number, endStep: number): ProjectVendor['status'] => {
    if (stepIndex > endStep) return 'completed';
    if (stepIndex >= startStep) return 'active';
    return 'scheduled';
  };

  return [
    {
      id: 'ven-cement',
      category: 'Cement & Sand',
      vendorName: 'Sri Venkateswara Building Supplies',
      brands: 'UltraTech OPC 53 / River & M-Sand',
      contactPerson: 'Mahesh Reddy',
      phone: '+91 98450 61201',
      rating: 4.8,
      status: statusFor(3, 6),
    },
    {
      id: 'ven-steel',
      category: 'Steel',
      vendorName: 'Deccan TMT & Steel Traders',
      brands: 'Tata Tiscon / JSW Fe550D TMT',
      contactPerson: 'Rajesh Agarwal',
      phone: '+91 98451 77432',
      rating: 4.7,
      status: statusFor(3, 5),
    },
    {
      id: 'ven-bricks',
      category: 'Bricks & AAC Blocks',
      vendorName: 'Namma EcoBlock & Clay Works',
      brands: 'Renacon AAC Blocks / Wire-cut Bricks',
      contactPerson: 'Prakash Gowda',
      phone: '+91 97400 88214',
      rating: 4.5,
      status: statusFor(5, 6),
    },
    {
      id: 'ven-tiles',
      category: 'Tiles & Granite',
      vendorName: 'Kajaria & Somany Tile Studio',
      brands: 'Kajaria Vitrified / Sadarahalli Granite',
      contactPerson: 'Sunita Jain',
      phone: '+91 98802 33910',
      rating: 4.9,
      status: statusFor(6, 7),
    },
    {
      id: 'ven-paint',
      category: 'Paint & Putty',
      vendorName: 'Shree Balaji Paints & Hardware',
      brands: 'Asian Paints Royale / Birla White Putty',
      contactPerson: 'Venkat Rao',
      phone: '+91 99001 52108',
      rating: 4.6,
      status: statusFor(7, 8),
    },
    {
      id: 'ven-upvc',
      category: 'UPVC Windows',
      vendorName: 'Apex Fenesta UPVC Systems',
      brands: 'Fenesta / Saint-Gobain Toughened Glass',
      contactPerson: 'Deepak Nair',
      phone: '+91 98454 90233',
      rating: 4.8,
      status: statusFor(6, 7),
    },
    {
      id: 'ven-doors',
      category: 'Doors & Frames',
      vendorName: 'Royal Teak & Flush Door Mart',
      brands: 'Burma Teak Main Door / WPC & Flush Doors',
      contactPerson: 'Imran Pasha',
      phone: '+91 96112 44871',
      rating: 4.7,
      status: statusFor(6, 7),
    },
    {
      id: 'ven-grill',
      category: 'Grill & Fabrication',
      vendorName: 'Metro MS & SS Fabrication Works',
      brands: 'MS Safety Grills / Main Gate / SS Railings',
      contactPerson: 'Santosh Kumar',
      phone: '+91 97418 65092',
      rating: 4.4,
      status: statusFor(6, 7),
    },
    {
      id: 'ven-plumbing',
      category: 'Plumbing & Sanitaryware',
      vendorName: 'Cauvery Bath & Pipe World',
      brands: 'Ashirvad CPVC / Jaquar & Hindware',
      contactPerson: 'Harish Shetty',
      phone: '+91 98456 21804',
      rating: 4.8,
      status: statusFor(5, 8),
    },
    {
      id: 'ven-electrical',
      category: 'Electrical & Switches',
      vendorName: 'Shakti Electricals & Lighting',
      brands: 'Finolex FRLS Wires / Legrand Modular',
      contactPerson: 'Naveen Kulkarni',
      phone: '+91 99805 73419',
      rating: 4.7,
      status: statusFor(5, 8),
    },
  ];
}

export function createSeedBuilderProjects(): ProjectRequest[] {
  return [
    buildSeedProject({
      id: 'demo-req-1',
      refCode: 'PRJ-2026-4102',
      projectName: 'Greenview Villa (G+1)',
      customerName: 'Vikram Menon',
      customerPhone: '+91 98451 33410',
      siteAddress: 'Whitefield, Bengaluru',
      daysAgo: 175,
      stepIndex: 7, // Walls & Plastering
      builtUpPerFloor: 1350,
      floors: 2,
      parkingArea: 350,
      qualityTier: 'premium',
      cityTier: 'tier1',
      engineerIndex: 0, // Suresh Kumar
      workersCount: 16,
      builderNote: 'Internal smooth plastering completed on Ground Floor; 1st Floor in progress.',
    }),
    buildSeedProject({
      id: 'demo-req-2',
      refCode: 'PRJ-2026-4189',
      projectName: 'Lakshmi Nivas (G+1)',
      customerName: 'Srinivas Rao',
      customerPhone: '+91 98490 71204',
      siteAddress: 'Gachibowli, Hyderabad',
      daysAgo: 85,
      stepIndex: 6, // Structure & Roof Slabs
      builtUpPerFloor: 1100,
      floors: 2,
      parkingArea: 250,
      qualityTier: 'standard',
      cityTier: 'tier1',
      engineerIndex: 1, // Ananya Deshmukh
      workersCount: 14,
      builderNote: 'Ground floor roof slab cured; 1st floor column reinforcement underway.',
    }),
    buildSeedProject({
      id: 'demo-req-3',
      refCode: 'PRJ-2026-4215',
      projectName: 'Palm Grove Duplex',
      customerName: 'Deepak Nair',
      customerPhone: '+91 98952 44019',
      siteAddress: 'Edappally, Kochi',
      daysAgo: 230,
      stepIndex: 8, // Flooring, Doors & Windows
      builtUpPerFloor: 1250,
      floors: 2,
      parkingArea: 300,
      qualityTier: 'premium',
      cityTier: 'tier2',
      engineerIndex: 2, // Karthik Reddy
      workersCount: 12,
      builderNote: 'Vitrified flooring completed; UPVC windows & granite kitchen counter scheduled.',
    }),
    buildSeedProject({
      id: 'demo-req-4',
      refCode: 'PRJ-2026-4290',
      projectName: 'Shanti Nilayam (G+0)',
      customerName: 'Kavitha Sharma',
      customerPhone: '+91 99012 55873',
      siteAddress: 'Vijayanagar, Mysuru',
      daysAgo: 20,
      stepIndex: 5, // Foundation & Plinth
      builtUpPerFloor: 1150,
      floors: 1,
      parkingArea: 200,
      qualityTier: 'basic',
      cityTier: 'tier2',
      engineerIndex: 3, // Mohammed Irfan
      workersCount: 10,
      builderNote: 'Footing excavation done; PCC bed & isolated footings poured.',
    }),
    buildSeedProject({
      id: 'demo-req-5',
      refCode: 'PRJ-2026-4318',
      projectName: 'Sunrise Residency (G+2)',
      customerName: 'Nikhil Kulkarni',
      customerPhone: '+91 98220 67192',
      siteAddress: 'Baner, Pune',
      daysAgo: 120,
      stepIndex: 6, // Structure & Roof Slabs
      builtUpPerFloor: 1000,
      floors: 3,
      parkingArea: 400,
      qualityTier: 'standard',
      cityTier: 'tier1',
      engineerIndex: 4, // Priya Nair
      workersCount: 18,
      projectHealth: 'delayed',
      builderNote: 'Roof concreting delayed by 5 days due to heavy rains; resuming this week.',
    }),
    buildSeedProject({
      id: 'demo-req-6',
      refCode: 'PRJ-2026-4355',
      projectName: 'Banyan Courtyard Home',
      customerName: 'Arvind Subramanian',
      customerPhone: '+91 98422 19830',
      siteAddress: 'RS Puram, Coimbatore',
      daysAgo: 155,
      stepIndex: 7, // Walls & Plastering
      builtUpPerFloor: 950,
      floors: 2,
      parkingArea: 250,
      qualityTier: 'standard',
      cityTier: 'tier2',
      engineerIndex: 5, // Ramesh Gowda
      workersCount: 12,
      projectHealth: 'hold',
      builderNote: 'Temporarily on hold awaiting customer confirmation on window & tile brands.',
    }),
    buildSeedProject({
      id: 'demo-req-7',
      refCode: 'PRJ-2026-4391',
      projectName: 'Oakwood Terrace Home',
      customerName: 'Meera Joshi',
      customerPhone: '+91 98455 82911',
      siteAddress: 'HSR Layout, Bengaluru',
      daysAgo: 14,
      stepIndex: 4, // Resource Allocation
      builtUpPerFloor: 1200,
      floors: 2,
      parkingArea: 250,
      qualityTier: 'premium',
      cityTier: 'tier1',
      engineerIndex: 1, // Ananya Deshmukh (2nd active project -> shows 2 bars!)
      workersCount: 12,
      builderNote: 'Site engineer & crew assigned; initial cement and steel delivered to plot.',
    }),
  ];
}
