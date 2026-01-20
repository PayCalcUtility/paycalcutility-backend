import React, { useState } from 'react';
import type { OnboardingPolicy, ApproverCriteria } from '../types';
import XMarkIcon from './icons/XMarkIcon';
import PlusIcon from './icons/PlusIcon';
import ShieldCheckIcon from './icons/ShieldCheckIcon';
import UserGroupIcon from './icons/UserGroupIcon';
import TrashIcon from './icons/TrashIcon';
import InfoIcon from './icons/InfoIcon';

interface OnboardingGovernanceModalProps {
    policy?: OnboardingPolicy;
    onSave: (policy: OnboardingPolicy) => void;
    onClose: () => void;
    companyName: string;
}

const OnboardingGovernanceModal: React.FC<OnboardingGovernanceModalProps> = ({ policy, onSave, onClose, companyName }) => {
    const [requiresApproval, setRequiresApproval] = useState(policy?.requiresApproval ?? true);
    const [approverDefinitions, setApproverDefinitions] = useState(policy?.approverDefinitions || []);

    const addDefinition = () => {
        setApproverDefinitions([...approverDefinitions, { 
            id: `def_${Date.now()}`, 
            label: 'New Approver Group', 
            criteria: [] 
        }]);
    };

    const addCriteria = (defId: string) => {
        setApproverDefinitions(prev => prev.map(d => {
            if (d.id !== defId) return d;
            return {
                ...d,
                criteria: [...d.criteria, { id: `cr_${Date.now()}`, type: 'management_level', value: '' }]
            };
        }));
    };

    const updateCriteria = (defId: string, crId: string, field: keyof ApproverCriteria, value: string) => {
        setApproverDefinitions(prev => prev.map(d => {
            if (d.id !== defId) return d;
            return {
                ...d,
                criteria: d.criteria.map(c => c.id === crId ? { ...c, [field]: value } : c)
            };
        }));
    };

    const removeCriteria = (defId: string, crId: string) => {
        setApproverDefinitions(prev => prev.map(d => {
            if (d.id !== defId) return d;
            return { ...d, criteria: d.criteria.filter(c => c.id !== crId) };
        }));
    };

    const handleFinalSave = () => {
        onSave({
            requiresApproval,
            approverDefinitions: approverDefinitions.filter(d => d.criteria.length > 0)
        });
    };

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[200] flex justify-center items-center p-4">
            <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in duration-300">
                <header className="p-8 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
                    <div>
                        <h3 className="text-xl font-black text-slate-800 tracking-tight">Onboarding Governance</h3>
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-1">Identity & Fraud Protection Architecture</p>
                    </div>
                    <button onClick={onClose} className="p-2 bg-white rounded-xl shadow-sm text-slate-400 hover:text-slate-800">
                        <XMarkIcon className="h-6 w-6" />
                    </button>
                </header>

                <main className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-10">
                    <div className="p-6 bg-slate-900 text-white rounded-3xl space-y-4 relative overflow-hidden group shadow-2xl">
                        <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform duration-700">
                            <ShieldCheckIcon className="w-24 h-24" />
                        </div>
                        <div className="flex items-center justify-between relative z-10">
                            <div>
                                <h4 className="text-lg font-black tracking-tight">Dual Custody Enforcement</h4>
                                <p className="text-xs text-slate-400 mt-1 uppercase font-bold tracking-tighter">Require independent verification for all new hires.</p>
                            </div>
                            <button 
                                onClick={() => setRequiresApproval(!requiresApproval)}
                                className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors ${requiresApproval ? 'bg-blue-600' : 'bg-slate-700'}`}
                            >
                                <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${requiresApproval ? 'translate-x-8' : 'translate-x-1'}`} />
                            </button>
                        </div>
                        {!requiresApproval && (
                            <div className="p-4 bg-red-500/20 border border-red-500/40 rounded-2xl flex items-start space-x-3 text-red-200 relative z-10 animate-in shake">
                                <p className="text-[10px] font-bold leading-relaxed uppercase">
                                    High Risk: Single-point onboarding is active. Identity records will bypass verification and enter the payroll engine immediately.
                                </p>
                            </div>
                        )}
                    </div>

                    {requiresApproval && (
                        <div className="space-y-6">
                            <div className="flex items-center justify-between px-2">
                                <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Approver Archetypes</h4>
                                <button onClick={addDefinition} className="text-[10px] font-black uppercase text-blue-600 hover:underline flex items-center">
                                    <PlusIcon className="h-3 w-3 mr-1" /> Create New Group
                                </button>
                            </div>

                            <div className="space-y-6">
                                {approverDefinitions.length === 0 ? (
                                    <div className="p-12 bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200 text-center space-y-4">
                                        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                                            <UserGroupIcon className="h-6 w-6 text-slate-300" />
                                        </div>
                                        <div>
                                            <h4 className="text-xs font-black uppercase text-slate-500">No Approvers Defined</h4>
                                            <p className="text-[10px] text-slate-400 uppercase font-bold mt-1">Default behavior: All records route to the Owner account.</p>
                                        </div>
                                    </div>
                                ) : (
                                    approverDefinitions.map(def => (
                                        <div key={def.id} className="p-6 bg-slate-50 border border-slate-200 rounded-[2.5rem] space-y-6 shadow-sm hover:shadow-md transition-shadow">
                                            <div className="flex items-center justify-between">
                                                <input 
                                                    value={def.label}
                                                    onChange={e => setApproverDefinitions(prev => prev.map(d => d.id === def.id ? { ...d, label: e.target.value } : d))}
                                                    className="bg-transparent border-none p-0 text-sm font-black text-slate-800 outline-none w-full placeholder:text-slate-300"
                                                    placeholder="e.g. Finance Directors"
                                                />
                                                <button onClick={() => setApproverDefinitions(prev => prev.filter(d => d.id !== def.id))} className="text-slate-300 hover:text-red-500"><TrashIcon className="h-4 w-4" /></button>
                                            </div>
                                            
                                            <div className="space-y-3">
                                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1">Logic Criteria (AND)</p>
                                                {def.criteria.map(cr => (
                                                    <div key={cr.id} className="flex items-center space-x-2 animate-in slide-in-from-left-2">
                                                        <select 
                                                            value={cr.type}
                                                            onChange={e => updateCriteria(def.id, cr.id, 'type', e.target.value as any)}
                                                            className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-[10px] font-black uppercase text-slate-600 outline-none"
                                                        >
                                                            <option value="management_level">Management Level</option>
                                                            <option value="department">By Department</option>
                                                            <option value="project">By Project</option>
                                                            <option value="individual">Specific User ID</option>
                                                        </select>
                                                        <input 
                                                            value={cr.value}
                                                            onChange={e => updateCriteria(def.id, cr.id, 'value', e.target.value)}
                                                            placeholder="Criteria Value..."
                                                            className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold outline-none"
                                                        />
                                                        <button onClick={() => removeCriteria(def.id, cr.id)} className="p-2 text-slate-300 hover:text-red-500 transition-colors">
                                                            <XMarkIcon className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                ))}
                                                <button 
                                                    onClick={() => addCriteria(def.id)}
                                                    className="w-full py-3 border-2 border-dashed border-slate-200 rounded-2xl text-[9px] font-black uppercase text-slate-400 hover:border-blue-400 hover:text-blue-600 transition-all flex items-center justify-center bg-white/50"
                                                >
                                                    <PlusIcon className="h-3 w-3 mr-1" /> Add Criteria Rule
                                                </button>
                                            </div>
                                            
                                            {def.criteria.length > 0 && (
                                                <div className="pt-4 border-t border-slate-200 flex items-start space-x-3">
                                                    <InfoIcon className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                                                    <p className="text-[10px] text-slate-500 font-bold uppercase leading-tight italic">
                                                        Records matching ALL above criteria will be routed to users in this archetype group.
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}
                </main>

                <footer className="p-8 bg-white border-t border-slate-100 flex justify-between items-center">
                    <button onClick={onClose} className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-800 transition-colors">Discard Changes</button>
                    <button 
                        onClick={handleFinalSave}
                        className="bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest px-10 py-4 rounded-2xl shadow-xl hover:bg-blue-600 transition-all"
                    >
                        Anchor Policy to Vault
                    </button>
                </footer>
            </div>
        </div>
    );
};

export default OnboardingGovernanceModal;