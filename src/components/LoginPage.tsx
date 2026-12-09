import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  Building2,
  HardHat,
  Home,
  Lock,
  Mail,
} from 'lucide-react';
import { AppMode, AppTheme } from './Header';

interface LoginPageProps {
  theme: AppTheme;
  onThemeChange: (theme: AppTheme) => void;
  unreadRequestsCount: number;
  onLogin: (role: AppMode, displayName: string) => void;
}

const THEME_OPTIONS: { id: AppTheme; label: string; dot: string }[] = [
  { id: 'emerald', label: 'Luxury Emerald & Gold', dot: '#064E3B' },
  { id: 'blueprint', label: 'Architectural Blueprint Navy', dot: '#1D4ED8' },
  { id: 'indigo', label: 'Modern Minimal Indigo', dot: '#4F46E5' },
  { id: 'terracotta', label: 'Classic Terracotta', dot: '#EA580C' },
];

export const LoginPage: React.FC<LoginPageProps> = ({
  theme,
  onThemeChange,
  unreadRequestsCount,
  onLogin,
}) => {
  const [selectedRole, setSelectedRole] = useState<AppMode>('customer');
  const [customerEmail, setCustomerEmail] = useState('rahul.sharma@gmail.com');
  const [builderEmail, setBuilderEmail] = useState('admin@spacedesigners.in');
  const [password, setPassword] = useState('••••••••');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedRole === 'customer') {
      const namePart = customerEmail.split('@')[0]?.replace(/[._]+/g, ' ') || 'Customer';
      const formatted = namePart
        .split(' ')
        .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
        .join(' ');
      onLogin('customer', formatted);
    } else {
      onLogin('builder', 'Space Designers and Constructions Pvt Limited');
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Bar: Brand + Theme Switcher */}
      <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#064E3B] to-[#047857] text-white shadow-sm">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <div className="font-display text-base font-extrabold tracking-tight text-stone-900">
              Space Designers and Constructions Pvt Limited
            </div>
            <div className="text-[11px] font-medium text-stone-500">
              House Construction Estimator &amp; Project Portal · India
            </div>
          </div>
        </div>

        <div
          className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white/90 px-2.5 py-1.5 shadow-2xs"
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
      </div>

      {/* Main Centered Login Card */}
      <div className="mx-auto my-8 w-full max-w-2xl">
        <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-xl">
          {/* Hero Header */}
          <div className="bg-[#064E3B] px-6 py-7 sm:px-8 text-white">
            <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-amber-300">
              Welcome · Choose Your Portal
            </span>
            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              Sign in to continue
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-stone-300">
              Select whether you are signing in as a Homeowner (Customer) or as
              a Builder / Promoter.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* 2 Role Selection Cards */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {/* Option 1: Customer */}
              <button
                type="button"
                onClick={() => setSelectedRole('customer')}
                className={`text-left rounded-2xl border p-4 transition cursor-pointer ${
                  selectedRole === 'customer'
                    ? 'border-amber-500 bg-amber-50/50 ring-2 ring-amber-500/20'
                    : 'border-stone-200 bg-stone-50/50 hover:border-stone-300 hover:bg-stone-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                      selectedRole === 'customer'
                        ? 'bg-[#065F46] text-white'
                        : 'bg-white border border-stone-200 text-stone-600'
                    }`}
                  >
                    <Home className="h-5 w-5" />
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      selectedRole === 'customer'
                        ? 'bg-[#065F46] text-white'
                        : 'bg-stone-200 text-stone-600'
                    }`}
                  >
                    Option 1
                  </span>
                </div>
                <h2 className="mt-3 font-display text-base font-bold text-stone-900">
                  Login as Customer
                </h2>
                <p className="mt-1 text-xs text-stone-500 leading-relaxed">
                  Calculate your home construction budget, view stage-wise
                  payments, initiate a project &amp; track live progress.
                </p>
              </button>

              {/* Option 2: Builder / Promoter */}
              <button
                type="button"
                onClick={() => setSelectedRole('builder')}
                className={`relative text-left rounded-2xl border p-4 transition cursor-pointer ${
                  selectedRole === 'builder'
                    ? 'border-amber-500 bg-amber-50/50 ring-2 ring-amber-500/20'
                    : 'border-stone-200 bg-stone-50/50 hover:border-stone-300 hover:bg-stone-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                      selectedRole === 'builder'
                        ? 'bg-[#064E3B] text-amber-300'
                        : 'bg-white border border-stone-200 text-stone-600'
                    }`}
                  >
                    <HardHat className="h-5 w-5" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    {unreadRequestsCount > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
                        <Bell className="h-2.5 w-2.5" />
                        {unreadRequestsCount}
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        selectedRole === 'builder'
                          ? 'bg-[#064E3B] text-white'
                          : 'bg-stone-200 text-stone-600'
                      }`}
                    >
                      Option 2
                    </span>
                  </div>
                </div>
                <h2 className="mt-3 font-display text-base font-bold text-stone-900">
                  Login as Builder / Promoter
                </h2>
                <p className="mt-1 text-xs text-stone-500 leading-relaxed">
                  Access Master Dashboard, manage projects, payments, site
                  engineers, architects, vendors &amp; live site CCTV.
                </p>
              </button>
            </div>

            {/* Credentials Form */}
            <form
              onSubmit={handleSubmit}
              className="space-y-4 border-t border-stone-100 pt-5"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-stone-700">
                    <Mail className="h-3.5 w-3.5 text-stone-400" />
                    {selectedRole === 'customer'
                      ? 'Customer Email'
                      : 'Builder / Promoter Email'}
                  </label>
                  <input
                    type="email"
                    required
                    value={
                      selectedRole === 'customer' ? customerEmail : builderEmail
                    }
                    onChange={(e) =>
                      selectedRole === 'customer'
                        ? setCustomerEmail(e.target.value)
                        : setBuilderEmail(e.target.value)
                    }
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-stone-700">
                    <Lock className="h-3.5 w-3.5 text-stone-400" />
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p className="text-[11px] text-stone-400">
                  Demo credentials are pre-filled — click below to enter.
                </p>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#065F46] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#064E3B] transition cursor-pointer"
                >
                  <span>
                    {selectedRole === 'customer'
                      ? 'Continue as Customer'
                      : 'Continue as Builder / Promoter'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mx-auto w-full max-w-4xl text-center text-[11px] text-stone-400">
        Space Designers and Constructions Pvt Limited · Residential Estimation
        &amp; Project Management
      </div>
    </div>
  );
};
