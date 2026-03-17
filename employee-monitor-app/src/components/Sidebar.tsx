import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Users, Calendar, Clock, LogOut, Menu, X, ChevronRight } from 'lucide-react';
import { User } from '../types/user';

interface SidebarProps {
    employee?: User;
    onLogout?: () => void;
    isCollapsed?: boolean;
    onToggleCollapse?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ employee, onLogout, isCollapsed = false, onToggleCollapse }) => {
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
        <div className={`${isCollapsed ? 'w-20' : 'w-64'} bg-gray-900 border-r border-gray-800 min-h-screen flex flex-col transition-all duration-300 ease-in-out fixed lg:relative z-40 lg:z-auto ${isCollapsed ? '-translate-x-full lg:translate-x-0' : 'translate-x-0'}`}>
            {/* Logo */}
            <div className="p-4 sm:p-6 border-b border-gray-800">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 sm:space-x-3">
                        <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-violet-500 to-violet-700 rounded-lg flex items-center justify-center text-white font-bold text-xs sm:text-sm">
                            🏢
                        </div>
                        {!isCollapsed && (
                            <span className="text-white font-semibold text-sm sm:text-base">HR Portal</span>
                        )}
                    </div>
                    {/* Desktop Toggle Button - Only show when not collapsed */}
                    {!isCollapsed && (
                        <button
                            onClick={onToggleCollapse}
                            className="hidden lg:flex w-8 h-8 rounded-lg bg-gray-800 hover:bg-gray-700 items-center justify-center text-gray-400 hover:text-white transition-colors"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-2 sm:px-4 py-4 sm:py-6 space-y-2">
                {menuItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={() => {
                                // Auto-close sidebar on mobile after navigation
                                if (window.innerWidth < 1024 && onToggleCollapse) {
                                    onToggleCollapse();
                                }
                            }}
                            className={`flex items-center ${isCollapsed ? 'justify-center' : ''} px-2 sm:px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200 ${isActive
                                    ? 'bg-violet-600 text-white'
                                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                                }`}
                            title={isCollapsed ? item.title : undefined}
                        >
                            <span className={`${isCollapsed ? '' : 'mr-3'}`}>{item.icon}</span>
                            {!isCollapsed && <span>{item.title}</span>}
                        </NavLink>
                    );
                })}
            </nav>

            {/* User Info & Logout */}
            <div className="p-3 sm:p-4 border-t border-gray-800 space-y-3">
                {!isCollapsed && (
                    <div className="flex items-center space-x-2 sm:space-x-3">
                        <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gray-600 rounded-full flex items-center justify-center text-white text-xs sm:text-sm">
                            👤
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-xs sm:text-sm font-medium text-white truncate">
                                {employee?.name || 'HR Admin'}
                            </p>
                            <p className="text-xs text-gray-400 truncate">
                                {employee?.email || 'hr@company.com'}
                            </p>
                        </div>
                    </div>
                )}
                {onLogout && (
                    <button
                        onClick={onLogout}
                        className={`w-full flex items-center ${isCollapsed ? 'justify-center' : 'justify-center gap-2'} px-2 sm:px-4 py-2 text-xs sm:text-sm font-medium text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg hover:bg-red-500/20 transition-all duration-200`}
                        title={isCollapsed ? 'Logout' : undefined}
                    >
                        <LogOut className="w-3 h-3 sm:w-4 sm:h-4" />
                        {!isCollapsed && <span>Logout</span>}
                    </button>
                )}
                {/* Collapsed Toggle Button - Only show when collapsed */}
                {isCollapsed && (
                    <button
                        onClick={onToggleCollapse}
                        className="w-full flex items-center justify-center px-2 py-2 text-gray-400 hover:text-white transition-colors"
                        title="Expand Sidebar"
                    >
                        <ChevronRight className="w-4 h-4" />
                    </button>
                )}
            </div>
        </div>
    );
};

export default Sidebar;
