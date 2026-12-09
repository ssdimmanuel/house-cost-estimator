import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { BuilderEmployee } from '../data/projectLifecycle';
import {
  PaymentRequestRecord,
  PaymentRequestStatus,
  ProjectHealthStatus,
  ProjectRequest,
  ProjectRequestStatus,
  ProjectVendor,
} from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseKey &&
    !supabaseUrl.includes('your-project-ref') &&
    !supabaseKey.includes('your-publishable-or-anon-key') &&
    !supabaseKey.includes('your-anon-public-key')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseKey!)
  : null;

interface EmployeeRow {
  id: string;
  name: string;
  role: string;
  experience_years: number;
  phone: string;
}

function mapRowToEmployee(row: EmployeeRow): BuilderEmployee {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    experienceYears: row.experience_years,
    phone: row.phone,
  };
}

export async function fetchSiteEngineersFromDB(): Promise<BuilderEmployee[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('site_engineers')
    .select('id, name, role, experience_years, phone')
    .order('created_at', { ascending: false });

  if (error || !data) {
    console.error('Supabase fetchSiteEngineers error:', error);
    return null;
  }
  return (data as EmployeeRow[]).map(mapRowToEmployee);
}

export async function insertSiteEngineerToDB(
  emp: BuilderEmployee
): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('site_engineers').insert({
    id: emp.id,
    name: emp.name,
    role: emp.role,
    experience_years: emp.experienceYears,
    phone: emp.phone,
  });
  if (error) {
    console.error('Supabase insertSiteEngineer error:', error);
    return false;
  }
  return true;
}

export async function fetchArchitectsFromDB(): Promise<BuilderEmployee[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('architects')
    .select('id, name, role, experience_years, phone')
    .order('created_at', { ascending: false });

  if (error || !data) {
    console.error('Supabase fetchArchitects error:', error);
    return null;
  }
  return (data as EmployeeRow[]).map(mapRowToEmployee);
}

export async function insertArchitectToDB(
  arch: BuilderEmployee
): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('architects').insert({
    id: arch.id,
    name: arch.name,
    role: arch.role,
    experience_years: arch.experienceYears,
    phone: arch.phone,
  });
  if (error) {
    console.error('Supabase insertArchitect error:', error);
    return false;
  }
  return true;
}

interface VendorRow {
  id: string;
  category: string;
  vendor_name: string;
  brands: string;
  contact_person: string;
  phone: string;
  rating?: number | null;
}

export async function fetchVendorsFromDB(): Promise<ProjectVendor[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('vendors')
    .select('id, category, vendor_name, brands, contact_person, phone, rating')
    .order('created_at', { ascending: false });

  if (error || !data) {
    // Graceful fallback if rating column hasn't been added yet
    const fallback = await supabase
      .from('vendors')
      .select('id, category, vendor_name, brands, contact_person, phone')
      .order('created_at', { ascending: false });
    if (fallback.error || !fallback.data) {
      console.error('Supabase fetchVendors error:', error);
      return null;
    }
    return (fallback.data as VendorRow[]).map((row) => ({
      id: row.id,
      category: row.category,
      vendorName: row.vendor_name,
      brands: row.brands,
      contactPerson: row.contact_person,
      phone: row.phone,
      rating: 4.5,
      status: 'active',
    }));
  }
  return (data as VendorRow[]).map((row) => ({
    id: row.id,
    category: row.category,
    vendorName: row.vendor_name,
    brands: row.brands,
    contactPerson: row.contact_person,
    phone: row.phone,
    rating: typeof row.rating === 'number' ? Number(row.rating) : 4.5,
    status: 'active',
  }));
}

export async function insertVendorToDB(
  vendor: ProjectVendor
): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('vendors').insert({
    id: vendor.id,
    category: vendor.category,
    vendor_name: vendor.vendorName,
    brands: vendor.brands,
    contact_person: vendor.contactPerson,
    phone: vendor.phone,
    rating: vendor.rating ?? 4.5,
  });
  if (error) {
    console.error('Supabase insertVendor error:', error);
    return false;
  }
  return true;
}

export async function updateVendorRatingInDB(
  vendorId: string,
  rating: number
): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase
    .from('vendors')
    .update({ rating })
    .eq('id', vendorId);
  if (error) {
    console.error('Supabase updateVendorRating error:', error);
    return false;
  }
  return true;
}

// ============================================================
// Projects & Payment Requests DB Sync
// ============================================================

interface ProjectRow {
  id: string;
  reference_code: string;
  status: string;
  project_health: string;
  current_step_index: number;
  builder_read: boolean;
  builder_note: string;
  payload: ProjectRequest;
  created_at: string;
}

interface PaymentRow {
  id: string;
  project_id: string;
  amount: number;
  email: string;
  reason: string;
  note: string | null;
  status: string;
  payment_method: string | null;
  payment_reference: string | null;
  sent_at: string;
  paid_at: string | null;
}

export async function fetchProjectsWithPaymentsFromDB(): Promise<
  ProjectRequest[] | null
> {
  if (!supabase) return null;

  const [projRes, payRes] = await Promise.all([
    supabase
      .from('projects')
      .select(
        'id, reference_code, status, project_health, current_step_index, builder_read, builder_note, payload, created_at'
      )
      .order('created_at', { ascending: false }),
    supabase
      .from('payment_requests')
      .select(
        'id, project_id, amount, email, reason, note, status, payment_method, payment_reference, sent_at, paid_at'
      )
      .order('sent_at', { ascending: false }),
  ]);

  if (projRes.error || !projRes.data) {
    console.error('Supabase fetchProjects error:', projRes.error);
    return null;
  }

  const paymentsByProject = new Map<string, PaymentRequestRecord[]>();
  if (!payRes.error && payRes.data) {
    for (const row of payRes.data as PaymentRow[]) {
      const normalizedStatus: PaymentRequestStatus =
        row.status === 'completed' || row.status === 'withdrawn'
          ? row.status
          : 'pending';
      const rec: PaymentRequestRecord = {
        id: row.id,
        amount: Number(row.amount),
        email: row.email,
        reason: row.reason,
        note: row.note ?? undefined,
        status: normalizedStatus,
        paymentMethod: row.payment_method ?? undefined,
        paymentReference: row.payment_reference ?? undefined,
        sentAt: row.sent_at,
        paidAt: row.paid_at ?? undefined,
      };
      const list = paymentsByProject.get(row.project_id) ?? [];
      list.push(rec);
      paymentsByProject.set(row.project_id, list);
    }
  }

  return (projRes.data as ProjectRow[]).map((row) => ({
    ...row.payload,
    id: row.id,
    referenceCode: row.reference_code,
    status: row.status as ProjectRequestStatus,
    projectHealth: (row.project_health as ProjectHealthStatus) || 'active',
    currentStepIndex: row.current_step_index,
    builderRead: row.builder_read,
    builderNote: row.builder_note ?? '',
    createdAt: row.created_at,
    paymentRequests: paymentsByProject.get(row.id) ?? [],
  }));
}

export async function upsertProjectToDB(
  project: ProjectRequest
): Promise<boolean> {
  if (!supabase) return false;
  const { paymentRequests: _omitPayments, ...payloadWithoutPayments } = project;
  const { error } = await supabase.from('projects').upsert(
    {
      id: project.id,
      reference_code: project.referenceCode,
      project_name: project.projectSnapshot.name || 'My New Home',
      customer_name: project.customer.fullName,
      customer_email: project.customer.email ?? null,
      customer_phone: project.customer.phone,
      site_address: project.customer.siteAddress,
      status: project.status,
      project_health: project.projectHealth ?? 'active',
      current_step_index: project.currentStepIndex,
      grand_total: Math.round(project.estimateSnapshot.grandTotal),
      site_engineer_name:
        project.resourceAllocation?.siteEngineerName ?? null,
      architect_name: project.resourceAllocation?.architectName ?? null,
      builder_read: project.builderRead,
      builder_note: project.builderNote ?? '',
      payload: payloadWithoutPayments,
      created_at: project.createdAt,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );

  if (error) {
    console.error('Supabase upsertProject error:', error);
    return false;
  }
  return true;
}

export async function upsertPaymentRequestToDB(
  project: ProjectRequest,
  payment: PaymentRequestRecord
): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('payment_requests').upsert(
    {
      id: payment.id,
      project_id: project.id,
      reference_code: project.referenceCode,
      project_name: project.projectSnapshot.name || 'My New Home',
      customer_name: project.customer.fullName,
      email: payment.email,
      reason: payment.reason,
      note: payment.note ?? null,
      amount: Math.round(payment.amount),
      status: payment.status,
      payment_method: payment.paymentMethod ?? null,
      payment_reference: payment.paymentReference ?? null,
      sent_at: payment.sentAt,
      paid_at: payment.paidAt ?? null,
    },
    { onConflict: 'id' }
  );

  if (error) {
    console.error('Supabase upsertPaymentRequest error:', error);
    return false;
  }
  return true;
}

export async function seedProjectsAndPaymentsToDB(
  projects: ProjectRequest[]
): Promise<boolean> {
  if (!supabase || projects.length === 0) return false;
  for (const proj of projects) {
    const ok = await upsertProjectToDB(proj);
    if (!ok) return false;
    for (const pr of proj.paymentRequests ?? []) {
      await upsertPaymentRequestToDB(proj, pr);
    }
  }
  return true;
}
