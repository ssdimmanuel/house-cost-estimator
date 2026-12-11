import {
  CORE_DOCUMENT_CHECKLIST,
  PROJECT_LIFECYCLE_STEPS,
} from '../data/projectLifecycle';
import {
  CalculationResult,
  PaymentRequestRecord,
  ProjectConfig,
  ProjectRequest,
} from '../types';
import {
  formatINR,
  formatINRCompact,
  formatNumberIN,
  getFloorLabel,
} from './formatters';

const BRAND_NAME = 'Space Designers and Constructions Pvt Limited';

/**
 * Normalizes an Indian phone string (e.g. "+91 98451 33410" or "9845133410")
 * into digits-only international format suitable for https://wa.me/<digits>.
 */
export function normalizeWhatsAppPhone(phone?: string): string {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function openWhatsAppMessage(message: string, phone?: string): void {
  const digits = normalizeWhatsAppPhone(phone);
  const encoded = encodeURIComponent(message);
  const url = digits
    ? `https://wa.me/${digits}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

export function buildStageUpdateWhatsAppMessage(
  request: ProjectRequest
): string {
  const step = PROJECT_LIFECYCLE_STEPS[request.currentStepIndex];
  const stepNum = request.currentStepIndex + 1;
  const totalSteps = PROJECT_LIFECYCLE_STEPS.length;
  const projectName = request.projectSnapshot.name || 'Your Home Project';

  const lines = [
    `Hello ${request.customer.fullName},`,
    ``,
    `Greetings from *${BRAND_NAME}*!`,
    `Here is the latest progress update for *${projectName}* (${request.referenceCode}):`,
    ``,
    `• *Current Stage:* Step ${stepNum}/${totalSteps} — ${step?.title ?? 'In Progress'}`,
    `• *Site Location:* ${request.customer.siteAddress}`,
  ];

  if (request.resourceAllocation?.siteEngineerName) {
    lines.push(
      `• *Site Engineer:* ${request.resourceAllocation.siteEngineerName}${
        request.resourceAllocation.siteEngineerPhone
          ? ` (${request.resourceAllocation.siteEngineerPhone})`
          : ''
      }`
    );
  }
  if (request.resourceAllocation?.architectName) {
    lines.push(`• *Architect:* ${request.resourceAllocation.architectName}`);
  }
  if (request.builderNote?.trim()) {
    lines.push(`• *Builder Update:* ${request.builderNote.trim()}`);
  }

  lines.push(
    ``,
    `You can log in to your Customer Portal anytime to view full timelines, documents & milestone details.`,
    `— *${BRAND_NAME}*`
  );

  return lines.join('\n');
}

export function buildPaymentRequestWhatsAppMessage(
  request: ProjectRequest,
  payment: Pick<PaymentRequestRecord, 'amount' | 'reason' | 'note' | 'status'>
): string {
  const projectName = request.projectSnapshot.name || 'Your Home Project';
  const isCompleted = payment.status === 'completed';

  const lines = [
    `Hello ${request.customer.fullName},`,
    ``,
    `Greetings from *${BRAND_NAME}*!`,
    isCompleted
      ? `Thank you for your payment for *${projectName}* (${request.referenceCode}).`
      : `A milestone payment request has been raised for *${projectName}* (${request.referenceCode}):`,
    ``,
    `• *Milestone:* ${payment.reason}`,
    `• *Amount:* *${formatINR(payment.amount)}* (${formatINRCompact(payment.amount)})`,
    `• *Status:* ${payment.status.toUpperCase()}`,
  ];

  if (payment.note?.trim()) {
    lines.push(`• *Note:* ${payment.note.trim()}`);
  }

  if (!isCompleted) {
    lines.push(
      ``,
      `Please transfer via NEFT/RTGS/IMPS or UPI using our company bank details shown in your Customer Portal, and click *"I Have Made This Payment"* with your UTR reference.`
    );
  }

  lines.push(``, `Thank you,`, `*${BRAND_NAME}*`);
  return lines.join('\n');
}

export function buildDocumentReminderWhatsAppMessage(
  request: ProjectRequest
): string {
  const projectName = request.projectSnapshot.name || 'Your Home Project';
  const uploaded = new Set((request.documents ?? []).map((d) => d.category));
  const missing = CORE_DOCUMENT_CHECKLIST.filter((c) => !uploaded.has(c));

  const lines = [
    `Hello ${request.customer.fullName},`,
    ``,
    `Greetings from *${BRAND_NAME}*!`,
    `For *${projectName}* (${request.referenceCode}), we are currently on *Step 04 · Document Collection*.`,
    ``,
  ];

  if (missing.length > 0) {
    lines.push(`Kindly upload the following pending documents in your Customer Portal:`);
    missing.forEach((doc, idx) => {
      lines.push(`${idx + 1}. ${doc}`);
    });
  } else {
    lines.push(
      `All core project documents have been received! Let us know if you'd like to upload any additional receipts or drawings.`
    );
  }

  lines.push(``, `Thank you,`, `*${BRAND_NAME}*`);
  return lines.join('\n');
}

export function buildEstimateWhatsAppMessage(
  project: ProjectConfig,
  result: CalculationResult
): string {
  const lines = [
    `*${BRAND_NAME}* — Home Construction Estimate`,
    ``,
    `• *Project:* ${project.name || 'My New Home'}`,
    `• *Floors:* ${getFloorLabel(project.floors)}`,
    `• *Living Area:* ${formatNumberIN(result.totalBuiltUpArea)} sq.ft.${
      result.parkingArea > 0
        ? ` (+ ${formatNumberIN(result.parkingArea)} sq.ft. parking)`
        : ''
    }`,
    `• *Estimated Budget:* *${formatINR(result.grandTotal)}* (${formatINRCompact(result.grandTotal)})`,
    `• *All-in Rate:* ${formatINR(Math.round(result.allInRatePerSqFt))}/sq.ft.`,
    `• *Estimated Timeline:* ~${result.estimatedMonths} months`,
    ``,
    `Generated via ${BRAND_NAME} Digital Estimator.`,
  ];
  return lines.join('\n');
}
