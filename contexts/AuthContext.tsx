import React,
{ createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import { supabase } from '../supabaseClient';
import type { Session as SupabaseSession, AuthError } from '@supabase/supabase-js';
import type { AdminDesignation } from '../types';

// The client session now securely wraps the Supabase session object.
export interface ClientSession {
    session: SupabaseSession;
    userId: string;
    email: string;
    // Roles can be stored in Supabase JWTs under app_metadata
    roles?: any; 
    designation?: AdminDesignation;
}

interface AuthContextType {
    session: ClientSession | null;
    login: (email: string, pass: string) => Promise<{ success: boolean, error: AuthError | null }>;
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// FIX: Explicitly typing AuthProvider as React.FC ensures that TypeScript recognizes JSX children,
// resolving the "Property 'children' is missing in type '{}' but required" error in index.tsx.
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [session, setSession] = useState<ClientSession | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // If Supabase isn't configured, stop loading and do nothing.
        if (!supabase) {
            setIsLoading(false);
            return;
        }

        // Fetch initial session
        const getInitialSession = async () => {
            const { data: { session: currentSession } } = await supabase.auth.getSession();
            if (currentSession) {
                 setSession({
                    session: currentSession,
                    userId: currentSession.user.id,
                    email: currentSession.user.email || '',
                    roles: currentSession.user.app_metadata?.roles || [],
                    designation: currentSession.user.app_metadata?.designation
                });
            }
            setIsLoading(false);
        };
        getInitialSession();

        // Listen for auth state changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (session) {
                setSession({
                    session,
                    userId: session.user.id,
                    email: session.user.email || '',
                    roles: session.user.app_metadata?.roles || [],
                    designation: session.user.app_metadata?.designation
                });
            } else {
                setSession(null);
            }
        });

        return () => subscription?.unsubscribe();
    }, []);

    const login = useCallback(async (email: string, pass: string): Promise<{ success: boolean, error: AuthError | null }> => {
        if (!supabase) {
            return { success: false, error: { name: 'Configuration Error', message: 'Supabase client is not initialized. Check environment variables.'} as AuthError };
        }
        setIsLoading(true);
        try {
            const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
            if (error) return { success: false, error };
            return { success: true, error: null };
        } finally {
            setIsLoading(false);
        }
    }, []);

    const logout = useCallback(async () => {
        if (!supabase) return;
        await supabase.auth.signOut();
        setSession(null);
    }, []);
    
    return (
        <AuthContext.Provider value={{ session, login, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};