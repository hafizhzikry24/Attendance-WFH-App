import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { User } from '../types/user';

interface LayoutProps {
    children?: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('hr_token');
        localStorage.removeItem('hr_user');
        window.location.href = '/';
    };

    // Get employee data from localStorage
    const employee: User | null = React.useMemo(() => {
        const stored = localStorage.getItem('hr_user');
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch {
                return null;
            }
        }
        return null;
    }, []);

    return (
        <div className="flex h-screen bg-gray-950">
            <Sidebar employee={employee || undefined} onLogout={handleLogout} />
            <div className="flex-1 flex flex-col overflow-hidden">
                <main className="flex-1 overflow-auto">
                    {children || <Outlet />}
                </main>
            </div>
        </div>
    );
};

export default Layout;
