import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from './AuthLayout';
import './Auth.css';
import GoogleSignInButton from '../../components/GoogleSignInButton/GoogleSignInButton';
import { useUser } from '../../hooks/useUser';

function SignupPage() {
    const navigate = useNavigate();
    const { register, signInWithGoogle, isAuthenticated } = useUser();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        document.title = "Sign up - Canva Clone";
        if (isAuthenticated) {
            navigate('/', { replace: true });
        }
    }, [isAuthenticated, navigate]);

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        try {
            register(name, email, password);
            navigate('/', { replace: true });
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : 'Unable to create account.');
        }
    };

    const handleGoogleSuccess = (user: any) => {
        signInWithGoogle(user);
        navigate('/', { replace: true });
    };

    return (
        <AuthLayout>
            <p className="auth-eyebrow">Start a workspace</p>
            <h1 className="auth-title-canva">Create your account</h1>
            <p className="auth-subtitle-canva">Register once, then switch between local login and Google Drive backed sessions.</p>
            
            <div className="auth-social-stack">
                <GoogleSignInButton onSuccess={handleGoogleSuccess} label="Continue with Google" />
            </div>
            
            <div className="auth-divider">or</div>
            
            <form className="auth-form-canva" onSubmit={handleSubmit}>
                <div className="auth-input-group">
                    <label className="auth-label-canva">Full name</label>
                    <input type="text" placeholder="John Doe" className="auth-field-canva" value={name} onChange={(event) => setName(event.target.value)} required />
                </div>
                
                <div className="auth-input-group">
                    <label className="auth-label-canva">Email</label>
                    <input type="email" placeholder="example@email.com" className="auth-field-canva" value={email} onChange={(event) => setEmail(event.target.value)} required />
                </div>
                
                <div className="auth-input-group">
                    <label className="auth-label-canva">Password</label>
                    <input type="password" placeholder="Create a strong password" className="auth-field-canva" value={password} onChange={(event) => setPassword(event.target.value)} required />
                </div>
                
                <button type="submit" className="auth-btn-primary">Create account</button>
                {errorMessage && <p className="auth-helper-text">{errorMessage}</p>}
            </form>
            
            <p className="auth-footer-text">
                Already have an account? <Link to="/login" className="auth-link-secondary">Log in</Link>
            </p>
        </AuthLayout>
    );
}

export default SignupPage;
