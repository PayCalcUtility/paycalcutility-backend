import { createClient } from '@supabase/supabase-js';

// These variables are injected by the environment and are NOT hardcoded.
const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL || '';
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';

/**
 * PayCalcUtility Cloud Persistence Layer
 *
 * This client must be initialized with valid credentials from the environment.
 * If credentials are not provided, the application will fail to boot.
 */
export const supabase = (supabaseUrl && supabaseAnonKey) 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

if (!supabase) {
  console.warn("[BOOT_FAILURE] Supabase credentials not configured. The application requires a valid Supabase URL and Key to function. Please check your environment variables.");
}


/**
 * DATABASE SCHEMA REFERENCE (FOR ADMIN SETUP):
 * 
 * table: company_profiles (id, name, address, sector, settings_json)
 * table: employees (id, company_id, identifier, name, email, role, salary, status)
 * table: timesheets (id, company_id, period_end, status, data_json)
 * table: absences (id, employee_id, type, start_date, end_date, status)
 * table: statutory_templates (id, name, jurisdiction, issuingBody, fields_json)
 */