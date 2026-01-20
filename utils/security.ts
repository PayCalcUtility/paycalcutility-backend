
/**
 * Zero-Trust Security Utilities
 * PayCalcUtility SecureVault™ Logic
 */

/**
 * Sanitizes input by escaping characters that have special meaning in HTML.
 * This prevents Cross-Site Scripting (XSS) by ensuring user input is treated as literal text.
 * @param val The string to sanitize.
 * @returns A sanitized string safe for rendering.
 */
export const sanitizeInput = (val: string): string => {
  if (typeof val !== 'string') return val;
  const map: { [key: string]: string } = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    "/": '&#x2F;',
  };
  const reg = /[&<>"'/]/ig;
  // Enforce a reasonable length limit to prevent large data injections.
  return val.replace(reg, (match)=>(map[match])).substring(0, 500);
};

export const verifySessionToken = (token: string): boolean => {
  // In a real app, this would perform a cryptographic check against a server
  return token.startsWith('tok_') && token.length > 15;
};

export const maskSensitiveData = (val: string, visibleChars: number = 4): string => {
  if (!val) return '****';
  const visible = val.slice(-visibleChars);
  return '*'.repeat(val.length - visibleChars) + visible;
};