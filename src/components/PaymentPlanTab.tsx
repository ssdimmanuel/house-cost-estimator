import React from 'react';
import { Calendar, Clock, IndianRupee, Info, Sparkles } from 'lucide-react';
import { CalculationResult } from '../types';
import { formatINR, formatINRCompact } from '../utils/formatters';

interface PaymentPlanTabProps {
  result: CalculationResult;
  onBackToEstimator: () => void;
  onInitiateProject: () => void;
}

export const PaymentPlanTab: React.FC<PaymentPlanTabProps> = ({
  result,
  onBackToEstimator,
  onInitiateProject,
}) => {
  const avgMonthly =
    result.estimatedMonths > 0 ? result.grandTotal / result.estimatedMonths : 0;

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-200/70 bg-gradient-to-r from-orange-50/90 via-amber-50/60 to-white px-5 py-4">
        <div>
          <h1 className="font-display text-lg sm:text-xl font-extrabold text-stone-900">
            Stage-wise Payment Plan
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-stone-600">
            See roughly how much money you’ll need at each stage as your home is
            built — great for planning savings or home-loan releases.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBackToEstimator}
            className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 transition cursor-pointer"
          >
            ← Edit Home Details
          </button>
          <button
            type="button"
            onClick={onInitiateProject}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-orange-700 transition cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Initiate Project & Notify Builder
          </button>
        </div>
      </div>

      {/* 3 Simple Top Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-stone-500">
            <IndianRupee className="h-4 w-4 text-orange-600" />
            Total Estimated Budget
          </div>
          <div className="mt-2 font-display text-2xl font-extrabold text-stone-900">
            {formatINRCompact(result.grandTotal)}
          </div>
          <p className="mt-0.5 font-mono-num text-xs text-stone-500">
            {formatINR(result.grandTotal)} total
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-stone-500">
            <Clock className="h-4 w-4 text-teal-600" />
            Estimated Build Time
          </div>
          <div className="mt-2 font-display text-2xl font-extrabold text-stone-900">
            ~{result.estimatedMonths} Months
          </div>
          <p className="mt-0.5 text-xs text-stone-500">
            Spread across 6 construction stages
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-stone-500">
            <Calendar className="h-4 w-4 text-blue-600" />
            Average Monthly Spend
          </div>
          <div className="mt-2 font-display text-2xl font-extrabold text-stone-900">
            {formatINRCompact(avgMonthly)}
            <span className="text-sm font-medium text-stone-400">/mo</span>
          </div>
          <p className="mt-0.5 font-mono-num text-xs text-stone-500">
            ~{formatINR(avgMonthly)} per month avg
          </p>
        </div>
      </div>

      {/* 6 Stage Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {result.stages.map((stage) => {
          const cumulativePct =
            result.grandTotal > 0
              ? Math.min(
                  100,
                  Math.round((stage.cumulativeCost / result.grandTotal) * 100)
                )
              : 0;
          return (
            <div
              key={stage.id}
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-stone-900 font-mono-num text-xs font-bold text-white">
                    0{stage.stageNumber}
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-display text-base font-bold text-stone-900 truncate">
                      {stage.name}
                    </h2>
                    <p className="text-xs text-stone-500 truncate">
                      {stage.milestones[0]}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="font-mono-num text-base font-extrabold text-orange-700">
                    {formatINRCompact(stage.cost)}
                  </div>
                  <div className="font-mono-num text-[11px] text-stone-400">
                    {formatINR(stage.cost)}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600">
                <span className="rounded-full bg-stone-100 px-2.5 py-0.5 font-medium text-stone-700">
                  Month {Math.ceil(stage.startMonth || 0.1)} –{' '}
                  {Math.ceil(stage.endMonth)}
                </span>
                <span className="font-mono-num font-semibold text-stone-700">
                  {stage.percentage}% of budget
                </span>
              </div>

              {/* Cumulative progress bar */}
              <div className="mt-3">
                <div className="flex items-center justify-between text-[11px] text-stone-500 mb-1">
                  <span>Total spent by end of this stage</span>
                  <span className="font-mono-num font-semibold text-stone-800">
                    {formatINRCompact(stage.cumulativeCost)} ({cumulativePct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-orange-500 to-teal-600 transition-all duration-300"
                    style={{ width: `${cumulativePct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Helpful Homeowner Tip */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-stone-200 bg-white px-5 py-4 text-xs text-stone-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
        <span>
          <strong>Good to know:</strong> You don’t need the full budget on Day
          1. Most contractors and home-loan banks release payments stage by
          stage after inspecting each completed milestone.
        </span>
      </div>
    </div>
  );
};
