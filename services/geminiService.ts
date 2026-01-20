
import { GoogleGenAI, Type } from "@google/genai";
import type { PayrollRunEmployee, CompanyProfile, AIAuditSummary, AIAuditFinding } from "../types";

const AUDIT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    totalFindings: { type: Type.NUMBER },
    highRiskCount: { type: Type.NUMBER },
    score: { type: Type.NUMBER, description: 'Health score from 0 to 100' },
    findings: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          employeeId: { type: Type.STRING },
          employeeName: { type: Type.STRING },
          severity: { type: Type.STRING, description: 'low, medium, or high' },
          category: { type: Type.STRING, description: 'compliance, calculation, or anomaly' },
          message: { type: Type.STRING },
          recommendation: { type: Type.STRING }
        }
      }
    }
  },
  required: ["totalFindings", "highRiskCount", "score", "findings"]
};

export const geminiService = {
    async auditPayroll(results: PayrollRunEmployee[], company: CompanyProfile): Promise<AIAuditSummary> {
        // Clean the data for prompt token efficiency
        const dataSnapshot = results.map(r => ({
            id: r.id,
            name: r.name,
            gross: r.grossPay,
            net: r.netPay,
            ss: r.ssDeduction,
            mbs: r.mbsDeduction,
            el: r.elDeduction,
            hours: r.hours,
            warnings: r.warnings
        }));

        const systemInstruction = `You are a Senior Payroll Auditor specialized in Antigua & Barbuda statutory compliance.
        Statutory Rules:
        - Social Security (SS): 7% Employee, 9% Employer. Annual Ceiling $78,000 (Monthly $6,500).
        - Medical Benefits (MBS): 3.5% Employee, 3.5% Employer. No Ceiling.
        - Education Levy (EL): Tiered 2.5% or 5% based on earnings.
        
        Analyze the provided payroll data for:
        1. Calculation inconsistencies.
        2. Statutory underpayments or overpayments.
        3. Statistical anomalies (e.g., massive OT compared to peers).
        4. Warning verification.
        
        Return a structured JSON audit report.`;

        // FIX: Create a new GoogleGenAI instance right before making an API call to ensure it uses the latest API key as per guidelines.
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: `Audit the following payroll cycle for ${company.companyName}: ${JSON.stringify(dataSnapshot)}`,
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: AUDIT_SCHEMA,
                temperature: 0.1, // Low temperature for high accuracy
            }
        });

        if (!response.text) throw new Error("AI failed to generate audit summary.");
        const result = JSON.parse(response.text.trim()) as AIAuditSummary;
        return {
            ...result,
            timestamp: new Date().toISOString()
        };
    }
};
