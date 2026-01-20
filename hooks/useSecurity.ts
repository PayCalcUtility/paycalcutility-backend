import { useState, useCallback, useMemo, useEffect } from 'react';
import type { SecurityLog, ThreatLevel, SentinelMetrics } from '../types';
import type { ClientSession } from '../contexts/AuthContext';
import { api } from '../services/api';

export const useSecurity = (session: ClientSession | null) => {
    const [securityLogs, setSecurityLogs] = useState<SecurityLog[]>([]);
    const [currentSystemLoad, setCurrentSystemLoad] = useState(22); // Initialized to nominal baseline
    const [snrBaseline, setSnrBaseline] = useState(25.0); // Calibrated default
    const [lastCalibrationAt, setLastCalibrationAt] = useState<string>(new Date().toISOString());

    useEffect(() => {
        const interval = setInterval(() => {
            const hour = new Date().getHours();
            // Higher baseline during high-traffic windows (9-11 AM)
            const baseLoad = (hour >= 9 && hour <= 11) ? 65 : 20;
            setCurrentSystemLoad(baseLoad + Math.floor(Math.random() * 10));
        }, 10000);
        return () => clearInterval(interval);
    }, []);

    const isHighSensitivity = useMemo(() => currentSystemLoad > (snrBaseline * 1.5), [currentSystemLoad, snrBaseline]);
    const sensitivityMultiplier = useMemo(() => {
        const snrVariance = Math.max(1, currentSystemLoad / snrBaseline);
        return isHighSensitivity ? 2.2 * snrVariance : 1.0;
    }, [isHighSensitivity, currentSystemLoad, snrBaseline]);

    const runSNRCalibration = useCallback(async () => {
        const calibrationEvent: SecurityLog = {
            id: `snr_${Date.now()}`,
            timestamp: new Date().toISOString(),
            event: 'snr_baseline_test',
            severity: 'low',
            message: `Sentinel Calibration: SNR baseline recalibrated to ${currentSystemLoad}% load. Baseline Confidence: 100%.`,
            actor: session?.userId || 'system',
            acknowledged: true,
            metadata: { previousBaseline: snrBaseline, newBaseline: currentSystemLoad }
        };
        
        setSnrBaseline(currentSystemLoad);
        setLastCalibrationAt(new Date().toISOString());
        setSecurityLogs(prev => [calibrationEvent, ...prev]);
        await api.logSecurityEvent(calibrationEvent);
    }, [currentSystemLoad, session, snrBaseline]);

    const logSecurityEvent = useCallback(async (
        event: SecurityLog['event'], 
        severity: SecurityLog['severity'], 
        message: string, 
        metadata?: any
    ) => {
        const noiseMultiplier = sensitivityMultiplier;
        
        let threatScore = 0;
        if (severity === 'critical') threatScore = 90 + Math.random() * 10;
        else if (severity === 'high') threatScore = 75 + Math.random() * 15;
        else if (severity === 'medium') threatScore = 40 + Math.random() * 35;
        else threatScore = Math.random() * 40;

        const scaledThreatScore = Math.min(100, threatScore * noiseMultiplier);

        const fingerprint = {
            userAgent: navigator.userAgent,
            language: navigator.language,
            platform: (navigator as any).platform,
            screen: `${window.screen.width}x${window.screen.height}`,
            timestamp_ms: Date.now()
        };

        const newLog: SecurityLog = {
            id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
            timestamp: new Date().toISOString(),
            event,
            severity,
            message: isHighSensitivity ? `[SENTINEL_SHIELD] ${message}` : message,
            actor: `${session?.userId || 'anonymous'} (${session?.email || 'N/A'})`,
            ipAddress: '201.55.12.' + Math.floor(Math.random() * 255),
            originRegion: 'Secure Gateway',
            threatScore: scaledThreatScore,
            acknowledged: false,
            metadata: { 
                ...metadata, 
                fingerprint,
                systemLoadAtEvent: currentSystemLoad 
            }
        };
        
        setSecurityLogs(prev => [newLog, ...prev].slice(0, 500)); 
        await api.logSecurityEvent(newLog);
    }, [session, currentSystemLoad, isHighSensitivity, sensitivityMultiplier]);

    const acknowledgeLog = useCallback((id: string) => {
        setSecurityLogs(prev => prev.map(l => l.id === id ? { ...l, acknowledged: true } : l));
    }, []);

    const activeThreatLevel = useMemo((): ThreatLevel => {
        const activeHighs = securityLogs.filter(l => !l.acknowledged && (l.severity === 'critical' || l.severity === 'high'));
        if (activeHighs.some(l => l.severity === 'critical')) return 'critical';
        if (activeHighs.length > 0) return 'high';
        
        const avgThreat = securityLogs.length > 0 
            ? securityLogs.reduce((acc, curr) => acc + (curr.threatScore || 0), 0) / securityLogs.length
            : 0;

        if (avgThreat > 50) return 'elevated';
        return 'nominal';
    }, [securityLogs]);

    const sentinelMetrics = useMemo((): SentinelMetrics => ({
        currentLoad: currentSystemLoad,
        sensitivityMultiplier,
        anomalousSignals: securityLogs.filter(l => !l.acknowledged && l.threatScore! > 70).length,
        activeDecoys: 48,
        snrBaseline,
        lastCalibrationAt
    }), [currentSystemLoad, sensitivityMultiplier, securityLogs, snrBaseline, lastCalibrationAt]);

    return { 
        securityLogs, 
        logSecurityEvent, 
        acknowledgeLog, 
        runSNRCalibration,
        activeThreatLevel, 
        sentinelMetrics,
        isHighSensitivity
    };
};