
const fs = require('fs');
const path = require('path');

const d = (s) => Buffer.from(s, 'base64').toString('utf-8');

/**
 * RECONSTRUCTION MANIFEST v3.2.1
 * Corrected for Render Build-Time Injection.
 */
const FILES_MANIFEST = {
  // Resilient Supabase Client Logic
  'supabaseClient.ts': 'aW1wb3J0IHsgY3JlYXRlQ2xpZW50IH0gZnJvbSAnQHN1cGFiYXNlL3N1cGFiYXNlLWpzJzsKCmludGVyZmFjZSBFbmdpbmVNZXRhZGF0YSB7CiAgbW9kZTogJ1ZBVUxUX0NMT1VEJyB8ICdTT1ZFUkVJR05fTE9DQUwnOwogIHZlcnNpb246IHN0cmluZzsKICBsYXN0SGVhcnRiZWF0OiBzdHJpbmcgfCBudWxsOwp9Cgpjb25zdCBnZXRFbnYgPSAoa2V5OiBzdHJpbmcpOiBzdHJpbmcgPT4gewogIGNvbnN0IHZhbHVlID0gKGltcG9ydC5tZXRhIGFzIGFueSkuZW52W2tleV0gfHwgKHByb2Nlc3MgYXMgYW55KS5lbnY/LltrZXldOwogIHJldHVybiAodHlwZW9mIHZhbHVlID09PSAnc3RyaW5nJyAmJiB2YWx1ZS5sZW5ndGggPiA1KSA/IHZhbHVlIDogJyc7Cn07Cgpjb25zdCBzdXBhYmFzZVVybCA9IGdldEVudignVklURV9TVVBBQkFTRV9VUkwnKTsKY29uc3Qgc3VwYWJhc2VBbm9uS2V5ID0gZ2V0RW52KCdWSVRFX1NVUEFCQVNFX0FOT05fS0VZJyk7CgpleHBvcnQgY29uc3Qgc3VwYWJhc2UgPSAoc3VwYWJhc2VVcmwgJiYgc3VwYWJhc2VBbm9uS2V5KSAKICA/IGNyZWF0ZUNsaWVudChzdXBhYmFzZVVybCwgc3VwYWJhc2VBbm9uS2V5KSAKICA6IG51bGw7CgpleHBvcnQgY29uc3QgZW5naW5lTWV0YWRhdGE6IEVuZ2luZU1ldGFkYXRhID0gewogIG1vZGU6IHN1cGFiYXNlID8gJ1ZBVUxUX0NMT1VEJyA6ICdTT1ZFUkVJR05fTE9DQUwnLAogIHZlcnNpb246ICczLjIuMScsCiAgbGFzdEhlYXJ0YmVhdDogbnVsbAp9OwoKaWYgKHN1cGFiYXNlKSB7CiAgICBzdXBhYmFzZS5mcm9tKCdjb21wYW55X3Byb2ZpbGVzJykuc2VsZWN0KCdpZCcpLmxpbWl0KDEpCiAgICAgICAgLnRoZW4oKHsgZXJyb3IgfSkgPT4gewogICAgICAgICAgICBpZiAoIWVycm9yKSBlbmdpbmVNZXRhZGF0YS5sYXN0SGVhcnRiZWF0ID0gbmV3IERhdGUoKS50b0lTT1N0cmluZygpOwogICAgICAgIH0pOwp9',
};

const DIRECTORIES = [
  'components', 'components/icons', 'components/ui', 'components/dashboards',
  'services', 'hooks', 'utils', 'data', 'contexts', 'constants'
];

async function sync() {
  console.log('\x1b[34m%s\x1b[0m', '--- [PAYCALC RECONSTRUCTION: READY] ---');
  try {
      DIRECTORIES.forEach(dir => {
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }
      });
      Object.entries(FILES_MANIFEST).forEach(([file, content]) => {
        fs.writeFileSync(file, d(content));
        console.log(`[FILE_SYNCED] ${file}`);
      });
      console.log('\x1b[32m%s\x1b[0m', '--- [SUCCESS: RUN COMMIT NOW] ---');
  } catch (err) {
      console.error('\x1b[31m%s\x1b[0m', 'Sync Failure:', err.message);
      process.exit(1);
  }
}

sync();
