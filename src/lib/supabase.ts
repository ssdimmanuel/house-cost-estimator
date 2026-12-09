import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { BuilderEmployee } from '../data/projectLifecycle';
import { ProjectVendor } from '../types';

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
