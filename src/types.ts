export type QualityTierId = 'basic' | 'standard' | 'premium' | 'luxury';
export type CityTierId = 'tier1' | 'tier2' | 'tier3';
export type AreaInputMode = 'direct' | 'plot';
export type BOQCategory = 'civil' | 'finishing' | 'mep' | 'labor';
export type ActiveTab = 'estimator' | 'boq' | 'cashflow' | 'compare';

export interface AddOnsConfig {
  compoundWallEnabled: boolean;
  compoundWallRft: number;
  compoundWallRate: number;
  waterSumpEnabled: boolean;
  waterSumpLitres: number;
  waterSumpRatePerLitre: number;
  overheadTankEnabled: boolean;
  overheadTankLitres: number;
  overheadTankRatePerLitre: number;
  terraceTilesEnabled: boolean;
  terraceTilesSqFt: number;
  terraceTilesRatePerSqFt: number;
  borewellEnabled: boolean;
  borewellCost: number;
  septicTankEnabled: boolean;
  septicTankCost: number;
  architectFeePercent: number;
  contingencyPercent: number;
}

export interface ProjectConfig {
  id: string;
  name: string;
  locationNote: string;
  areaInputMode: AreaInputMode;
  builtUpAreaPerFloor: number; // sq. ft.
  plotArea: number; // sq. ft.
  coveragePercent: number; // e.g., 70%
  floors: number; // 1 = G, 2 = G+1, 3 = G+2, etc.
  parkingArea: number; // sq. ft. (calculated at 60% of standard rate)
  qualityTier: QualityTierId;
  cityTier: CityTierId;
  useCustomRatePerSqFt: boolean;
  customRatePerSqFt: number;
  customRates: Record<string, number>; // BOQ item id -> custom unit rate
  addOns: AddOnsConfig;
  updatedAt: string;
}

export interface QualityTierSpec {
  id: QualityTierId;
  label: string;
  tagline: string;
  approxRatePerSqFt: number;
  specs: string[];
  badgeColor: string;
}

export interface CityTierSpec {
  id: CityTierId;
  label: string;
  examples: string;
  multiplier: number;
}

export interface BOQTemplateItem {
  id: string;
  name: string;
  category: BOQCategory;
  unit: string;
  qtyPerSqFt: number;
  floorSteelBonus?: number; // extra kg per sq ft per additional floor
  defaultRates: Record<QualityTierId, number>;
  description: string;
  scalesWithCity: boolean;
}

export interface CalculatedBOQItem {
  id: string;
  name: string;
  category: BOQCategory;
  unit: string;
  qtyPerSqFt: number;
  quantity: number;
  defaultRate: number;
  appliedRate: number;
  isCustomRate: boolean;
  totalCost: number;
  description: string;
}

export interface StageCashflowItem {
  id: string;
  stageNumber: number;
  name: string;
  percentage: number;
  startMonth: number;
  endMonth: number;
  durationMonths: number;
  cost: number;
  cumulativeCost: number;
  milestones: string[];
}

export type ProjectRequestStatus =
  | 'initiated'
  | 'reviewing'
  | 'agreement'
  | 'in_progress'
  | 'completed';

export interface CustomerDetails {
  fullName: string;
  email?: string;
  phone: string;
  siteAddress: string;
  preferredStart: string;
  notes: string;
}

export type PaymentRequestStatus = 'pending' | 'completed' | 'withdrawn';

export interface PaymentRequestRecord {
  id: string;
  amount: number;
  email: string;
  reason: string;
  note?: string;
  sentAt: string;
  paidAt?: string;
  paymentMethod?: string;
  paymentReference?: string;
  status: PaymentRequestStatus;
}

export interface StepDateRecord {
  startDate: string; // ISO date string
  endDate?: string; // ISO date string (set when step is completed)
}

export interface StepRating {
  stars: number; // 1 to 5
  comment?: string;
  ratedAt: string;
}

export interface AllocatedMaterial {
  itemId: string;
  name: string;
  unit: string;
  quantity: number;
}

export interface ResourceAllocationData {
  siteEngineerName: string;
  siteEngineerPhone?: string;
  architectName?: string;
  architectPhone?: string;
  workersCount?: number;
  allocatedMaterials: AllocatedMaterial[];
  updatedAt: string;
}

export type ProjectHealthStatus = 'active' | 'delayed' | 'hold';

export type VendorEngagementStatus = 'active' | 'scheduled' | 'completed';

export interface ProjectVendor {
  id: string;
  category: string;
  vendorName: string;
  brands: string;
  contactPerson: string;
  phone: string;
  rating?: number; // 1.0 to 5.0
  status: VendorEngagementStatus;
}

export type ProjectDocumentCategory =
  | 'Sale Deed'
  | 'Patta / Khata / Chitta'
  | 'Floor Plan'
  | 'Plan Approval (Panchayat / Online)'
  | 'Fee Payment Receipts'
  | 'Soil Test / Structural Drawing'
  | 'Other Document';

export interface ProjectDocument {
  id: string;
  category: ProjectDocumentCategory;
  title: string;
  fileName: string;
  fileType: string;
  fileSizeBytes: number;
  dataUrl?: string;
  uploadedBy: 'customer' | 'builder';
  uploaderName: string;
  uploadedAt: string;
  note?: string;
}

export interface StagePhoto {
  id: string;
  stepIndex: number;
  caption: string;
  imageUrl: string;
  uploadedBy: string;
  uploadedAt: string;
}

export type SiteExpenseCategory =
  | 'Cement & Sand'
  | 'Steel & TMT'
  | 'Bricks & Blocks'
  | 'Labor & Mason Payout'
  | 'Tiles, Granite & Flooring'
  | 'Plumbing & Electrical'
  | 'Doors, Windows & Grills'
  | 'Paint & Finishing'
  | 'Approvals & Misc';

export interface SiteExpenseRecord {
  id: string;
  date: string; // YYYY-MM-DD
  category: SiteExpenseCategory;
  vendorOrPayee: string;
  description: string;
  amount: number;
  paymentMode: 'NEFT/RTGS' | 'UPI' | 'Cash' | 'Cheque';
  billRef?: string;
}

export interface ProjectRequest {
  id: string;
  referenceCode: string;
  createdAt: string;
  status: ProjectRequestStatus;
  projectHealth?: ProjectHealthStatus;
  currentStepIndex: number; // 0 = Project Initiated ... 9 = Handover Completed
  builderRead: boolean;
  builderNote: string;
  stepDates?: Record<number, StepDateRecord>;
  stepRatings?: Record<number, StepRating>;
  resourceAllocation?: ResourceAllocationData;
  paymentRequests?: PaymentRequestRecord[];
  vendors?: ProjectVendor[];
  documents?: ProjectDocument[];
  stagePhotos?: StagePhoto[];
  siteExpenses?: SiteExpenseRecord[];
  customer: CustomerDetails;
  projectSnapshot: ProjectConfig;
  estimateSnapshot: CalculationResult;
}

export interface CalculationResult {
  totalBuiltUpArea: number;
  parkingArea: number;
  effectiveArea: number; // built-up + 0.6 * parking
  boqItems: CalculatedBOQItem[];
  categoryTotals: Record<BOQCategory, number>;
  constructionCost: number; // sum of BOQ items
  materialCost: number; // civil + finishing + mep
  laborCost: number; // labor
  addOnsBreakdown: {
    compoundWall: number;
    waterSump: number;
    overheadTank: number;
    terraceTiles: number;
    borewell: number;
    septicTank: number;
    totalDirectAddOns: number;
  };
  architectFee: number;
  contingencyFee: number;
  grandTotal: number;
  effectiveRatePerSqFt: number; // constructionCost / effectiveArea
  allInRatePerSqFt: number; // grandTotal / (totalBuiltUpArea + parkingArea)
  estimatedMonths: number;
  stages: StageCashflowItem[];
}
