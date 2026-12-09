import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Send, User, X } from 'lucide-react';
import { CalculationResult, CustomerDetails, ProjectConfig } from '../types';
import {
  formatINR,
  formatINRCompact,
  formatNumberIN,
  getFloorLabel,
} from '../utils/formatters';

interface InitiateProjectModalProps {
  isOpen: boolean;
  project: ProjectConfig;
  result: CalculationResult;
  onClose: () => void;
  onSubmit: (customer: CustomerDetails) => void;
}

export const InitiateProjectModal: React.FC<InitiateProjectModalProps> = ({
  isOpen,
  project,
  result,
  onClose,
  onSubmit,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [siteAddress, setSiteAddress] = useState(project.locationNote || '');
  const [preferredStart, setPreferredStart] = useState('Within 1–2 Months');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !siteAddress.trim()) {
      setError('Please enter your name, phone number, and plot location.');
      return;
    }
    setError(null);
    const derivedEmail =
      email.trim() ||
      `${fullName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '.')}@gmail.com`;
    onSubmit({
      fullName: fullName.trim(),
      email: derivedEmail,
      phone: phone.trim(),
      siteAddress: siteAddress.trim(),
      preferredStart,
      notes: notes.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-100 bg-stone-50 px-6 py-4">
          <div>
            <h2 className="font-display text-base font-extrabold text-stone-900">
              Initiate Your Home Project
            </h2>
            <p className="text-xs text-stone-500">
              Share your details to notify the builder with your plan & estimate
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-200/70 hover:text-stone-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Estimate Snapshot Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-100 bg-amber-50/70 px-6 py-3 text-xs">
          <div>
            <span className="font-bold text-stone-900">
              {project.name || 'My New Home'}
            </span>
            <span className="text-stone-500">
              {' '}
              · {formatNumberIN(result.totalBuiltUpArea)} sq. ft. ·{' '}
              {getFloorLabel(project.floors)}
            </span>
          </div>
          <div className="font-mono-num font-extrabold text-emerald-800">
            {formatINRCompact(result.grandTotal)}{' '}
            <span className="font-normal text-stone-500">
              ({formatINR(result.grandTotal)})
            </span>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-stone-700">
                <User className="h-3.5 w-3.5 text-stone-400" />
                Your Full Name *
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Rahul Sharma"
                className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-stone-700">
                <Phone className="h-3.5 w-3.5 text-stone-400" />
                Phone Number *
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g., +91 98765 43210"
                className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-stone-700">
              <Mail className="h-3.5 w-3.5 text-stone-400" />
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g., rahul.sharma@gmail.com"
              className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-stone-700">
              <MapPin className="h-3.5 w-3.5 text-stone-400" />
              Plot / Site Location *
            </label>
            <input
              type="text"
              value={siteAddress}
              onChange={(e) => setSiteAddress(e.target.value)}
              placeholder="e.g., Whitefield, Bengaluru (30×40 East-facing plot)"
              className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-700">
              When do you plan to start construction?
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                'Immediately',
                'Within 1–2 Months',
                'Within 3–6 Months',
              ].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setPreferredStart(opt)}
                  className={`rounded-xl border px-2.5 py-2 text-xs font-semibold transition cursor-pointer ${
                    preferredStart === opt
                      ? 'border-[#064E3B] bg-[#064E3B] text-white'
                      : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-700">
              Any notes for the builder? (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Looking for turnkey construction with Vastu plan..."
              className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2 text-sm text-stone-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-teal-50/80 px-3.5 py-2.5 text-[11px] text-teal-900">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" />
            <span>
              Submitting this sends an instant request to the Builder Portal and
              opens your live step-by-step project tracker.
            </span>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#065F46] px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#064E3B] transition cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              Initiate Project & Notify Builder
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
