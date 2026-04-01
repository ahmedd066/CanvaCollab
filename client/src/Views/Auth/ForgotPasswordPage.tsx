import { Link } from 'react-router-dom';
import AuthLayout from './AuthLayout';
import './Auth.css';

function ForgotPasswordPage() {
    return (
        <AuthLayout>
            <h1 className="auth-title-canva">Reset your password</h1>
            <p className="auth-subtitle-canva">Enter your email and we'll send you a link to reset your password.</p>
            
            <form className="auth-form-canva" onSubmit={(e) => e.preventDefault()}>
                <div className="auth-input-group">
                    <label className="auth-label-canva">Email address</label>
                    <input type="email" placeholder="example@email.com" className="auth-field-canva" required />
                </div>
                
                <button type="submit" className="auth-btn-primary">
                    Send reset link
                </button>
            </form>
            
            <p className="auth-footer-text">
                Know your password? <Link to="/login" className="auth-link-secondary">Log in here</Link>
            </p>
        </AuthLayout>
    );
}

export default ForgotPasswordPage;
