import { PaySchedule } from '../types';

export const formatPaySchedule = (schedule: PaySchedule): string => {
    const freq = schedule.frequency.charAt(0).toUpperCase() + schedule.frequency.slice(1);
    let end = '';
    if (schedule.periodEnd === 'end_of_month') {
        end = 'End of Month';
    } else if (typeof schedule.periodEnd === 'number') {
        const s = String(schedule.periodEnd);
        if (s.endsWith('1') && s !== '11') end = `${s}st`;
        else if (s.endsWith('2') && s !== '12') end = `${s}nd`;
        else if (s.endsWith('3') && s !== '13') end = `${s}rd`;
        else end = `${s}th`;
    } else {
        end = schedule.periodEnd;
    }
    return `${freq} (ends ${end})`;
};

export const getInitials = (name: string = ''): string => {
    const parts = name.split(' ').filter(Boolean);
    if (parts.length === 0) return '?';
    const first = parts[0]?.[0] || '';
    const last = parts.length > 1 ? parts[parts.length - 1]?.[0] : '';
    return `${first}${last}`.toUpperCase();
};

export const getCompanyInitials = (name?: string): string => {
    if (!name || name.trim().length === 0) return 'P';
    return name.trim()[0].toUpperCase();
};

/**
 * Compliance Utility: Mask sensitive PII
 * e.g., 123-456-789 -> ******-789
 */
export const maskSensitiveData = (val: string, visibleChars: number = 4): string => {
  if (!val || val === 'N/A') return val;
  const cleanVal = val.toString();
  if (cleanVal.length <= visibleChars) return '••••';
  const visible = cleanVal.slice(-visibleChars);
  return '•'.repeat(cleanVal.length - visibleChars) + visible;
};