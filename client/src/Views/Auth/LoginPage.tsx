import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from './AuthLayout';
import './Auth.css';
import GoogleSignInButton from '../../components/GoogleSignInButton/GoogleSignInButton';
import { useUser } from '../../hooks/useUser';

function LoginPage() {
    const navigate = useNavigate();
    const { login, signInWithGoogle, isAuthenticated } = useUser();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        document.title = "Log in - Canva Clone";
        if (isAuthenticated) {
            navigate('/', { replace: true });
        }
    }, [isAuthenticated, navigate]);

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        try {
            login(email, password);
            navigate('/', { replace: true });
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : 'Unable to log in.');
        }
    };

    const handleGoogleSuccess = (user: any) => {
        signInWithGoogle(user);
        navigate('/', { replace: true });
    };

    return (
        <AuthLayout>
            <p className="auth-eyebrow">Workspace access</p>
            <h1 className="auth-title-canva">Log in to continue</h1>
            <p className="auth-subtitle-canva">Resume your canvases, sync to Drive, and keep collaborating.</p>
            
            <div className="auth-social-stack">
                <GoogleSignInButton onSuccess={handleGoogleSuccess} label="Continue with Google" />
            </div>
            
            <div className="auth-divider">or</div>
            
            <form className="auth-form-canva" onSubmit={handleSubmit}>
                <div className="auth-input-group">
                    <label className="auth-label-canva">Email</label>
                    <input type="email" placeholder="example@email.com" className="auth-field-canva" value={email} onChange={(event) => setEmail(event.target.value)} required />
                </div>
                
                <div className="auth-input-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <label className="auth-label-canva">Password</label>
                        <Link to="/forgot-password" style={{ color: '#00B5D8', fontSize: '0.8rem', textDecoration: 'none', fontWeight: '700' }}>Forgot password?</Link>
                    </div>
                    <input type="password" placeholder="Enter password" className="auth-field-canva" value={password} onChange={(event) => setPassword(event.target.value)} required />
                </div>
                
                <button type="submit" className="auth-btn-primary">Log in</button>
                {errorMessage && <p className="auth-helper-text">{errorMessage}</p>}
            </form>
            
            <p className="auth-footer-text">
                Don't have an account? <Link to="/signup" className="auth-link-secondary">Sign up</Link>
            </p>
        </AuthLayout>
    );
}

export default LoginPage;
