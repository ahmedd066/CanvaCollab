import { useState } from 'react';
import { createGoogleSession } from '../../services/authSession';

declare global {
    interface Window {
        google?: {
            accounts?: {
                oauth2?: {
                    initTokenClient: (config: {
                        client_id: string;
                        scope: string;
                        callback: (response: { access_token?: string; error?: string }) => void;
                    }) => {
                        requestAccessToken: (options?: { prompt?: 'consent' | 'select_account' | '' }) => void;
                    };
                };
            };
        };
    }
}

type GoogleSignInButtonProps = {
    onSuccess: (user: ReturnType<typeof createGoogleSession>) => void;
    label?: string;
};

const GOOGLE_SCOPE = 'openid email profile https://www.googleapis.com/auth/drive.file';
const GOOGLE_SCRIPT_ID = 'google-identity-services-script';

const loadGoogleScript = () => {
    if (window.google?.accounts?.oauth2) {
        return Promise.resolve();
    }

    return new Promise<void>((resolve, reject) => {
        const existingScript = document.getElementById(GOOGLE_SCRIPT_ID) as HTMLScriptElement | null;
        if (existingScript) {
            existingScript.addEventListener('load', () => resolve(), { once: true });
            existingScript.addEventListener('error', () => reject(new Error('Failed to load Google sign-in script.')), { once: true });
            return;
        }

        const script = document.createElement('script');
        script.id = GOOGLE_SCRIPT_ID;
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Failed to load Google sign-in script.'));
        document.head.appendChild(script);
    });
};

async function fetchGoogleProfile(accessToken: string) {
    const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: {
            Authorization: `Bearer ${accessToken}`
        }
    });

    if (!response.ok) {
        throw new Error('Google profile lookup failed.');
    }

    const profile = await response.json() as { name?: string; email?: string };
    return {
        name: profile.name || profile.email || 'Google User',
        email: profile.email || 'unknown@example.com'
    };
}

function GoogleSignInButton({ onSuccess, label = 'Continue with Google' }: GoogleSignInButtonProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const handleClick = async () => {
        const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

        if (!clientId) {
            setErrorMessage('Set VITE_GOOGLE_CLIENT_ID to enable Google sign in.');
            return;
        }

        try {
            setIsLoading(true);
            setErrorMessage('');
            await loadGoogleScript();

            const tokenClient = window.google?.accounts?.oauth2?.initTokenClient({
                client_id: clientId,
                scope: GOOGLE_SCOPE,
                callback: async (response) => {
                    if (!response.access_token) {
                        setErrorMessage('Google sign in was cancelled.');
                        setIsLoading(false);
                        return;
                    }

                    try {
                        const profile = await fetchGoogleProfile(response.access_token);
                        onSuccess(createGoogleSession({
                            ...profile,
                            accessToken: response.access_token
                        }));
                    } catch (profileError) {
                        setErrorMessage(profileError instanceof Error ? profileError.message : 'Google profile lookup failed.');
                    } finally {
                        setIsLoading(false);
                    }
                }
            });

            tokenClient?.requestAccessToken({ prompt: 'select_account' });
        } catch (buttonError) {
            setIsLoading(false);
            setErrorMessage(buttonError instanceof Error ? buttonError.message : 'Google sign in failed.');
        }
    };

    return (
        <>
            <button type="button" className="btn-google" onClick={handleClick} disabled={isLoading}>
                <svg width="24" height="24" viewBox="0 0 48 48" aria-hidden="true">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                </svg>
                {isLoading ? 'Connecting...' : label}
            </button>
            {errorMessage && <p className="auth-helper-text">{errorMessage}</p>}
        </>
    );
}

export default GoogleSignInButton;