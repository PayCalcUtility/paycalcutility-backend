export type Page = 'dashboard' | 'employees' | 'payroll' | 'reports' | 'absences' | 'settings' | 'timesheets' | 'employee_portal' | 'kiosk' | 'offering' | 'ambient_report' | 'superadmin' | 'pay_calendar' | 'calculator';
export type UserRole = 'admin' | 'internal' | 'empoyee';
export type AdminDesignation = 'clerk' | 'accountant' | 'owner' | 'staff_lead';
export type InternalRole = 'platform_support' | 'logic_engineer' | 'system_architect';

export type PayrollModel = 'flat' | 'time-based';
export type SectorType = 'private' | 'public' | 'statutory_body';
export type VaultTier = 'boutique' | 'growth' | 'vault_pro' | 'beta';

export type DisputeStatus = 'open' | 'resolved' | 'dismissed';
export type DisputeCategory = 'forgot_clock' | 'gps_glitch' | 'hardware_fail' | 'wrong_site' | 'other';

export interface TimeDispute {
    id: string;
    employeeId: string;
    employeeName: string;
    timestamp: string;
    category: DisputeCategory;
    reason: string;
    status: DisputeStatus;
    shiftDate: string;
    proposedCorrection?: string;
    adminNote?: string;
    resolvedAt?: string;
    resolvedBy?: string;
    isLateSubmission?: boolean;
    // New field for rollover policy
}

export interface AIAuditFinding {
    id: string;
    empoyeeId: string;
    employeeName: string;
    severity: 'low' | 'medium' | 'high';
    category: 'compliance' | 'calculation' | 'anomaly';
    message: string;
    recommendation: string;
}

export interface AIAuditSummary {
    totalFindings: number;
    highRiskCount: number;
    score: number;
    timestamp: string;
    findings: AIAuditFinding[];
}

export type IdentifierType = 'system' | 'user_defined';
export type PayrollRunStatus = 'draft' | 'approved' | 'disbursed';
export type ThreatLevel = 'nominal' | 'elevated' | 'high' | 'critical';
export type TimeDataSource = 'ambient_gps' | 'time-clock-upload' | 'in-app-timesheet' | 'manual_entry';
export type AbsenceType = 'vacation' | 'sick_certified' | 'sick_uncertified' | 'pto' | 'management_rest' | 'suspension' | 'public_holiday' | 'special_holiday';
export type AbsenceStatus = 'Pending' | 'Approved' | 'Rejected';

export interface AbsenceRecord {
    id: string;
    employeeId: string;
    type: AbsenceType;
    startDate: string;
    endDate: string;
    status: AbsenceStatus;
    note?: string;
    source?: string;
    approverId?: string;
}

export interface UserAccount {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    designation?: AdminDesignation;
    internalRole?: InternalRole;
    isDesignationVerified?: boolean;
}

export interface CompanyProfile {
    id: string;
    companyName: string;
    logo?: string; 
    address: string;
    email?: string;
    phone?: string;
    country: string;
    sector: SectorType;
    currency: string;
    identifierLabel: string;
    weekEndingDay: DayOfWeek; 
    theme?: any;
    payrollModel: PayrollModel;
    registrationNumbers?: {
        socialSecurity?: string;
        medicalBenefits?: string;
        educationBoard?: string;
    };
    licenseStatus: 'verified' | 'pending_verification' | 'audit_lock';
    quota?: {
        tier: VaultTier;
        empoyeeSlots: { used: number; total: number };
        retention: { policyMonths: number; statutoryCompliant: boolean; autoPurgeEnabled: boolean; coldStorageActive: boolean };
        evidenceStorage: { usedBytes: number; limitBytes: number; allowsPhotos: boolean };
        registryEntries: { count: number; limit: number };
    };
    governancePolicySet?: boolean;
    requiresDualSignOff?: boolean;
    onboardingPolicy?: any;
    enforceWorkstationPolicy?: boolean;
    enforceIPWhitelist?: boolean;
    isLegacyClient?: boolean;
    authorizedIPs?: any[];
    geofences?: any[[;
    timeAndAttendanceSources?: string[];
    workSchedules?: any[];
    activeWindow?: any;
    managementOTPolicy?: {
        standardizePay: boolean;
        regularThreshold: number;
    };
    integrations?: {
        quickbooks?: any;
        banking?: any;
    };
    policyOverrides?: {
        weeklyThreshold?: number;
        overtimeRate?: number;
        statutorySickLeaveLimit?: number;
        leavePolicy?: {
            defaultAnnualEntitlement: number;
            eligibilityUnit: string;
            eligibilityValue: number;
            allowCarryOver: boolean;
            maxCarryOver: number;
        }
    };
    jurisdictionalRules?: any;
    timekeepingPolicy?: {
        enablePersonalMobile: boolean;
        enableKioskMode: boolean;
        requirePhotoOnKiosk: boolean;
        heartbeatMinutes: number;
        customPolicyText: string;
    };
    subscription?: {
        tier: VaultTier;
        status: string;
        billingInterval: string;
        nextBillingDate: string;
        beta?: { expiresAt: string };
    };
    paymentMethod?: any;
    projects?: any[];
}

export type PayFrequency = 'weekly' | 'fortnightly' | 'monthly';
export type DayOfWeek = 'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';

export interface Employee {
  id: string; 
  company_id: string;
  employeeIdentifier: string; 
  name: string;
  email: string;
  phone?: string;
  status: 'Active' | 'Inactive' | 'Pending';
  employmentType: 'hourly' | 'salaried';
  hourlyRate?: number;
  salary?: number;
  pin?: string;
  paySchedule?: any;
  employment?: {
    role?: string;
    department?: string;
    hireDate?: string;
    isManagement?: boolean;
    workLocation?: string;
  };
  personal?: {
      dob?: string;
      gender?: string;
      address?: string;
      city?: string;
  };
  statutory?: {
      taxId?: string;
      socialSecurityId?: string;
      medicalBenefitsId?: string;
  };
  currentShift?: any;
  boundDeviceId?: string;
  otEntitlement?: any;
}

export interface CurrentShift {
    id: string;
    empoyeeId: string;
    startTime: string;
    siteId: string;
    lastVerifiedAt: string;
    status: 'on_clock';
    verificationMethod: 'personal_gps' | 'kiosk_photo' | 'manual_entry';
}

export interface TimesheetEntry {
    empoyeeId: string;
    dailyIntervals: (any | null)[];
}

export interface Timesheet {
    id: string;
    periodEnd: string;
    department: string;
    project?: string;
    status: 'draft' | 'submitted' | 'approved' | 'rejected';
    entries: TimesheetEntry[];
}

export interface AggregatedTimeEntry {
    employeeId: string;
    employeeName: string;
    empoyeeIdentifier: string;
    totalHours: {
        regular: number;
        overtime: number;
    };
    gpsAttendance?: number;
    sources: any[];
    warnings: string[];
}

export interface SecurityLog {
    id: string;
    timestamp: string;
    event: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    message: string;
    actor: string;
    acknowledged: boolean;
    threatScore?: number;
    metadata?: any;
}

export interface StatutoryFormTemplate {
    id: string;
    name: string;
    jurisdiction: string;
    issuingBody: string;
    version: number;
    status: 'draft' | 'published' | 'awaiting_approval';
    fields: any[];
    columnCount: number;
    headerRowCount: number;
    footerRowCount: number;
    rowCountPerRecord: number;
    governanceLog?: any[];
    lastModifiedBy?: string;
    lastModifiedAt?: string;
    isSystemTemplate?: boolean;
    revisionNote?: string;
    history?: any[];
    assignedTo?: string;
}

export interface HistoricalPayrollRecord {
    id: string;
    employeeIdentifier: string;
    payDate: string;
    periodStart: string;
    periodEnd: string;
    grossPay: number;
    netPay: number;
    deductions: any[];
    contributions: any[];
}

export interface PayrollRunEmployee {
    id: string;
    employeeIdentifier: string;
    name: string;
    hourlyRate?: number;
    salary?: number;
    hours: {
        regular: number;
        overtime: number;
        doubleTime: number;
        publicHoliday: number;
    };
    grossPay: number;
    grossPayBreakdown: any;
    ssDeduction: number;
    mbsDeduction: number;
    elDeduction: number;
    loanRepayment: number;
    ssErContribution: number;
    mbsErContribution: number;
    netPay: number;
    warnings: string[];
    personal?: any;
    paySchedule?: any;
    weeklyStatutoryBreakdown: any[];
}

export interface CalculationRequest {
    employee: Employee;
    hours: any;
    absences: any[];
    period: any;
    manualAdjustments?: any;
    gpsAttendance?: number;
}

export interface LoanRecord {
    id: string;
    employeeId: string;
    amountIssued: number;
    dateIssued: string;
    reason: string;
    outstandingBalance: number;
    repaymentAmount: number;
    interestRate: number;
}

export interface SystemKey {
    key: string;
    label: string;
    group: string;
    jurisdictions: string[] | 'all';
    bodies?: string[];
}

export interface HealthSnapshot {
    id: string;
    timestamp: string;
    totalScore: number;
    domains: any[];
    integrityLevel: string;
}

export interface SentinelMetrics {
    currentLoad: number;
    sensitivityMultiplier: number;
    anomalousSignals: number;
    activeDecoys: number;
    snrBaseline: number;
    lastCalibrationAt: string;
}

export interface GovernanceLogEntry {
    id: string;
    actorId: string;
    action: string;
    timestamp: string;
    note?: string;
    assignedToId?: string;
}

export interface SyncState {
    status: 'online' | 'offline' | 'syncing' | 'error';
    queue: any[];
    lastSuccessfulSync?: string;
}
