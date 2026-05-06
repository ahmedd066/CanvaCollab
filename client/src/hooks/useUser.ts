import { useUserContext } from '../context/UserContext';

export const useUser = () => {
    const context = useUserContext();
    const { user } = context;

    return {
        ...context,
        username: user?.name ?? '',
        email: user?.email ?? '',
        provider: user?.provider ?? null,
        accessToken: user?.accessToken,
        isAuthenticated: !!user,
    };
};

