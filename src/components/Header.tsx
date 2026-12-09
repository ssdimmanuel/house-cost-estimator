import React from 'react';
import {
  Calculator,
  Calendar,
  ClipboardCheck,
  Download,
  FileSpreadsheet,
  HardHat,
  Home,
  LogOut,
  RotateCcw,
} from 'lucide-react';

export type AppTab = 'estimator' | 'payment-plan' | 'tracker';
export type AppMode = 'customer' | 'builder';
export type AppTheme = 'emerald' | 'blueprint' | 'indigo' | 'terracotta';

const THEME_OPTIONS: { id: AppTheme; label: string; dot: string }[] = [
  { id: 'emerald', label: 'Luxury Emerald & Gold', dot: '#064E3B' },
  { id: 'blueprint', label: 'Architectural Blueprint Navy', dot: '#1D4ED8' },
  { id: 'indigo', label: 'Modern Minimal Indigo', dot: '#4F46E5' },
  { id: 'terracotta', label: 'Classic Terracotta', dot: '#EA580C' },
];

interface HeaderProps {
  projectName: string;
  onProjectNameChange: (name: string) => void;
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
  theme: AppTheme;
  onThemeChange: (theme: AppTheme) => void;
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  hasActiveRequest: boolean;
  pendingPaymentsCount?: number;
  unreadRequestsCount: number;
  onDownloadPDF: () => void;
  onDownloadCSV: () => void;
  onReset: () => void;
  onSignOut: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  projectName,
  onProjectNameChange,
  mode,
  onModeChange,
  theme,
  onThemeChange,
  activeTab,
  onTabChange,
  hasActiveRequest,
  pendingPaymentsCount = 0,
  onDownloadPDF,
  onDownloadCSV,
  onReset,
  onSignOut,
}) => {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-stone-200/90 bg-white/95 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#064E3B] to-[#047857] text-white shadow-sm">
              <Home className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display text-sm sm:text-base font-extrabold tracking-tight text-stone-900 truncate">
                  Space Designers &amp; Constructions Pvt Ltd
                </span>
                <span className="hidden md:inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 ring-1 ring-inset ring-amber-200">
                  India · ₹ INR
                </span>
              </div>
              <input
                type="text"
                value={projectName}
                onChange={(e) => onProjectNameChange(e.target.value)}
                aria-label="Home Plan Name"
                placeholder="Name your home plan (e.g., Dream Home)"
                className="mt-0.5 w-44 sm:w-64 truncate bg-transparent text-xs font-medium text-stone-500 hover:text-stone-900 focus:text-stone-900 focus:outline-none border-b border-transparent focus:border-emerald-700 transition-colors"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Live Color Theme Switcher */}
            <div
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-1.5"
              title="Switch App Color Theme"
            >
              {THEME_OPTIONS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onThemeChange(t.id)}
                  title={t.label}
                  aria-label={`Switch theme to ${t.label}`}
                  className={`h-4 w-4 rounded-full transition-transform cursor-pointer ${
                    theme === t.id
                      ? 'scale-110 ring-2 ring-offset-1 ring-stone-700'
                      : 'opacity-70 hover:opacity-100 hover:scale-105'
                  }`}
                  style={{ backgroundColor: t.dot }}
                />
              ))}
            </div>

            {/* Switch to Customer View (shown only when logged in as Builder) */}
            {mode === 'builder' && (
              <button
                type="button"
                onClick={() => onModeChange('customer')}
                className="relative inline-flex items-center gap-1.5 rounded-xl border border-[#064E3B] bg-[#064E3B] px-3 py-2 text-xs font-bold text-white transition cursor-pointer hover:bg-[#053D2E]"
              >
                <HardHat className="h-3.5 w-3.5 text-amber-500" />
                <span>Customer View</span>
              </button>
            )}

            {mode === 'customer' && (
              <>
                <button
                  type="button"
                  onClick={onDownloadPDF}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#065F46] px-3 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#064E3B] transition cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Save PDF</span>
                </button>
                <button
                  type="button"
                  onClick={onDownloadCSV}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-2.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 hover:border-stone-300 transition cursor-pointer"
                  title="Download as Excel / CSV spreadsheet"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 text-teal-600" />
                  <span className="hidden md:inline">CSV</span>
                </button>
                <button
                  type="button"
                  onClick={onReset}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-2.5 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-50 hover:border-stone-300 transition cursor-pointer"
                  title="Reset to default values"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-stone-400" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-2.5 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-50 hover:border-stone-300 transition cursor-pointer"
              title="Sign Out to Login Page"
            >
              <LogOut className="h-3.5 w-3.5 text-stone-500" />
              <span className="hidden lg:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* Customer Navigation Tabs */}
        {mode === 'customer' && (
          <nav className="-mb-px flex gap-2 overflow-x-auto" aria-label="Tabs">
            <button
              type="button"
              onClick={() => onTabChange('estimator')}
              className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                activeTab === 'estimator'
                  ? 'border-[#065F46] text-emerald-800'
                  : 'border-transparent text-stone-500 hover:border-stone-300 hover:text-stone-800'
              }`}
            >
              <Calculator className="h-4 w-4" />
              <span>Cost Estimator</span>
            </button>
            <button
              type="button"
              onClick={() => onTabChange('payment-plan')}
              className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                activeTab === 'payment-plan'
                  ? 'border-[#065F46] text-emerald-800'
                  : 'border-transparent text-stone-500 hover:border-stone-300 hover:text-stone-800'
              }`}
            >
              <Calendar className="h-4 w-4" />
              <span>Stage-wise Payment Plan</span>
            </button>
            {hasActiveRequest && (
              <button
                type="button"
                onClick={() => onTabChange('tracker')}
                className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                  activeTab === 'tracker'
                    ? 'border-[#065F46] text-emerald-800'
                    : 'border-transparent text-stone-500 hover:border-stone-300 hover:text-stone-800'
                }`}
              >
                <ClipboardCheck className="h-4 w-4" />
                <span>Project Status</span>
                {pendingPaymentsCount > 0 ? (
                  <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
                    {pendingPaymentsCount} Payment Due
                  </span>
                ) : (
                  <span className="rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-bold text-teal-800">
                    Live
                  </span>
                )}
              </button>
            )}
          </nav>
        )}
      </div>
    </header>
  );
};
