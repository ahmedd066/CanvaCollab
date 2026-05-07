import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from './AuthLayout';
import './Auth.css';
import { requestPasswordReset } from '../../services/authSession';

function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [error, setError] = useState('');
    
    useEffect(() => {
        document.title = "Reset Password - Canva Clone";
    }, []);

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError('');

        if (requestPasswordReset(email)) {
            setIsSubmitted(true);
        } else {
            setError('No account found with that email address.');
        }
    };

    if (isSubmitted) {
        return (
            <AuthLayout>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📧</div>
                    <h1 className="auth-title-canva">Check your email</h1>
                    <p className="auth-subtitle-canva">
                        We've sent a password reset link to <strong>{email}</strong>.
                    </p>
                    <Link to="/login" className="auth-btn-primary" style={{ display: 'block', textDecoration: 'none' }}>
                        Back to login
                    </Link>
                </div>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout>
            <h1 className="auth-title-canva">Reset your password</h1>
            <p className="auth-subtitle-canva">Enter your email and we'll send you a link to reset your password.</p>
            
            <form className="auth-form-canva" onSubmit={handleSubmit}>
                <div className="auth-input-group">
                    <label className="auth-label-canva">Email address</label>
                    <input 
                        type="email" 
                        placeholder="example@email.com" 
                        className="auth-field-canva" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required 
                    />
                </div>
                
                <button type="submit" className="auth-btn-primary">
                    Send reset link
                </button>
                {error && <p className="auth-helper-text">{error}</p>}
            </form>
            
            <p className="auth-footer-text">
                Know your password? <Link to="/login" className="auth-link-secondary">Log in here</Link>
            </p>
        </AuthLayout>
    );
}

export default ForgotPasswordPage;

