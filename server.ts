import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import * as db from './data/db';
import type { Session, Employee, Timesheet, CalculationRequest } from './types';
import { calculateEmployeePay } from '../services/payrollEngine';

const app = express();
const port = process.env.PORT || 3001; // Render sets the PORT env var

// --- Middleware ---
app.use(cors()); // Enable CORS for all routes
app.use(express.json()); // Middleware to parse JSON bodies

// --- AUTHENTICATION ---

// A simple token validation middleware
const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Authentication token required.' });
    }

    const session = db.SESSIONS[token];
    if (!session) {
        return res.status(403).json({ error: 'Invalid or expired session token.' });
    }
    
    // Attach the full, secure session object to the request for use in downstream handlers
    (req as any).session = session;
    next();
};

const _can = (session: Session | null, capability: 'read_all_employees' | 'write_payroll' | 'read_super_admin' | 'write_employee'): boolean => {
    if (!session) return false;
    if (session.internalRole === 'system_architect') return true;
    if (session.designation === 'owner') return true;

    switch (capability) {
        case 'read_all_employees':
            return session.designation === 'accountant';
        case 'write_payroll':
            return session.designation === 'accountant' || session.designation === 'clerk';
        case 'write_employee':
             return session.designation === 'accountant'; // Only accountants and above can edit
        case 'read_super_admin':
            return false;
        default:
            return false;
    }
}

// --- Routes ---
app.get('/', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'online',
    message: 'PayCalcUtility Secure API Gateway is operational.',
    timestamp: new Date().toISOString(),
  });
});

app.post('/login', (req: Request, res: Response) => {
    const { email, pass } = req.body;
    const user = db.USER_DB[email.toLowerCase() as keyof typeof db.USER_DB];

    if (user && user.password === pass) {
        const fullSession = db.SESSIONS[user.token];
        const isSuperAdmin = fullSession.internalRole === 'system_architect' || fullSession.designation === 'owner';
        
        // Return a client-safe session object
        const clientSession = {
            token: user.token,
            email: email,
            userId: fullSession.userId,
            isSuperAdmin,
        };
        return res.status(200).json(clientSession);
    }
    
    // Also check for emergency key
    const emergencyKey = process.env.EMERGENCY_ADMIN_OVERRIDE_KEY || 'SUPER_SECRET_RECOVERY_KEY_12345';
    if (pass === emergencyKey) {
        const fullSession = db.SESSIONS['tok_emergency_active'];
        const clientSession = {
            token: fullSession.token,
            email: 'emergency_override@paycalc.internal',
            userId: fullSession.userId,
            isSuperAdmin: true,
        };
        return res.status(200).json(clientSession);
    }

    return res.status(401).json({ error: 'Invalid credentials.' });
});

app.get('/initial-data', authMiddleware, (req: Request, res: Response) => {
    const session: Session = (req as any).session;

    const data: any = {
        companyProfile: db.MOCK_COMPANY_PROFILE,
        timesheets: db.MOCK_TIMESHEETS,
    };

    if (session.internalRole === 'system_architect') {
        data.employees = db.MOCK_EMPLOYEES;
        data.formTemplates = db.MOCK_FORM_TEMPLATES;
        data.adminUsers = db.MOCK_ADMIN_USERS;
    } else if (session.designation === 'owner' || session.designation === 'accountant') {
        data.employees = db.MOCK_EMPLOYEES;
    } else if (session.designation === 'clerk') {
        data.employees = db.MOCK_EMPLOYEES.map(e => ({ ...e, salary: undefined, hourlyRate: undefined, loans: [] }));
    }

    res.status(200).json(data);
});

app.put('/employee', authMiddleware, (req: Request, res: Response) => {
    const session: Session = (req as any).session;
    if (!_can(session, 'write_employee')) return res.status(403).json({ error: 'Permission denied.' });

    const updatedEmp: Employee = req.body;
    // FIX: Mutate array instead of re-assigning to db.MOCK_EMPLOYEES which is a read-only import binding.
    const index = db.MOCK_EMPLOYEES.findIndex(e => e.id === updatedEmp.id);
    if (index !== -1) {
        db.MOCK_EMPLOYEES[index] = updatedEmp;
    }
    res.status(200).json(updatedEmp);
});

app.post('/employee', authMiddleware, (req: Request, res: Response) => {
    const session: Session = (req as any).session;
    if (!_can(session, 'write_employee')) return res.status(403).json({ error: 'Permission denied.' });

    const newEmp: Employee = req.body;
    // FIX: Mutate array using unshift instead of re-assigning to db.MOCK_EMPLOYEES.
    db.MOCK_EMPLOYEES.unshift(newEmp);
    res.status(201).json(newEmp);
});

app.put('/timesheet', authMiddleware, (req: Request, res: Response) => {
    const session: Session = (req as any).session;
    if (!_can(session, 'write_payroll')) return res.status(403).json({ error: 'Permission denied.' });
    
    const updatedSheet: Timesheet = req.body;
    // FIX: Mutate array instead of re-assigning to db.MOCK_TIMESHEETS.
    const index = db.MOCK_TIMESHEETS.findIndex(t => t.id === updatedSheet.id);
    if (index !== -1) {
        db.MOCK_TIMESHEETS[index] = updatedSheet;
    }
    res.status(200).json(updatedSheet);
});

app.post('/payroll/calculate', authMiddleware, (req: Request, res: Response) => {
    const session: Session = (req as any).session;
    if (!_can(session, 'write_payroll')) return res.status(403).json({ error: 'Permission denied.' });
    
    const requests: CalculationRequest[] = req.body;
    const results = requests.map(r => calculateEmployeePay(r, db.MOCK_COMPANY_PROFILE));
    res.status(200).json(results);
});


// --- Server Activation ---
app.listen(port, () => {
  console.log(`[SERVER] PayCalcUtility API Gateway listening on port ${port}`);
});