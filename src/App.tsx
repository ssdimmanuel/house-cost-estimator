import React, { useEffect, useMemo, useState } from 'react';
import { BuilderPortal } from './components/BuilderPortal';
import { EstimatorTab } from './components/EstimatorTab';
import { AppMode, AppTab, AppTheme, Header } from './components/Header';
import { InitiateProjectModal } from './components/InitiateProjectModal';
import { LoginPage } from './components/LoginPage';
import { PaymentPlanTab } from './components/PaymentPlanTab';
import { PrintSummary } from './components/PrintSummary';
import { ProjectTrackerTab } from './components/ProjectTrackerTab';
import {
  CITY_TIERS,
  QUALITY_TIERS,
  createDefaultProject,
} from './data/estimationData';
import {
  createDefaultProjectVendors,
  createSeedBuilderProjects,
  getRealisticStepWindow,
  PROJECT_LIFECYCLE_STEPS,
} from './data/projectLifecycle';
import {
  CustomerDetails,
  PaymentRequestRecord,
  PaymentRequestStatus,
  ProjectConfig,
  ProjectDocument,
  ProjectHealthStatus,
  ProjectRequest,
  ProjectVendor,
  ResourceAllocationData,
  SiteExpenseRecord,
  StagePhoto,
  VendorEngagementStatus,
} from './types';
import {
  fetchProjectsWithPaymentsFromDB,
  isSupabaseConfigured,
  seedProjectsAndPaymentsToDB,
  upsertPaymentRequestToDB,
  upsertProjectToDB,
} from './lib/supabase';
import { calculateEstimate } from './utils/calculator';
import { exportEstimateToCSV } from './utils/formatters';

const STORAGE_ACTIVE_KEY = 'nirmaanest_active_project_v1';
const STORAGE_REQUESTS_KEY = 'nirmaanest_project_requests_v1';

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

// Keep only stored fields whose type matches the default, so tampered storage can't break the app.
function mergeTyped<T extends object>(defaults: T, stored: unknown): T {
  if (!isPlainObject(stored)) return defaults;
  const out = { ...defaults } as Record<string, unknown>;
  for (const [key, def] of Object.entries(defaults)) {
    const val = stored[key];
    if (typeof def === 'number' ? Number.isFinite(val) : typeof val === typeof def && !isPlainObject(def)) {
      out[key] = val;
    }
  }
  return out as T;
}

function loadInitialActive(): ProjectConfig {
  const defaults = createDefaultProject();
  try {
    const raw = localStorage.getItem(STORAGE_ACTIVE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (!isPlainObject(parsed)) return defaults;
      const merged = mergeTyped(defaults, parsed);
      const customRates: Record<string, number> = {};
      if (isPlainObject(parsed.customRates)) {
        for (const [id, rate] of Object.entries(parsed.customRates)) {
          if (typeof rate === 'number' && Number.isFinite(rate) && rate >= 0) customRates[id] = rate;
        }
      }
      return {
        ...merged,
        qualityTier: QUALITY_TIERS.some((t) => t.id === merged.qualityTier) ? merged.qualityTier : defaults.qualityTier,
        cityTier: CITY_TIERS.some((c) => c.id === merged.cityTier) ? merged.cityTier : defaults.cityTier,
        areaInputMode: merged.areaInputMode === 'plot' ? 'plot' : 'direct',
        customRates,
        addOns: mergeTyped(defaults.addOns, parsed.addOns),
      };
    }
  } catch {
    // ignore storage errors
  }
  return defaults;
}

function loadInitialRequests(): ProjectRequest[] {
  const seeds = createSeedBuilderProjects();
  try {
    const raw = localStorage.getItem(STORAGE_REQUESTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ProjectRequest[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        const seedMap = new Map(seeds.map((s) => [s.id, s]));
        const hydrated = parsed.map((p) => {
          const seed = seedMap.get(p.id);
          const mergedAlloc =
            p.resourceAllocation || seed?.resourceAllocation
              ? {
                  ...(seed?.resourceAllocation ?? {
                    siteEngineerName: '',
                    allocatedMaterials: [],
                    updatedAt: p.createdAt,
                  }),
                  ...(p.resourceAllocation ?? {}),
                  architectName:
                    p.resourceAllocation?.architectName ??
                    seed?.resourceAllocation?.architectName,
                  architectPhone:
                    p.resourceAllocation?.architectPhone ??
                    seed?.resourceAllocation?.architectPhone,
                }
              : undefined;
          const existingPayments = (p.paymentRequests ?? []).map((pr) => {
            const rawStatus = String(pr.status);
            const normalizedStatus: PaymentRequestStatus =
              rawStatus === 'paid' || rawStatus === 'completed'
                ? 'completed'
                : rawStatus === 'withdrawn'
                  ? 'withdrawn'
                  : 'pending';
            return {
              ...pr,
              status: normalizedStatus,
              paidAt:
                normalizedStatus === 'completed'
                  ? pr.paidAt ?? pr.sentAt
                  : undefined,
            };
          });
          return {
            ...p,
            projectHealth: p.projectHealth ?? seed?.projectHealth ?? 'active',
            resourceAllocation: mergedAlloc,
            paymentRequests:
              existingPayments.length > 0
                ? existingPayments
                : (seed?.paymentRequests ?? []),
            vendors:
              p.vendors && p.vendors.length > 0
                ? p.vendors
                : (seed?.vendors ??
                  createDefaultProjectVendors(p.currentStepIndex)),
          };
        });
        const existingIds = new Set(hydrated.map((p) => p.id));
        const missingSeeds = seeds.filter((s) => !existingIds.has(s.id));
        return [...hydrated, ...missingSeeds];
      }
    }
  } catch {
    // ignore storage errors
  }
  return seeds;
}

export const App: React.FC = () => {
  const [authRole, setAuthRole] = useState<AppMode | null>(() => {
    try {
      const saved = sessionStorage.getItem('nirmaanest_auth_role_v1');
      if (saved === 'customer' || saved === 'builder') return saved;
    } catch {
      // ignore
    }
    return null;
  });
  const [mode, setMode] = useState<AppMode>(() => authRole ?? 'customer');
  const [theme, setTheme] = useState<AppTheme>(() => {
    try {
      const saved = localStorage.getItem('nirmaanest_theme_v1') as AppTheme | null;
      if (
        saved === 'emerald' ||
        saved === 'blueprint' ||
        saved === 'indigo' ||
        saved === 'terracotta'
      ) {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'emerald';
  });
  const [activeTab, setActiveTab] = useState<AppTab>('estimator');
  const [project, setProject] = useState<ProjectConfig>(loadInitialActive);
  const [requests, setRequests] =
    useState<ProjectRequest[]>(loadInitialRequests);
  const [activeRequestId, setActiveRequestId] = useState<string | null>(
    () =>
      loadInitialRequests().find((r) => !r.id.startsWith('demo-req-'))?.id ??
      null
  );
  const [isInitiateModalOpen, setIsInitiateModalOpen] = useState(false);
  const [builderLoggedIn, setBuilderLoggedIn] = useState(
    () => authRole === 'builder'
  );
  const [builderName, setBuilderName] = useState(
    'Space Designers and Constructions Pvt Limited'
  );
  const [projectsDbStatus, setProjectsDbStatus] = useState<
    'local' | 'syncing' | 'connected' | 'error'
  >(isSupabaseConfigured ? 'syncing' : 'local');

  // Sync projects & payment_requests with Supabase on load
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let cancelled = false;
    setProjectsDbStatus('syncing');
    fetchProjectsWithPaymentsFromDB()
      .then(async (dbProjects) => {
        if (cancelled) return;
        if (dbProjects === null) {
          setProjectsDbStatus('error');
          return;
        }
        if (dbProjects.length > 0) {
          setRequests(dbProjects);
          const firstCustomerProj = dbProjects.find(
            (r) => !r.id.startsWith('demo-req-')
          );
          if (firstCustomerProj) {
            setActiveRequestId((prev) => prev ?? firstCustomerProj.id);
          }
          setProjectsDbStatus('connected');
        } else {
          // Empty Supabase projects table -> seed current projects once
          const seeded = await seedProjectsAndPaymentsToDB(requests);
          if (!cancelled) {
            setProjectsDbStatus(seeded ? 'connected' : 'error');
          }
        }
      })
      .catch(() => {
        if (!cancelled) setProjectsDbStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleUnifiedLogin = (role: AppMode, displayName: string) => {
    setAuthRole(role);
    setMode(role);
    if (role === 'builder') {
      setBuilderLoggedIn(true);
      setBuilderName(
        displayName || 'Space Designers and Constructions Pvt Limited'
      );
    }
    try {
      sessionStorage.setItem('nirmaanest_auth_role_v1', role);
    } catch {
      // ignore
    }
  };

  const handleSignOut = () => {
    setAuthRole(null);
    setBuilderLoggedIn(false);
    try {
      sessionStorage.removeItem('nirmaanest_auth_role_v1');
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem('nirmaanest_theme_v1', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACTIVE_KEY, JSON.stringify(project));
    } catch {
      // ignore
    }
  }, [project]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_REQUESTS_KEY, JSON.stringify(requests));
    } catch {
      // ignore
    }
  }, [requests]);

  const result = useMemo(() => calculateEstimate(project), [project]);

  const customerRequests = requests.filter((r) => !r.id.startsWith('demo-req-'));
  const activeRequest =
    customerRequests.find((r) => r.id === activeRequestId) ??
    customerRequests[0] ??
    null;
  const pendingCustomerPaymentsCount = (
    activeRequest?.paymentRequests ?? []
  ).filter((p) => p.status === 'pending').length;
  const unreadRequestsCount = requests.filter((r) => !r.builderRead).length;

  const handleReset = () => {
    setProject(createDefaultProject());
  };

  const handleDownloadPDF = () => {
    window.print();
  };

  const handleDownloadCSV = () => {
    exportEstimateToCSV(project, result);
  };

  const handleInitiateSubmit = (customer: CustomerDetails) => {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const nowIso = new Date().toISOString();
    const newRequest: ProjectRequest = {
      id: `req-${Date.now()}`,
      referenceCode: `PRJ-${new Date().getFullYear()}-${randomNum}`,
      createdAt: nowIso,
      status: 'initiated',
      currentStepIndex: 0,
      builderRead: false,
      builderNote: '',
      stepDates: {
        0: { startDate: nowIso },
      },
      vendors: createDefaultProjectVendors(0),
      customer,
      projectSnapshot: { ...project, addOns: { ...project.addOns } },
      estimateSnapshot: result,
    };
    setRequests((prev) => [newRequest, ...prev]);
    setActiveRequestId(newRequest.id);
    setIsInitiateModalOpen(false);
    setActiveTab('tracker');
    if (isSupabaseConfigured) {
      void upsertProjectToDB(newRequest);
    }
  };

  const handleMarkRequestRead = (id: string) => {
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const updated = { ...r, builderRead: true };
        if (isSupabaseConfigured) void upsertProjectToDB(updated);
        return updated;
      })
    );
  };

  const handleUpdateStep = (
    id: string,
    nextStepIndex: number,
    note?: string
  ) => {
    const lastIndex = PROJECT_LIFECYCLE_STEPS.length - 1;
    const clamped = Math.max(0, Math.min(lastIndex, nextStepIndex));
    const mappedStatus = PROJECT_LIFECYCLE_STEPS[clamped].mappedStatus;

    setRequests((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const nextDates = { ...(r.stepDates ?? {}) };

        for (let i = 0; i <= lastIndex; i++) {
          const win = getRealisticStepWindow(r, i);
          if (i < clamped) {
            nextDates[i] = {
              startDate: win.startDate.toISOString(),
              endDate: win.endDate.toISOString(),
            };
          } else if (i === clamped) {
            nextDates[i] = {
              startDate: win.startDate.toISOString(),
              ...(clamped === lastIndex
                ? { endDate: win.endDate.toISOString() }
                : {}),
            };
          } else {
            delete nextDates[i];
          }
        }

        const updated: ProjectRequest = {
          ...r,
          builderRead: true,
          currentStepIndex: clamped,
          status: mappedStatus,
          stepDates: nextDates,
          builderNote: note !== undefined ? note : r.builderNote,
        };
        if (isSupabaseConfigured) void upsertProjectToDB(updated);
        return updated;
      })
    );
  };

  const handleRateStep = (
    id: string,
    stepIndex: number,
    stars: number,
    comment?: string
  ) => {
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const prevRating = r.stepRatings?.[stepIndex];
        const updated: ProjectRequest = {
          ...r,
          stepRatings: {
            ...(r.stepRatings ?? {}),
            [stepIndex]: {
              stars,
              comment: comment !== undefined ? comment : prevRating?.comment,
              ratedAt: new Date().toISOString(),
            },
          },
        };
        if (isSupabaseConfigured) void upsertProjectToDB(updated);
        return updated;
      })
    );
  };

  const handleSaveResourceAllocation = (
    id: string,
    allocation: ResourceAllocationData
  ) => {
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const updated: ProjectRequest = {
          ...r,
          builderRead: true,
          resourceAllocation: allocation,
        };
        if (isSupabaseConfigured) void upsertProjectToDB(updated);
        return updated;
      })
    );
  };

  const handleUpdateHealth = (id: string, projectHealth: ProjectHealthStatus) => {
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const updated = { ...r, projectHealth };
        if (isSupabaseConfigured) void upsertProjectToDB(updated);
        return updated;
      })
    );
  };

  const handleSendPaymentRequest = (
    id: string,
    paymentReq: Omit<PaymentRequestRecord, 'id' | 'sentAt' | 'status'>
  ) => {
    const newPayment: PaymentRequestRecord = {
      ...paymentReq,
      id: `pay-${Date.now()}`,
      sentAt: new Date().toISOString(),
      status: 'pending',
    };
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        if (isSupabaseConfigured) void upsertPaymentRequestToDB(r, newPayment);
        return {
          ...r,
          paymentRequests: [newPayment, ...(r.paymentRequests ?? [])],
        };
      })
    );
  };

  const handleUpdatePaymentStatus = (
    requestId: string,
    paymentId: string,
    nextStatus: PaymentRequestStatus
  ) => {
    const nowIso = new Date().toISOString();
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;
        return {
          ...r,
          paymentRequests: (r.paymentRequests ?? []).map((p) => {
            if (p.id !== paymentId) return p;
            const updatedPay: PaymentRequestRecord = {
              ...p,
              status: nextStatus,
              paidAt:
                nextStatus === 'completed' ? p.paidAt ?? nowIso : undefined,
            };
            if (isSupabaseConfigured)
              void upsertPaymentRequestToDB(r, updatedPay);
            return updatedPay;
          }),
        };
      })
    );
  };

  const handleCustomerConfirmPayment = (
    requestId: string,
    paymentId: string,
    paymentMethod: string,
    paymentReference: string
  ) => {
    const nowIso = new Date().toISOString();
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;
        return {
          ...r,
          paymentRequests: (r.paymentRequests ?? []).map((p) => {
            if (p.id !== paymentId) return p;
            const updatedPay: PaymentRequestRecord = {
              ...p,
              status: 'completed',
              paidAt: nowIso,
              paymentMethod,
              paymentReference: paymentReference.trim() || undefined,
            };
            if (isSupabaseConfigured)
              void upsertPaymentRequestToDB(r, updatedPay);
            return updatedPay;
          }),
        };
      })
    );
  };

  const handleUpdateVendorStatus = (
    requestId: string,
    vendorId: string,
    status: VendorEngagementStatus
  ) => {
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;
        const updated: ProjectRequest = {
          ...r,
          vendors: (
            r.vendors ?? createDefaultProjectVendors(r.currentStepIndex)
          ).map((v) => (v.id === vendorId ? { ...v, status } : v)),
        };
        if (isSupabaseConfigured) void upsertProjectToDB(updated);
        return updated;
      })
    );
  };

  const handleAddProjectVendor = (
    requestId: string,
    vendor: Omit<ProjectVendor, 'id'>
  ) => {
    const newVendor: ProjectVendor = {
      ...vendor,
      id: `ven-${Date.now()}`,
    };
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;
        const updated: ProjectRequest = {
          ...r,
          vendors: [
            ...(r.vendors ?? createDefaultProjectVendors(r.currentStepIndex)),
            newVendor,
          ],
        };
        if (isSupabaseConfigured) void upsertProjectToDB(updated);
        return updated;
      })
    );
  };

  const handleAddProjectDocument = (
    requestId: string,
    doc: Omit<ProjectDocument, 'id' | 'uploadedAt'>
  ) => {
    const newDoc: ProjectDocument = {
      ...doc,
      id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      uploadedAt: new Date().toISOString(),
    };
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;
        const updated: ProjectRequest = {
          ...r,
          documents: [newDoc, ...(r.documents ?? [])],
        };
        if (isSupabaseConfigured) void upsertProjectToDB(updated);
        return updated;
      })
    );
  };

  const handleDeleteProjectDocument = (requestId: string, docId: string) => {
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;
        const updated: ProjectRequest = {
          ...r,
          documents: (r.documents ?? []).filter((d) => d.id !== docId),
        };
        if (isSupabaseConfigured) void upsertProjectToDB(updated);
        return updated;
      })
    );
  };

  const handleAddStagePhoto = (
    requestId: string,
    photo: Omit<StagePhoto, 'id' | 'uploadedAt'>
  ) => {
    const newPhoto: StagePhoto = {
      ...photo,
      id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      uploadedAt: new Date().toISOString(),
    };
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;
        const updated: ProjectRequest = {
          ...r,
          stagePhotos: [newPhoto, ...(r.stagePhotos ?? [])],
        };
        if (isSupabaseConfigured) void upsertProjectToDB(updated);
        return updated;
      })
    );
  };

  const handleDeleteStagePhoto = (requestId: string, photoId: string) => {
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;
        const updated: ProjectRequest = {
          ...r,
          stagePhotos: (r.stagePhotos ?? []).filter((p) => p.id !== photoId),
        };
        if (isSupabaseConfigured) void upsertProjectToDB(updated);
        return updated;
      })
    );
  };

  const handleAddSiteExpense = (
    requestId: string,
    expense: Omit<SiteExpenseRecord, 'id'>
  ) => {
    const newExp: SiteExpenseRecord = {
      ...expense,
      id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;
        const updated: ProjectRequest = {
          ...r,
          siteExpenses: [newExp, ...(r.siteExpenses ?? [])],
        };
        if (isSupabaseConfigured) void upsertProjectToDB(updated);
        return updated;
      })
    );
  };

  const handleDeleteSiteExpense = (requestId: string, expenseId: string) => {
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;
        const updated: ProjectRequest = {
          ...r,
          siteExpenses: (r.siteExpenses ?? []).filter((e) => e.id !== expenseId),
        };
        if (isSupabaseConfigured) void upsertProjectToDB(updated);
        return updated;
      })
    );
  };

  if (!authRole) {
    return (
      <div
        data-theme={theme}
        className="min-h-screen bg-[#FAF9F6] blueprint-dots text-[#14241E] transition-colors duration-200"
      >
        <LoginPage
          theme={theme}
          onThemeChange={setTheme}
          unreadRequestsCount={unreadRequestsCount}
          onLogin={handleUnifiedLogin}
        />
      </div>
    );
  }

  return (
    <div
      data-theme={theme}
      className="min-h-screen bg-[#FAF9F6] blueprint-dots text-[#14241E] transition-colors duration-200"
    >
      <Header
        projectName={project.name}
        onProjectNameChange={(name) =>
          setProject((prev) => ({ ...prev, name }))
        }
        mode={mode}
        onModeChange={(nextMode) => {
          setMode(nextMode);
          if (nextMode === 'builder') setBuilderLoggedIn(true);
        }}
        theme={theme}
        onThemeChange={setTheme}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        hasActiveRequest={Boolean(activeRequest)}
        pendingPaymentsCount={pendingCustomerPaymentsCount}
        unreadRequestsCount={unreadRequestsCount}
        onDownloadPDF={handleDownloadPDF}
        onDownloadCSV={handleDownloadCSV}
        onReset={handleReset}
        onSignOut={handleSignOut}
      />

      <main className="no-print mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        {mode === 'builder' ? (
          <BuilderPortal
            isLoggedIn={builderLoggedIn}
            builderName={builderName}
            requests={requests}
            projectsDbStatus={projectsDbStatus}
            onLogin={(name) => {
              setBuilderName(name);
              setBuilderLoggedIn(true);
            }}
            onLogout={handleSignOut}
            onMarkRead={handleMarkRequestRead}
            onUpdateStep={handleUpdateStep}
            onUpdateHealth={handleUpdateHealth}
            onSaveResourceAllocation={handleSaveResourceAllocation}
            onSendPaymentRequest={handleSendPaymentRequest}
            onUpdatePaymentStatus={handleUpdatePaymentStatus}
            onUpdateVendorStatus={handleUpdateVendorStatus}
            onAddProjectVendor={handleAddProjectVendor}
            onAddProjectDocument={handleAddProjectDocument}
            onDeleteProjectDocument={handleDeleteProjectDocument}
            onAddStagePhoto={handleAddStagePhoto}
            onDeleteStagePhoto={handleDeleteStagePhoto}
            onAddSiteExpense={handleAddSiteExpense}
            onDeleteSiteExpense={handleDeleteSiteExpense}
            onBackToCustomer={() => setMode('customer')}
          />
        ) : (
          <>
            {activeTab === 'estimator' && (
              <EstimatorTab
                project={project}
                result={result}
                onChange={setProject}
                onDownloadPDF={handleDownloadPDF}
                onDownloadCSV={handleDownloadCSV}
                onInitiateProject={() => setIsInitiateModalOpen(true)}
              />
            )}
            {activeTab === 'payment-plan' && (
              <PaymentPlanTab
                result={result}
                onBackToEstimator={() => setActiveTab('estimator')}
                onInitiateProject={() => setIsInitiateModalOpen(true)}
              />
            )}
            {activeTab === 'tracker' && activeRequest && (
              <ProjectTrackerTab
                request={activeRequest}
                onRateStep={(stepIndex, stars, comment) =>
                  handleRateStep(activeRequest.id, stepIndex, stars, comment)
                }
                onConfirmPayment={(paymentId, method, refNo) =>
                  handleCustomerConfirmPayment(
                    activeRequest.id,
                    paymentId,
                    method,
                    refNo
                  )
                }
                onAddDocument={(doc) =>
                  handleAddProjectDocument(activeRequest.id, doc)
                }
                onDeleteDocument={(docId) =>
                  handleDeleteProjectDocument(activeRequest.id, docId)
                }
                onBackToEstimator={() => setActiveTab('estimator')}
                onSwitchToBuilder={() => setMode('builder')}
              />
            )}
          </>
        )}
      </main>

      <InitiateProjectModal
        isOpen={isInitiateModalOpen}
        project={project}
        result={result}
        onClose={() => setIsInitiateModalOpen(false)}
        onSubmit={handleInitiateSubmit}
      />

      <PrintSummary project={project} result={result} />
    </div>
  );
};

export default App;
