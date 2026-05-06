import { useCallback, useEffect, useState } from 'react';
import {
    AuthUser,
    clearAuthUser,
    createGuestUser,
    loadAuthUser,
    loginLocalAccount,
    registerLocalAccount,
    saveAuthUser
} from '../services/authSession';

export const useUser = () => {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        setUser(loadAuthUser());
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

    return {
        user,
        username: user?.name ?? '',
        email: user?.email ?? '',
        provider: user?.provider ?? null,
        accessToken: user?.accessToken,
        isAuthenticated: !!user,
        isReady,
        register,
        login,
        signInWithGoogle,
        signOut,
        ensureGuestUser
    };
};
