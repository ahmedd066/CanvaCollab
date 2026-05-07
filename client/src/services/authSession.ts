export type AuthProvider = 'password' | 'google' | 'guest';

export interface AuthUser {
    name: string;
    email: string;
    provider: AuthProvider;
    accessToken?: string;
}

interface StoredAccount {
    name: string;
    email: string;
    password: string;
}

const AUTH_USER_KEY = 'canva_clone_auth_user';
const AUTH_ACCOUNTS_KEY = 'canva_clone_auth_accounts';

const readJson = <T,>(key: string, fallback: T): T => {
    const rawValue = window.localStorage.getItem(key);
    if (!rawValue) return fallback;

    try {
        return JSON.parse(rawValue) as T;
    } catch {
        return fallback;
    }
};

export const loadAuthUser = (): AuthUser | null => {
    if (typeof window === 'undefined') return null;
    const rawValue = window.sessionStorage.getItem(AUTH_USER_KEY);
    if (!rawValue) return null;
    try {
        return JSON.parse(rawValue) as AuthUser;
    } catch {
        return null;
    }
};

export const saveAuthUser = (user: AuthUser) => {
    window.sessionStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
};

export const clearAuthUser = () => {
    window.sessionStorage.removeItem(AUTH_USER_KEY);
};

export const createGuestUser = (): AuthUser => ({
    name: `Designer ${Math.floor(1000 + Math.random() * 9000)}`,
    email: '',
    provider: 'guest'
});

const loadAccounts = (): StoredAccount[] => readJson<StoredAccount[]>(AUTH_ACCOUNTS_KEY, []);

const saveAccounts = (accounts: StoredAccount[]) => {
    window.localStorage.setItem(AUTH_ACCOUNTS_KEY, JSON.stringify(accounts));
};

export const registerLocalAccount = (name: string, email: string, password: string): AuthUser => {
    const normalizedEmail = email.trim().toLowerCase();
    const existingAccounts = loadAccounts();

    if (existingAccounts.some(account => account.email === normalizedEmail)) {
        throw new Error('An account with this email already exists.');
    }

    const nextAccounts = [...existingAccounts, { name: name.trim(), email: normalizedEmail, password }];
    saveAccounts(nextAccounts);

    return {
        name: name.trim(),
        email: normalizedEmail,
        provider: 'password'
    };
};

export const loginLocalAccount = (email: string, password: string): AuthUser => {
    const normalizedEmail = email.trim().toLowerCase();
    const existingAccounts = loadAccounts();
    const account = existingAccounts.find(item => item.email === normalizedEmail);

    if (!account || account.password !== password) {
        throw new Error('Email or password is invalid.');
    }

    return {
        name: account.name,
        email: account.email,
        provider: 'password'
    };
};

export const createGoogleSession = (user: {
    name: string;
    email: string;
    accessToken: string;
}): AuthUser => ({
    name: user.name,
    email: user.email,
    provider: 'google',
    accessToken: user.accessToken
});

export const requestPasswordReset = (email: string): boolean => {
    const normalizedEmail = email.trim().toLowerCase();
    const existingAccounts = ((): StoredAccount[] => {
        const rawValue = window.localStorage.getItem('canva_clone_auth_accounts');
        if (!rawValue) return [];
        try {
            return JSON.parse(rawValue) as StoredAccount[];
        } catch {
            return [];
        }
    })();
    return existingAccounts.some(account => account.email === normalizedEmail);
};