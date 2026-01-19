import { CompanyProfile, StatutoryFormTemplate, UserAccount, Employee, AbsenceRecord, StatutoryFormField, Timesheet, PublicHoliday, Session } from '../types';

// --- SIMULATED USER & SESSION TABLES ---
export const USER_DB: Record<string, { password: string, token: string }> = {
    'owner@starlight.ag': { password: 'password123', token: 'tok_owner_active' },
    'clerk@starlight.ag': { password: 'password123', token: 'tok_clerk_active' },
    'superadmin@paycalc.internal': { password: 'password123', token: 'tok_sysarch_active' },
};

export const SESSIONS: Record<string, Session> = {
    'tok_owner_active': { id: 'sess_owner_123', token: 'tok_owner_active', userId: 'u1', role: 'admin', designation: 'owner', expiresAt: 0, lastActive: 0 },
    'tok_clerk_active': { id: 'sess_clerk_456', token: 'tok_clerk_active', userId: 'u2', role: 'admin', designation: 'clerk', expiresAt: 0, lastActive: 0 },
    'tok_sysarch_active': { id: 'sess_sysarch_789', token: 'tok_sysarch_active', userId: 'sa1', role: 'internal', internalRole: 'system_architect', expiresAt: 0, lastActive: 0 },
    'tok_emergency_active': { id: 'sess_emergency_override', token: 'tok_emergency_active', userId: 'emergency_admin', role: 'internal', internalRole: 'system_architect', expiresAt: 0, lastActive: 0 },
};

// --- SIMULATED DATA TABLES ---

export const ANTIGUA_PUBLIC_HOLIDAYS_2024: PublicHoliday[] = [
    { id: 'h24_1', name: "New Year's Day", date: '2024-01-01', isAdHoc: false },
    { id: 'h24_2', name: "Good Friday", date: '2024-03-29', isAdHoc: false },
    { id: 'h24_3', name: "Easter Monday", date: '2024-04-01', isAdHoc: false },
    { id: 'h24_4', name: "Labour Day", date: '2024-05-06', isAdHoc: false },
    { id: 'h24_5', name: "Whit Monday", date: '2024-05-20', isAdHoc: false },
    { id: 'h24_6', name: "Carnival Monday", date: '2024-08-05', isAdHoc: false },
    { id: 'h24_7', name: "Carnival Tuesday", date: '2024-08-06', isAdHoc: false },
    { id: 'h24_8', name: "Independence Day", date: '2024-11-01', isAdHoc: false },
    { id: 'h24_9', name: "V.C. Bird Day", date: '2024-12-09', isAdHoc: false },
    { id: 'h24_10', name: "Christmas Day", date: '2024-12-25', isAdHoc: false },
    { id: 'h24_11', name: "Boxing Day", date: '2024-12-26', isAdHoc: false },
];

const getFutureDate = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString().split('T')[0];
};

export let MOCK_COMPANY_PROFILE: CompanyProfile = {
  id: 'comp_123',
  companyName: 'Starlight Innovations Ltd.',
  address: '123 Innovation Drive, Suite 456\nSt. John\'s, Antigua',
  email: 'contact@starlightinnovations.ag',
  phone: '(268) 555-1234',
  country: 'Antigua and Barbuda',
  sector: 'private',
  currency: 'XCD',
  identifierLabel: 'Staff ID',
  weekEndingDay: 'Saturday',
  theme: {
    primaryColor: '#4f46e5',
    borderRadius: 'lg',
    sidebarStyle: 'light',
  },
  payrollModel: 'time-based',
  registrationNumbers: {
    socialSecurity: 'SSN-12345-B',
    medicalBenefits: 'MBS-98765-C',
    educationBoard: 'ED-54321-A',
  },
  licenseStatus: 'verified',
  governancePolicySet: false,
  requiresDualSignOff: true,
  enforceWorkstationPolicy: true,
  isLegacyClient: true,
  authorizedIPs: [{ ip: '192.168.1.100', label: 'Main Office' }],
  policyOverrides: {
    weeklyThreshold: 40,
    overtimeRate: 1.5,
    statutorySickLeaveLimit: 12,
    leavePolicy: {
        defaultAnnualEntitlement: 12,
        eligibilityUnit: 'months',
        eligibilityValue: 12,
        allowCarryOver: true,
        maxCarryOver: 5
    }
  },
  jurisdictionalRules: {
      adHocHolidays: []
  },
  subscription: {
    tier: 'growth',
    status: 'active',
    billingInterval: 'annual',
    nextBillingDate: getFutureDate(180), 
    beta: { expiresAt: getFutureDate(180) },
  },
  quota: {
    tier: 'growth', 
    employeeSlots: { used: 30, total: 50 },
    retention: { policyMonths: 36, statutoryCompliant: true, autoPurgeEnabled: true, coldStorageActive: false },
    evidenceStorage: { usedBytes: 1024 * 1024 * 50, limitBytes: 1024 * 1024 * 1024, allowsPhotos: true },
    registryEntries: { count: 1240, limit: 50000 }
  },
  timekeepingPolicy: {
    enablePersonalMobile: true,
    enableKioskMode: true,
    requirePhotoOnKiosk: true,
    heartbeatMinutes: 30,
    customPolicyText: "I agree to provide my geolocation or identity verification only for the purpose of verifying my presence at an authorized work site during scheduled working hours."
  },
  geofences: [
    { id: 'site_hq', name: 'Main Office (HQ)', latitude: 17.124, longitude: -61.847, radius: 200 },
    { id: 'site_north', name: 'North Ridge Site', latitude: 17.150, longitude: -61.800, radius: 500 }
  ],
  timeAndAttendanceSources: ['in_app_timesheet', 'time_clock_upload', 'manual_entry'],
  workSchedules: [
    { id: 'sched_default', name: 'Standard Week (Mon-Fri)', days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], isDefault: true },
    { id: 'sched_retail', name: 'Retail Shift (Tue-Sat)', days: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], isDefault: false },
  ],
};

const DEFAULT_CELL_LAYOUT = { style: { width: 110, height: 55, wrapText: false, textAlign: 'center' as const } };
const MBS_R01A_FIELDS_V1: StatutoryFormField[] = [
    { id: 'mh1_v1', section: 'header', cellType: 'label', rowIndex: 0, colIndex: 0, rowSpan: 1, colSpan: 1, label: 'FULL NAME', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'mh2_v1', section: 'header', cellType: 'label', rowIndex: 0, colIndex: 1, rowSpan: 1, colSpan: 1, label: 'MBS NO', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'mh3_v1', section: 'header', cellType: 'label', rowIndex: 0, colIndex: 2, rowSpan: 1, colSpan: 1, label: 'SEX', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'mh4_v1', section: 'header', cellType: 'label', rowIndex: 0, colIndex: 3, rowSpan: 1, colSpan: 1, label: 'WK1 GROSS', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'mh5_v1', section: 'header', cellType: 'label', rowIndex: 0, colIndex: 4, rowSpan: 1, colSpan: 1, label: 'WK2 GROSS', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'mh6_v1', section: 'header', cellType: 'label', rowIndex: 0, colIndex: 5, rowSpan: 1, colSpan: 1, label: 'WK3 GROSS', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'mh7_v1', section: 'header', cellType: 'label', rowIndex: 0, colIndex: 6, rowSpan: 1, colSpan: 1, label: 'TOTAL GROSS', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'mr1_v1', section: 'employee_record', cellType: 'data', rowIndex: 0, colIndex: 0, rowSpan: 1, colSpan: 1, dataMapKey: 'name', label: '', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'mr2_v1', section: 'employee_record', cellType: 'data', rowIndex: 0, colIndex: 1, rowSpan: 1, colSpan: 1, dataMapKey: 'statutory.medicalBenefitsId', label: '', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'mr3_v1', section: 'employee_record', cellType: 'data', rowIndex: 0, colIndex: 2, rowSpan: 1, colSpan: 1, dataMapKey: 'personal.gender', label: '', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'mr4_v1', section: 'employee_record', cellType: 'data', rowIndex: 0, colIndex: 3, rowSpan: 1, colSpan: 1, dataMapKey: 'mbs.weekly.0.gross', label: '', format: 'currency', ...DEFAULT_CELL_LAYOUT },
    { id: 'mr5_v1', section: 'employee_record', cellType: 'data', rowIndex: 0, colIndex: 4, rowSpan: 1, colSpan: 1, dataMapKey: 'mbs.weekly.1.gross', label: '', format: 'currency', ...DEFAULT_CELL_LAYOUT },
    { id: 'mr6_v1', section: 'employee_record', cellType: 'data', rowIndex: 0, colIndex: 5, rowSpan: 1, colSpan: 1, dataMapKey: 'mbs.weekly.2.gross', label: '', format: 'currency', ...DEFAULT_CELL_LAYOUT },
    { id: 'mr7_v1', section: 'employee_record', cellType: 'data', rowIndex: 0, colIndex: 6, rowSpan: 1, colSpan: 1, dataMapKey: 'insurableEarnings.mbs', label: '', format: 'currency', ...DEFAULT_CELL_LAYOUT },
    { id: 'mf1_v1', section: 'footer', cellType: 'label', rowIndex: 0, colIndex: 0, rowSpan: 1, colSpan: 6, label: 'TOTAL REMITTANCE DUE', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'mf2_v1', section: 'footer', cellType: 'summary', rowIndex: 0, colIndex: 6, rowSpan: 1, colSpan: 1, dataMapKey: 'summary.mbsTotalLiability', label: '', format: 'currency', ...DEFAULT_CELL_LAYOUT },
];
const MBS_R01A_FIELDS_V2: StatutoryFormField[] = [
    { id: 'mh1_v2', section: 'header', cellType: 'label', rowIndex: 0, colIndex: 0, rowSpan: 1, colSpan: 1, label: 'FULL NAME', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'mh2_v2', section: 'header', cellType: 'label', rowIndex: 0, colIndex: 1, rowSpan: 1, colSpan: 1, label: 'REG NO', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'mh3_v2', section: 'header', cellType: 'label', rowIndex: 0, colIndex: 2, rowSpan: 1, colSpan: 1, label: 'SEX', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'mh4_v2', section: 'header', cellType: 'label', rowIndex: 0, colIndex: 3, rowSpan: 1, colSpan: 1, label: 'AGE GRP', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'mh5_v2', section: 'header', cellType: 'label', rowIndex: 0, colIndex: 4, rowSpan: 1, colSpan: 1, label: 'INSURABLE', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'mh6_v2', section: 'header', cellType: 'label', rowIndex: 0, colIndex: 5, rowSpan: 1, colSpan: 1, label: 'MBS EE', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'mh7_v2', section: 'header', cellType: 'label', rowIndex: 0, colIndex: 6, rowSpan: 1, colSpan: 1, label: 'MBS ER', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'mr1_v2', section: 'employee_record', cellType: 'data', rowIndex: 0, colIndex: 0, rowSpan: 1, colSpan: 1, dataMapKey: 'name', label: '', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'mr2_v2', section: 'employee_record', cellType: 'data', rowIndex: 0, colIndex: 1, rowSpan: 1, colSpan: 1, dataMapKey: 'statutory.taxId', label: '', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'mr3_v2', section: 'employee_record', cellType: 'data', rowIndex: 0, colIndex: 2, rowSpan: 1, colSpan: 1, dataMapKey: 'personal.gender', label: '', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'mr4_v2', section: 'employee_record', cellType: 'data', rowIndex: 0, colIndex: 3, rowSpan: 1, colSpan: 1, dataMapKey: 'ageGroup', label: '', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'mr5_v2', section: 'employee_record', cellType: 'data', rowIndex: 0, colIndex: 4, rowSpan: 1, colSpan: 1, dataMapKey: 'insurableEarnings.mbs', label: '', format: 'currency', ...DEFAULT_CELL_LAYOUT },
    { id: 'mr6_v2', section: 'employee_record', cellType: 'data', rowIndex: 0, colIndex: 5, rowSpan: 1, colSpan: 1, dataMapKey: 'mbsDeduction', label: '', format: 'currency', ...DEFAULT_CELL_LAYOUT },
    { id: 'mr7_v2', section: 'employee_record', cellType: 'data', rowIndex: 0, colIndex: 6, rowSpan: 1, colSpan: 1, dataMapKey: 'mbsErContribution', label: '', format: 'currency', ...DEFAULT_CELL_LAYOUT },
    { id: 'mf1_v2', section: 'footer', cellType: 'label', rowIndex: 0, colIndex: 0, rowSpan: 1, colSpan: 6, label: 'TOTAL REMITTANCE', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'mf2_v2', section: 'footer', cellType: 'summary', rowIndex: 0, colIndex: 6, rowSpan: 1, colSpan: 1, dataMapKey: 'summary.mbsTotalLiability', label: '', format: 'currency', ...DEFAULT_CELL_LAYOUT },
];
const SS_REMITTANCE_FIELDS: StatutoryFormField[] = [
    { id: 'sh1', section: 'header', cellType: 'label', rowIndex: 0, colIndex: 0, rowSpan: 1, colSpan: 1, label: 'EMPLOYEE NAME', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'sh2', section: 'header', cellType: 'label', rowIndex: 0, colIndex: 1, rowSpan: 1, colSpan: 1, label: 'SS NUMBER', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'sh3', section: 'header', cellType: 'label', rowIndex: 0, colIndex: 2, rowSpan: 1, colSpan: 1, label: 'WKS WORKED', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'sh4', section: 'header', cellType: 'label', rowIndex: 0, colIndex: 3, rowSpan: 1, colSpan: 1, label: 'INS. EARNINGS', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'sh5', section: 'header', cellType: 'label', rowIndex: 0, colIndex: 4, rowSpan: 1, colSpan: 1, label: 'SS (EE)', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'sh6', section: 'header', cellType: 'label', rowIndex: 0, colIndex: 5, rowSpan: 1, colSpan: 1, label: 'SS (ER)', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'sh7', section: 'header', cellType: 'label', rowIndex: 0, colIndex: 6, rowSpan: 1, colSpan: 1, label: 'TOTAL SS', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'sr1', section: 'employee_record', cellType: 'data', rowIndex: 0, colIndex: 0, rowSpan: 1, colSpan: 1, dataMapKey: 'name', label: '', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'sr2', section: 'employee_record', cellType: 'data', rowIndex: 0, colIndex: 1, rowSpan: 1, colSpan: 1, dataMapKey: 'statutory.taxId', label: '', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'sr3', section: 'employee_record', cellType: 'data', rowIndex: 0, colIndex: 2, rowSpan: 1, colSpan: 1, dataMapKey: 'weeksWorked', label: '', format: 'number', ...DEFAULT_CELL_LAYOUT },
    { id: 'sr4', section: 'employee_record', cellType: 'data', rowIndex: 0, colIndex: 3, rowSpan: 1, colSpan: 1, dataMapKey: 'insurableEarnings.ss', label: '', format: 'currency', ...DEFAULT_CELL_LAYOUT },
    { id: 'sr5', section: 'employee_record', cellType: 'data', rowIndex: 0, colIndex: 4, rowSpan: 1, colSpan: 1, dataMapKey: 'ssDeduction', label: '', format: 'currency', ...DEFAULT_CELL_LAYOUT },
    { id: 'sr6', section: 'employee_record', cellType: 'data', rowIndex: 0, colIndex: 5, rowSpan: 1, colSpan: 1, dataMapKey: 'ssErContribution', label: '', format: 'currency', ...DEFAULT_CELL_LAYOUT },
    { id: 'sr7', section: 'employee_record', cellType: 'data', rowIndex: 0, colIndex: 6, rowSpan: 1, colSpan: 1, dataMapKey: 'ssTotalLiability', label: '', format: 'currency', ...DEFAULT_CELL_LAYOUT },
    { id: 'sf1', section: 'footer', cellType: 'label', rowIndex: 0, colIndex: 0, rowSpan: 1, colSpan: 6, label: 'AGGREGATE TOTALS', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'sf2', section: 'footer', cellType: 'summary', rowIndex: 0, colIndex: 6, rowSpan: 1, colSpan: 1, dataMapKey: 'summary.ssTotalLiability', label: '', format: 'currency', ...DEFAULT_CELL_LAYOUT },
];
const BOE_LEVY_FIELDS: StatutoryFormField[] = [
    { id: 'bh1', section: 'header', cellType: 'label', rowIndex: 0, colIndex: 0, rowSpan: 1, colSpan: 1, label: 'EMPLOYEE NAME', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'bh2', section: 'header', cellType: 'label', rowIndex: 0, colIndex: 1, rowSpan: 1, colSpan: 1, label: 'SSN / TIN', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'bh3', section: 'header', cellType: 'label', rowIndex: 0, colIndex: 2, rowSpan: 1, colSpan: 1, label: 'TOTAL GROSS', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'bh4', section: 'header', cellType: 'label', rowIndex: 0, colIndex: 3, rowSpan: 1, colSpan: 1, label: 'LEVY DEDUCTED', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'bh5', section: 'header', cellType: 'label', rowIndex: 0, colIndex: 4, rowSpan: 1, colSpan: 1, label: 'REMARKS', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'br1', section: 'employee_record', cellType: 'data', rowIndex: 0, colIndex: 0, rowSpan: 1, colSpan: 1, dataMapKey: 'name', label: '', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'br2', section: 'employee_record', cellType: 'data', rowIndex: 0, colIndex: 1, rowSpan: 1, colSpan: 1, dataMapKey: 'statutory.taxId', label: '', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'br3', section: 'employee_record', cellType: 'data', rowIndex: 0, colIndex: 2, rowSpan: 1, colSpan: 1, dataMapKey: 'grossPay', label: '', format: 'currency', ...DEFAULT_CELL_LAYOUT },
    { id: 'br4', section: 'employee_record', cellType: 'data', rowIndex: 0, colIndex: 3, rowSpan: 1, colSpan: 1, dataMapKey: 'elDeduction', label: '', format: 'currency', ...DEFAULT_CELL_LAYOUT },
    { id: 'br5', section: 'employee_record', cellType: 'data', rowIndex: 0, colIndex: 4, rowSpan: 1, colSpan: 1, dataMapKey: 'grossPayBreakdown.publicHolidayPay', label: '', format: 'currency', ...DEFAULT_CELL_LAYOUT },
    { id: 'bf1', section: 'footer', cellType: 'label', rowIndex: 0, colIndex: 0, rowSpan: 1, colSpan: 3, label: 'TOTAL LEVY PAYABLE', format: 'string', ...DEFAULT_CELL_LAYOUT },
    { id: 'bf2', section: 'footer', cellType: 'summary', rowIndex: 0, colIndex: 3, rowSpan: 1, colSpan: 1, dataMapKey: 'summary.elDeduction', label: '', format: 'currency', ...DEFAULT_CELL_LAYOUT },
];

export let MOCK_FORM_TEMPLATES: StatutoryFormTemplate[] = [
    { id: 'ab_mbs_r01a', name: 'MBS R01A Remittance', jurisdiction: 'Antigua and Barbuda', issuingBody: 'Medical Benefits Scheme', officialFormCode: 'R01A', rowCountPerRecord: 1, version: 2, status: 'published', isSystemTemplate: false, fields: MBS_R01A_FIELDS_V2, governanceLog: [{id: 'gov_init_1', actorId: 'u1', action: 'approved', timestamp: '2024-07-01T10:00:00Z', note: 'Initial system blueprint promotion.'}], history: [{ id: 'ab_mbs_r01a_v1', name: 'MBS R01A Remittance', jurisdiction: 'Antigua and Barbuda', issuingBody: 'Medical Benefits Scheme', officialFormCode: 'R01A', rowCountPerRecord: 1, version: 1, status: 'published', isSystemTemplate: false, fields: MBS_R01A_FIELDS_V1, governanceLog: [{id: 'gov_hist_1', actorId: 'u1', action: 'approved', timestamp: '2024-06-15T10:00:00Z', note: 'Legacy weekly gross logic.'}]}]},
    { id: 'ab_ss_remittance', name: 'Social Security Remittance', jurisdiction: 'Antigua and Barbuda', issuingBody: 'Social Security Board', officialFormCode: 'C3', rowCountPerRecord: 1, version: 1, status: 'published', isSystemTemplate: false, fields: SS_REMITTANCE_FIELDS, governanceLog: [{id: 'gov_init_2', actorId: 'u1', action: 'approved', timestamp: '2024-07-01T10:00:00Z', note: 'Initial system blueprint promotion.'}]},
    { id: 'ab_boe_levy', name: 'Education Levy (BOE)', jurisdiction: 'Antigua and Barbuda', issuingBody: 'Board of Education', rowCountPerRecord: 1, version: 1, status: 'published', isSystemTemplate: false, fields: BOE_LEVY_FIELDS, governanceLog: [{id: 'gov_init_3', actorId: 'u1', action: 'approved', timestamp: '2024-07-01T10:00:00Z', note: 'Initial system blueprint promotion.'}]}
];

export let MOCK_ADMIN_USERS: UserAccount[] = [
    { id: 'u1', name: 'Althea Richardson', email: 'althea@starlight.ag', role: 'admin', designation: 'accountant', lastActive: '2024-07-10' }
];

const generateEmployees = (count: number): Employee[] => {
  const employees: Employee[] = [];
  const departments = ['Operations', 'Field Logistics', 'Administration', 'Technical Services'];
  const onboardingStatuses: ('completed' | 'invited' | 'pending_consent' | 'not_invited')[] = ['completed', 'invited', 'pending_consent', 'not_invited'];
  for (let i = 1; i <= count; i++) {
    const isHourly = i % 2 === 0; const hireYear = 2020 + (i % 4); const hireMonth = (i % 12) + 1; const hireDay = (i % 28) + 1; const dobYear = 1980 + (i % 20);
    const emp: Employee = { id: `e${i}`, company_id: 'comp_123', employeeIdentifier: `T-20${i.toString().padStart(2, '0')}`, name: `Placeholder ${i}`, email: `p${i}@starlight.ag`, pin: `${1000 + i}`, status: 'Active', employmentType: isHourly ? 'hourly' : 'salaried', hourlyRate: isHourly ? parseFloat((18.50 + (i * 0.75)).toFixed(2)) : undefined, salary: !isHourly ? 55000 + (i * 1500) : undefined, paySchedule: { frequency: i % 3 === 0 ? 'weekly' : 'monthly', periodEnd: i % 3 === 0 ? 'Saturday' : 'end_of_month' }, workScheduleId: i % 4 === 0 ? 'sched_retail' : 'sched_default', employment: { hireDate: `${hireYear}-${hireMonth.toString().padStart(2, '0')}-${hireDay.toString().padStart(2, '0')}`, department: departments[i % departments.length], isManagement: i % 5 === 0 }, personal: { dob: `${dobYear}-${hireMonth.toString().padStart(2, '0')}-${hireDay.toString().padStart(2, '0')}`, gender: i % 2 === 0 ? 'Male' : 'Female', address: 'St. John\'s, Antigua' }, statutory: { taxId: `AB-T${i.toString().padStart(3, '0')}` }, leave: { vacationBalance: 10 + (i % 5), annualEntitlement: 12 + (i % 3) }, loans: i === 5 ? [{ id: 'loan_1', employeeId: 'e5', amountIssued: 5000, dateIssued: '2024-03-01', reason: 'Emergency Medical Expense', outstandingBalance: 4200, repaymentAmount: 200, interestRate: 0.05 }] : [], timekeepingOnboarding: { status: onboardingStatuses[i % onboardingStatuses.length], onboardedAt: onboardingStatuses[i % onboardingStatuses.length] === 'completed' ? '2024-01-15' : undefined, invitedAt: onboardingStatuses[i % onboardingStatuses.length] === 'invited' ? '2024-06-01' : undefined }, externalMappings: { timeClockId: `T-20${i.toString().padStart(2, '0')}` }};
    if (i <= 10) emp.boundDeviceId = `DEV_ID_${Math.random().toString(36).substring(7).toUpperCase()}`;
    if (i <= 5) emp.currentShift = { id: `shift_${i}`, employeeId: `e${i}`, startTime: new Date(Date.now() - i * 3600 * 1000).toISOString(), siteId: i % 2 === 0 ? 'site_hq' : 'site_north', lastVerifiedAt: new Date().toISOString(), status: 'on_clock', verificationMethod: i % 2 === 0 ? 'personal_gps' : 'kiosk_photo'};
    employees.push(emp);
  }
  return employees;
};

export let MOCK_EMPLOYEES: Employee[] = generateEmployees(30);

export let MOCK_ABSENCES: AbsenceRecord[] = [];

export let MOCK_TIMESHEETS: Timesheet[] = [
    { id: 'ts_1', periodEnd: '2024-07-27', department: 'Field Logistics', project: 'North Sound Marina Expansion', workSite: 'Site B', status: 'draft', entries: [ { employeeId: 'e2', dailyIntervals: [null, { in: '08:00', out: '17:00' }, { in: '08:05', out: '17:03' }, { in: '07:55', out: '16:58' }, { in: '08:00', out: '18:00' }, { in: '08:00', out: '12:00' }, null] }, { employeeId: 'e4', dailyIntervals: [null, { in: '08:15', out: '17:00' }, { in: '08:00', out: '17:00' }, null, { in: '08:00', out: '17:00' }, { in: '08:00', out: '12:30' }, null] }, { employeeId: 'e6', dailyIntervals: [null, { in: '08:00', out: '16:30' }, { in: '08:00', out: '16:30' }, { in: '08:00', out: '16:30' }, { in: '08:00', out: '16:30' }, { in: '08:00', out: '12:00' }, null] }, { employeeId: 'e8', dailyIntervals: [null, { in: '07:30', out: '17:30' }, { in: '07:30', out: '17:30' }, null, null, null, null] }]},
    { id: 'ts_2', periodEnd: '2024-07-27', department: 'Administration', status: 'approved', entries: [ { employeeId: 'e1', dailyIntervals: [null, { in: '09:00', out: '17:00' }, { in: '09:00', out: '17:00' }, { in: '09:00', out: '17:00' }, { in: '09:00', out: '17:00' }, { in: '09:00', out: '16:30' }, null] }, { employeeId: 'e3', dailyIntervals: [null, { in: '09:00', out: '17:00' }, { in: '09:00', out: '17:00' }, { in: '09:00', out: '17:00' }, { in: '09:00', out: '17:00' }, { in: '09:00', out: '17:00' }, null] }, { employeeId: 'e5', dailyIntervals: [null, { in: '09:15', out: '17:00' }, { in: '09:00', out: '17:15' }, { in: '09:00', out: '17:00' }, { in: '09:00', out: '17:00' }, { in: '09:00', out: '17:00' }, null] }, { employeeId: 'e7', dailyIntervals: [null, { in: '09:00', out: '17:00' }, { in: '09:00', out: '17:00' }, null, { in: '09:00', out: '17:00' }, { in: '09:00', out: '17:00' }, null] }]},
    { id: 'ts_3', periodEnd: '2024-07-20', department: 'Technical Services', status: 'submitted', entries: [ { employeeId: 'e9', dailyIntervals: [null, { in: '08:30', out: '17:00' }, { in: '08:30', out: '17:00' }, { in: '08:30', out: '17:00' }, { in: '08:30', out: '17:00' }, { in: '08:30', out: '17:00' }, null] }, { employeeId: 'e10', dailyIntervals: [null, { in: '08:30', out: '17:00' }, { in: '08:30', out: '17:00' }, null, null, null, null] }]}
];
