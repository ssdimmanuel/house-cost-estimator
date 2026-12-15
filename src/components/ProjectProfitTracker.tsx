import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  EyeOff,
  FileSpreadsheet,
  IndianRupee,
  Lock,
  Plus,
  Receipt,
  Trash2,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  formatShortDate,
  SITE_EXPENSE_CATEGORIES,
} from '../data/projectLifecycle';
import {
  ProjectRequest,
  SiteExpenseCategory,
  SiteExpenseRecord,
} from '../types';
import { formatINR, formatINRCompact } from '../utils/formatters';

interface ProjectProfitTrackerProps {
  project: ProjectRequest;
  onAddExpense: (expense: Omit<SiteExpenseRecord, 'id'>) => void;
  onDeleteExpense: (expenseId: string) => void;
}

const PAYMENT_MODES: SiteExpenseRecord['paymentMode'][] = [
  'NEFT/RTGS',
  'UPI',
  'Cash',
  'Cheque',
];

export const ProjectProfitTracker: React.FC<ProjectProfitTrackerProps> = ({
  project,
  onAddExpense,
  onDeleteExpense,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [savedToast, setSavedToast] = useState(false);

  // Form state
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [category, setCategory] =
    useState<SiteExpenseCategory>('Cement & Sand');
  const [vendorOrPayee, setVendorOrPayee] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number>(25000);
  const [paymentMode, setPaymentMode] =
    useState<SiteExpenseRecord['paymentMode']>('NEFT/RTGS');
  const [billRef, setBillRef] = useState('');

  const expenses = project.siteExpenses ?? [];
  const contractValue = Math.round(project.estimateSnapshot.grandTotal);

  const collectedFromCustomer = useMemo(
    () =>
      (project.paymentRequests ?? [])
        .filter((p) => p.status === 'completed')
        .reduce((sum, p) => sum + p.amount, 0),
    [project.paymentRequests]
  );

  const totalSpent = useMemo(
    () => expenses.reduce((sum, e) => sum + e.amount, 0),
    [expenses]
  );

  const remainingMargin = contractValue - totalSpent;
  const marginPct =
    contractValue > 0 ? Math.round((remainingMargin / contractValue) * 100) : 0;
  const spentPct =
    contractValue > 0
      ? Math.min(100, Math.round((totalSpent / contractValue) * 100))
      : 0;
  const cashflowNet = collectedFromCustomer - totalSpent;

  const categoryTotals = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of expenses) {
      map.set(e.category, (map.get(e.category) ?? 0) + e.amount);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    return [...expenses]
      .filter((e) => categoryFilter === 'All' || e.category === categoryFilter)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [expenses, categoryFilter]);

  const vendorSuggestions = useMemo(
    () => (project.vendors ?? []).map((v) => v.vendorName),
    [project.vendors]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendorOrPayee.trim() || !description.trim() || amount <= 0) return;

    onAddExpense({
      date,
      category,
      vendorOrPayee: vendorOrPayee.trim(),
      description: description.trim(),
      amount: Math.round(amount),
      paymentMode,
      billRef: billRef.trim() || undefined,
    });

    setVendorOrPayee('');
    setDescription('');
    setAmount(25000);
    setBillRef('');
    setShowAddForm(false);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  const handleExportCSV = () => {
    const headers = [
      'Date',
      'Category',
      'Vendor / Payee',
      'Description',
      'Payment Mode',
      'Bill / Ref #',
      'Amount (INR)',
    ];
    const escape = (val: string | number) => {
      const s = String(val ?? '');
      return s.includes(',') || s.includes('"')
        ? `"${s.replace(/"/g, '""')}"`
        : s;
    };
    const rows = filteredExpenses.map((e) => [
      e.date,
      e.category,
      e.vendorOrPayee,
      e.description,
      e.paymentMode,
      e.billRef || '—',
      e.amount,
    ]);
    rows.push(['', '', '', 'TOTAL SPENT', '', '', totalSpent]);
    rows.push(['', '', '', 'CONTRACT VALUE', '', '', contractValue]);
    rows.push(['', '', '', 'NET MARGIN (CONTRACT - SPENT)', '', '', remainingMargin]);

    const csv = [
      headers.map(escape).join(','),
      ...rows.map((r) => r.map(escape).join(',')),
    ].join('\r\n');

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.referenceCode}_Private_Expenses_Profit.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const marginBadgeClass =
    marginPct >= 18
      ? 'bg-green-100 text-green-800 border-green-200'
      : marginPct >= 10
        ? 'bg-amber-100 text-amber-800 border-amber-200'
        : 'bg-red-100 text-red-800 border-red-200';

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-stone-900 text-amber-300">
              <TrendingUp className="h-4 w-4" />
            </span>
            <h3 className="font-display text-base font-extrabold text-stone-900">
              Site Expense &amp; Profit Margin Tracker
            </h3>
            <span className="inline-flex items-center gap-1 rounded-full bg-stone-900 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-300">
              <EyeOff className="h-3 w-3" />
              Private · Builder Only
            </span>
            {savedToast && (
              <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-[10px] font-bold text-green-800">
                <CheckCircle2 className="h-3 w-3" />
                Bill Saved to Cloud
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-stone-500 flex items-center gap-1">
            <Lock className="h-3 w-3 text-stone-400" />
            100% hidden from the customer portal. Log actual material bills,
            labor payouts &amp; vendor invoices to monitor real-time house
            profitability.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={filteredExpenses.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-bold text-stone-700 hover:bg-stone-100 disabled:opacity-45 transition cursor-pointer"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-[#064E3B]" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#064E3B] px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#053D2E] transition cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 text-amber-300" />
            <span>{showAddForm ? 'Close Form' : 'Log Bill / Payout'}</span>
          </button>
        </div>
      </div>

      {/* 4 Financial KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
          <div className="text-[10px] font-bold uppercase tracking-wide text-stone-500">
            Contract Value
          </div>
          <div className="mt-1 font-mono-num text-lg font-extrabold text-stone-900">
            {formatINRCompact(contractValue)}
          </div>
          <div className="font-mono-num text-[10px] text-stone-400">
            {formatINR(contractValue)}
          </div>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3.5">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wide text-amber-800">
            <span>Actual Spent ({expenses.length} bills)</span>
            <Receipt className="h-3.5 w-3.5 text-amber-600" />
          </div>
          <div className="mt-1 font-mono-num text-lg font-extrabold text-amber-800">
            {formatINRCompact(totalSpent)}
          </div>
          <div className="font-mono-num text-[10px] text-amber-700/80">
            {spentPct}% of contract budget
          </div>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wide text-emerald-900">
            <span>Net Margin (Contract − Spent)</span>
            <IndianRupee className="h-3.5 w-3.5 text-emerald-700" />
          </div>
          <div
            className={`mt-1 font-mono-num text-lg font-extrabold ${
              remainingMargin >= 0 ? 'text-[#064E3B]' : 'text-red-700'
            }`}
          >
            {formatINRCompact(remainingMargin)}
          </div>
          <div className="mt-0.5">
            <span
              className={`inline-block rounded-full border px-2 py-0.5 font-mono-num text-[10px] font-bold ${marginBadgeClass}`}
            >
              {marginPct}% Margin Remaining
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wide text-stone-500">
            <span>Cashflow (Collected − Spent)</span>
            <Wallet className="h-3.5 w-3.5 text-stone-500" />
          </div>
          <div
            className={`mt-1 font-mono-num text-lg font-extrabold ${
              cashflowNet >= 0 ? 'text-[#3E8E2F]' : 'text-red-600'
            }`}
          >
            {cashflowNet >= 0 ? '+' : '−'}
            {formatINRCompact(Math.abs(cashflowNet))}
          </div>
          <div className="font-mono-num text-[10px] text-stone-500">
            Collected: {formatINRCompact(collectedFromCustomer)}
          </div>
        </div>
      </div>

      {/* Budget vs Spent Bar + Top Categories */}
      <div className="rounded-xl border border-stone-200 bg-stone-50/60 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between text-[11px] font-semibold">
          <span className="text-stone-700">
            Budget Utilization ({spentPct}% Spent · {Math.max(0, 100 - spentPct)}
            % Headroom)
          </span>
          <span className="font-mono-num font-bold text-stone-900">
            {formatINR(totalSpent)} / {formatINR(contractValue)}
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-200">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${spentPct}%`,
              backgroundColor:
                spentPct > 88 ? '#DC2626' : spentPct > 72 ? '#D97706' : '#047857',
            }}
          />
        </div>

        {categoryTotals.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => setCategoryFilter('All')}
              className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition cursor-pointer ${
                categoryFilter === 'All'
                  ? 'bg-[#064E3B] text-white'
                  : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-100'
              }`}
            >
              All ({expenses.length})
            </button>
            {categoryTotals.map(([cat, val]) => (
              <button
                key={cat}
                type="button"
                onClick={() =>
                  setCategoryFilter(categoryFilter === cat ? 'All' : cat)
                }
                className={`rounded-full px-2.5 py-1 text-[10px] font-semibold transition cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-[#064E3B] text-amber-200 font-bold'
                    : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
                }`}
              >
                {cat}:{' '}
                <strong className="font-mono-num">{formatINRCompact(val)}</strong>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Add Expense Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-3"
        >
          <div className="text-xs font-extrabold text-[#064E3B]">
            Log New Material Bill, Labor Payout or Vendor Invoice
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                Bill Date *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 font-mono-num text-xs text-stone-800 focus:border-[#064E3B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                Expense Category *
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as SiteExpenseCategory)
                }
                className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-800 focus:border-[#064E3B] focus:outline-none"
              >
                {SITE_EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                Amount (₹) *
              </label>
              <input
                type="number"
                required
                min={100}
                step={100}
                value={amount}
                onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 font-mono-num text-xs font-bold text-stone-900 focus:border-[#064E3B] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                Vendor / Labor Payee *
              </label>
              <input
                type="text"
                required
                list={`vendors-list-${project.id}`}
                value={vendorOrPayee}
                onChange={(e) => setVendorOrPayee(e.target.value)}
                placeholder="e.g., Deccan TMT & Steel Traders"
                className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs text-stone-800 focus:border-[#064E3B] focus:outline-none"
              />
              <datalist id={`vendors-list-${project.id}`}>
                {vendorSuggestions.map((v) => (
                  <option key={v} value={v} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                Payment Mode
              </label>
              <select
                value={paymentMode}
                onChange={(e) =>
                  setPaymentMode(
                    e.target.value as SiteExpenseRecord['paymentMode']
                  )
                }
                className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-800 focus:border-[#064E3B] focus:outline-none"
              >
                {PAYMENT_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                Invoice / Bill Ref # (Optional)
              </label>
              <input
                type="text"
                value={billRef}
                onChange={(e) => setBillRef(e.target.value)}
                placeholder="e.g., INV-2026-884"
                className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 font-mono-num text-xs text-stone-800 focus:border-[#064E3B] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-stone-700 mb-1">
              Work / Material Description *
            </label>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., 200 bags UltraTech OPC 53 + 1 load M-Sand for 1st floor slab"
              className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs text-stone-800 focus:border-[#064E3B] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#4E9F3D] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#3E8E2F] transition cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Save Expense Entry
            </button>
          </div>
        </form>
      )}

      {/* Expense Ledger Table */}
      <div className="overflow-x-auto rounded-xl border border-stone-200">
        <table className="w-full text-left text-xs">
          <thead className="bg-stone-50 text-[10px] font-bold uppercase tracking-wider text-stone-500">
            <tr>
              <th className="px-3.5 py-2.5">Date</th>
              <th className="px-3.5 py-2.5">Category</th>
              <th className="px-3.5 py-2.5">Vendor / Description</th>
              <th className="px-3.5 py-2.5">Mode / Bill #</th>
              <th className="px-3.5 py-2.5 text-right">Amount</th>
              <th className="px-3 py-2.5 text-right">Del</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {filteredExpenses.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-7 text-center text-stone-400"
                >
                  No expenses logged yet. Click &ldquo;Log Bill / Payout&rdquo;
                  above to start tracking actual site costs and profit margin.
                </td>
              </tr>
            ) : (
              filteredExpenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-stone-50/70">
                  <td className="px-3.5 py-2.5 font-mono-num text-stone-600 whitespace-nowrap">
                    {formatShortDate(exp.date)}
                  </td>
                  <td className="px-3.5 py-2.5 whitespace-nowrap">
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[10px] font-bold text-stone-700">
                      {exp.category}
                    </span>
                  </td>
                  <td className="px-3.5 py-2.5">
                    <div className="font-bold text-stone-900">
                      {exp.vendorOrPayee}
                    </div>
                    <div className="text-[11px] text-stone-500">
                      {exp.description}
                    </div>
                  </td>
                  <td className="px-3.5 py-2.5 font-mono-num text-[11px] text-stone-600 whitespace-nowrap">
                    <div>{exp.paymentMode}</div>
                    {exp.billRef && (
                      <div className="text-[10px] text-stone-400">
                        {exp.billRef}
                      </div>
                    )}
                  </td>
                  <td className="px-3.5 py-2.5 text-right font-mono-num font-extrabold text-stone-900 whitespace-nowrap">
                    {formatINR(exp.amount)}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => onDeleteExpense(exp.id)}
                      title="Delete expense entry"
                      className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
