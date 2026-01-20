
import React, { useState } from 'react';
import { geminiService } from '../services/geminiService';
import type { PayrollRunEmployee, CompanyProfile, AIAuditSummary, AIAuditFinding } from '../types';
import SparklesIcon from './icons/SparklesIcon';
import ShieldCheckIcon from './icons/ShieldCheckIcon';
import BoltIcon from './icons/BoltIcon';
import ExclamationTriangleIcon from './icons/ExclamationTriangleIcon';
import XMarkIcon from './icons/XMarkIcon';
import CheckCircleIcon from './icons/CheckCircleIcon';

interface AIPayrollAuditorProps {
    results: PayrollRunEmployee[];
    company: CompanyProfile;
}

const AIPayrollAuditor: React.FC<AIPayrollAuditorProps> = ({ results, company }) => {
    const [isAuditing, setIsAuditing] = useState(false);
    const [summary, setSummary] = useState<AIAuditSummary | null>(null);
    const [error, setError] = useState<string | null>(null);

    const runAudit = async () => {
        setIsAuditing(true);
        setError(null);
        try {
            const auditResult = await geminiService.auditPayroll(results, company);
            setSummary(auditResult);
        } catch (err) {
            console.error(err);
            setError("The Neural Logic Engine is currently overloaded. Please retry in 60 seconds.");
        } finally {
            setIsAuditing(false);
        }
    };

    return (
        <div className="space-y-6">
            {!summary && !isAuditing && (
                <div className="bg-indigo-600 rounded-[2.5rem] p-10 text-white relative overflow-hidden group shadow-2xl">
                    <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:scale-110 transition-transform duration-1000">
                        <SparklesIcon className="w-48 h-48" />
                    </div>
                    <div className="relative z-10 space-y-6">
                        <div className="flex items-center space-x-4">
                            <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center border border-white/20">
                                <ShieldCheckIcon className="h-8 w-8 text-blue-300" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-black tracking-tight uppercase">AI Financial Integrity Scan</h3>
                                <p className="text-[10px] font-black uppercase text-indigo-200 tracking-widest">Powered by Gemini 3.0 Pro</p>
                            </div>
                        </div>
                        <p className="text-sm text-indigo-100 max-w-lg leading-relaxed font-medium">
                            Execute a forensic deep-scan of your current pay cycle. The logic engine will cross-reference all {results.length} records against Antigua statutory law and detect anomalies before disbursement.
                        </p>
                        <button 
                            onClick={runAudit}
                            className="bg-white text-indigo-600 px-10 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:bg-blue-50 transition-all hover:translate-y-[-2px] active:translate-y-0"
                        >
                            Initiate Integrity Audit
                        </button>
                    </div>
                </div>
            )}

            {isAuditing && (
                <div className="bg-slate-900 rounded-[2.5rem] p-16 text-center text-white space-y-8 animate-in fade-in zoom-in duration-500">
                    <div className="relative w-24 h-24 mx-auto">
                        <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full"></div>
                        <div className="absolute inset-0 border-4 border-t-blue-500 rounded-full animate-spin"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <BoltIcon className="h-8 w-8 text-blue-400 animate-pulse" />
                        </div>
                    </div>
                    <div>
                        <h4 className="text-xl font-black uppercase tracking-widest">Neural Audit in Progress</h4>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mt-2">Parsing Statutory Compliance Vectors...</p>
                    </div>
                    <div className="max-w-xs mx-auto space-y-2">
                        <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-600 animate-progress-indeterminate w-full"></div>
                        </div>
                        <p className="text-[8px] font-black text-slate-600 uppercase">Validating SS Ceiling Caps • Checking MBS Thresholds</p>
                    </div>
                </div>
            )}

            {error && (
                <div className="p-6 bg-red-50 border-2 border-red-100 rounded-3xl flex items-start space-x-4 text-red-600 animate-in shake">
                    <ExclamationTriangleIcon className="h-6 w-6 mt-1" />
                    <div>
                        <p className="text-sm font-black uppercase">Engine Handshake Failed</p>
                        <p className="text-xs font-bold opacity-80 mt-1">{error}</p>
                    </div>
                </div>
            )}

            {summary && (
                <div className="animate-in slide-in-from-bottom-6 duration-700 space-y-8">
                    <div className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-8">
                        <div className="flex items-center space-x-6">
                            <div className="text-center">
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Audit Score</p>
                                <div className={`text-6xl font-black tabular-nums ${summary.score > 90 ? 'text-emerald-500' : 'text-amber-500'}`}>{summary.score}</div>
                            </div>
                            <div className="w-px h-16 bg-slate-100 hidden md:block"></div>
                            <div>
                                <h3 className="text-xl font-black text-slate-800 tracking-tight uppercase">Integrity Report Finalized</h3>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">
                                    {summary.totalFindings} observations detected • {summary.highRiskCount} critical alerts
                                </p>
                            </div>
                        </div>
                        <button 
                            onClick={() => setSummary(null)}
                            className="px-8 py-3 text-[10px] font-black uppercase text-slate-400 hover:text-slate-800"
                        >
                            Reset Audit
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {summary.findings.map(finding => (
                            <div key={finding.id} className={`p-8 rounded-[2.5rem] border-2 bg-white flex flex-col shadow-sm transition-all hover:shadow-xl ${
                                finding.severity === 'high' ? 'border-red-100 ring-4 ring-red-50' : 
                                finding.severity === 'medium' ? 'border-amber-100 ring-4 ring-amber-50' : 
                                'border-slate-50'
                            }`}>
                                <div className="flex justify-between items-start mb-6">
                                    <span className={`text-[8px] font-black uppercase px-3 py-1 rounded-full ${
                                        finding.category === 'compliance' ? 'bg-blue-50 text-blue-600' :
                                        finding.category === 'calculation' ? 'bg-purple-50 text-purple-600' :
                                        'bg-slate-100 text-slate-600'
                                    }`}>
                                        {finding.category}
                                    </span>
                                    {finding.severity === 'high' && <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />}
                                </div>
                                
                                <div className="mb-8 flex-1">
                                    <h4 className="text-sm font-black text-slate-800 mb-2">{finding.employeeName}</h4>
                                    <p className="text-xs text-slate-600 leading-relaxed font-medium">"{finding.message}"</p>
                                </div>

                                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                                    <p className="text-[9px] font-black text-blue-600 uppercase tracking-widest mb-1">Recommended Fix</p>
                                    <p className="text-[11px] text-slate-700 font-bold leading-tight">{finding.recommendation}</p>
                                </div>
                            </div>
                        ))}

                        {summary.findings.length === 0 && (
                            <div className="col-span-full py-20 text-center bg-emerald-50 border-2 border-dashed border-emerald-100 rounded-[3rem]">
                                <CheckCircleIcon className="h-16 w-16 text-emerald-500 mx-auto mb-4" />
                                <h4 className="text-xl font-black text-emerald-900 uppercase">Penny-Perfect Integrity</h4>
                                <p className="text-sm text-emerald-700 font-medium mt-2">Zero logic anomalies detected in this pay cycle.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AIPayrollAuditor;
