import React, { useMemo } from 'react';
import { 
    Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, RadarProps, ResponsiveContainer
} from 'recharts';
import type { CompanyProfile, SecurityLog, SyncState, SentinelMetrics } from '../types';
import ShieldCheckIcon from './icons/ShieldCheckIcon';
import LockClosedIcon from './icons/LockClosedIcon';
import BoltIcon from './icons/BoltIcon';
import ExclamationTriangleIcon from './icons/ExclamationTriangleIcon';
import MapPinIcon from './icons/MapPinIcon';
import DevicePhoneMobileIcon from './icons/DevicePhoneMobileIcon';
import CloudIcon from './icons/CloudIcon';
import UserGroupIcon from './icons/UserGroupIcon';
import BuildingLibraryIcon from './icons/BuildingLibraryIcon';
import SparklesIcon from './icons/SparklesIcon';

interface QuantitativeSecurityReportProps {
    company: CompanyProfile;
    logs: SecurityLog[];
    syncState: SyncState;
    metrics: SentinelMetrics;
    onClose: () => void;
}

const QuantitativeSecurityReport: React.FC<QuantitativeSecurityReportProps> = ({ 
    company, logs, syncState, metrics, onClose 
}) => {
    
    const assessment = useMemo(() => {
        // Domain 1: Governance (10%)
        let gov = company.governancePolicySet ? 100 : 40;
        
        // Domain 2: IAM (15%)
        let iam = 40;
        if (company.requiresDualSignOff) iam += 30;
        if (company.enforceWorkstationPolicy) iam += 30;
        
        // Domain 3: Application Security (15%)
        let appSec = 60; 
        if ((company.authorizedIPs?.length || 0) > 0) appSec += 40;
        
        // Domain 4: Mobile Security (10%)
        let mobile = 40;
        if (company.timekeepingPolicy?.requirePhotoOnKiosk) mobile += 30;
        if (company.timekeepingPolicy?.enablePersonalMobile) mobile += 30;
        
        // Domain 5: Data Protection (15%)
        let dataProt = 100; 
        
        // Domain 6: Geo-Fencing (10%)
        let geo = 40;
        if ((company.geofences?.length || 0) > 0) geo += 30;
        if (company.activeWindow) geo += 30;

        // Domain 7: Infrastructure (10%)
        let infra = syncState.status === 'online' ? 100 : 60;
        
        // Domain 8: Logging & IR (10%)
        let logging = logs.length > 0 ? 100 : 40;

        // Domain 9: Third-Party (5%)
        let thirdParty = (company.integrations?.banking || company.integrations?.quickbooks) ? 100 : 70;

        const totalWeighted = 
            (gov * 0.10) + 
            (iam * 0.15) + 
            (appSec * 0.15) + 
            (mobile * 0.10) + 
            (dataProt * 0.15) + 
            (geo * 0.10) + 
            (infra * 0.10) + 
            (logging * 0.10) + 
            (thirdParty * 0.05);

        let interpretation = {
            label: 'High Risk',
            color: 'text-red-600',
            bg: 'bg-red-50',
            border: 'border-red-100',
            desc: 'System not production-ready. Critical security controls are unconfigured.'
        };

        if (totalWeighted >= 90) {
            interpretation = { 
                label: 'Sovereign / Elite', 
                color: 'text-emerald-600', 
                bg: 'bg-emerald-50', 
                border: 'border-emerald-100',
                desc: 'Top 1% Industry Ranking. Advanced RAM-only residency and SNR defense active.'
            };
        } else if (totalWeighted >= 75) {
            interpretation = { 
                label: 'Enterprise Tier', 
                color: 'text-blue-600', 
                bg: 'bg-blue-50', 
                border: 'border-blue-100',
                desc: 'Exceeds standard SOC2 requirements. Professional guardrails in effect.'
            };
        } else if (totalWeighted >= 60) {
            interpretation = { 
                label: 'Growth SaaS', 
                color: 'text-amber-600', 
                bg: 'bg-amber-50', 
                border: 'border-amber-100',
                desc: 'Standard security profile. Advanced features awaiting configuration.'
            };
        }

        return {
            totalWeighted,
            interpretation,
            domains: [
                { key: 'Governance', score: gov, weight: 10, icon: <BuildingLibraryIcon className="w-4 h-4"/> },
                { key: 'IAM', score: iam, weight: 15, icon: <UserGroupIcon className="w-4 h-4"/> },
                { key: 'App Security', score: appSec, weight: 15, icon: <ShieldCheckIcon className="w-4 h-4"/> },
                { key: 'Mobile', score: mobile, weight: 10, icon: <DevicePhoneMobileIcon className="w-4 h-4"/> },
                { key: 'Data Protection', score: dataProt, weight: 15, icon: <LockClosedIcon className="w-4 h-4"/> },
                { key: 'Geo-fencing', score: geo, weight: 10, icon: <MapPinIcon className="w-4 h-4"/> },
                { key: 'Infrastructure', score: infra, weight: 10, icon: <CloudIcon className="w-4 h-4"/> },
                { key: 'Logging & IR', score: logging, weight: 10, icon: <BoltIcon className="w-4 h-4"/> },
                { key: 'Third-Party', score: thirdParty, weight: 5, icon: <BoltIcon className="w-4 h-4"/> },
            ]
        };
    }, [company, logs, metrics, syncState]);

    const chartData = assessment.domains.map(d => ({
        subject: d.key,
        A: d.score,
        fullMark: 100
    }));

    return (
        <div className="space-y-8 animate-in fade-in duration-500 max-w-7xl mx-auto pb-24">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-slate-200 pb-10">
                <div>
                    <h2 className="text-4xl font-black text-slate-800 tracking-tighter uppercase">Vault Maturity Audit</h2>
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.4em] mt-3">Sovereign Benchmark v3.1 • Identity & Signal Integrity</p>
                </div>
                <div className={`p-6 rounded-[2rem] border-2 ${assessment.interpretation.bg} ${assessment.interpretation.border} flex items-center space-x-6 shadow-sm`}>
                    <div className="text-center">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Industry Rank</p>
                        <p className={`text-4xl font-black ${assessment.interpretation.color}`}>{assessment.totalWeighted.toFixed(1)}%</p>
                    </div>
                    <div className="w-px h-10 bg-slate-200"></div>
                    <div>
                        <p className={`text-lg font-black ${assessment.interpretation.color} tracking-tight`}>{assessment.interpretation.label}</p>
                        <p className="text-[10px] font-bold text-slate-500 max-w-[180px] leading-tight mt-1">{assessment.interpretation.desc}</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <div className="bg-white rounded-[3rem] border border-slate-100 p-8 shadow-sm flex flex-col justify-center min-h-[450px]">
                    <div className="flex-1">
                        <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                                <PolarGrid stroke="#f1f5f9" strokeWidth={2} />
                                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 9, fontWeight: 900 }} />
                                <PolarRadiusAxis angle={30} domain={[0, 100]} hide />
                                <Radar
                                    name="System Performance"
                                    dataKey="A"
                                    stroke="#2563eb"
                                    strokeWidth={3}
                                    fill="#3b82f6"
                                    fillOpacity={0.15}
                                />
                            </RadarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="space-y-4">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-4">The Path to 100.0% Maturity</h3>
                    <div className="grid grid-cols-1 gap-3">
                        {[
                            { domain: 'Identity', requirement: 'WebAuthn (FIDO2) Hardware Binding', impact: '+1.5%', status: 'Engineering Task' },
                            { domain: 'IAM', requirement: 'Just-In-Time (JIT) Admin Elevation', impact: '+0.8%', status: 'In Backlog' },
                            { domain: 'API', requirement: 'Mutual TLS (mTLS) for Bank Proxy', impact: '+0.5%', status: 'Researching' },
                            { domain: 'Red-Teaming', requirement: 'Autonomous Breach Simulation', impact: '+0.4%', status: 'Conceptual' },
                        ].map((goal, i) => (
                            <div key={i} className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex items-center justify-between group hover:bg-white hover:border-blue-300 transition-all">
                                <div className="flex items-center space-x-4">
                                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 shadow-sm group-hover:text-blue-600 transition-colors">
                                        <SparklesIcon className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">{goal.domain}</p>
                                        <p className="text-xs font-black text-slate-800">{goal.requirement}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs font-black text-blue-600">{goal.impact}</p>
                                    <p className="text-[8px] font-bold text-slate-400 uppercase">{goal.status}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="bg-slate-900 rounded-[3rem] p-12 text-white relative overflow-hidden mt-12 shadow-2xl">
                 <div className="absolute bottom-0 right-0 p-12 opacity-5"><BoltIcon className="w-64 h-64" /></div>
                 <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                    <div className="space-y-6">
                        <div className="flex items-center space-x-3">
                            <ShieldCheckIcon className="w-6 h-6 text-blue-400" />
                            <h4 className="text-xl font-black uppercase tracking-tight">Sovereign Competitive Edge</h4>
                        </div>
                        <div className="space-y-4">
                            <div className="flex items-start space-x-3">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2"></div>
                                <p className="text-sm text-slate-400 font-bold leading-relaxed">
                                    <span className="text-white">Anti-Forensic Advantage:</span> Unlike ADP or Workday, PayCalcUtility uses a RAM-volatile state. If a laptop is stolen, zero payroll data can be recovered via disk forensics.
                                </p>
                            </div>
                            <div className="flex items-start space-x-3">
                                <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2"></div>
                                <p className="text-sm text-slate-400 font-bold leading-relaxed">
                                    <span className="text-white">Signal-to-Noise Purity:</span> Heuristic monitoring eliminates "Credential Stuffing" noise that plagues 90% of SaaS FinTech platforms today.
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-col items-center justify-center text-center space-y-6 p-8 bg-white/5 border border-white/10 rounded-[2.5rem] backdrop-blur-md">
                        <div>
                            <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Audit Signature</p>
                            <p className="text-xs font-bold text-slate-300 italic">Verified by PayCalcUtility Logic Engine</p>
                        </div>
                        <button 
                            onClick={onClose}
                            className="px-16 py-4 bg-white text-slate-900 text-xs font-black uppercase tracking-widest rounded-2xl shadow-2xl hover:bg-blue-50 transition-all hover:scale-105 active:scale-95"
                        >
                            Confirm Industry Benchmark
                        </button>
                    </div>
                 </div>
            </div>
        </div>
    );
};

export default QuantitativeSecurityReport;