import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Employee } from '../types';

interface NavbarProps {
    employee: Employee;
    onLogout?: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ employee, onLogout }) => {
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('employee');
        if (onLogout) {
            onLogout();
        }
        navigate('/');
    };

    const closeMobileMenu = () => {
        setIsMobileMenuOpen(false);
    };

    return (
        <nav className="bg-gray-900 border-b border-gray-800 px-4 sm:px-6 py-3 flex items-center justify-between sticky top-0 z-50 backdrop-blur-sm">
            <NavLink to="/attendance" className="flex items-center gap-2 sm:gap-3 font-bold text-white" onClick={closeMobileMenu}>
                <div className="w-8 h-8 sm:w-9 sm:h-9 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-xl flex items-center justify-center text-sm sm:text-base shadow-lg shadow-indigo-500/30">
                    📅
                </div>
                <span className="text-xs sm:text-sm">WFH Attendance</span>
            </NavLink>

            {/* Desktop Navigation */}
            <div className="hidden sm:flex items-center gap-1">
                {[
                    { to: '/attendance', label: '✅ Attendance' },
                    { to: '/history', label: '📋 History' },
                ].map(({ to, label }) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) =>
                            `px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${isActive
                                ? 'bg-indigo-500/15 text-indigo-300'
                                : 'text-gray-400 hover:text-white hover:bg-gray-800'
                            }`
                        }
                    >
                        {label}
                    </NavLink>
                ))}
                <span className="text-gray-500 text-sm mx-2">👤 {employee.name}</span>
                <button
                    onClick={handleLogout}
                    className="px-3 py-1.5 rounded-lg text-sm font-semibold text-red-400 bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 transition-all"
                >
                    Logout
                </button>
            </div>

            {/* Mobile Menu Button */}
            <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="sm:hidden w-8 h-8 rounded-lg bg-gray-800 hover:bg-gray-700 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {isMobileMenuOpen ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    )}
                </svg>
            </button>

            {/* Mobile Menu */}
            {isMobileMenuOpen && (
                <div className="sm:hidden fixed top-16 left-0 right-0 bg-gray-900 border-b border-gray-800 shadow-lg">
                    <div className="px-4 py-3 space-y-2">
                        {[
                            { to: '/attendance', label: '✅ Attendance' },
                            { to: '/history', label: '📋 History' },
                        ].map(({ to, label }) => (
                            <NavLink
                                key={to}
                                to={to}
                                onClick={closeMobileMenu}
                                className={({ isActive }) =>
                                    `block px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${isActive
                                        ? 'bg-indigo-500/15 text-indigo-300'
                                        : 'text-gray-400 hover:text-white hover:bg-gray-800'
                                    }`
                                }
                            >
                                {label}
                            </NavLink>
                        ))}
                        
                        <div className="border-t border-gray-800 pt-3 mt-3">
                            <div className="px-4 py-2 text-sm text-gray-500">
                                👤 {employee.name}
                            </div>
                            <button
                                onClick={handleLogout}
                                className="w-auto mx-4 px-3 py-2 rounded-lg text-sm font-semibold text-red-400 bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 transition-all"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
