import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { User } from '../types/user';
import { Menu } from 'lucide-react';

interface LayoutProps {
    children?: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
    const navigate = useNavigate();
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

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
            {/* Mobile Overlay */}
            {!isSidebarCollapsed && (
                <div 
                    className="lg:hidden fixed inset-0 bg-black/50 z-30"
                    onClick={() => setIsSidebarCollapsed(true)}
                />
            )}
            
            {/* Sidebar */}
            <Sidebar 
                employee={employee || undefined} 
                onLogout={handleLogout} 
                isCollapsed={isSidebarCollapsed}
                onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            />
            
            {/* Main Content Area */}
            <div className="flex-1 flex flex-col overflow-hidden transition-all duration-300 ease-in-out">
                {/* Mobile Header with Menu Toggle */}
                <div className="lg:hidden bg-gray-900 border-b border-gray-800 px-4 py-3 flex items-center justify-between relative z-40">
                    <button
                        onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                        className="w-8 h-8 rounded-lg bg-gray-800 hover:bg-gray-700 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                    >
                        <Menu className="w-4 h-4" />
                    </button>
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-gradient-to-br from-violet-500 to-violet-700 rounded-lg flex items-center justify-center text-white font-bold text-xs">
                            🏢
                        </div>
                        <span className="text-white font-semibold text-sm">HR Portal</span>
                    </div>
                </div>
                
                {/* Main Content */}
                <main className="flex-1 overflow-auto">
                    <div className="transition-all duration-300 ease-in-out">
                        {children || <Outlet />}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Layout;
