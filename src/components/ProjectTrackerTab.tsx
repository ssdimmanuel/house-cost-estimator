import React, { useEffect, useState } from 'react';
import {
  Bell,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  HardHat,
  Home,
  MapPin,
  MessageSquare,
  Phone,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  getStatusLabel,
  getStepDisplayDates,
  getStepEstimatedCost,
  PROJECT_LIFECYCLE_STEPS,
} from '../data/projectLifecycle';
import { ProjectDocument, ProjectRequest } from '../types';
import { ProjectDocumentsPanel } from './ProjectDocumentsPanel';
import { StagePhotoGallery } from './StagePhotoGallery';
import {
  formatINR,
  formatINRCompact,
  formatNumberIN,
  getFloorLabel,
} from '../utils/formatters';

interface ProjectTrackerTabProps {
  request: ProjectRequest;
  onRateStep: (stepIndex: number, stars: number, comment?: string) => void;
  onConfirmPayment: (
    paymentId: string,
    paymentMethod: string,
    paymentReference: string
  ) => void;
  onAddDocument: (doc: Omit<ProjectDocument, 'id' | 'uploadedAt'>) => void;
  onDeleteDocument: (docId: string) => void;
  onBackToEstimator: () => void;
  onSwitchToBuilder: () => void;
}

const RATING_LABELS = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

export const ProjectTrackerTab: React.FC<ProjectTrackerTabProps> = ({
  request,
  onRateStep,
  onConfirmPayment,
  onAddDocument,
  onDeleteDocument,
  onBackToEstimator,
}) => {
  const { customer, projectSnapshot, estimateSnapshot, currentStepIndex } =
    request;
  const totalSteps = PROJECT_LIFECYCLE_STEPS.length;
  const progressPct = Math.round(((currentStepIndex + 1) / totalSteps) * 100);

  const [selectedStepIndex, setSelectedStepIndex] =
    useState<number>(currentStepIndex);
  const [hoveredStar, setHoveredStar] = useState<number>(0);
  const [editingComment, setEditingComment] = useState<boolean>(false);
  const [commentDraft, setCommentDraft] = useState<string>('');
  const [confirmingPaymentId, setConfirmingPaymentId] = useState<string | null>(
    null
  );
  const [payMethod, setPayMethod] = useState<string>('UPI');
  const [payRefNo, setPayRefNo] = useState<string>('');

  // Keep selected step synced if builder advances project
  useEffect(() => {
    setSelectedStepIndex(currentStepIndex);
    setEditingComment(false);
  }, [currentStepIndex, request.id]);

  const activeStep =
    PROJECT_LIFECYCLE_STEPS[selectedStepIndex] ?? PROJECT_LIFECYCLE_STEPS[0];
  const activeIsCompleted =
    activeStep.index < currentStepIndex ||
    (activeStep.index === totalSteps - 1 && request.status === 'completed');
  const activeIsCurrent =
    activeStep.index === currentStepIndex && request.status !== 'completed';
  const activeDates = getStepDisplayDates(request, activeStep.index);
  const activeCost = getStepEstimatedCost(activeStep, estimateSnapshot);
  const savedRating = request.stepRatings?.[activeStep.index];
  const currentStars = savedRating?.stars ?? 0;
  const displayStars = hoveredStar || currentStars;

  const selectStep = (index: number) => {
    setSelectedStepIndex(index);
    setHoveredStar(0);
    setEditingComment(false);
  };

  return (
    <div className="space-y-6">
      {/* Confirmation / Live Status Hero Banner */}
      <div className="rounded-2xl bg-[#064E3B] p-6 text-white shadow-lg">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/20 px-3 py-1 text-xs font-bold text-teal-300 ring-1 ring-inset ring-teal-400/30">
                <Sparkles className="h-3.5 w-3.5" />
                Status: {getStatusLabel(request.status)}
              </span>
              <span className="font-mono-num text-xs text-stone-400">
                Ref: {request.referenceCode}
              </span>
            </div>

            <h1 className="mt-3 font-display text-xl sm:text-2xl font-extrabold text-white">
              {projectSnapshot.name || 'My New Home'} — Project Journey
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-stone-300">
              Track every milestone from project initiation right through to key
              handover.
            </p>
          </div>

          <div className="text-left sm:text-right">
            <div className="text-[11px] uppercase tracking-wider text-stone-400">
              Estimated Budget
            </div>
            <div className="font-display text-2xl font-extrabold text-amber-300">
              {formatINRCompact(estimateSnapshot.grandTotal)}
            </div>
            <div className="font-mono-num text-xs text-stone-400">
              {formatINR(estimateSnapshot.grandTotal)}
            </div>
          </div>
        </div>

        {/* Builder Notification Pill */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white/8 px-4 py-3 text-xs text-stone-200">
          <div className="flex items-center gap-2.5">
            <Bell className="h-4 w-4 shrink-0 text-amber-300" />
            <span>
              <strong>Builder Notified:</strong> Your request was sent to Space
              Designers and Constructions Pvt Limited on{' '}
              {new Date(request.createdAt).toLocaleString('en-IN', {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
              .
            </span>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs text-stone-300 mb-1.5">
            <span>
              Step {currentStepIndex + 1} of {totalSteps}:{' '}
              <strong className="text-white">
                {PROJECT_LIFECYCLE_STEPS[currentStepIndex]?.title}
              </strong>
            </span>
            <span className="font-mono-num font-bold text-amber-300">
              {progressPct}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Payment Requests from Builder (Customer can pay via banking app & confirm here) */}
      {request.paymentRequests && request.paymentRequests.length > 0 && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="font-display text-sm font-bold text-stone-900 flex items-center gap-2">
                <Bell className="h-4 w-4 text-amber-600" />
                Payment Requests from Space Designers ({request.paymentRequests.length})
              </h2>
              <p className="mt-0.5 text-[11px] text-stone-600">
                Transfer via your banking app / UPI and mark the payment as made
                below so the builder is notified.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {request.paymentRequests.map((pr) => {
              const isConfirming = confirmingPaymentId === pr.id;
              return (
                <div
                  key={pr.id}
                  className="rounded-xl border border-amber-200/80 bg-white p-4 text-xs space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="font-bold text-stone-900 text-sm">
                        {pr.reason}
                      </div>
                      <div className="mt-0.5 text-[11px] text-stone-500">
                        Requested on{' '}
                        {new Date(pr.sentAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                        {pr.note ? ` · ${pr.note}` : ''}
                      </div>
                      {pr.status === 'completed' && (
                        <div className="mt-1 text-[11px] text-teal-800 font-medium">
                          Paid on{' '}
                          {pr.paidAt
                            ? new Date(pr.paidAt).toLocaleDateString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              })
                            : 'Today'}
                          {pr.paymentMethod ? ` via ${pr.paymentMethod}` : ''}
                          {pr.paymentReference
                            ? ` · Ref: ${pr.paymentReference}`
                            : ''}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="font-mono-num text-base font-extrabold text-stone-900">
                        {formatINR(pr.amount)}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          pr.status === 'completed'
                            ? 'bg-green-100 text-green-800'
                            : pr.status === 'withdrawn'
                              ? 'bg-stone-200 text-stone-600'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {pr.status === 'completed'
                          ? 'Completed'
                          : pr.status === 'withdrawn'
                            ? 'Withdrawn'
                            : 'Pending'}
                      </span>
                    </div>
                  </div>

                  {/* Bank / UPI Transfer Info & Confirm Button for Pending Payments */}
                  {pr.status === 'pending' && (
                    <div className="border-t border-stone-100 pt-3 space-y-3">
                      <div className="rounded-lg bg-stone-50 border border-stone-200/80 px-3.5 py-2.5 text-[11px] text-stone-600">
                        <div className="font-bold text-stone-800 mb-0.5">
                          Builder Bank / UPI Details (Transfer using your
                          banking app):
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono-num">
                          <span>
                            UPI:{' '}
                            <strong className="text-stone-900">
                              spacedesigners@hdfcbank
                            </strong>
                          </span>
                          <span>
                            A/C:{' '}
                            <strong className="text-stone-900">
                              50200048192011
                            </strong>
                          </span>
                          <span>
                            IFSC:{' '}
                            <strong className="text-stone-900">
                              HDFC0001245
                            </strong>
                          </span>
                        </div>
                      </div>

                      {!isConfirming ? (
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmingPaymentId(pr.id);
                              setPayMethod('UPI');
                              setPayRefNo('');
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#065F46] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#064E3B] transition cursor-pointer"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            I Have Made This Payment
                          </button>
                        </div>
                      ) : (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            onConfirmPayment(pr.id, payMethod, payRefNo);
                            setConfirmingPaymentId(null);
                            setPayRefNo('');
                          }}
                          className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5 space-y-3"
                        >
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-stone-700">
                                Payment Mode
                              </label>
                              <select
                                value={payMethod}
                                onChange={(e) => setPayMethod(e.target.value)}
                                className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-900 focus:border-emerald-700 focus:outline-none cursor-pointer"
                              >
                                <option value="UPI">
                                  UPI (GPay / PhonePe / Paytm)
                                </option>
                                <option value="NEFT / RTGS">NEFT / RTGS</option>
                                <option value="IMPS">IMPS</option>
                                <option value="Bank Cheque">Bank Cheque</option>
                              </select>
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-stone-700">
                                UTR / Transaction Ref No. (Optional)
                              </label>
                              <input
                                type="text"
                                value={payRefNo}
                                onChange={(e) => setPayRefNo(e.target.value)}
                                placeholder="e.g., UTR412987654321"
                                className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 font-mono-num text-xs text-stone-900 focus:border-emerald-700 focus:outline-none"
                              />
                            </div>
                          </div>

                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setConfirmingPaymentId(null)}
                              className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="inline-flex items-center gap-1.5 rounded-lg bg-[#4E9F3D] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#3E8E2F] transition cursor-pointer"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Confirm Payment Made
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Horizontal Stepper Card */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="font-display text-base font-bold text-stone-900">
              All Steps: Initiation to Completion
            </h2>
            <p className="text-xs text-stone-500">
              Click any step below to view dates, duration, and rate completed
              stages
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={selectedStepIndex <= 0}
              onClick={() => selectStep(selectedStepIndex - 1)}
              aria-label="Previous step"
              className="rounded-lg border border-stone-200 p-1.5 text-stone-600 hover:bg-stone-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-2 font-mono-num text-xs font-semibold text-stone-600">
              {selectedStepIndex + 1} / {totalSteps}
            </span>
            <button
              type="button"
              disabled={selectedStepIndex >= totalSteps - 1}
              onClick={() => selectStep(selectedStepIndex + 1)}
              aria-label="Next step"
              className="rounded-lg border border-stone-200 p-1.5 text-stone-600 hover:bg-stone-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Horizontal Timeline Strip */}
        <div className="overflow-x-auto pb-3">
          <div className="min-w-[880px] grid grid-cols-9 gap-2">
            {PROJECT_LIFECYCLE_STEPS.map((step, idx) => {
              const isCompleted =
                step.index < currentStepIndex ||
                (step.index === totalSteps - 1 &&
                  request.status === 'completed');
              const isCurrent =
                step.index === currentStepIndex &&
                request.status !== 'completed';
              const isSelected = step.index === selectedStepIndex;
              const dates = getStepDisplayDates(request, step.index);
              const rating = request.stepRatings?.[step.index];

              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => selectStep(step.index)}
                  className={`group relative flex flex-col items-center text-center rounded-xl p-2.5 transition cursor-pointer ${
                    isSelected
                      ? 'bg-amber-50/80 ring-2 ring-amber-500/40'
                      : 'hover:bg-stone-50'
                  }`}
                >
                  {/* Connector line to next step */}
                  {idx < totalSteps - 1 && (
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute top-[25px] left-[calc(50%+16px)] w-[calc(100%-24px)] h-0.5 ${
                        isCompleted ? 'bg-teal-500' : 'bg-stone-200'
                      }`}
                    />
                  )}

                  {/* Step Node Circle */}
                  <span
                    className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 transition ${
                      isCompleted
                        ? 'border-teal-600 bg-teal-600 text-white'
                        : isCurrent
                          ? 'border-[#065F46] bg-amber-50 text-emerald-800 ring-4 ring-amber-100'
                          : 'border-stone-200 bg-white text-stone-400 group-hover:border-stone-300'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : isCurrent ? (
                      <Clock className="h-4 w-4" />
                    ) : (
                      <Circle className="h-3.5 w-3.5" />
                    )}
                  </span>

                  {/* Step Number & Title */}
                  <span className="mt-2 font-mono-num text-[10px] font-bold text-stone-400">
                    0{step.index + 1}
                  </span>
                  <span
                    className={`mt-0.5 text-[11px] font-bold leading-tight line-clamp-2 ${
                      isSelected
                        ? 'text-amber-900'
                        : isCompleted || isCurrent
                          ? 'text-stone-900'
                          : 'text-stone-500'
                    }`}
                  >
                    {step.title}
                  </span>

                  {/* Compact Date Range */}
                  <span className="mt-1 font-mono-num text-[9.5px] text-stone-400 leading-tight">
                    {dates.startDateLabel.replace(/ \d{4}$/, '')} –{' '}
                    {dates.endDateLabel.replace(/ \d{4}$/, '')}
                  </span>

                  {/* Compact Days & Rating indicator */}
                  <div className="mt-1 flex items-center gap-1">
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono-num text-[9px] font-bold ${
                        isCompleted
                          ? 'bg-teal-100 text-teal-800'
                          : isCurrent
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-stone-100 text-stone-500'
                      }`}
                    >
                      {dates.durationDays}d
                    </span>
                    {isCompleted && rating && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1.5 py-0.5 font-mono-num text-[9px] font-bold text-amber-800">
                        <Star className="h-2.5 w-2.5 fill-amber-500 text-amber-500" />
                        {rating.stars}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Step Detail Panel */}
        <div
          className={`mt-4 rounded-2xl border p-5 transition ${
            activeIsCurrent
              ? 'border-amber-300 bg-amber-50/40'
              : activeIsCompleted
                ? 'border-teal-200 bg-teal-50/30'
                : 'border-stone-200 bg-stone-50/60'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono-num text-xs font-bold text-stone-400">
                  STEP 0{activeStep.index + 1}
                </span>
                <h3 className="font-display text-base font-extrabold text-stone-900">
                  {activeStep.title}
                </h3>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                    activeIsCompleted
                      ? 'bg-teal-100 text-teal-800'
                      : activeIsCurrent
                        ? 'bg-[#065F46] text-white'
                        : 'bg-stone-200/80 text-stone-600'
                  }`}
                >
                  {activeIsCompleted
                    ? 'Completed'
                    : activeIsCurrent
                      ? activeStep.index === 0
                        ? 'Initiated'
                        : 'Current Stage'
                      : 'Upcoming'}
                </span>
              </div>
              <p className="mt-1.5 text-xs sm:text-sm text-stone-600 leading-relaxed">
                {activeStep.description}
              </p>
            </div>

            {activeCost && (
              <div className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-right shrink-0">
                <div className="text-[10px] uppercase font-bold text-stone-400">
                  Est. Stage Cost
                </div>
                <div className="font-mono-num text-sm font-extrabold text-emerald-800">
                  {formatINRCompact(activeCost)}
                </div>
              </div>
            )}
          </div>

          {/* Dates & No. of Days Pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2.5 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono-num font-medium ${
                activeDates.isEstimatedStart
                  ? 'bg-stone-100 text-stone-600'
                  : 'bg-white border border-stone-200 text-stone-700'
              }`}
            >
              <Calendar className="h-3.5 w-3.5 text-stone-400" />
              {activeDates.isEstimatedStart ? 'Est. Start:' : 'Start Date:'}{' '}
              <strong className="text-stone-900">
                {activeDates.startDateLabel}
              </strong>
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono-num font-medium ${
                activeDates.isEstimatedEnd
                  ? 'bg-stone-100 text-stone-600'
                  : 'bg-teal-100/80 text-teal-900'
              }`}
            >
              <CheckCircle2
                className={`h-3.5 w-3.5 ${
                  activeDates.isEstimatedEnd
                    ? 'text-stone-400'
                    : 'text-teal-600'
                }`}
              />
              {activeDates.isEstimatedEnd ? 'Est. End:' : 'End Date:'}{' '}
              <strong>{activeDates.endDateLabel}</strong>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 font-mono-num font-medium text-stone-700">
              <Clock className="h-3.5 w-3.5 text-amber-600" />
              {activeDates.isCompleted ? 'No. of Days:' : 'Est. Duration:'}{' '}
              <strong className="text-stone-900">
                {activeDates.durationDays}{' '}
                {activeDates.durationDays === 1 ? 'day' : 'days'}
              </strong>
            </span>
          </div>

          {/* Document Collection Panel on Step 04 (Document Collection) */}
          {activeStep.id === 'document_collection' && (
            <div className="mt-4">
              <ProjectDocumentsPanel
                documents={request.documents ?? []}
                role="customer"
                uploaderName={request.customer.fullName}
                onAddDocument={onAddDocument}
                onDeleteDocument={onDeleteDocument}
              />
            </div>
          )}

          {/* Stage-Wise Site Photo Progress Gallery on Construction Steps (Steps 06-10) */}
          {activeStep.index >= 5 && (
            <div className="mt-4">
              <StagePhotoGallery
                photos={request.stagePhotos ?? []}
                stepIndex={activeStep.index}
                canUpload={false}
              />
            </div>
          )}

          {/* Site Engineer, Architect & Crew Summary on Resource Allocation Step */}
          {activeStep.id === 'resource_allocation' &&
            request.resourceAllocation && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-white p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-stone-900">
                    <HardHat className="h-4 w-4 text-amber-600" />
                    Assigned Site Engineer:{' '}
                    <span className="text-emerald-800">
                      {request.resourceAllocation.siteEngineerName}
                    </span>
                    {request.resourceAllocation.siteEngineerPhone && (
                      <span className="font-mono-num font-normal text-stone-500">
                        ({request.resourceAllocation.siteEngineerPhone})
                      </span>
                    )}
                  </div>
                  {request.resourceAllocation.workersCount && (
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-700">
                      Crew: {request.resourceAllocation.workersCount} Workers
                    </span>
                  )}
                </div>

                {request.resourceAllocation.architectName && (
                  <div className="flex items-center gap-2 border-t border-stone-100 pt-2 text-xs font-bold text-stone-900">
                    <Sparkles className="h-4 w-4 text-teal-600" />
                    Assigned Architect:{' '}
                    <span className="text-teal-700">
                      {request.resourceAllocation.architectName}
                    </span>
                    {request.resourceAllocation.architectPhone && (
                      <span className="font-mono-num font-normal text-stone-500">
                        ({request.resourceAllocation.architectPhone})
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}

          {/* Customer 5-Star Rating for Completed Steps */}
          {activeIsCompleted && (
            <div className="mt-4 border-t border-teal-200/70 pt-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-stone-700">
                    {currentStars > 0
                      ? 'Your rating:'
                      : 'Rate this completed step:'}
                  </span>
                  <div
                    className="flex items-center gap-0.5"
                    onMouseLeave={() => setHoveredStar(0)}
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        aria-label={`Rate ${activeStep.title} ${star} out of 5 stars`}
                        onMouseEnter={() => setHoveredStar(star)}
                        onClick={() => onRateStep(activeStep.index, star)}
                        className="p-0.5 transition-transform hover:scale-110 cursor-pointer"
                      >
                        <Star
                          className={`h-4 w-4 ${
                            star <= displayStars
                              ? 'fill-amber-400 text-amber-500'
                              : 'text-stone-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  {displayStars > 0 && (
                    <span className="text-xs font-bold text-amber-700">
                      {displayStars}/5 · {RATING_LABELS[displayStars]}
                    </span>
                  )}
                </div>

                {currentStars > 0 && !editingComment && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingComment(true);
                      setCommentDraft(savedRating?.comment ?? '');
                    }}
                    className="text-xs font-semibold text-teal-700 hover:text-teal-900 cursor-pointer"
                  >
                    {savedRating?.comment ? 'Edit feedback' : '+ Add feedback'}
                  </button>
                )}
              </div>

              {savedRating?.comment && !editingComment && (
                <p className="mt-2 text-xs italic text-stone-600">
                  “{savedRating.comment}”
                </p>
              )}

              {editingComment && (
                <div className="mt-2.5 flex items-center gap-2">
                  <input
                    type="text"
                    value={commentDraft}
                    onChange={(e) => setCommentDraft(e.target.value)}
                    placeholder="Share quick feedback on workmanship or timeliness..."
                    className="flex-1 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs text-stone-900 focus:border-emerald-700 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onRateStep(
                        activeStep.index,
                        currentStars,
                        commentDraft.trim()
                      );
                      setEditingComment(false);
                    }}
                    className="rounded-lg bg-[#064E3B] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#053D2E] cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Bottom 2-Column Info Row: Builder Update + Submitted Details */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Builder Update Box */}
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
          <h3 className="font-display text-sm font-bold text-stone-900 flex items-center gap-2 mb-2.5">
            <MessageSquare className="h-4 w-4 text-teal-600" />
            Latest Builder Update
          </h3>
          {request.builderNote ? (
            <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3.5 text-xs text-teal-950 leading-relaxed">
              “{request.builderNote}”
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-stone-200 bg-stone-50 p-3.5 text-xs text-stone-500">
              Waiting for builder response. Once the builder reviews your
              request in the Builder Portal, their updates will appear here.
            </div>
          )}
        </div>

        {/* Submitted Home & Contact Summary */}
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-stone-900">
              Submitted Project Details
            </h3>
            <button
              type="button"
              onClick={onBackToEstimator}
              className="text-xs font-semibold text-emerald-800 hover:text-emerald-950 cursor-pointer"
            >
              ← Back to Estimator
            </button>
          </div>

          <div className="space-y-2 text-xs text-stone-600">
            <div className="flex items-start gap-2">
              <Home className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
              <span>
                <strong className="text-stone-900">
                  {formatNumberIN(estimateSnapshot.totalBuiltUpArea)} sq. ft.
                </strong>{' '}
                · {getFloorLabel(projectSnapshot.floors)} (~
                {estimateSnapshot.estimatedMonths} months)
              </span>
            </div>

            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stone-400" />
              <span>{customer.siteAddress}</span>
            </div>

            <div className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 shrink-0 text-stone-400" />
              <span>
                {customer.fullName} · {customer.phone} · Start:{' '}
                <strong className="text-stone-800">
                  {customer.preferredStart}
                </strong>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
