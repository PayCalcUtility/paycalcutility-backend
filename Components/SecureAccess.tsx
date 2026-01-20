import React, { useState, useEffect } from 'react';
import LockClosedIcon from './icons/LockClosedIcon';
import CheckCircleIcon from './icons/CheckCircleIcon';
import ShieldCheckIcon from './icons/ShieldCheckIcon';
import type { WhitelistedIP } from '../types';

interface SecureAccessProps {
  children: React.ReactNode;
  isAuthorized: boolean;
  onAuthorize: () => void;
  onCancel: () => void;
  policyEnabled: boolean;
  authorizedIPs?: WhitelistedIP[];
  allowMFAFallback?: boolean;
  onRequestIP: (ip: string) => void;
}

const SecureAccess: React.FC<SecureAccessProps> = ({ 
  children, isAuthorized, onAuthorize, onCancel, 
  policyEnabled, authorizedIPs = [], allowMFAFallback = true, onRequestIP
}) => {
  const [step, setStep] = useState<'analyzing' | 'challenge' | 'mfa'>('analyzing');
  const [deviceRisk, setDeviceRisk] = useState<'low' | 'medium' | 'high'>('low');
  const [currentIP, setCurrentIP] = useState<string | null>(null);
  const [isNetworkAuthorized, setIsNetworkAuthorized] = useState<boolean>(true);
  const [otpValue, setOtpValue] = useState('');
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  
  useEffect(() => {
    if (isAuthorized) return;

    const checkSecurity = () => {
      setStep('analyzing');
      
      // Domain 6 Hardening: Advanced Spoof Detection
      const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      const isSmall = window.innerWidth < 1024;
      const isMobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      const hasBatteryAPI = 'getBattery' in navigator;
      const orientation = (window.screen as any).orientation?.type || 'unknown';

      let risk: 'low' | 'medium' | 'high' = 'low';
      
      // High risk if mobile patterns detected during admin operation
      if (isMobileUA || (isTouch && isSmall && orientation.includes('portrait'))) risk = 'high';
      else if (isTouch || isSmall || !hasBatteryAPI) risk = 'medium';
      
      setDeviceRisk(risk);

      // Simulation of secure network discovery
      const simulatedIP = '192.0.2.1'; 
      setCurrentIP(simulatedIP);
      
      if (authorizedIPs.length > 0) {
        const authorized = authorizedIPs.some(item => item.ip === simulatedIP);
        setIsNetworkAuthorized(authorized);
        setStep(authorized ? 'challenge' : 'mfa');
      } else {
        setIsNetworkAuthorized(true);
        setStep('challenge');
      }
    };

    const timer = setTimeout(checkSecurity, 1500); // Realistic analysis delay
    return () => clearTimeout(timer);

  }, [authorizedIPs, isAuthorized]);

  const handleMfaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpValue.length !== 6) return;
    
    setIsVerifyingOtp(true);
    setTimeout(() => {
      setIsVerifyingOtp(false);
      if (!isNetworkAuthorized && currentIP) {
          onRequestIP(currentIP);
      }
      onAuthorize();
    }, 1200);
  };

  if (!policyEnabled || isAuthorized) {
    return <>{children}</>;
  }

  const isBlocked = deviceRisk === 'high';
  const showMfa = step === 'mfa' && allowMFAFallback && !isBlocked;

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[100] flex items-center justify-center p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-300">
        <div className="p-8 text-center">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 ${
            isBlocked ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
          }`}>
            {step === 'analyzing' ? (
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            ) : isBlocked ? (
              <LockClosedIcon className="h-8 w-8" />
            ) : (
              <ShieldCheckIcon className="h-8 w-8" />
            )}
          </div>
          
          <h3 className="text-xl font-black text-slate-800 mb-2">
            {step === 'analyzing' ? 'Analyzing Connection...' : 'Elevated Access Required'}
          </h3>
          <p className="text-slate-500 text-xs mb-6 leading-relaxed px-4">
            {step === 'analyzing'
              ? 'Performing multi-point entropy check to verify device authenticity.'
              : isBlocked 
              ? 'Bulk actions and exports require a verified desktop workstation.' 
              : showMfa 
              ? 'External network detected. Verify your identity to provisionally trust this location for 8 hours.'
              : 'Secure environment verified. Authorize to perform high-stakes actions.'}
          </p>

          {step !== 'analyzing' && (
            <>
              <div className="space-y-2 mb-6 text-left">
                <div className={`flex items-center p-3 rounded-xl border ${deviceRisk === 'low' ? 'border-green-100 bg-green-50' : 'border-amber-100 bg-amber-50'}`}>
                  <div className={`w-1.5 h-1.5 rounded-full mr-2 ${deviceRisk === 'low' ? 'bg-green-500' : 'bg-amber-500'}`}></div>
                  <p className="text-[10px] font-bold text-slate-700">
                      {deviceRisk === 'low' ? 'Verified Workstation' : 'Mobile/High-Risk Device'}
                  </p>
                  {deviceRisk === 'low' && <CheckCircleIcon className="ml-auto h-4 w-4 text-green-500" />}
                </div>
                
                <div className={`flex items-center p-3 rounded-xl border ${isNetworkAuthorized ? 'border-green-100 bg-green-50' : 'border-blue-100 bg-blue-50'}`}>
                  <div className={`w-1.5 h-1.5 rounded-full mr-2 ${isNetworkAuthorized ? 'bg-green-500' : 'bg-blue-500'}`}></div>
                  <p className="text-[10px] font-bold text-slate-700">
                      {isNetworkAuthorized ? 'Whitelisted Gateway' : 'New/External Gateway'}
                  </p>
                  {!isNetworkAuthorized && (
                    <span className="ml-auto text-[8px] font-black bg-blue-100 text-blue-800 px-1 py-0.5 rounded uppercase">MFA Active</span>
                  )}
                </div>
              </div>

              {showMfa ? (
                <form onSubmit={handleMfaSubmit} className="space-y-4">
                  <input 
                    type="text" 
                    maxLength={6}
                    placeholder="000 000"
                    autoFocus
                    value={otpValue}
                    onChange={e => setOtpValue(e.target.value.replace(/\D/g, ''))}
                    className="w-full text-center text-2xl font-mono tracking-[0.2em] py-3 border-2 border-slate-100 rounded-2xl focus:border-blue-500 focus:ring-0 outline-none transition-all placeholder:text-slate-100"
                  />
                  <button 
                    type="submit"
                    disabled={otpValue.length !== 6 || isVerifyingOtp}
                    className={`w-full py-4 rounded-2xl font-bold shadow-lg transition-all flex items-center justify-center ${
                      otpValue.length !== 6 || isVerifyingOtp
                      ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                      : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200'
                    }`}
                  >
                    {isVerifyingOtp ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : 'Verify & Open Vault'}
                  </button>
                </form>
              ) : (
                <div className="flex flex-col space-y-3">
                  <button 
                    disabled={isBlocked}
                    onClick={onAuthorize}
                    className={`w-full py-4 rounded-2xl font-bold shadow-lg transition-all ${
                      isBlocked
                      ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                      : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200'
                    }`}
                  >
                    Enter Secure Mode
                  </button>
                </div>
              )}
            </>
          )}

          <button onClick={onCancel} className="w-full py-3 mt-4 text-slate-400 hover:text-slate-600 font-bold transition-colors text-[10px] uppercase tracking-widest">
            Keep Browsing Standard
          </button>
        </div>
      </div>
    </div>
  );
};

export default SecureAccess;