import { ReactNode } from 'react';
import './Auth.css';
import logo from '../../assets/logo.png';

type AuthLayoutProps = {
    children: ReactNode;
}

function AuthLayout({ children }: AuthLayoutProps) {
    return (
        <div className="auth-page-centered">
            <div className="auth-card-canva">
                <div className="canva-logo-header">
                    <img 
                        src={logo} 
                        alt="Logo" 
                        style={{ 
                            height: '60px', 
                            width: 'auto', 
                            display: 'block', 
                            margin: '0 auto',
                            marginBottom: '15px'
                        }} 
                    />
                </div>
                {children}
            </div>
        </div>
    );
}

export default AuthLayout;
