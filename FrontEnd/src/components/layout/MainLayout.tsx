import type { ReactNode, Dispatch, SetStateAction } from 'react';
import NavbarDesktop from './NavbarDesktop';
import NavMobile from './NavMobile';
import { NavLink } from 'react-router-dom';
import UserSVG from '../../assets/user.svg';

interface MainLayoutProps {
    children: ReactNode;
    setSearchTerm: Dispatch<SetStateAction<string>>;
}

const Footer: React.FC = () => {
    return (
        <footer className="app-footer">
            <div className="footer-content container">
                <p>&copy; {new Date().getFullYear()} R3vive. Todos los derechos reservados.</p>
                <div className="footer-links">
                    <NavLink to="/legal/privacy">Privacidad</NavLink>
                    <NavLink to="/legal/terms">Términos</NavLink>
                    <a href="mailto:soporte@r3vive.com">Soporte</a>
                </div>
            </div>
        </footer>
    );
};

const MainLayout: React.FC<MainLayoutProps> = ({ children, setSearchTerm }) => {
    return (
        <>
            <div className="header-mobile">
                <h1>R3vive</h1>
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

            <NavbarDesktop setSearchTerm={setSearchTerm} />

            <div className="container">
                {children}
            </div>
            <Footer />

            <NavMobile />
        </>
    );
};

export default MainLayout;