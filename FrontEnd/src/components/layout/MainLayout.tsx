import type { ReactNode } from 'react';
import NavbarDesktop from './NavbarDesktop';
import NavMobile from './NavMobile';
import { NavLink } from 'react-router-dom';
import UserSVG from '../../assets/user.svg';

interface MainLayoutProps {
    children: ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
    return (
        <>
            <div className="header-mobile">
                <h1>R3vive</h1>
                {/* Ícono de Usuario  */}
                <NavLink to="/profile" style={{ display: 'flex', alignItems: 'center' }}>
                    <div style={{
                        width: '35px',
                        height: '35px',
                        background: '#dfe6e9',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                        padding: '3px'
                    }}>
                        <img
                            src={UserSVG}
                            alt="Perfil"
                            style={{ width: '70%', height: '100%', objectFit: 'contain' }}
                        />
                    </div>
                </NavLink>
            </div>

            <NavbarDesktop />

            <div className="container">
                {children}
            </div>

            <NavMobile />
        </>
    );
};

export default MainLayout;