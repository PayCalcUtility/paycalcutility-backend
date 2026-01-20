import React, { useState, useEffect, useMemo } from 'react';
import { healthService } from '../services/healthService';
import type { CompanyProfile, SyncState, SecurityLog, HealthSnapshot } from '../types';
import ShieldCheckIcon from './icons/ShieldCheckIcon';
import BoltIcon from './icons/BoltIcon';
import ClockIcon from './icons/ClockIcon';
import SparklesIcon from './icons/SparklesIcon';
import LockClosedIcon from './icons/LockClosedIcon';
import ArrowTrendingUpIcon from './icons/ArrowTrendingUpIcon';

interface SystemHealthMonitorProps {
    company: CompanyProfile;
    syncState: SyncState;
    logs: SecurityLog[];
}

const SystemHealthMonitor: React.FC<SystemHealthMonitorProps> = ({ company, syncState, logs }) => {
    const [history, setHistory] = useState<HealthSnapshot[]>([]);
    
    // Calculate current snapshot
    const current = useMemo(() => 
        healthService.calculateMaturitySnapshot(company, syncState, logs),
    [company, syncState, logs]);

    // Track historical drift
    useEffect(() => {
        setHistory(prev => {
            const next = [current, ...prev].slice(0, 10);
            return next;
        });
    }, [current.totalScore]); // Only add if score changes

    const getStatusColor = (status: string) => {
        switch(status) {
            case 'optimal': return 'text-emerald-500 bg-emerald-50 border-emerald-100';
            case 'nominal': return 'text-blue-500 bg-blue-50 border-blue-100';
            case 'degraded': return 'text-amber-500 bg-amber-50 border-amber-100';
            case 'critical': return 'text-red-500 bg-red-50 border-red-100';
            default: return 'text-slate-400 bg-slate-50 border-slate-100';
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* PULSE HEADER */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-slate-900 rounded-[3rem] p-10 text-white relative overflow-hidden flex flex-col justify-between min-h-[320px]">
                    <div className="absolute top-0 right-0 p-12 opacity-5">
                        <BoltIcon className="w-64 h-64" />
                    </div>
                    
                    <div className="relative z-10 flex justify-between items-start">
                        <div>
                            <div className="flex items-center space-x-3 mb-2">
                                <div className="w-3 h-3 bg-emerald-500 rounded-full animate-ping"></div>
                                <h3 className="text-xl font-black uppercase tracking-widest">Integrity Pulse</h3>
                            </div>
                            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Continuous Governance Audit v3.1</p>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.3em] mb-1">Maturity Index</p>
                            <p className="text-6xl font-black tabular-nums tracking-tighter">{current.totalScore.toFixed(1)}%</p>
                        </div>
                    </div>

                    <div className="relative z-10 flex items-center space-x-6 bg-white/5 border border-white/10 p-6 rounded-[2rem] backdrop-blur-md">
                        <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-xl">
                            <ShieldCheckIcon className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <p className="text-sm font-black tracking-tight">{current.integrityLevel}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase mt-1 leading-relaxed">
                                {current.totalScore >= 95 ? 'Terminal Sovereignty Active. System satisfies all Caribbean FinTech logic standards.' : 'Security Hardening ongoing. Resolve degraded domains to hit 95% threshold.'}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-[3rem] p-8 border border-slate-100 shadow-sm flex flex-col">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Maturity Drift (Recent)</h4>
                    <div className="flex-1 space-y-3 overflow-y-auto pr-2 custom-scrollbar">
                        {history.map((snap, i) => (
                            <div key={snap.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl group transition-all hover:bg-slate-100">
                                <div className="flex items-center space-x-3">
                                    <ClockIcon className="w-4 h-4 text-slate-300" />
                                    <p className="text-[10px] font-bold text-slate-500 uppercase">{new Date(snap.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <p className="text-sm font-black text-slate-800">{snap.totalScore.toFixed(1)}%</p>
                                    {i < history.length - 1 && (
                                        snap.totalScore >= history[i+1].totalScore ? 
                                        <ArrowTrendingUpIcon className="w-3 h-3 text-emerald-500" /> : 
                                        <div className="w-3 h-3 border-b-2 border-red-500 rotate-45" />
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                    <button className="mt-6 w-full py-4 bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest rounded-xl hover:bg-blue-600 transition-all shadow-lg">
                        Export Audit CSV
                    </button>
                </div>
            </div>

            {/* WEIGHTED DOMAINS GRID */}
            <div className="space-y-6">
                <div className="flex items-center justify-between px-4">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Weighted Capability Stack</h4>
                    <div className="flex space-x-4">
                        {['optimal', 'nominal', 'degraded', 'critical'].map(s => (
                            <div key={s} className="flex items-center space-x-1.5">
                                <div className={`w-1.5 h-1.5 rounded-full ${s === 'optimal' ? 'bg-emerald-500' : s === 'nominal' ? 'bg-blue-500' : s === 'degraded' ? 'bg-amber-500' : 'bg-red-500'}`}></div>
                                <span className="text-[8px] font-black uppercase text-slate-400">{s}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {current.domains.map(domain => (
                        <div key={domain.key} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm group hover:border-blue-400 transition-all flex flex-col justify-between">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{domain.label}</p>
                                    <div className={`px-2 py-0.5 rounded-md border text-[8px] font-black uppercase inline-block ${getStatusColor(domain.status)}`}>
                                        {domain.status}
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-black text-slate-800">{domain.score}%</p>
                                    <p className="text-[8px] font-bold text-slate-400 uppercase italic">Weight: {domain.weight}%</p>
                                </div>
                            </div>
                            
                            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-2">
                                <div 
                                    className={`h-full transition-all duration-1000 ${
                                        domain.status === 'optimal' ? 'bg-emerald-500' : 
                                        domain.status === 'nominal' ? 'bg-blue-500' : 
                                        domain.status === 'degraded' ? 'bg-amber-500' : 'bg-red-500'
                                    }`}
                                    style={{ width: `${domain.score}%` }}
                                ></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* ADVERSARIAL DRILLDOWN */}
            <div className="bg-indigo-50 border border-indigo-100 rounded-[3rem] p-10 flex flex-col md:flex-row items-center justify-between gap-10 overflow-hidden relative group">
                <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 group-hover:scale-125 transition-transform duration-700">
                    <SparklesIcon className="w-48 h-48 text-indigo-400" />
                </div>
                <div className="relative z-10 flex-1">
                    <div className="flex items-center space-x-3 mb-4">
                        <LockClosedIcon className="w-6 h-6 text-indigo-600" />
                        <h4 className="text-xl font-black uppercase text-indigo-900 tracking-tight">Active Adversarial Defense</h4>
                    </div>
                    <p className="text-indigo-700 text-sm font-medium leading-relaxed max-w-lg">
                        The integrity pulse accounts for Signal-to-Noise Ratio (SNR). When system load is high, sensitivity triggers automatically scale by 2.2x to identify credential-stuffing patterns amidst legitimate traffic.
                    </p>
                </div>
                <div className="relative z-10 bg-white p-8 rounded-[2rem] shadow-xl border border-indigo-100 min-w-[240px] text-center">
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">Defense Status</p>
                    <p className="text-2xl font-black text-indigo-900 uppercase tracking-tighter">Hardened</p>
                    <div className="mt-4 flex items-center justify-center space-x-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                        <span className="text-[9px] font-bold text-slate-500 uppercase">Heuristics Active</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SystemHealthMonitor;