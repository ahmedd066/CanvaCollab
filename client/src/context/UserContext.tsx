import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import {
    AuthUser,
    clearAuthUser,
    createGuestUser,
    loadAuthUser,
    loginLocalAccount,
    registerLocalAccount,
    saveAuthUser
} from '../services/authSession';

interface UserContextType {
    user: AuthUser | null;
    isReady: boolean;
    register: (name: string, email: string, password: string) => AuthUser;
    login: (email: string, password: string) => AuthUser;
    signInWithGoogle: (nextUser: AuthUser) => AuthUser;
    signOut: () => void;
    ensureGuestUser: () => AuthUser;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [isReady, setIsReady] = useState(false);

    // Initialize state
    useEffect(() => {
        const storedUser = loadAuthUser();
        setUser(storedUser);
        setIsReady(true);
    }, []);

    const persistUser = useCallback((nextUser: AuthUser) => {
        saveAuthUser(nextUser);
        setUser(nextUser);
    }, []);

    const register = useCallback((name: string, email: string, password: string) => {
        const nextUser = registerLocalAccount(name, email, password);
        persistUser(nextUser);
        return nextUser;
    }, [persistUser]);

    const login = useCallback((email: string, password: string) => {
        const nextUser = loginLocalAccount(email, password);
        persistUser(nextUser);
        return nextUser;
    }, [persistUser]);

    const signInWithGoogle = useCallback((nextUser: AuthUser) => {
        persistUser(nextUser);
        return nextUser;
    }, [persistUser]);

    const signOut = useCallback(() => {
        clearAuthUser();
        setUser(null);
    }, []);

    const ensureGuestUser = useCallback(() => {
        const guestUser = createGuestUser();
        persistUser(guestUser);
        return guestUser;
    }, [persistUser]);

    const value = {
        user,
        isReady,
        register,
        login,
        signInWithGoogle,
        signOut,
        ensureGuestUser
    };

    return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

export const useUserContext = () => {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error('useUserContext must be used within a UserProvider');
    }
    return context;
};
