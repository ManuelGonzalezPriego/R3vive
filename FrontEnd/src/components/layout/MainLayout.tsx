import type { ReactNode } from 'react';
import NavbarDesktop from './NavbarDesktop';
import NavMobile from './NavMobile';

interface MainLayoutProps {
    children: ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
    return (
        <>
            {/* Header Móvil (el del wireframe) */}
            <div className="header-mobile">
                <h1>R3vive</h1>
                <div style={{ width: '35px', height: '35px', background: '#f1f2f6', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <i className="fas fa-search"></i>
                </div>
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