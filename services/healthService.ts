import type { CompanyProfile, HealthSnapshot, HealthDomain, SyncState, SecurityLog } from '../types';

export const healthService = {
    /**
     * The core logic engine that converts system states into weighted maturity scores.
     * Ported from QuantitativeSecurityReport logic to be available for continuous polling.
     */
    calculateMaturitySnapshot: (
        company: CompanyProfile, 
        syncState: SyncState, 
        logs: SecurityLog[]
    ): HealthSnapshot => {
        const domains: HealthDomain[] = [
            { key: 'gov', label: 'Governance', weight: 10, score: company.governancePolicySet ? 100 : 40, status: 'optimal' },
            { key: 'iam', label: 'Identity & IAM', weight: 15, score: 40 + (company.requiresDualSignOff ? 30 : 0) + (company.enforceWorkstationPolicy ? 30 : 0), status: 'optimal' },
            { key: 'app', label: 'App Security', weight: 15, score: 60 + ((company.authorizedIPs?.length || 0) > 0 ? 40 : 0), status: 'optimal' },
            { key: 'mob', label: 'Mobile Integrity', weight: 10, score: 40 + (company.timekeepingPolicy?.requirePhotoOnKiosk ? 30 : 0) + (company.timekeepingPolicy?.enablePersonalMobile ? 30 : 0), status: 'optimal' },
            { key: 'dat', label: 'Data Sovereignty', weight: 15, score: 100, status: 'optimal' }, // RAM-only residency is hardcoded system truth
            { key: 'geo', label: 'Geofencing', weight: 10, score: 40 + ((company.geofences?.length || 0) > 0 ? 30 : 0) + (company.activeWindow ? 30 : 0), status: 'optimal' },
            { key: 'inf', label: 'Infrastructure', weight: 10, score: syncState.status === 'online' ? 100 : 60, status: 'optimal' },
            { key: 'log', label: 'Audit / IR', weight: 10, score: logs.length > 0 ? 100 : 40, status: 'optimal' },
            { key: '3rd', label: '3rd Party Trust', weight: 5, score: (company.integrations?.banking || company.integrations?.quickbooks) ? 100 : 70, status: 'optimal' }
        ];

        // Update statuses based on scores
        domains.forEach(d => {
            if (d.score >= 90) d.status = 'optimal';
            else if (d.score >= 70) d.status = 'nominal';
            else if (d.score >= 50) d.status = 'degraded';
            else d.status = 'critical';
        });

        const totalWeighted = domains.reduce((acc, d) => acc + (d.score * (d.weight / 100)), 0);

        let level = 'Sovereign / Elite';
        if (totalWeighted < 60) level = 'Early MVP / At Risk';
        else if (totalWeighted < 75) level = 'Standard SMB';
        else if (totalWeighted < 90) level = 'Enterprise Grade';

        return {
            id: `snapshot_${Date.now()}`,
            timestamp: new Date().toISOString(),
            totalScore: totalWeighted,
            domains,
            integrityLevel: level
        };
    }
};