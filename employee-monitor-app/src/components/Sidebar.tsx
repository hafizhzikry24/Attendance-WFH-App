import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Users, Calendar, Clock, LogOut } from 'lucide-react';
import { User } from '../types/user';

interface SidebarProps {
    employee?: User;
    onLogout?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ employee, onLogout }) => {
    const location = useLocation();

    const menuItems = [
        {
            title: 'Employees',
            path: '/employees',
            icon: <Users className="w-5 h-5" />,
        },
        {
            title: 'Attendance Shifts',
            path: '/attendance-shifts',
            icon: <Clock className="w-5 h-5" />,
        },
        {
            title: 'Attendances',
            path: '/attendances',
            icon: <Calendar className="w-5 h-5" />,
        },
    ];

    return (
        <div className="w-64 bg-gray-900 border-r border-gray-800 min-h-screen flex flex-col">
            {/* Logo */}
            <div className="p-6 border-b border-gray-800">
                <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-violet-700 rounded-lg flex items-center justify-center text-white font-bold">
                        🏢
                    </div>
                    <span className="text-white font-semibold">HR Portal</span>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 py-6 space-y-2">
                {menuItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200 ${isActive
                                    ? 'bg-violet-600 text-white'
                                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                                }`}
                        >
                            <span className="mr-3">{item.icon}</span>
                            {item.title}
                        </NavLink>
                    );
                })}
            </nav>

            {/* User Info & Logout */}
            <div className="p-4 border-t border-gray-800 space-y-3">
                <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center text-white text-sm">
                        👤
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                            {employee?.name || 'HR Admin'}
                        </p>
                        <p className="text-xs text-gray-400 truncate">
                            {employee?.email || 'hr@company.com'}
                        </p>
                    </div>
                </div>
                {onLogout && (
                    <button
                        onClick={onLogout}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg hover:bg-red-500/20 transition-all duration-200"
                    >
                        <LogOut className="w-4 h-4" />
                        Logout
                    </button>
                )}
            </div>
        </div>
    );
};

export default Sidebar;
